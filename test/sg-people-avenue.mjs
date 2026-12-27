/* global arrivals */
// Full scene survey of the canopy, actual foot traffic, station flow,
// the day to evening transition, and the near-camera shopping bags.
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
export async function avenue(page,shot,out,mode){
 const enter=(x,z,hour=14.35)=>page.evaluate(({x,z,hour})=>{
    const {g,hud}=qa
    qa.clear();g.arrive({x,z,y:2.123,yaw:.531,pitch:-.051,raw:true})
    g.sg.weather.set({hour,mode:'clear',rate:0});g.city.graphics.update(true)
    qa.advance(12)
    hud.hidden=true
    window.arrivals=g.city.people.avenue
    return {position:g.p.toArray(),near:g.near()?.text,all:arrivals.guests.length,shown:arrivals.visible.length,night:g.sg.weather.night}
 },{x,z,hour})
 console.log(await enter(-2957.096,-2080.911))
 const report=await page.evaluate(()=>{
   const {g}=qa,sg=g.sg
   function test(x,z,r=.374){
      const y=sg.ground(x,z,2.437),q={x,z}
      const hit=sg.push(q,y,r,1.81,.319)
      return {x,y,z,hit,range:Math.hypot(q.x-x,q.z-z)}
   }
   const paths=[...new Set(arrivals.walkers.map(w=>w.route))]
   const survey=paths.map((p,lane)=>{
       const data=[]
       for(const shift of [0,-.395,.395,-.636,.636]){
          let last,lo=1000,hi=-1000
          const hits=[],steps=[]
          for(let s=0;s<p.length;s+=.1){
             const {x,z}=p.at(s,shift,{})
             const q=test(x,z)
             lo=Math.min(lo,q.y);hi=Math.max(hi,q.y)
             if(q.hit||Math.abs(q.y-2.124)>.178){
                if(hits.length&&hits.at(-1).b+.118>s)hits.at(-1).b=s
                else hits.push({a:s,b:s,q})
             }
             if(last&&Math.abs(last.y-q.y)>.041)steps.push([s,last.y,q.y])
             last=q
          }
          data.push({lane,shift,hits,lo,hi,steps})
       }
       return data
   }).flat()
   const contacts=arrivals.guests.map((w,i)=>({i,style:w.style,...test(w.x,w.z)}))
   return {survey,contacts}
 })
 write(out+'/survey.json',JSON.stringify(report,null,2))
 for(const q of report.survey)console.log(q.lane,q.shift,q.lo.toFixed(2),q.hi.toFixed(2),q.hits.slice(0,8).map(({a,b})=>a.toFixed(1)+'..'+b.toFixed(1)).join(' '))
 console.log('bad',report.contacts.filter(q=>q.hit))
 async function view(name,e,t,fov=45){
    await page.evaluate(([e,t,fov])=>{
       const {g}=qa,c=g.camera
       c.position.fromArray(e);c.lookAt(...t);c.fov=fov;c.near=.061
       c.updateProjectionMatrix();c.updateMatrixWorld();g.hero.visible=false
    },[e,t,fov])
    await shot(name)
 }
 async function focus(name,i,eye,aim=[0,1.04,0],fov=45){
   const pos=await page.evaluate(([i,eye,aim])=>{
      const w=arrivals.guests[i],s=Math.sin(w.yaw),c=Math.cos(w.yaw)
      const world=([x,y,z])=>[w.x+x*c-z*s,w.y+y,w.z+x*s+z*c]
      return [world(eye),world(aim)]
   },[i,eye,aim])
   await view(name,...pos,fov)
 }
 await view('entrance',[-2975.84,3.772,-2087.029],[-2958.539,3.359,-2076.916])
 await view('portico',[-2964.176,3.711,-2068.138],[-2954.143,3.466,-2084.308])
 await view('canopy',[-2961.112,3.643,-2073.068],[-2942.328,4.372,-2096.348])
 await view('dining',[-2946.381,3.62,-2097.821],[-2933.652,3.419,-2121.623])
 await focus('hat',0,[-1.784,1.349,-2.036],[0,.976,0],43)
 await focus('bag',0,[-.978,.941,-.534],[-.282,.662,0],37)
 await focus('apparel',18,[-1.735,1.193,-2.116],[0,.921,0],46)
 await focus('chat',21,[-2.837,1.512,-.576],[0,1.22,-.461],45)
 await enter(-2917.9,-2143.215)
 await view('tower',[-2916.108,3.759,-2148.081],[-2902.238,4.516,-2171.888])
 await focus('meeting',23,[-2.715,1.481,-.512],[0,1.208,-.437],46)
 await enter(-2875.67,-2207.91)
 await view('bend',[-2875.61,3.781,-2209.06],[-2850.22,4.123,-2235.41])
 await focus('exit',25,[-2.864,1.471,-.512],[0,1.187,-.617],44)
 const dusk=await enter(-2957.096,-2080.911,20.78)
 console.log('dusk',dusk)
 await view('dusk',[-2964.176,3.711,-2068.138],[-2954.143,3.466,-2084.308])
 await focus('evening',21,[-2.837,1.512,-.576],[0,1.22,-.461],45)
 const late=await enter(-2957.096,-2080.911,1.716)
 await view('midnight',[-2964.176,3.711,-2068.138],[-2954.143,3.466,-2084.308])
 console.log('late',late)
 await enter(-2957.096,-2080.911)
 const motion=await page.evaluate(n=>{
   const {g}=qa,sg=g.sg
   g.p.x=-2968;g.p.z=-2104
   const crew=arrivals.guests,watch=arrivals.walkers.map(x=>({d:0,max:0,wait:0,rest:0,hi:0,contact:0,turns:0})),before=arrivals.walkers.map(w=>[w.x,w.z,w.flip])
   let worst={d:Infinity},clashes=0
   for(let f=0;f<n;f++){
      const dt=1/25
      g.t+=dt
      g.city.people(dt)
      for(const [i,w] of arrivals.walkers.entries()){
         const r=watch[i],a=before[i],d=Math.hypot(w.x-a[0],w.z-a[1])
         a[0]=w.x;a[1]=w.z
         if(w.flip!==a[2]){r.turns++;a[2]=w.flip}
         r.d+=d;r.max=Math.max(r.max,d/dt)
         if(d>.003)r.rest=0
         else r.rest+=dt
         r.wait=Math.max(r.wait,r.rest)
         const q={x:w.x,z:w.z}
         if(sg.push(q,w.y,.315,1.81,.319))r.contact++
         r.hi=Math.max(r.hi,Math.abs(w.y-sg.ground(w.x,w.z,2.437)))
         for(let j=i+1;j<crew.length;j++){
            const gap=Math.hypot(w.x-crew[j].x,w.z-crew[j].z)
            if(gap<worst.d)worst={i,j,f,d:gap,a:[w.x,w.z],b:[crew[j].x,crew[j].z]}
            if(gap<.471)clashes++
         }
      }
   }
   return {watch,worst,clashes}
 },mode==='avenueQuick'?1500:7320)
 write(out+'/motion.json',JSON.stringify(motion,null,2))
 console.log(motion.worst,motion.clashes)
 console.log('stopped',motion.watch.map((q,i)=>[i,+q.wait.toFixed(1),q.contact,+q.d.toFixed(1),q.turns]).filter(q=>q[1]>3.1||q[2]>0))
 assert.ok(late.shown<dusk.shown)
 if(mode==='avenue'){
    assert.ok(report.contacts.every(q=>!q.hit))
    assert.equal(motion.clashes,0)
    assert.ok(motion.watch.every(q=>q.hi<.011&&!q.contact&&q.wait<5.14))
 }
}
