// Reuse the measured camera transforms from the full keyboard route. The
// next tests can also stop between two passengers and run a fixed timestep.
import {fieldSurvey} from './sg-build-field.mjs'
import {station} from '../cities/singapore/places/resort/link.js'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
const presets=JSON.parse(read('test/sg-build-output/inn-F/walk.json')).records
function view(name,u,v,x,z,y=4.18,pitch=.021,eye=true){
 const [a,b]=station(u,v),[c,d]=station(x,z)
 presets.push({name,p:[a,y,b],yaw:Math.atan2(c-a,b-d),pitch,firstPerson:eye})
}
view('Greeting',4.2,-160,-1,-172)
view('T1turn',-18,-155,2,-155)
view('T1side',-10,-164,-25,-172)
view('T1fork',2,-169,1,-130)
view('T1queue',-.9,-164.4,-2.7,-172.5)
view('T1Garden',-.25,-40.8,.6,.2)
view('T1bridge',.411,-105,0,-132)
view('T1doors',-.06,-119,.5,-72.8)
view('T1market',5.4,-42,15.1,-28)
view('T1gallery',17.9,-39,18.1,-21)
view('T1book',17.9,-36,22.261,-38.733,4.18,-.041)
view('T1read',17.239,-39.184,22.36,-39.166,4.18,.041)
view('T1tote',17.817,-32.014,22.36,-31.480,4.18,-.022)
view('T1bags',18.127,-42.411,20.042,-28.776,4.18,.013)
view('T1cloth',17.849,-30.118,22.36,-31.159,4.18,-.039)
view('T1portal',.293,-124.018,.04,-78.219,4.18,-.033,false)
view('T1arrival',.216,-113.118,0,-171.633,4.18,-.015,false)
view('T1inside',-.163,-156.838,0,-172.371,4.18,-.041,false)
view('HotelSign',-129.406,301.288,-128.41,290.252,4.18,.032)
view('T3staff',-126.439,299.215,-124.417,296.348,4.18,-.093)
view('T3meeting',-132.144,298.921,-131.994,294.19,4.18,-.113)
view('T3party',-127.115,299.845,-128,295,4.18,-.051)
view('T3lower',-128.293,291.06,-127.781,272.03,4.18,-.031)
view('T3upper',-128.293,291.06,-127.781,272.03,10.1,-.044)
view('T3room',-127.999,280.14,-128.317,296.34,10.1,-.086)
view('T3enter',-127.999,280.14,-128.317,296.34,4.18,-.086)
view('T3bags',-130.727,297.602,-132.569,294.597,4.18,-.162)
view('T3lane',-145.402,268.87,-145.861,194,10.113,-.048,false)
view('T3belt',-145.395,271.117,-145.731,201.721,10.1,-.082)
view('T3side',-143.881,262.643,-146.727,253.594,10.117,-.077)
view('T2belt',81.322,176.448,81.19,134.711,10.1,-.069)
view('T1scent',19.42,-25,22.36,-23,4.18,-.041)
view('T1cocoa',18.33,-16.391,22.36,-15.792,4.18,-.041)
view('T1roast',-17.99,-37,-22.36,-39.166,4.18,-.049)
view('T1tea',-18.43,-25,-22.36,-22.21,4.18,-.035)
view('T1apparel',-18.46,-32,-22.36,-31.51,4.18,-.037)
view('T1trip',-18.73,-16,-22.36,-16.12,4.18,-.054)
view('T1back',-19.25,-18.43,-19,-39)
view('Ask3',-124.51,298.224,-123.864,296.592,4.18,-.14,false)
view('Ask1',-2.52,-171.477,-3.814,-174.37,4.18,-.027,false)
view('Ask2',114.928,363.96,114.02,366.534,4.18,-.043,false)
view('T3stair',-117,340,-107,356)
view('T3desk',-118,357,-116.5,365.5)
view('T3exit',-123.5,357.6,-139,337.3)
view('T3north',-136.4,308,-145,300,10.1)
view('T3link',-145.58,278,-146,218,10.117)
view('T3turn',-146.38,67,-145,61.8,10.1)
view('T2link',81.9,180,81.31,123,10.117)
view('T2turn',82.24,235,84.33,245.6,10.1)
view('T2door',80.146,20.454,71.33,17.295,10.1)
view('T3arcade',-72,17.295,-48,17.295,10.1)
view('T3corner',-42.8,15,-68,17.295,10.1)
view('Trunk',-45.1,16.61,-48.7,21,10.1,-.032)
view('Books',-61,15.31,-64.63,22.13,10.1,-.033)
view('Beauty',-66.2,17.234,-64.67,12.01,10.1,-.057)
view('Choc',-70.22,17.817,-73.49,12.061,10.1,-.03)
view('Time',-55,18.722,-56.78,11.141,10.1,-.042)
view('Cafe',-53.66,16.442,-56.781,21.195,10.1,-.041)
view('Travel',-44,16.279,-49.68,12.394,10.1,-.019)
const select=process.argv[4]?.split(',')||['JewelDoors','Arrivals','Return']
const hours=(process.argv[5]||'13.12,20.33').split(',').map(Number)
const metrics=[]
const {start,close,shot,page,key:press,out,errors}=await fieldSurvey('commuters')
try{
 await start()
 for(const alias of select){
    const [key,duration='0']=alias.split('~')
    const cam=presets.find(q=>q.name===key)
    assert(cam,key)
    for(const hour of hours){
       const name=alias.replaceAll(/[~.]/g,'-')+(hour>19?'Night':'Day')
       await page.evaluate(({cam,hour,t})=>{
           const {g}=qa,[x,y,z]=cam.p
           if(!g.arrive({x,z,y,raw:true,yaw:cam.yaw,pitch:cam.pitch,name:'T3'}))throw Error('Cannot reach the diagnostic start')
           g.save.firstPerson=cam.firstPerson
           g.sg.weather.set({hour,mode:'clear',rate:0});g.city.graphics.update(true)
           g.yaw=cam.yaw;g.pitch=cam.pitch;g.lastLook=g.t
           qa.clear();qa.advance(45+Math.round(+t*60))
       },{cam,hour,t:duration})
       if(key.startsWith('Ask')){
          const s=await shot(name+'Prompt')
          assert.match(s.near,/问路/)
          await press('e',17)
       }
       await shot(name)
       const m=await page.evaluate(async({name,src})=>{
          const {g}=qa
          let img=new Image;img.src='data:image/png;base64,'+src;await img.decode()
          const c=document.createElement('canvas')
          c.width=img.width;c.height=img.height
          const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0)
          function val(x,y,w,h){
             const k=img.width/1704
             const bytes=ctx.getImageData(x*k,y*k,w*k,h*k).data
             let v=[];for(let i=0;i<bytes.length;i+=4)v.push(.2126*bytes[i]+.7152*bytes[i+1]+.0722*bytes[i+2])
             v.sort((a,b)=>a-b);return [v.length*.25,v.length*.5,v.length*.75].map(n=>+v[n|0].toFixed(1))
          }
          const info=g.renderer.info.render
          return {name,pants:val(678,613,19,94),stone:val(770,673,44,83),head:val(692,303,50,37),calls:info.calls,tris:info.triangles}
       },{name,src:read(out+'/'+name+'.png').toString('base64')})
       metrics.push(m);console.log(JSON.stringify(m))
    }
 }
 assert.deepEqual(errors,[])
}finally{
 write(out+'/meter.json',JSON.stringify(metrics,null,1))
 await close()
}
