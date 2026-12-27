import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const [folder='quick',width='1024',...which]=process.argv.slice(2)
const w=Number(width),h=Math.round(w*9/16),out='test/output/sg-'+folder
mkdirSync(out,{recursive:true})
const browser=await launch()
const page=await browser.newPage({viewport:{width:w,height:h}})
const errors=[]
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&m.text().includes('GL_')){errors.push(m.text().slice(0,950));if(errors.length<5)console.log(errors.at(-1))}})
page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack.slice(0,830))})
const snap=async n=>{
 const result=await page.evaluate(()=>{
  const {g,render,hud}=qa
  render()
  const src=g.renderer.domElement,frame=document.createElement('canvas')
  frame.width=src.width;frame.height=src.height
  const c=frame.getContext('2d');c.drawImage(src,0,0)
  c.drawImage(document.getElementById('hud'),0,0,src.width,src.height)
  return [frame.toDataURL('image/png').split(',')[1],{w:src.width,h:src.height,gl:g.renderer.getContext().getError(),calls:g.renderer.info.render.calls,tri:g.renderer.info.render.triangles,geo:g.renderer.info.memory.geometries,tx:g.renderer.info.memory.textures,at:g.p.toArray(),yaw:g.yaw,activity:g.plugins.id,near:g.near()?.text}]
 })
 writeFileSync(out+'/'+n+'.png',Buffer.from(result[0],'base64'))
 console.log(n,JSON.stringify(result[1]))
}
const spots={
 ng:[-3235.94,-1606.81,-1.055,0.111,3.11],
 ng2:[-3323.93,-1696.93,-0.746,0.302,2.19],
 ng3:[-3335.18,-1610.2,-1.371,0.266,3.805],
 ng4:[-3353.81,-1656.4,-1.35,0.272,2.16],
 ng5:[-3339.68,-1438.02,-0.24,-0.496,144],
 ng6:[-3378.38,-1659.87,-1.055,0.397,2.186],
 ng7:[-3331.71,-1711.2,-1.055,0.303],
 ng8:[-3345.47,-1719,-1.053,0.083,6.227],
 ng9:[-3273.36,-1670.56,-2.611,0.194,2.198],
 vt:[-3313.92,-1427.65,-.968,.275,2.173],vt2:[-3325.08,-1434.91,-.968,.326,2.31],
 vt3:[-3343.23,-1462.51,-.909,.168,2.137],vt4:[-3372.49,-1467.6,-.968,.193,2.18],
 vt5:[-3450.97,-1314.3,.449,-.366,93],vt6:[-3343,-1477,-1.076,.468,22.633],
 god:[-4167.57,-693.43,-.931,.12,2.29],god2:[-4167.68,-692.36,-.517,.13,2.289],court:[-4177.36,-700.38,-1.27,.086,2.165],
 tooth:[-4152,-690,-1.073,.349,2.76],tooth2:[-4164.15,-695.89,-1.069,.251,2.09],tooth3:[-4230,-684,.73,.274,2.25],
 tooth4:[-4121,-624,-.71,-.342,62],tooth5:[-4178.65,-704.14,-1.023,.069,2.17],
 boatQuay:[-3485,-1334,3.11,.213,3],civic:[-3368,-1421,-.241,.25,2.33],
 skyline:[-2639,-1219,-1.97,.136,6.1],bank:[-3211,-1469,-2.69,.146,21],bank2:[-2984,-1511,-2.39,.115,7],
 river:[-3757,-1408,2.11,.136,36],district:[-3127,-1819,-2.92,-.294,260],capita:[-3729,-856,1.05,.133,124],

 waterA:[-3053,-1295,1.793,-.137,1.034],waterB:[-3060,-1315,1.76,-.036,2.121],waterC:[6835,-3280,-.377,-.086,2.26],waterD:[-2678,-1201,-2.405,-.148,1.088],
 quay:[856.5,897.6,.036,-.12],wharf:[921,953,-.579,-.449,78],apron:[870,901,-.4,.046,2.25],bay1:[903,791,1.13,.112,2.25],
 bag:[-4205.81,-937.442,.238,-.18,2.12],corner:[-4185,-927,2.85,.271,2.112],dine:[-4199,-930.1,3.04,.006,2.129],
 streetC:[-4193.05,-929.6,2.094,.026,2.121],streetD:[-4247,-956,-1.15,.047,2.142],streetE:[-4121,-889,1.6,.045,2.132],mrt:[-4245,-957,2.096,.11,2.12],stall:[-4181,-924,-.65,.102,2.14],
 hotel:[-3116,-1244,-1.63,.192,5.87],hotel2:[-3336,-1331,2.29,.087,38],
 hotel3:[-3238,-1143,.46,.31,4.7],hotel4:[-3115,-1398,-2.58,-.426,117],
 hotel5:[-3081,-1308,-1.23,.14],
 streetA:[-4218,-945,2.09,.101,2.12],streetB:[-4165,-914,-1.054,.13,2.12],pagoda:[-4230,-952,2.08,.07],smith:[-4259,-836,2.076,.062],temple:[-4140,-831,-1.04,.066],hotel6:[-3241,-1148,.63,.288,2.3],
 bay:[-3074,-1295,2.04,.016],shoppes:[-2660,-867,-1.71,.11],merlion:[-3081,-1303,1.61,.043],
 walk:[-3092,-1299,2.1,-.098],avenue:[-2524,-816,.58,-.06],
 chinatown:[-4193,-930,2.08,.082],changi:[11998,-9308,-.02,.15],
 orchard:[-5889,-3207,1.97,.04],pier:[6703,-3349,2.41,-.04],
 dairy:[-11792.125,-9023.375,.128,.096],summit:[-11751,-8807.57,-1.435,-.105],hdb:[-3741,-6971,.81,.268],hdbRear:[-3728,-7018,-2.906,.365],
 trail:[-11967,-8759,.27,-.065],park:[-2035,-770,1.68,.21],helix:[-2392,-1402,-2.91,.02],
 aerial:[-3414,-1865,.91,-.41,358],east:[-1303,-485,-1.21,-.3,413],cbd:[-2315,-1339,-1.98,-.19,281],
 high:[-1004,-2453,-2.04,-.61,965],jetty:[-3064,-1292,1.58,-.21],
}
const want=n=>!which.length||which.includes(n)
try{
 const begin=Date.now()
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:60000})
 await page.evaluate(()=>qa.manual())
 console.log('boot ms',Date.now()-begin)
 if(want('title'))await page.screenshot({path:out+'/title.png'})
 await page.click('#city')
 if(want('spawn'))await snap('spawn')
 if(want('ride')){
   await page.keyboard.press('KeyE');await page.evaluate(()=>qa.advance())
   await page.keyboard.down('KeyW');await page.evaluate(()=>qa.advance(40));await page.keyboard.up('KeyW')
   await snap('ride')
 }
 for(const [name,spot] of Object.entries(spots)){
  if(!want(name))continue
  await page.evaluate(([x,z,yaw,pitch,y])=>{
    const {g}=qa;qa.clear()
    g.arrive({x,z,yaw,pitch,y,raw:true})
    g.city.graphics.update(true)
    qa.hud.hidden=true
    if(y){qa.push('KeyC');qa.step();qa.stop('KeyC')}
    qa.advance(2)
    g.sky(g.t,g.camera,g.p)
    qa.render()
  },spot)
  await snap(name)
 }
 if(want('fish')){
  await page.evaluate(()=>{
   const {g}=qa
   const site=g.plugins.destinations.find(q=>q.id==='plugin-fishing:bedok-jetty')
   if(!site)throw Error('Missing Bedok fishing site')
   g.arrive(site);qa.advance(30)
  })
  await page.keyboard.press('Digit5');await page.evaluate(()=>qa.advance(2))
  await page.keyboard.press('KeyE')
  await page.evaluate(()=>{
   for(let i=0;i<900;i++){
     qa.step()
     if(qa.g.plugins.states.fishing.stage==='bite'){qa.render();return}
   }
   throw Error('No bite at Bedok: '+JSON.stringify(qa.g.plugins.states.fishing))
  });await snap('fish')
 }
 console.log('errors',errors.length);if(errors.length)process.exitCode=1
}finally{await browser.close()}
