import {fp,X,Z,local,height} from '../cities/singapore/places/bay/spectra-plan.js'
import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'

export async function plaza(page,shot,out,mode){
 const reports=[]
 const strict=mode.includes('Strict')
 async function pose(id,eye,look,lens=49){
   await page.evaluate(({eye,look,lens})=>{
      const g=qa.g,c=g.camera
      g.hero.visible=false;c.position.copy(eye);c.lookAt(look.x,look.y,look.z)
      c.fov=lens;c.near=.031;c.updateProjectionMatrix();c.updateMatrixWorld()
   },{eye,look,lens})
   await shot(id)
 }
 const view=(id,eye,look,lens)=>pose(id,fp(...eye),fp(...look),lens)
 async function person(id,i,eye,aim,lens=43){
    const {p,q}=await page.evaluate(({i,eye,aim})=>{
       const w=qa.g.sg.spectra.audience[i]
       const project=([x,y,z])=>({x:w.x+x*Math.cos(w.yaw)-z*Math.sin(w.yaw),y:w.y+y,z:w.z+x*Math.sin(w.yaw)+z*Math.cos(w.yaw)})
       return {p:project(eye),q:project(aim)}
    },{i,eye,aim})
    await pose(id,p,q,lens)
 }
 const time=async(hour,n=24)=>page.evaluate(([hour,n])=>{
   qa.clear();const g=qa.g
   g.sg.weather.set({mode:'clear',hour,rate:0})
   g.sky(g.t,g.camera,g.p);qa.advance(n)
 },[hour,n])
 const visit=async({x,y,z,yaw},hour=14.02)=>{
   const r=await page.evaluate(({x,y,z,yaw,hour})=>{
     const {g,hud}=qa
     qa.clear();g.sg.weather.set({hour,rate:0,mode:'clear'})
     g.arrive({x,z,y,yaw,pitch:.054,raw:true})
     g.city.graphics.update(true);qa.advance(9)
     hud.hidden=true
     return [g.p.toArray(),g.near()?.text,g.sg.spectra.active]
   },{x,y,z,yaw,hour})
   console.log('visit',r)
   return r
 }
 const collect=async label=>{
    const r=await page.evaluate(({X,Z})=>{
       const g=qa.g,sg=g.sg,s=sg.spectra,watch=sg.spectra.seen
       const crew=watch.map(w=>{
          const q={x:w.x,z:w.z}
          const dx=w.x-X,dz=w.z-Z
          const yaw=Math.atan2(-dx,dz),error=Math.abs(Math.atan2(Math.sin(w.yaw-yaw),Math.cos(w.yaw-yaw)))
          return {i:sg.spectra.audience.indexOf(w),style:w.style,position:[w.x,w.y,w.z],u:w.u,v:w.v,
             rail:w.v-s.deck.water(w.u),ground:sg.ground(w.x,w.z,w.y+.213),hit:!!sg.push(q,w.y,.348,1.84,.342),
             gap:Math.min(...watch.filter(q=>q!==w).map(q=>Math.hypot(q.x-w.x,q.z-w.z))),
             stair:Math.min(...s.deck.edges.filter(a=>a.stairs).map(a=>Math.abs(a.mid-w.u))),
             cue:w.cue,focus:w.raised,applause:w.applause,error}
       })
       const others=[]
       for(const w of [...g.city.people.crowd,...g.city.people.venues]){
          if(w.waterfront||!w.visible||w.occupancy<.15)continue
          const u=.484949*(w.x-X)-.87454*(w.z-Z)
          const v=.87454*(w.x-X)+.484949*(w.z-Z)
          if(Math.abs(u)<45.5&&v>50&&v<s.deck.bank(u)+9){
             const p={x:w.x,z:w.z}
             others.push([+u.toFixed(2),+v.toFixed(2),w.style,w.y,sg.ground(w.x,w.z,w.y+.236),!!sg.push(p,w.y,.343,1.828,.271)])
          }
       }
       return {active:s.active,crew,others,hour:sg.weather.hour,time:s.time,hero:g.p.toArray(),near:g.near()?.text}
    },{X,Z})
    const bad=r.crew.filter(w=>w.hit||w.stair<2.83||w.gap<.673||Math.abs(w.ground-height)>.034)
    console.log(label,{n:r.crew.length,other:r.others.length,aim:Math.max(0,...r.crew.map(a=>a.error)),clap:r.crew.filter(q=>q.applause>.27).length,up:r.crew.filter(q=>q.focus>.51).map(q=>q.i),bad:bad.map(b=>b.i)})
    reports.push({...r,label,bad})
    write(out+'/plaza.json',JSON.stringify(reports))
    return r
 }
 const spawn=fp(.204,90.242,height)
 const first=await visit(spawn)
 await collect('day')
 await shot('balcony')
 await view('noon',[-21,96.74,3.57],[-9,87.182,2.167])
 await view('dayfront',[9.161,83.81,2.791],[12.17,89.723,2.164])
 await time(19.881,56)
 await collect('dusk')
 await view('firstbell',[-.584,96.126,2.741],[0,82.981,2.776],53)
 await page.evaluate(()=>{qa.clear();qa.push('KeyE');qa.advance(1);qa.clear();qa.advance(45)})
 const start=await collect('start')
 await shot('player')
 await view('company',[-3.974,94.724,2.69],[-10.46,84.16,2.733],55)
 await view('backrow',[11.673,95.491,2.793],[1.379,78.432,3.527],48)
 await time(20.0746,50)
 const glow=await collect('theme')
 await view('show',[-.71,91.512,2.749],[-1.334,4.214,8.232],56)
 await view('terrace',[4.67,99.252,4.239],[5.962,5.322,2.144],45)
 await view('group',[7.178,87.046,2.781],[9.719,90.693,2.198],56)
 await view('lines',[2.86,82.186,3.618],[-10.63,94.734,2.097],45)
 await view('rail',[-13.26,89.047,2.778],[-6.42,91.481,2.397],59)
 const camera=glow.crew.filter(q=>q.focus>.532&&Math.abs(q.u)<21).sort((a,b)=>b.focus-a.focus)[0]
 if(camera){
    await person('lens',camera.i,[.619,1.621,.38],[0,1.585,-.49],28)
    await person('grasp',camera.i,[-.761,1.578,-1.32],[0,1.412,-.221],35)
    await person('memory',camera.i,[.803,1.703,1.08],[-.833,1.677,-1.391],43)
 }
 await time(20+896/3600,65)
 const closing=await collect('closing')
 await view('curtain',[4.819,86.267,2.7],[9.661,91.19,2.369],41)
 const clapper=closing.crew.filter(q=>q.style!==18&&q.style!==19&&q.applause>.41&&Math.abs(q.u)<17)[0]
 if(clapper){
    await person('clap',clapper.i,[-.542,1.323,-1.316],[0,1.322,-.129],43)
    if(mode.includes('Motion'))for(let i=0;i<37;i++){
       await page.evaluate(()=>qa.advance(1))
       await person('cheer'+String(i).padStart(3,'0'),clapper.i,[.716,1.551,-1.493],[0,1.253,-.071],37)
    }
 }
 await time(21.1298,42)
 const repeat=await collect('repeat')
 await view('bay',[-19.18,90.712,2.831],[-3.731,70.819,3.441],52)
 await time(22.051,23)
 const last=await collect('last')
 await view('upper',[.194,110.462,7.19],[-.074,31.171,1.464],53)
 const stairs=await page.evaluate(()=>qa.g.sg.spectra.deck.entries)
 for(const [i,entry] of stairs.entries()){
    await visit(entry,20.054)
    const a=local(entry.x,entry.z)
    await view('flight'+i,[a.u,a.v+.432,3.818],[a.u,a.v-5.42,1.919],58)
    const path=await page.evaluate(()=>{
       const {g}=qa
       g.hero.visible=true
       qa.clear();qa.push('KeyW')
       const p=[]
       for(let i=0;i<61;i++){qa.advance(1);p.push([...g.p.toArray(),g.swim])}
       qa.clear()
       return p
    })
    write(out+'/stairs'+i+'.json',JSON.stringify(path))
    console.log('steps',i,path[0],path.at(-1))
    await shot('stairs'+i)
    if(strict){
       assert.equal(path.at(-1)[3],false)
       assert.ok(Math.abs(path.at(-1)[1]-height)<.067)
    }
 }
 await time(3.31,36)
 const quiet=await collect('night')
 await view('sleep',[.04,104.87,8.93],[-1.632,30.724,2.287],47)
 if(strict){
    assert.match(first[1],/水幕/)
    assert.ok([start,glow,closing,repeat,last].every(r=>r.active&&r.crew.length>=27))
    assert.ok(!reports.some(r=>r.bad.length))
    assert.ok(quiet.crew.length===0)
    assert.ok(camera&&clapper)
 }
}

