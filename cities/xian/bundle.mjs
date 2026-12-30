import {standardTemplate} from '../../tools/build/packs.mjs'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {layoutSurface as layout} from './layout.js'

export function layoutSurface(bytes,description){
  const extra=gunzipSync(readFileSync(new URL('geo/region.gz',import.meta.url)))
  const homes=gunzipSync(readFileSync(new URL('geo/infill.gz',import.meta.url)))
  const levels=gunzipSync(readFileSync(new URL('geo/roadbeds.gz',import.meta.url)))
  const heights=gunzipSync(readFileSync(new URL('blocks/levels.gz',import.meta.url)))
  const piers=gunzipSync(readFileSync(new URL('geo/piers.gz',import.meta.url)))
  return layout(bytes,description,extra,homes,levels,heights,{piers})
}

export const archive={
  name:'xian-Data.zip',
  sources:{rail:['metro/read_metro.py']},
  write(target,excluded=[]){
    const flags=excluded.map(file=>'--exclude='+file)
    execFileSync('python3',['tools/survey/archive.py','cities/xian',target,'--regional',...flags],{stdio:'inherit'})
  }
}
export const clock=true

export function template(options){
  return standardTemplate(options,{owner:'cities/xian',entry:'cities/xian/main.js'})
}
