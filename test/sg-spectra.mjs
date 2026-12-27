import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
const [tag='bay',W=1360,n=146]=process.argv.slice(2)
const dir='test/output/sg-spectra/'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch()
const p=await browser.newPage({viewport:{width:+W,height:Math.round(+W*9/16)}})
const report={errors:[],tag}
p.on('pageerror',e=>report.errors.push(e.message))
p.on('console',e=>{if(e.type()==='error'&&!/favicon/.test(e.text()))report.errors.push(e.text().slice(0,800))})
try{
 await p.goto(gameURL(),{timeout:95000})
 await p.waitForSelector('#city:enabled',{timeout:90000})
 await p.evaluate(()=>qa.manual());await p.click('#city')
 const result=await p.evaluate(n=>{
   const {g,step,advance,push,stop,clear}=qa
   const point=g.plugins.query('photography.destination',{id:'show'})
   const w=g.sg.weather,show=g.sg.spectra
   const shots={},states=[],frames=[]
   const photo=key=>shots[key]=g.renderer.domElement.toDataURL('image/jpeg',.947).split(',')[1]
   function tap(k,delay=1){push('Key'+k);step();stop('Key'+k);advance(delay)}
   function status(key){
      const finder=g.plugins.states.photography,{landmarks}=g.plugins.query('photography.record',{summary:true})
      const r={key,active:show.active,hour:w.hour,strength:show.strength,near:g.near()?.text,position:g.p.toArray(),
         text:finder.caption,id:finder.subject,coins:g.save.coins,score:landmarks.show?.score,gl:g.renderer.getContext().getError()}
      states.push(r);photo(key)
   }
   clear();w.set({hour:16,mode:'clear',rate:0})
   if(!g.arrive(point))throw Error('Cannot reach the bay viewpoint')
   g.city.graphics.update(true)
   advance(34);status('ready')
   tap('C',20);tap('J');status('daylight')
   tap('C',18);tap('E',6);status('wait')
   tap('C',21);tap('J');status('blue')
   const tiny=document.createElement('canvas')
   tiny.width=256;tiny.height=144
   const c=tiny.getContext('2d',{willReadFrequently:true})
   let last=null
   for(let i=0;i<n;i++){
      advance(1)
      c.drawImage(g.renderer.domElement,0,0,tiny.width,tiny.height)
      const data=c.getImageData(0,0,tiny.width,tiny.height).data
      let luma=0,d=0,out=0
      for(let j=0;j<data.length;j+=4){
         const now=data[j]*.24+data[j+1]*.65+data[j+2]*.11
         if(last){
            const diff=Math.abs(now-(last[j]*.24+last[j+1]*.65+last[j+2]*.11))
            d+=diff;if(diff>64)out++
         }
         luma+=now
      }
      frames.push({luma:luma*4/data.length,d:d*4/data.length,out,phase:show.lights.timeF.value})
      if(i%18===0||i>61&&i<69)photo('t'+String(i).padStart(3,'0'))
      last=data
   }
   for(const h of [20.06,20.12,20.18,20.23,20.24991,20.25,20.45,21.004,22.12,23.434]){
      w.set({hour:h});advance(2);status('h'+h)
   }
   tap('C',10);tap('E',12);status('tomorrow')
   return {shots,states,frames}
 },+n)
 const {shots,states,frames}=result
 for(const [k,d] of Object.entries(shots))writeFileSync(dir+k+'.jpg',Buffer.from(d,'base64'))
 const {errors}=report
 Object.assign(report,{states,frames,maxDiff:Math.max(...frames.map(q=>q.d)),maxPixels:Math.max(...frames.map(q=>q.out))})
 for(const {key,hour,near,id,score,coins,gl} of states)console.log(key,hour,near||id||'-',score||'-',coins,gl)
 console.log('frame pair maxima',report.maxDiff,report.maxPixels)
 assert.deepEqual(errors,[])
 assert.ok(states[0].near?.includes('20'))
 assert.equal(states[1].score,undefined)
 assert.ok(states[2].hour>=20&&states[2].hour<20.04)
 assert.ok(states[3].id==='show'&&states[3].score>=70&&states[3].coins-states[1].coins===90)
 for(const q of states){
   assert.equal(q.gl,0)
   const hour=Math.floor(q.hour)
   assert.equal(q.active,hour>=20&&hour<=22&&q.hour-hour<.25)
   if(!q.active)assert.notEqual(q.id,'show')
 }
 assert.ok(states.at(-1).hour<20.04&&states.at(-1).active)
 assert.ok(report.maxDiff<8)
 assert.ok(frames.at(-1).phase-frames[0].phase>(n-2)/60)
}finally{
 await browser.close()
 writeFileSync(dir+'report.json',JSON.stringify(report,null,2))
}
