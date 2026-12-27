import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync as read, readdirSync, lstatSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {cityPath,archivePath,pagePath} from '../installation.mjs'
import {notices,checkNotices} from './notices.mjs'
import {digest,json,limit} from './site.mjs'

export function inventory(root) {
  const files = []
  for (const name of readdirSync(root,{recursive:true})) {
    const path = join(root,name), stat = lstatSync(path)
    assert(!stat.isSymbolicLink(),'No symlinks in a public build: '+name)
    if (stat.isDirectory()) continue
    assert(stat.isFile() && stat.size>0 && stat.size<=limit,'Invalid or oversized file: '+name)
    files.push(name.replaceAll('\\','/'))
  }
  assert(files.length<=20000,'Too many files')
  return files.sort()
}

export function checkSurvey(page, get, manifest) {
  const links = [...page.matchAll(/href="\/(assets\/[a-f0-9]+-survey-\d+\.bin)" download="survey-(\d+).bin"/g)]
  assert(links.length>0,'No downloadable map data')
  const hash = createHash('sha256')
  for (const [i,[,url,part]] of links.entries()) {
    assert(Number(part)===i+1 && url.endsWith('-'+part+'.bin'),'Survey parts must be ordered')
    assert(Object.hasOwn(manifest,url),'Missing survey part '+url)
    hash.update(get(url))
  }
  const sha256 = hash.digest('hex')
  assert(page.includes('<code>'+sha256+'</code>'),'Map download failed reassembly')
  return {sha256,parts:links.map(m=>m[1])}
}

export function releaseMetadata(bytes){
  const {id,...record}=JSON.parse(bytes)
  assert.equal(record.product,'CityPatch')
  assert.equal(record.schema,1)
  assert(['production','simulation','private','studio'].includes(record.channel),'Unknown release channel')
  assert.equal(digest(json(record)),id,'Stale or altered release metadata')
  const pages=Object.entries(record.pages)
  const home=pages[0]?.[0]
  assert(home&&record.pages[home]==='index.html','Missing default city')
  for(const [city,path] of pages){
    assert(/^[a-z][a-z0-9-]*$/.test(city))
    assert.equal(path,pagePath(city,home),city)
    assert(Object.hasOwn(record.hashes,path),'Missing page from release inventory: '+path)
  }
  return {id,record,pages,home}
}

export function checkRelease(directory='dist') {
  const files = inventory(directory)
  const get = path => read(join(directory,path))
  const {id,record,pages,home}=releaseMetadata(get('release.json'))
  assert.equal(record.channel,'production','A simulation or private build cannot be published')
  checkNotices()
  const routes={},maps={},spawns={},surveys={}
  let catalogue
  const manifest = JSON.parse(get('manifest.json'))
  const assets = Object.keys(manifest)
  const allowed = ['release.json','manifest.json','_headers',...assets,...Object.values(record.pages)]
  for (const [city,path] of pages) {
    routes[city]=cityPath(city,home)
    const html = get(path).toString()
    assert(html.includes('name="citypatch-city" content="'+city+'"'),'Page identity missing for '+city)
    assert(html.includes('type="module"'),'Missing entrypoint for '+city)
    const serialized=html.match(/<script type="application\/json" id="city-pack">(.+?)<\/script>/)
    assert(serialized,'No city metadata on '+city)
    const pack=JSON.parse(serialized[1])
    assert.equal(pack.notices,notices,'Runtime notices are incomplete on '+city)
    assert.equal(pack.privateMode,false,'A private page cannot ship')
    assert.equal(pack.city?.id,city,'Stale page identity for '+city)
    catalogue??=pack.cities
    assert.deepEqual(pack.cities,catalogue,'Inconsistent city list')
    assert.equal(new Set(catalogue.map(c=>c.id)).size,catalogue.length,'Duplicate city in chooser')
    assert.deepEqual(pack.cities.filter(row=>row.status!=='coming-soon').map(row=>[row.id,row.url]),
      pages.map(([id])=>[id,cityPath(id,home)]),'Stale city switcher')
    const own=pack.cities.find(row=>row.id===city)
    assert.equal(own.status,pack.city.status??'playable')
    for(const row of pack.cities){
      assert(['playable','preview','coming-soon'].includes(row.status))
      if(row.status==='coming-soon')assert.equal(row.url,null,'Upcoming maps must not be linked')
      assert(!Object.hasOwn(row,'survey')&&!Object.hasOwn(row,'library'),'No foreign pack data')
    }
    for(const site of pack.placements){
      assert(Object.hasOwn(pack.library,site.model),'Unresolved place '+site.model)
      const model=pack.library[site.model]
      assert(/^\/assets\/[a-f0-9]{16}-[a-z][a-z0-9-]*\.glb$/.test(model.url),'Place URL must be a local versioned GLB')
      assert.equal(model.id,site.model)
    }
    spawns[city]=pack.map.spawn.name
    assert(['survey','district'].includes(pack.city.preset),'Unsupported city preset')
    if(pack.city.preset==='survey') {
      const page=archivePath(city,home)
      assert(/^\/assets\/[a-f0-9]{16}-survey\.gz$/.test(pack.survey?.url),'Missing survey for '+city)
      assert.equal(record.hashes[pack.survey.url.slice(1)],pack.survey.sha256,'Mismatched survey payload for '+city)
      assert.equal(pack.archive?.path,page,'Missing survey page')
      assert(/^[a-zA-Z0-9-]+\.zip$/.test(pack.archive.name),'Invalid survey download name')
      allowed.push(page)
      surveys[city]=pack.survey.url
      maps[city]={...pack.archive,page}
      for (const marker of ['openstreetmap.org/copyright','opendatacommons.org/licenses/odbl','data-map-archive href="/'+page+'"']) {
        assert(html.includes(marker),'Missing map attribution: '+marker)
      }
    }
    const preloads=[...html.matchAll(/<link [^>]*href="(\/assets\/[^"]*-survey\.gz)"/g)].map(m=>m[1])
    assert(preloads.every(url=>url===surveys[city]),'Foreign survey requested at startup: '+city)
  }
  assert.deepEqual([...new Set(Object.values(surveys))].sort(),
    assets.filter(a=>a.endsWith('-survey.gz')).map(a=>'/'+a).sort(),'Unexpected map payload in release')
  assert.deepEqual(files,allowed.sort(),'Unexpected or missing files in public build')
  assert.deepEqual(Object.keys(record.hashes).sort(),files.filter(f=>f!=='release.json'),'Incomplete release inventory')
  const stats = {id,cities:pages.map(([city])=>city),routes,spawns,home,maps,surveys,upcoming:catalogue.filter(c=>!c.url).map(c=>c.id),count:files.length,total:0,largest:0}
  for (const [path,expected] of Object.entries(record.hashes)) {
    const file = get(path)
    assert.equal(digest(file),expected,'Changed bytes: '+path)
    if(path.startsWith('assets/')) {
      assert(/^assets\/(?:[a-f0-9]{16}-[\w.-]+|[\w.-]+-[A-Z0-9]{8})\.(js|webp|png|jpg|glb|gz|mp3|bin|css)$/.test(path),
        'Unversioned or unsupported asset: '+path)
      assert.equal(file.length,manifest[path],'Wrong asset size '+path)
    } else assert(!Object.hasOwn(manifest,path),'Manifest includes a non-asset')
    stats.total+=file.length
    stats.largest=Math.max(stats.largest,file.length)
    if (/\.(?:html|js|css)$/.test(path)) {
      const body=file.toString()
      assert(!/(?:\bwindow\.qa\b|__QA__|\/_studio\.json|id="studio-(?:data|meta|version)"|https?:\/\/(?:localhost|127\.0\.0\.1):\d+|\.local\/(?:homes|models|cities)\/)/.test(body),'Debug or private reference in '+path)
      for (const [,ref] of body.matchAll(/["'(]\/?(assets\/[\w.-]+)["')]/g)) {
        assert(Object.hasOwn(manifest,ref),'Unknown asset '+ref+' in '+path)
      }
    }
  }
  for(const name of assets) assert(name.startsWith('assets/'),'Unscoped asset in manifest')
  for(const [city,{page,name,parts,sha256,size}] of Object.entries(maps)){
    const joined=checkSurvey(get(page).toString(),get,manifest)
    assert.equal(joined.sha256,sha256,'Mismatched archive for '+city)
    assert.deepEqual(joined.parts,parts.map(p=>p.url))
    assert.equal(size,parts.reduce((s,p)=>s+p.size,0))
    for(const part of parts){
      assert.equal(manifest[part.url],part.size)
      assert.equal(record.hashes[part.url],part.sha256)
    }
    maps[city]={page,name,...joined}
  }
  const headers=get('_headers').toString()
  assert(headers.includes('/assets/*\n  Cache-Control: public, max-age=31536000, immutable'))
  assert(headers.includes('/\n  Cache-Control: no-cache'))
  return stats
}

if(import.meta.main) {
  console.log(JSON.stringify(checkRelease(resolve(process.argv[2]||'dist')),null,2))
}
