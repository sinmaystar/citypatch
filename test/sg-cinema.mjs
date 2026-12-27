import {gameURL} from './game-url.mjs'
// A day on the island through the playable camera. The cuts change
// location/time. Within a cut only live controls and normal game ticks
// move the camera. Each output frame is a real, full-resolution exposure.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {views,options} from './sg-views.mjs'
import {transfer,onSite,apmInfo} from './support/airport-diagnostic.js'
const [tag='test',w='864',sample='15',include='all']=process.argv.slice(2)
const width=+w,height=Math.round(width*9/16),interval=+sample
const dir='test/output/sg-cinema/'+tag+'/'
mkdirSync(dir,{recursive:true})
const choices=[
 // id, location, weather, # frames at 30 fps, movement, pan/tilt total
 ['quay','lion','sun',108,'pan',.203,-.073],
 ['links','t1','day',92,'walk',0,0],
 ['tram','t3','day',177,'tram',0,0],
 ['fall','jfloor','day',165,'pan',.032,-.292],
 ['return','jdown','day',106,'slide',0,.011],
 ['hall','cnave','day',104,'dolly',-.012,-.247],
 ['civic','clock','sun',102,'pan',.196,-.067],
 ['street','cecil','noon',156,'pan',.128,-.488],
 ['market','pagoda','sun',124,'walk',0,0],
 ['flowers','stalk','day',90,'pan',-.412,.023],
 ['mosque','gdoor','sun',110,'dolly',.02,.105],
 ['hotel','rpool','day',93,'pan',.256,.033],
 ['rib','waves','sun',132,'walk',0,0],
 ['bridge','palview','sun',102,'pan',.171,-.051],
 ['harbour','jetty','warm',82,'pan',.263,.012],
 ['sands','sands','blue',143,'pan',.303,.063],
 ['concert','show','show',157,'pan',-.248,.033],
 ['orchid','jforest','orchid',159,'pan',.092,.249],
]
const stats={tag,width,height,interval,errors:[],takes:[]}
const browser=await launch()
const p=await browser.newPage({viewport:{width,height}})
p.on('pageerror',e=>stats.errors.push(e.message))
p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))stats.errors.push(e.text().slice(-375))})
try{
 await p.goto(gameURL())
 await p.waitForSelector('#city:enabled',{timeout:99000})
 await p.evaluate(()=>qa.manual())
 await p.click('#city')
 for(const [id,key,condition,n,kind,yaw,tilt] of choices){
   if(include!=='all'&&!include.split(',').includes(id))continue
   const candidate=views[key]
   const start=kind==='tram'?onSite(transfer[0].x,transfer[0].y,transfer[0].z):null
   const cfg={key,id,kind,yaw,tilt,n,start,entry:candidate,weather:options[condition],width,height,apmInfo}
   const from=await p.evaluate(cfg=>{
      const {g,hud,step,push,stop,advance,go,clear}=qa
      clear();hud.hidden=true
      const {key,id,kind,yaw,tilt,n,start,entry,weather:[hour,mode],width,height,apmInfo}=cfg
      const pose=start?{...start,yaw:.40362-Math.PI/2,pitch:.04}:entry?
       {x:entry[0],z:entry[1],yaw:entry[2],pitch:entry[3],y:entry[4]}:
       {...g.plugins.query('photography.destination',{id:key})}
      if(kind==='walk')pose.pitch=-.126
      if(id==='fall')pose.pitch=.493
      if(id==='street')pose.pitch=.274
      if(id==='return'){pose.x-=.611;pose.z-=1.201}
      if(id==='orchid')pose.pitch=.322
      if(id==='concert')pose.pitch=.088
      if(id==='mosque'){pose.x-=.81;pose.z+=.711}
      if(id==='bridge'){pose.x-=.08;pose.z+=.025}
      const central=pose.yaw,pitch=pose.pitch
      pose.yaw-=yaw*.5;pose.pitch-=tilt*.5
      g.arrive({...pose,raw:true,casual:true})
      go(g.p.x,g.p.y,g.p.z,pose.yaw,pose.pitch)
      g.sg.weather.set({hour,mode,rate:0})
      g.renderer.setPixelRatio(1);g.renderer.setSize(width,height,false)
      g.city.graphics.update(true);g.sky(g.t,g.camera,g.p)
      advance(34)
      const tap=k=>{push(k);step();stop(k)}
      if(!start&&kind!=='walk')tap('KeyC')
      if(start){
        tap('KeyE')
        const ride=()=>g.plugins.states.skytrain
        for(let i=0;i<7500;i++){
          const q=ride()
          if(!q)throw Error('Skytrain boarding did not begin')
          if(Math.abs(q.distance+q.sign*apmInfo.spacing-apmInfo.center)<24.6)break
          step()
          if(i%41===0)qa.render()
        }
      }
      if(['walk','dolly','slide'].includes(kind)){
        if(!g.strolling)tap('KeyT')
        push(kind==='slide'?'KeyD':'KeyW');advance(19)
      }
      for(let i=0;i<10;i++)advance(2)
      window.roll=(frame)=>{
         for(let i=0;i<2;i++){
            const t=Math.min(1,(frame+(i+1)*.5)/n)
            const s=.19*t+.81*t*t*(3-2*t)-.5
            if(!start){g.yaw=central+yaw*s;g.pitch=pitch+tilt*s}
            step()
         }
      }
      return {p:g.p.toArray(),time:g.t,hour:g.sg.weather.hour,yaw:g.yaw,pitch:g.pitch}
   },cfg)
   const record={id,key,n,kind,condition,from,frames:[]}
   stats.takes.push(record)
   const size=interval===1?5:interval*4
   for(let j=0;j<n;j+=size){
      const results=await p.evaluate(([lo,hi,interval,n])=>{
         const {g,render}=qa,gl=g.renderer.getContext(),a=[]
         for(let i=lo;i<hi;i++){
            window.roll(i)
            if(i%interval&&i!==n-1)continue
            render()
            const data=g.renderer.domElement.toDataURL('image/jpeg',.971)
            const people=g.city.people,eye=g.camera.position
            const cast=[people.crowd,people.venues,people.market].flatMap((arr,j)=>arr.filter(p=>p.visible&&Math.hypot(p.x-eye.x,p.z-eye.z)<3).map(p=>[j,p.activity,p.style,p.identity,p.x,p.y,p.z,p.yaw,p.occlusion,p.cast,p.occupancy,p.speed,p.avoid]))
            a.push({i,t:g.t,cast,pos:g.p.toArray(),near:g.camera.near,eye:g.camera.position.toArray(),q:g.camera.quaternion.toArray(),gl:gl.getError(),data:data.split(',')[1]})
         }
         return a
      },[j,Math.min(n,j+size),interval,n])
      for(const {data,...q} of results){
        assert.equal(q.gl,0)
        writeFileSync(dir+id+'-'+String(q.i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
        record.frames.push(q)
      }
   }
   const to=record.frames.at(-1).pos
   console.log(id,n,'moved',Math.hypot(...to.map((x,i)=>x-from.p[i])).toFixed(2),stats.errors.length)
   writeFileSync(dir+'report.json',JSON.stringify(stats))
 }
 assert.deepEqual(stats.errors,[])
}finally{await browser.close()}

