import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync as write} from 'node:fs'
import {captureURL} from './support/capture.mjs'
import assert from 'node:assert/strict'
export async function fieldSurvey(prefix,options={}){
const [tag='Tour',W='1504']=process.argv.slice(2)
assert(/^[a-zA-Z0-9_-]+$/.test(tag))
const width=+W,height=options.height||Math.round(width*9/16)
const out='test/sg-build-output/'+prefix+'-'+tag
mkdirSync(out,{recursive:true})
const url=await captureURL()
const browser=await launch()
const page=await browser.newPage({viewport:{width,height},hasTouch:!!options.touch})
const errors=[],records=[],walk=[]
page.on('console',m=>{if(m.type()==='error'||/INVALID_|Shader Error/.test(m.text())){errors.push(m.text().slice(0,820));console.log(errors.at(-1))}})
page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack.slice(0,440))})
async function shot(name){
 const state=await page.evaluate(()=>{
   const {g}=qa
   qa.render()
   const focus=g.plugins.states.photography
   return {p:g.p.toArray(),eye:g.camera.position.toArray(),yaw:g.yaw,pitch:g.pitch,near:g.near()?.text,firstPerson:g.save.firstPerson,label:focus?.label,captionOnly:focus?.captionOnly,gl:g.renderer.getContext().getError()}
 })
 console.log(name,state.p.map(x=>+x.toFixed(3)),state.near||'',state.gl)
 records.push({name,...state})
 await page.screenshot({path:out+'/'+name+'.png'})
 assert.equal(state.gl,0);return state
}
const ticks=n=>page.evaluate(n=>qa.advance(n),n)
const key=async(k,n)=>{await page.keyboard.press(k);await ticks(n)}
async function start(){
 await page.goto(url)
 await page.waitForSelector('#city:enabled',{timeout:85000})
 await page.evaluate(()=>qa.manual())
 await page.click('#city')
}
async function close(){
 write(out+'/walk.json',JSON.stringify({errors,records,walk}))
 await browser.close()
}
return {start,close,page,shot,ticks,key,walk,records,errors,out}
}

