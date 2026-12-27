import {gameURL} from './game-url.mjs'
// Repeated exposures of the same waterfall at different release times.
// Fixed at an actual public viewing position. No replacement of materials,
// no hidden actors, no movement synthesised between the recorded frames.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='early',W='1440',N='83',modes='day,night,lip,below,rail,aisle']=process.argv.slice(2)
const root='test/output/sg-rain/'+tag+'/'
mkdirSync(root,{recursive:true})
const cameras={
 bloom:[11975.957,4.18,-9386.671,.40362,.36,20.013,14.812],
 petal:[11981.361,4.18,-9399.325,.40362,.496,21.041,1.216],
 day:[11975.957,4.18,-9386.671,.40362,.36,11.35,6.497],
 night:[11975.957,4.18,-9386.671,.40362,.36,20.374,13.139],
 lip:[11981.361,4.18,-9399.325,.40362,1.036,14.89,8.11],
 below:[11976.313,-6.22,-9406.665,1.11,.038,11.27,7.412],
 rail:[11981.361,4.18,-9399.325,.40362,.384,20.27,20.137],
 aisle:[11972.693,4.18,-9384.221,.4687,.34,17.481,16.12],
}
const report={tag,errors:[],takes:{}},browser=await launch()
const [w,h]=[+W,Math.round(+W*9/16)]
try{
 const p=await browser.newPage({viewport:{width:w,height:h}})
 p.on('pageerror',e=>report.errors.push(String(e)))
 p.on('console',e=>{if(e.type()==='error'&&!e.text().includes('favicon'))report.errors.push(e.text().slice(0,711))})
 await p.goto(gameURL())
 await p.waitForSelector('#city:enabled',{timeout:92000})
 await p.evaluate(()=>qa.manual());await p.click('#city')
 for(const mode of modes.split(',')){
   const m=cameras[mode]
   const rec=report.takes[mode]={position:m,frames:0,camera:[]}
   await p.evaluate(([x,y,z,yaw,pitch,hour,t])=>{
      const {g}=qa
      qa.clear()
      g.save.firstPerson=true
      if(!qa.go(x,y,z,yaw,pitch))throw Error('Cannot reach the waterfall viewpoint')
      g.t=t;g.sg.weather.set({mode:'clear',hour,rate:0})
      g.city.graphics.update(true)
      for(let i=0;i<18;i++)qa.advance(1)
   },m)
   for(let frame=0;frame<+N;frame+=8){
      const data=await p.evaluate(({n,side})=>{
        const {g}=qa,frames=[],gl=g.renderer.getContext()
        if(side)qa.push('KeyD')
        for(let j=0;j<n;j++){
           qa.advance(1)
           frames.push({t:g.t,cam:g.camera.position.toArray(),err:gl.getError(),data:g.renderer.domElement.toDataURL('image/jpeg',.968).split(',')[1]})
        }
        return frames
      },{n:Math.min(8,+N-frame),side:mode==='aisle'})
      for(const {t,cam,err,data:jpg} of data){
         writeFileSync(root+mode+'-'+String(rec.frames).padStart(3,'0')+'.jpg',Buffer.from(jpg,'base64'))
         rec.camera.push({t,cam});rec.frames++
         assert.equal(err,0)
      }
      assert.deepEqual(report.errors,[])
   }
   console.log(mode,rec.frames,rec.camera[0].t.toFixed(3),rec.camera.at(-1).t.toFixed(3))
 }
}finally{
 writeFileSync(root+'report.json',JSON.stringify(report,null,2))
 await browser.close()
}

