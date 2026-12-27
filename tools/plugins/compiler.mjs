import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {languages} from '../../src/engine/locale.js'
import {registry} from './registry.mjs'

// Build literal edges after validation. No city path, factory or grant is
// interpreted by the browser. Disabled plugins have no edge at all.
export function pluginCompiler(pack,owner,scenery){
  const entries=pack.plugins.map(({id,layers=[]})=>{
    if(!registry.has(id))throw Error('Missing plugin '+id)
    const files=layers.map(name=>{
      if(!scenery?.layers.has(name)||owner!=='cities/'+pack.city.id)throw Error('Missing scenery '+name+' for '+id)
      return JSON.stringify(name)+':()=>import("./'+owner+'/layers/'+name+'.js")'
    })
    return '{id:'+JSON.stringify(id)+',load:()=>import("./plugins/'+id+'/index.js"),layers:{'+files.join(',')+'}}'
  })
  const contents='export const compiled=['+entries.join(',')+']'
  return {name:'citypatch-plugins',setup(build){
    // Keep dictionaries in their owner's chunk, including for offline builds.
    build.onLoad({filter:/[/\\]plugins[/\\][a-z0-9-]+[/\\]index\.js$/},({path})=>{
      const catalog=languages.map((code,i)=>
        'import __citypatch'+i+' from "./locales/'+code+'.json" with {type:"json"}')
      const entries=languages.map((code,i)=>JSON.stringify(code)+':__citypatch'+i)
      const contents=[readFileSync(path,'utf8'),...catalog,'export const __catalog={'+entries+'}'].join('\n')
      return {contents,loader:'js'}
    })
    build.onLoad({filter:/[/\\]src[/\\]client[/\\]plugin-list\.js$/},args=>{
      if(args.path===resolve('src/client/plugin-list.js'))return {contents,resolveDir:process.cwd(),loader:'js'}
    })
  }}
}
