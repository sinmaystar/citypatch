import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import city from '../cities/singapore/plugins/spectacles.json' with {type:'json'}
import {phase} from '../plugins/spectacles/program.js'
const rain=city.config.waits.find(show=>show.rig==='rain-vortex')
const [tag='show',modes='desk,phone,port']=process.argv.slice(2)
const root='test/output/sg-rain/'+tag+'/'
mkdirSync(root,{recursive:true})
const report={errors:[],devices:{}},browser=await launch()
const shows=[19.5,20,21,22,19.5]
try{
 for(const mode of modes.split(',')){
   const touch=mode!=='desk',port=mode==='port'
   const rec=report.devices[mode]=[]
   const p=await browser.newPage({viewport:touch?port?{width:390,height:844}:{width:844,height:390}:{width:1664,height:936},hasTouch:touch})
   p.on('pageerror',e=>report.errors.push(String(e)))
   p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('favicon'))report.errors.push(e.text().slice(0,711))})
   await p.goto(gameURL())
   await p.waitForSelector('#city:enabled',{timeout:92000})
   await p.evaluate(()=>qa.manual());await p.click('#city')
   const shot=key=>p.screenshot({path:root+mode+'-'+key+'.jpg',quality:92})
   const act=async (key,selector,n=16)=>{
     if(touch)await p.locator('#touch button'+selector+':visible').tap({timeout:2600})
     else await p.keyboard.press(key)
     await p.evaluate(n=>qa.advance(n),n)
   }
   const sample=async label=>{
     const r=await p.evaluate(()=>{
        const {g}=qa
        const photo=g.plugins.states.photography
        const {landmarks}=g.plugins.query('photography.record',{summary:true})
        return {text:g.near()?.text,h:g.sg.weather.hour,pos:g.p.toArray(),gl:g.renderer.getContext().getError(),
          place:photo.subject,credits:g.save.coins,printed:landmarks.orchid?.score,photo:photo.active}
     })
     console.log(mode,label,JSON.stringify(r))
     rec.push({label,...r});assert.equal(r.gl,0);return r
   }
   const visits=touch?[16.16]:[16.16,19.68,20.74,21.826,23.419]
   for(const [i,hour] of visits.entries()){
     await p.evaluate(hour=>{
        const {g}=qa
        qa.clear()
        const point=g.plugins.query('photography.destination',{id:'orchid'})
        if(!g.arrive(point))throw Error('Cannot reach the orchid viewpoint')
        g.sg.weather.set({hour,mode:'clear',rate:6})
        g.city.graphics.update(true);qa.advance(41)
     },hour)
     if(i===0)await shot('arrival')
     const r=await sample('arrival')
     assert.ok(r.text?.includes('雨漩涡灯光秀'))
     await act('e','[data-bind="KeyE"]')
     await shot('lit'+i)
     const v=await sample('lights')
     assert.ok(Math.abs(v.h-shows[i])<.015&&phase(v.h,rain)>7)
     assert.ok(!v.text?.includes('看雨漩涡灯光秀'))
     await act('c','[data-bind="KeyC"]')
     await shot('film'+i)
     const k=await sample('finder')
     assert.equal(k.place,'orchid')
     await act('j','[data-bind="Mouse0"]',6)
     const a=await sample('print')
     assert.ok(a.printed>=65&&a.credits-r.credits===(i===0?90:0))
     await act('c','[data-bind="KeyC"]',8)
     await p.evaluate(h=>{const {g}=qa;g.sg.weather.set({hour:h+.071,rate:0});qa.advance(45)},shows[i])
     const end=await sample('after')
     assert.ok(end.text?.includes('看雨漩涡灯光秀'))
   }
   await p.close()
 }
 assert.deepEqual(report.errors,[])
}finally{
 writeFileSync(root+'report.json',JSON.stringify(report,null,2))
 await browser.close()
}

