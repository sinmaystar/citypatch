import {createHash} from 'node:crypto'
import {posix} from 'node:path'
import assert from 'node:assert/strict'
import {strictJSON} from './strict-json.mjs'

// Each folder owns its records. A new plugin, a new city and a removed
// optional package must all work without changing a global list.
const media=/\.(?:avif|bmp|gif|heic|jpe?g|png|svg|tga|tiff?|webp|exr|hdr|aac|flac|m4a|mp3|oga|ogg|opus|wav|mov|mp4|webm|ttf|otf|woff2?|glb|gltf)$/i
const publicModel=/^models\/[a-z][a-z0-9-]*\/model\.glb$/
const manifest='MEDIA.json'

function location(path,name){
  return posix.join(posix.dirname(path),name)
}

export function mediaReview(){
  const files=new Map(),records=new Map()
  function observe(path,data){
    if(media.test(path)&&!publicModel.test(path)){
      files.set(path,createHash('sha256').update(data).digest('hex'))
      return
    }
    if(posix.basename(path)!==manifest)return
    const rows=strictJSON(data.toString())
    assert(Array.isArray(rows)&&rows.length>0,path+' must list media in this directory')
    for(const [index,row] of rows.entries()){
      const where=path+' /'+index
      for(const key of ['file','sha256','source','credit','rights','changes']){
        assert(typeof row?.[key]==='string'&&row[key].trim(),where+'/'+key+' is required')
      }
      assert(/^[^/\\]+$/.test(row.file)&&media.test(row.file),where+' must name a sibling media file')
      const file=location(path,row.file)
      assert(!records.has(file),where+' records '+file+' twice')
      if(/^https?:/i.test(row.source)){
        const url=new URL(row.source)
        assert(url.protocol==='https:'&&!url.username&&!url.password&&!url.search,
          where+' use a stable public source URL without credentials or query strings')
      }
      records.set(file,row.sha256)
    }
  }

  function check(){
    for(const [file,sum] of files){
      const record=location(file,manifest)
      assert(records.has(file),file+' requires a source record in '+record+' (see RIGHTS.md)')
      assert.equal(records.get(file),sum,file+' changed. Review its origin and update '+record)
    }
    for(const file of records.keys())assert(files.has(file),location(file,manifest)+' missing file '+file)
    return files.size
  }
  return {observe,check}
}
