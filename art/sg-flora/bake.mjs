// Run from the project root. No runtime network requests are needed.
import {specimens} from './specimens.mjs'
import {build} from 'esbuild'
import {writeFileSync as write,mkdirSync} from 'node:fs'
import {launch} from '../../test/launch.mjs'
const folder='art/sg-flora/',preview='test/output/sg-street/'
mkdirSync(preview,{recursive:true})
const browser=await launch(),p=await browser.newPage({viewport:{width:1400,height:960}})
p.on('pageerror',e=>console.error(e.message))
p.on('console',m=>console.log(m.text()))
try{
 async function run(script,fn){
  const bundle=await build({entryPoints:[folder+script+'.js'],bundle:true,format:'iife',globalName:script,write:false,target:'es2021',loader:{'.jpg':'dataurl','.png':'dataurl','.webp':'dataurl'}})
  await p.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await p.evaluate(fn,script==='paint'?await specimens():null)
  for(const [name,data] of Object.entries(result)){
    const output=(name.endsWith('.webp')?folder:preview)+name,bytes=Buffer.from(data.split(',')[1],'base64')
    write(output,bytes);console.log(output,bytes.length)
  }
 }
 if(!process.argv.includes('--trees'))await run('paint',async plates=>{
  const canvas=await paint.paint(plates)
  const outline=document.createElement('canvas')
  outline.width=canvas.width;outline.height=canvas.height
  const c=outline.getContext('2d');c.fillStyle='#cadde1'
  c.fillRect(0,0,outline.width,outline.height);c.drawImage(canvas,0,0)
  const palm=new Image();palm.src=plates.palm_tree_bark.color;await palm.decode()
  const cambium=document.createElement('canvas')
  cambium.width=640;cambium.height=1280
  const stripe=cambium.getContext('2d');stripe.imageSmoothingQuality='high'
  stripe.drawImage(palm,0,0,cambium.width,cambium.height)
  return {'palm.webp':cambium.toDataURL('image/webp',.87),'leaves.webp':canvas.toDataURL('image/webp',.90),'leaves.jpg':outline.toDataURL('image/jpeg',.95)}
 })
 if(!process.argv.includes('--leaves'))await run('canopy',()=>canopy.bake())
}finally{await browser.close()}
