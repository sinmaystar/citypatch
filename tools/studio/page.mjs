import {layoutMap} from '../plugins/registry.mjs'
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {digest} from '../build/site.mjs'
import {icon} from '../build/brand.mjs'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const safe=data=>JSON.stringify(data).replaceAll('<','\\u003c').replaceAll('&','\\u0026')

// This authoring surface exists only in a local studio. No save endpoint,
// source directory, browser extension or Blender process is exposed to HTTP.
export async function layoutPages(game,out,content,place,revision){
  const {packs:[pack],models,privateMode,editable}=content
  const metadata={privateMode,editable,place,revision,key:'citypatch-plan-'+digest(game+'\n'+revision).slice(0,20)}
  const library={}
  for(const [id,{geometry:g,meta}] of models){
    const {bounds,solids,lights,zones,route,bytes,triangles}=g
    library[id]={id,name:meta.name,kind:meta.kind,bounds,solids,lights,zones,route,bytes,triangles}
  }
  const scripts=await build({entryPoints:['tools/studio/planner.js','tools/studio/trial.js','tools/studio/client.js'],bundle:true,
    minify:true,format:'iife',target:'es2022',write:false,outdir:'studio',legalComments:'none'})
  const include=(name,attrs='')=>{
    const script=scripts.outputFiles.find(file=>file.path.replaceAll('\\','/').endsWith('/'+name+'.js'))
    const path=out.asset('studio-'+name+'.js',script.contents)
    return '<script '+attrs+'src="/'+path+'"></script>'
  }
  const html=read('plan.html').replace('<!--mark-->',()=>icon)
    .replace('<!--style-->',()=>read('plan.css'))
    .replace('<!--data-->',()=>'<script id="studio-data" type="application/json">'+safe({...pack,map:layoutMap(pack),...metadata,library})+'</script>')
    .replace('<!--module-->',()=>include('planner'))
  out.put('plan.html',html)
  const previewStyle='<style>'+read('preview.css')+'</style>'
  const trial=previewStyle+'<script id="studio-meta" type="application/json">'+safe(metadata)+'</script>'+include('trial')
  return game.replace('</head>',()=>trial+'</head>')
    .replace('</body>',()=>read('preview.html')+include('client','defer ')+'</body>')
}
