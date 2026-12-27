import {build} from 'esbuild'
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import {launch} from './launch.mjs'
const [width='1024',...args]=process.argv.slice(2)
const dir='test/output/sg-fish-preview'
mkdirSync(dir,{recursive:true})
const surfaces=Object.fromEntries(['rock','sand','basalt'].map(key=>[key,'data:image/jpeg;base64,'+readFileSync('art/surfaces/'+key+'.jpg').toString('base64')]))
const result=await build({define:{__SURFACES__:JSON.stringify(surfaces)},entryPoints:['test/sg-fish-scene.js'],bundle:true,write:false,format:'iife',loader:{'.gz':'binary','.jpg':'dataurl','.png':'dataurl','.webp':'dataurl','.glb':'dataurl'},target:'es2021'})
const browser=await launch()
try{
 const [w,h]=width.includes('x')?width.split('x').map(Number):[+width,Math.round(+width*9/16)]
 const page=await browser.newPage({viewport:{width:w,height:h}})
 const errors=[],frames=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.text().slice(0,1530))})
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack?.slice(0,1100))})
 await page.setContent('<meta charset="utf-8"><body style="margin:0"></body>')
 await page.addScriptTag({content:result.outputFiles[0].text})
 await page.evaluate(()=>window.boot())
 for(const name of args.length?args:['solo0','solo1','solo2','solo3','solo4','solo5']){
   const {uri,...info}=await page.evaluate(arg=>window.snap(arg),name)
   frames.push({name,...info})
   console.log(name,info)
   writeFileSync(dir+'/'+name+'.png',Buffer.from(uri.split(',')[1],'base64'))
   if(info.gl||errors.length)throw Error('WebGL failure in '+name)
 }
 writeFileSync(dir+'/report.json',JSON.stringify({width:w,height:h,frames,errors},null,2))
}finally{await browser.close()}

