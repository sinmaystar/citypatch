import {createHash} from 'node:crypto'
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync,
  rmSync, writeFileSync, lstatSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'

export const digest = data => createHash('sha256').update(data).digest('hex')
export const json = value => JSON.stringify(value, null, 2) + '\n'
export const limit = 25 * 1024 * 1024
const validate = name => {
  if (!/^(?:[a-z0-9-]+\/)?[A-Za-z0-9_][\w.-]*$/.test(name)) throw Error('Invalid site path ' + name)
}

export function site(directory, channel, version) {
  const files = new Map()
  const pages = {}
  function put(name, bytes) {
    validate(name)
    const data = Buffer.from(bytes)
    if (data.length > limit) throw Error(name + ' exceeds 25 MiB. Split the resource before publishing.')
    if (files.has(name) && !files.get(name).equals(data)) throw Error('Colliding output: ' + name)
    files.set(name, data)
    return name
  }
  function asset(name, bytes) {
    return put('assets/' + digest(bytes).slice(0,16) + '-' + name, bytes)
  }
  function page(id, path, html) {
    if (Object.hasOwn(pages,id)) throw Error('Duplicate page for '+id)
    pages[id] = path
    put(path,html)
  }
  function finish() {
    const names = [...files.keys()].sort()
    const assets = names.filter(n=>n.startsWith('assets/'))
    put('manifest.json', json(Object.fromEntries(assets.map(n=>[n,files.get(n).length]))))
    put('_headers', readFileSync('tools/build/headers.txt'))
    const hashes = Object.fromEntries([...files.keys()].sort().map(n=>[n,digest(files.get(n))]))
    const record = {product:'CityPatch', schema:1, version, channel, pages, hashes}
    const id = digest(json(record))
    put('release.json', json({id,...record}))
    if (files.size > 20000) throw Error('Too many files for the Cloudflare Free plan')
    for (const [name, bytes] of files) {
      mkdirSync(dirname(join(directory,name)),{recursive:true})
      writeFileSync(join(directory,name),bytes)
    }
    const bytes = [...files.values()].reduce((n,b)=>n+b.length,0)
    console.log('Built ' + channel + ' · ' + Object.keys(pages).join(', ') + ' · ' +
      (bytes/1048576).toFixed(2) + ' MiB · ' + files.size + ' files · ' + id.slice(0,16))
    return id
  }
  return {directory, put, asset, page, finish}
}

// Avoid leaking previous revisions, local files or debug assets into an upload.
// Only replace output that belongs to this builder. A failed build leaves it intact.
function owned(directory) {
  if (!existsSync(directory)) return
  if (lstatSync(directory).isSymbolicLink()) throw Error('Refusing a symlink output')
  const paths = readdirSync(directory,{recursive:true})
  if (!paths.length) return
  const unexpected = name => new Error('Unmanaged output at ' + join(directory,name) + '. Choose an empty build directory.')
  if (!paths.includes('release.json')) throw unexpected('release.json')
  const meta = JSON.parse(readFileSync(join(directory,'release.json')))
  if (meta.product !== 'CityPatch' || meta.schema !== 1) throw unexpected('release.json')
  const expected = new Set(['release.json', ...Object.keys(meta.hashes)])
  for (const name of paths) {
    const stat = lstatSync(join(directory,name))
    if (stat.isSymbolicLink()) throw unexpected(name)
    if (stat.isDirectory() && [...expected].some(p=>p.startsWith(name.replaceAll('\\','/')+'/'))) continue
    if (!stat.isFile() || !expected.has(name.replaceAll('\\','/'))) throw unexpected(name)
  }
}

export async function stage(target, compile) {
  const out = resolve(target)
  owned(out)
  mkdirSync(dirname(out),{recursive:true})
  const scratch = mkdtempSync(join(dirname(out),'.citypatch-build-'))
  const fresh = join(scratch,'site'), old = join(scratch,'previous')
  let recover = false
  try {
    mkdirSync(fresh)
    await compile(fresh, scratch)
    owned(out)
    if (existsSync(out)) renameSync(out,old)
    try { renameSync(fresh,out) }
    catch (error) {
      if (existsSync(old)) {
        recover = true
        renameSync(old,out)
        recover = false
      }
      throw error
    }
  } finally {
    if (!recover) rmSync(scratch,{recursive:true,force:true})
  }
}
