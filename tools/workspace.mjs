// Check the files a clean clone can see, including accidentally force-added
// files. This never executes project source, Blender drivers or pack scripts.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,lstatSync,readFileSync,realpathSync} from 'node:fs'
import {mediaReview} from './media.mjs'
import {posix,resolve} from 'node:path'
import {gunzipSync,zstdDecompressSync} from 'node:zlib'

const MiB=1024**2
const forbidden=/(?:^|\/)(?:\.local|\.wrangler|\.cache|node_modules|\.ssh|\.aws|\.venv|\.git|\.DS_Store|\.env(?:\..*)?|\.dev\.vars(?:\..*)?|\.npmrc|\.netrc|\.pypirc)(?:\/|$)|^(?:play|dist|proof|review|gallery|test\/(?:output|sg-.*-output))\/|\.(?:pem|p12|key|blend[0-9]+|zip|log|dat|keychain|kdbx|keystore)$/i
const localPath=/(?:\/Users\/[^/\s\x00]{1,256}|(?:^|[\s"'=\x00])\/home\/[\w.-]+\/|\/var\/folders\/[a-z0-9]{2}\/[^\s\/]{10,}|[a-z]:[\\/]Users[\\/][\w.-]+(?:[\\/]|$))/i
const sensitive=/-----BEGIN (?:[A-Z0-9]+ )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_)[a-z0-9_]{32,}|(?:sk-proj-)[a-z0-9_-]{40,}/i

export function checkPath(path,size){
  assert(!posix.isAbsolute(path)&&!path.split('/').includes('..')&&!path.includes('\\'),'Unexpected path '+path)
  assert(path==='.env.example'||!forbidden.test(path),'Private file or output in source: '+path)
  if(/\.blend$/i.test(path))assert(path==='models/tide-house/starter.blend'||/^models\/[a-z][a-z0-9-]{0,47}\/source\.blend$/.test(path),
    'Use a reviewed source.blend in its public model pack: '+path)
  assert(size<=32*MiB,'Split files over 32 MiB before adding them: '+path)
  if(path.startsWith('docs/')&&/\.(?:png|webp|jpe?g)$/i.test(path))assert(size<=1.5*MiB,'Compress documentation artwork: '+path)
}

export function blendContents(bytes){
  const limit=192*MiB
  if(bytes.subarray(0,2).equals(Buffer.from([0x1f,0x8b])))bytes=gunzipSync(bytes,{maxOutputLength:limit})
  if(bytes.length>=4&&bytes.readUInt32LE(0)===0xfd2fb528){
    // Blender writes adjacent Zstandard frames and a skippable seek table.
    // Some Node releases stop after the first frame. Consume all of them.
    const frames=[]
    let offset=0,total=0
    while(offset<bytes.length){
      assert(total<limit&&frames.length<1024,'Blender source is too large to inspect')
      const {buffer,engine}=zstdDecompressSync(bytes.subarray(offset),{info:true,maxOutputLength:limit-total})
      assert(engine.bytesWritten>0&&offset+engine.bytesWritten<=bytes.length,'Incomplete Blender frame')
      total+=buffer.length
      offset+=engine.bytesWritten
      frames.push(buffer)
    }
    bytes=Buffer.concat(frames,total)
  }
  assert(bytes.subarray(0,7).toString()==='BLENDER','Expected an editable Blender file')
  return bytes
}

export function checkBytes(path,bytes){
  if(path.endsWith('.blend'))bytes=blendContents(bytes)
  if(path.endsWith('.gz')&&bytes.subarray(0,2).equals(Buffer.from([0x1f,0x8b])))bytes=gunzipSync(bytes,{maxOutputLength:192*MiB})
  const text=bytes.toString('latin1')
  assert(!localPath.test(text),'Personal path in '+path+'. Review the file and see docs/blender.md.')
  assert(!sensitive.test(text),'Possible credential in '+path+'. Remove it and check exposure before sharing.')
}

export function checkLinks(path,body,seen,absent=[]){
  const problems=[]
  for(const [,href] of body.matchAll(/\]\(([^)\n]+)\)/g)){
    const link=href.replace(/^<|>$/g,'')
    if(/^(?:https?:|mailto:|#)/.test(link))continue
    const dest=posix.join(posix.dirname(path),decodeURIComponent(link.split(/[?#]/)[0])).replace(/\/$/,'')
    const plugin=dest.match(/^plugins\/[^/]+\//)?.[0]
    assert(!plugin||path.startsWith(plugin),
      path+' requires optional plugin '+href+'. Use a code span for paths outside the owning package.')
    if(link.startsWith('/')||!seen.has(dest)&&!absent.some(dir=>dest===dir||dest.startsWith(dir+'/')))problems.push(href)
  }
  assert(!problems.length,'Broken repository links in '+path+': '+problems.slice(0,10).join(', '))
}

export function checkLock(body){
  assert.equal(body.lockfileVersion,3)
  for(const [name,item] of Object.entries(body.packages)){
    if(!name)continue
    assert(/^https:\/\/registry\.npmjs\.org\//.test(item.resolved)&&/^sha(512|256)-/.test(item.integrity),
      'Expected integrity and a public npm registry URL: '+name)
  }
}

const git=(...args)=>execFileSync('git',['ls-files','-z',...args],{encoding:'utf8',maxBuffer:16*MiB}).split('\0').filter(Boolean)

export function checkWorkspace(){
  const ignored=git('--cached','--ignored','--exclude-standard')
  assert(!ignored.length,'Ignored files in the Git index: '+ignored.slice(0,10).join(', '))
  const paths=git('--cached','--others','--exclude-standard')
  const seen=new Set(),docs=new Map(),media=mediaReview()
  let count=0,bytes=0
  for(const path of paths){
    if(!existsSync(path)){
      // Local deletions are allowed. A dangling symlink must still fail.
      if(lstatSync(path,{throwIfNoEntry:false})?.isSymbolicLink())throw Error('Dangling link '+path)
      continue
    }
    const stat=lstatSync(path)
    assert(stat.isFile()&&realpathSync(path)===resolve(path),'No linked or nested repositories: '+path)
    checkPath(path,stat.size)
    const data=readFileSync(path)
    checkBytes(path,data)
    media.observe(path,data)
    if(path.endsWith('.md'))docs.set(path,data.toString())
    if(path==='package-lock.json')checkLock(JSON.parse(data))
    for(let item=path;item!=='.';item=posix.dirname(item))seen.add(item)
    count++
    bytes+=data.length
  }
  // A checkout may omit whole data packages. An installed package still
  // has to resolve each reference, including individual missing files.
  const optional=JSON.parse(readFileSync('citypatch.json')).optionalSources
  const absent=optional.filter(dir=>!seen.has(dir))
  for(const [path,body] of docs)checkLinks(path,body,seen,absent)
  console.log('Media · '+media.check()+' local source records')
  console.log('Source · '+count+' files · '+(bytes/MiB).toFixed(1)+' MiB · '+docs.size+' Markdown files')
}

if(import.meta.main)checkWorkspace()
