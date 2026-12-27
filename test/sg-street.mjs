/* global check, frame, lab, run */
// Independent street-look test. Reads the release survey and render modules,
// writes only under test/output. Example: node test/sg-street.mjs 1280 orchard timah
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {launch} from './launch.mjs'
const [size='1088',...args]=process.argv.slice(2)
const dir='test/output/sg-street/'+(process.env.TAG||'preview')+'/'
mkdirSync(dir,{recursive:true})
const define={__SURFACES__:JSON.stringify(Object.fromEntries(['sky','asphalt','sand'].map(k=>[k,'data:image/jpeg;base64,'+read('art/surfaces/'+k+'.jpg').toString('base64')])))}
const scratch=mkdtempSync(join(tmpdir(),'citypatch-street-look-'))
let browser
try{
 const html=join(scratch,'index.html')
 write(html,'<!doctype html><meta charset="utf-8"><title>Singapore street look</title><body><script src="street.js"></script>')
 // Load the compiled survey and meshes as a local script. Sending the
 // large bundle through Playwright's evaluate channel can crash the tab.
 await build({entryPoints:['test/sg-street-browser.js'],bundle:true,format:'iife',globalName:'lab',
   outfile:join(scratch,'street.js'),minify:true,target:'es2021',define,
   loader:{'.jpg':'dataurl','.gz':'binary','.png':'dataurl','.webp':'dataurl'}})
 browser=await launch()
 const p=await browser.newPage({viewport:{width:+size,height:Math.round(+size*9/16)}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()!=='warning'||!m.text().includes('stall'))console.log(m.type(),m.text().slice(0,2350))})
 await p.goto(pathToFileURL(html).href)
 await p.evaluate(o=>lab.prepare(o),{width:+size,radius:Number(process.env.RADIUS||2),quality:process.env.LITE!=='1',buildings:process.env.BARE!=='1'})
 const results=[]
 for(const scene of args.length?args:['orchard','timah','marina','hdb','forest','boulevard','chinast']){
   const [label,...numbers]=scene.split(',')
   const {img,...state}=await p.evaluate(name=>check(name),numbers.length?numbers.map(Number):scene)
   assert.equal(state.state.gl,0,label+' WebGL error')
   assert.ok(state.state.triangles>0,label+' rendered no geometry')
   write(dir+label+'.jpg',Buffer.from(img,'base64'));console.log(label,JSON.stringify(state));results.push({label,...state})
   const count=Number(process.env.CLIP||0)
   if(count){
     for(let i=0;i<count;i++){
       const data=await p.evaluate(([i,speed])=>{run(28+i/60,i*speed/60);return frame()},[i,Number(process.env.SPEED||14)])
       write(dir+label+String(i).padStart(3,0)+'.jpg',Buffer.from(data,'base64'))
     }
   }
 }
 write(dir+'metrics.json',JSON.stringify({errors,results},null,2))
 if(errors.length)process.exitCode=1
}finally{
 await browser?.close()
 rmSync(scratch,{recursive:true,force:true})
}
