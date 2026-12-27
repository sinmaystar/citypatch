/* global readers */
// Dedicated game route. Enter via lift 7, meet gallery visitors,
// approach the desk and return to the lower lobby using normal E input.
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
export async function library(page,shot,out,mode){
 const tap=key=>page.evaluate(k=>{qa.clear();qa.push(k);qa.advance(1);qa.clear()},key)
 const place=(x,y,z,yaw=.58,hour=13.3)=>page.evaluate(([x,y,z,yaw,hour])=>{
    const {g,hud}=qa
    g.sg.weather.set({mode:'clear',hour,rate:0})
    qa.clear();g.arrive({x,z,y,yaw,pitch:-.067,raw:true})
    g.city.graphics.update(true);qa.advance(5)
    hud.hidden=true
    window.readers=g.city.people.library
    return [g.p.toArray().map(x=>+x.toFixed(3)),g.near()?.text,readers.visible.length]
 },[x,y,z,yaw,hour])
 const survey=()=>page.evaluate(()=>{
    const {g}=qa,sg=g.sg
    const test=(x,y,z)=>{
       const a={x,z},height=sg.ground(x,z,y+.221)
       const hit=sg.push(a,y,.369,1.824,.316)
       return {x,y,z,height,hit,gap:Math.hypot(x-a.x,z-a.z)}
    }
    const paths=[]
    for(const [i,p] of readers.aisles.entries()){
       for(const off of i<2?[0,-.389,.389]:[0,.015,-.015]){
          const issues=[]
          let low=Infinity,high=-Infinity
          for(let s=0;s<p.length;s+=.093){
             const {x,z}=p.at(s,off,{})
             const q=test(x,p.y,z)
             low=Math.min(low,q.height);high=Math.max(high,q.height)
             if(q.hit||Math.abs(q.y-q.height)>.062){
                if(!issues.length||issues.at(-1).end<s-.1)issues.push({s:+s.toFixed(2),q})
                issues.at(-1).end=s
             }
          }
          paths.push({i,off,low,high,issues})
       }
    }
    return {paths,guests:readers.guests.map((w,i)=>({i,style:w.style,...test(w.x,w.y,w.z)}))}
 })
 async function view(id,eye,target,fov=45){
    await page.evaluate(([eye,target,fov])=>{
       const g=qa.g,c=g.camera
       g.hero.visible=false
       c.position.fromArray(eye);c.lookAt(...target);c.fov=fov;c.near=.025
       c.updateProjectionMatrix();c.updateMatrixWorld()
    },[eye,target,fov])
    await shot(id)
 }
 async function focus(id,i,eye,target=[0,1,0],lens=44){
    const pts=await page.evaluate(([i,eye,target])=>{
       const p=readers.guests[i]
       const s=Math.sin(p.yaw),c=Math.cos(p.yaw)
       const map=([x,y,z])=>[p.x+c*x-s*z,p.y+y,p.z+s*x+c*z]
       return [map(eye),map(target)]
    },[i,eye,target])
    await view(id,...pts,lens)
 }
 async function run(upper){
   const report=await page.evaluate(({upper,n})=>{
       const g=qa.g,sg=g.sg
       const who=readers.guests.filter(w=>(w.y>50)===upper),crew=who.map(w=>({x:w.x,z:w.z,total:0,max:0,rest:0,wait:0,turns:0,flip:w.flip}))
       const dt=.04
       let worst=Infinity,pair=null,hits=0,fold=0
       const p=g.p.clone()
       g.p.x=upper?-3040.7:-3086.4;g.p.z=upper?-2518:-2549
       for(let k=1;k<=n;k++){
          g.t+=dt;readers.update(dt)
          for(const [i,w] of who.entries()){
             const a=crew[i],d=Math.hypot(w.x-a.x,w.z-a.z)
             a.total+=d;a.max=Math.max(a.max,d/dt)
             a.rest=d<.001?a.rest+dt:0;a.wait=Math.max(a.wait,a.rest)
             a.turns+=+(a.flip!==w.flip)
             a.x=w.x;a.z=w.z;a.flip=w.flip
             const p={x:w.x,z:w.z}
             if(sg.push(p,w.y,.349,1.834,.317))hits++
             if(Math.abs(sg.ground(w.x,w.z,w.y+.203)-w.y)>.082)fold++
             for(let j=i+1;j<who.length;j++){
                const b=who[j],gap=Math.hypot(w.x-b.x,w.z-b.z)
                if(gap<worst){worst=gap;pair={i,j,k,pos:[w.x,w.z],other:[b.x,b.z]}}
             }
          }
       }
       g.p.copy(p)
       return {n,upper,hits,fold,worst,pair,crew}
   },{upper,n:mode.endsWith('Strict')?8333:3602})
   console.log('route',upper,report.hits,report.fold,report.worst,report.crew.map(r=>[Math.round(r.total),r.turns,+r.wait.toFixed(2)]))
   write(out+'/'+(upper?'upper':'entrance')+'.json',JSON.stringify(report))
   return report
 }
 console.log('arrive',await place(-3079.78,2.149,-2508.61,2.156))
 await view('concourse',[-3092.96,3.724,-2517.25],[-3062.29,4.582,-2493.55])
 await view('approach',[-3108.41,3.701,-2527.16],[-3071,4.051,-2499])
 await focus('reader',0,[-1.637,1.583,-2.278],[0,1.07,-.11],43)
 await focus('cover',0,[.491,1.141,-1.219],[0,1.126,-.324],33)
 const report=await survey()
 write(out+'/survey.json',JSON.stringify(report))
 console.log('survey',report.paths.filter(p=>p.issues.length).map(p=>[p.i,p.off,p.issues.length]),report.guests.filter(g=>g.hit||Math.abs(g.y-g.height)>.082))
 const floor=await run(false)
 const door=await place(-3039.3215,2.149,-2515.2977,-2.49559)
 console.log('at lift',door)
 await shot('L1')
 assert.match(door[1],/电梯/)
 await tap('KeyE')
 const high=await page.evaluate(()=>{qa.advance(164);return [qa.g.p.toArray(),qa.g.near()?.text,readers.visible.length]})
 console.log('landing',high)
 assert.ok(Math.abs(high[0][1]-81.92)<.09)
 await shot('L16')
 await view('window',[-3040.2,83.467,-2511.357],[-3034.609,82.996,-2499.358],54)
 await view('shelves',[-3033.522,83.479,-2503.102],[-3043.819,83.198,-2510.47],50)
 await view('frontDesk',[-3036.078,83.377,-2513.53],[-3032.538,83.19,-2515.71],49)
 await focus('brick',6,[-1.288,1.474,1.818],[0,1.297,-.783],51)
 await focus('harbour',7,[.018,1.514,2.174],[0,1.239,-1.263],53)
 await focus('model',8,[.812,1.461,2.15],[0,1.101,-1.03],54)
 await focus('bay',9,[.61,1.68,1.531],[0,1.366,-.96],54)
 await focus('page',6,[.57,1.502,.152],[.08,1.206,-.328],41)
 if(mode.includes('Motion'))for(let i=0;i<75;i++){
    await page.evaluate(()=>qa.advance(2))
    await focus('motion'+String(i).padStart(3,'0'),6,[1.594,1.46,-1.186],[0,1.294,-.058],44)
 }
 const upstairs=await run(true)
 const visitor=await place(-3034.75,81.92,-2514.541,1.012)
 console.log('near desk',visitor)
 await tap('KeyE')
 const host=await page.evaluate(()=>[readers.guests.at(-1).speak,qa.g.near()?.text]);console.log('host',host)
 await page.evaluate(()=>qa.advance(24))
 await view('welcome',[-3035.342,83.436,-2513.671],[-3033.39,83.213,-2515.669],41)
 await place(-3039.3215,81.92,-2515.2977,-2.49559)
 await tap('KeyE')
 const outPoint=await page.evaluate(()=>{qa.advance(162);return [qa.g.p.toArray(),qa.g.near()?.text]})
 console.log('out',outPoint)
 assert.ok(Math.abs(outPoint[0][1]-2.149)<.088)
 const night=await place(-3079.78,2.149,-2508.61,2.156,1.111)
 console.log('late',night)
 if(mode.endsWith('Strict')){
    assert.ok(!report.paths.some(p=>p.issues.length))
    for(const r of [floor,upstairs]){
       assert.equal(r.hits,0);assert.equal(r.fold,0);assert.ok(r.worst>.581)
       for(const q of r.crew)if(q.flip){assert.ok(q.turns>1&&q.wait<5.71);assert.ok(q.max<2)}
    }
    assert.match(visitor[1],/接待员/)
    assert.ok(host[0]>0)
    assert.equal(night[2],0)
 }
}
