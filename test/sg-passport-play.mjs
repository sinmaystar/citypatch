import {mazePoints} from './support/airport-diagnostic.js'
// Discrete actions use browser key events. The 60 Hz feedback loops use the
// same input handlers (qa.push, qa.stop and qa.look) as keyboard and mouse.
import assert from 'node:assert/strict'
import {solve,steps} from '../plugins/canopy/board.js'
import boards from '../cities/singapore/art/sg-resort/finger-maze.json' with {type:'json'}
import {saveKey} from '../src/engine/progress.js'
import {infinity} from '../cities/singapore/activities/swim/pool-sites.js'
import {ride} from './sg-passport-road.mjs'
import {traverse} from './road/commute.mjs'
export {traverse} from './road/commute.mjs'

const showPrompts={
 show:/^(?:20|21|22) 时看水幕$/,
 orchid:/^(?:19:30|20:00|21:00|22:00) 看雨漩涡灯光秀$/
}

async function photo({p,s,press,snap}){
 const show=showPrompts[s.key]
 if(show){
    assert.match((await p.evaluate(()=>qa.g.near()?.text))||'',show)
    await press('e',47)
 }
 await press('c',38)
 const frame=await p.evaluate(()=>{
    const {g}=qa,v=g.plugins.states.photography
    return {active:v.active,framed:v.framed,place:v.subject,hour:g.sg.weather.hour,
      status:document.querySelector('#play-status').textContent}
 })
 assert.ok(frame.active&&frame.framed,JSON.stringify(frame))
 assert.equal(frame.place,s.photo,JSON.stringify(frame))
 await press('j',1)
 const shot=await p.evaluate(id=>{
    const {g}=qa
    return {score:g.plugins.query('photography.record',{summary:true}).landmarks[id]?.score,
      print:g.plugins.states.photography.caption}
 },s.photo)
 assert.ok(shot.score>0,JSON.stringify(shot))
 await press('c',25)
 if(show)await snap()
 return {...frame,...shot}
}
async function train({p,press,snap,stayAboard}){
 await press('e',58)
 assert.ok(await p.evaluate(()=>qa.g.plugins.id==='skytrain'))
 await press('q',64);await press('q',3)
 const result=await p.evaluate(()=>{
   const {g}=qa
   const distance=()=>g.plugins.query('journal.record').distances.skytrain??0
   for(let i=0;i<650&&g.plugins.id==='skytrain'&&distance()<40;i++)qa.step()
   qa.render()
   return {distance:distance(),phase:g.plugins.states.skytrain?.stage,xyz:g.p.toArray()}
 })
 assert.equal(result.distance,40)
 await snap()
 if(stayAboard)return result
 await press('e',134)
 assert.notEqual(await p.evaluate(()=>qa.g.plugins.id),'skytrain')
 return result
}
async function fly({p,touch,press,snap}){
 await press('e',9);await press('q',279)
 assert.ok(await p.evaluate(()=>qa.g.plugins.id==='wheel'))
 if(touch){
   await press('q',22);await press('q',21);await press('q',421)
 }else for(let i=0;i<4;i++)await press('ArrowRight',116)
 const result=await p.evaluate(()=>({height:qa.g.p.y,phase:qa.g.plugins.states.wheel?.stage}))
 assert.ok(result.height>60)
 await snap()
 await press('e',61)
 return result
}
async function tea({p,touch,press,snap}){
 await press('e',33)
 await (touch?touch.down('j'):p.keyboard.down('j'))
 const held=await p.evaluate(()=>{
   let t=0
   while(t++<240){
      const {volume,falling}=qa.g.plugins.states.tea
      if(volume+falling>=.803)break
      qa.step()
   }
   qa.render();return t
 })
 await (touch?touch.up():p.keyboard.up('j'))
 await p.evaluate(()=>qa.advance(92))
 await snap()
 await press('Space',174)
 const result=await p.evaluate(()=>{
   const {phase,volume,waste,score,won}=qa.g.plugins.states.tea
   return {phase,volume,waste,score,won}
 })
 assert.ok(result.score>=90&&result.phase==='finish',JSON.stringify(result))
 await press('e',32)
 return {...result,held}
}
async function market({p,s,press,snap}){
 const id=({milk:'bar',gift:'gift',print:'press'})[s.key]
 await press('e',55)
 const info=()=>p.evaluate(()=>qa.g.plugins.states['print-shop'])
 const start=await info()
 assert.equal(start.id,id)
 if(id==='gift'){
   await press('Space',31)
   for(const [i,n] of [[0,2,1],[1,0,2],[2,1,0]][start.index].entries()){
     const key=i===2?'band':'choice'
     for(let t=0;t<3&&(await info())[key]!==n;t++)await press('f',11)
     assert.equal((await info())[key],n)
     await press('Space',i===2?120:38)
   }
 }else if(id==='press'){
   const gap=k=>Math.round(30*Math.PI/k)+1
   await press('Space',gap(2.467+.213*start.index))
   await press('Space',gap(2.024+.163*start.index))
   await press('Space',112)
 }else{
   const recipe=[.54,.62,.42][start.index]
   await press('Space',Math.round(recipe*60/.324))
   await press('Space',34)
   const {volume}=await info()
   await press('Space',Math.round((.914-volume)*60/.268))
   await press('Space',117)
 }
 const result=await info()
 assert.ok(result.stage==='done'&&result.score>=92,JSON.stringify(result))
 await snap();await press('e',28)
 return result
}
async function malai({p,touch,press,snap}){
 await press('e',46)
 const goal=await p.evaluate(()=>qa.g.plugins.states.garlands.goal)
 for(const color of goal){
   const idx=await p.evaluate(()=>qa.g.plugins.states.garlands.index)
   if(touch){
      for(let i=idx;i!==color;i=(i+1)%3)await press('f',3)
   }else if(color!==idx)await press(color===(idx+1)%3?'d':'a',3)
   await press('j',56)
 }
 const result=await p.evaluate(()=>{
   const {done,correct,won,row}=qa.g.plugins.states.garlands
   return {done,correct,won,row}
 })
 assert.deepEqual(result.row,goal);assert.ok(result.done&&result.correct)
 await snap();await press('e',23)
 return result
}
async function maze({p,touch,press,snap,ticks}){
 await press('e',53)
 const {path,plaques}=mazePoints
 const signs=plaques.map(q=>path.findIndex(t=>Math.hypot(t.x-q.x,t.z-q.z)<.01))
 assert.ok(signs.every(i=>i>0))
 const results=[]
 let start=1
 for(const [plaque,last] of [...signs,path.length-1].entries()){
    const route=path.slice(start,last+1).map((q,i)=>({
       x:q.x,z:q.z,cut:q.y>27.19?.146:.201,settle:q.y>27.19&&start+i<last?0:14
    }))
    const trace=await (touch?.walk||traverse)(p,route)
    const end=trace.at(-1)
    start=last+1
    if(plaque===3){
       assert.match(end.near||'',/完成/)
       await press('e',51)
       break
    }
    assert.match(end.near||'',/迷宫牌/)
    await press('e',56)
    if(plaque===0)await snap()
    const puzzle=solve(boards[plaque])
    for(let i=1;i<puzzle.length;i++){
       const direction=steps.indexOf(puzzle[i]-puzzle[i-1])
       if(touch)await touch.boardMove(direction)
       else await p.keyboard.press(['d','s','a','w'][direction])
       const pos=await p.evaluate(()=>{
          for(let i=0;i<9;i++)qa.step()
          return qa.g.plugins.states.canopy.board?.position
       })
       assert.equal(pos,puzzle[i])
    }
    await ticks(93)
    const done=await p.evaluate(()=>qa.g.plugins.states.canopy.stamps)
    assert.equal(done,plaque+1)
    results.push({plaque,near:end.near,moves:puzzle.length-1,done})
 }
 return {results,time:await p.evaluate(()=>qa.g.plugins.records.canopy.best)}
}
async function swim({p,touch,press,snap}){
 const point=(x,fast=false)=>({...infinity.point(x,infinity.edge(x)+5.391),fast,cut:.273,settle:22})
 const toWall=await (touch?.walk||traverse)(p,[-4,-32,-63,-94.751].map(x=>point(x,true)))
 assert.ok(toWall.every(v=>v.swim))
 assert.match(toWall.at(-1).near||'',/计时/)
 await press('e',8)
 assert.ok(await p.evaluate(()=>qa.g.plugins.states.swimming.active))
 const first=await (touch?.walk||traverse)(p,[-85,-61,-32,-10,0].map(x=>point(x,true)))
 await snap()
 const last=await (touch?.walk||traverse)(p,[24,44,55.073].map(x=>point(x,true)))
 const result=await p.evaluate(()=>({time:qa.g.plugins.records.swimming.best.SkyPark,active:qa.g.plugins.states.swimming.active}))
 assert.ok([...first,...last].every(v=>v.swim))
 assert.ok(result.time>45&&!result.active)
 return {...result,start:toWall.at(-1).xyz,finish:last.at(-1).xyz}
}
async function reef({p,touch,press,hold,snap}){
 await press('z',82)
 assert.ok(await p.evaluate(()=>qa.g.plugins.states.diving.active))
 await press('q',28)
 const target=touch?await touch.dive():await p.evaluate(()=>{
   const {g,look,push,stop,step}=qa,d=()=>g.plugins.states.diving
   const initial=d().range,id=d().target
   push('KeyW')
   for(let j=0;j<690&&d().range>1.64;j++){
      const q=d().mark
      const y=Math.atan2(q.x-g.p.x,g.p.z-q.z)
      const a=Math.atan2(q.y-g.p.y,Math.hypot(q.x-g.p.x,q.z-g.p.z))
      const clamp=n=>Math.max(-.097,Math.min(.097,n))
      look(clamp(Math.atan2(Math.sin(y-g.yaw),Math.cos(y-g.yaw))),clamp(g.pitch-a))
      if(a< -1.1)push('KeyZ')
      else stop('KeyZ')
      step()
   }
   stop('KeyW');stop('KeyZ');qa.advance(21)
   return {id,initial,range:d().range,depth:d().maxDepth}
 })
 assert.ok(target.id==='bedok-shelf'&&target.range<1.93,JSON.stringify(target))
 await snap()
 await hold('e',84)
 assert.ok(await p.evaluate(()=>qa.g.plugins.records.diving.recovered.includes('bedok-shelf')))
 await hold('Space',Math.ceil((target.depth+1.7)*60/2.4))
 assert.ok(await p.evaluate(()=>!qa.g.plugins.states.diving.active&&qa.g.swim))
 return target
}
async function fish({p,touch,press,snap,ticks}){
 const key=saveKey('singapore','fishing')
 await press('e',24)
 const catchInfo=await p.evaluate(()=>{
    const {g,step}=qa
    const state=()=>g.plugins.states.fishing
    if(state().stage!=='wait')throw Error(document.querySelector('#play-status').textContent)
    for(let n=0;state().stage==='wait'&&n<500;n++)step()
    qa.advance(6)
    return state()
 })
 assert.equal(catchInfo.stage,'bite')
 await press('j',4)
 const result=touch?await touch.reel():await p.evaluate(()=>{
    const {g,push,stop,step}=qa
    const state=()=>g.plugins.states.fishing
    let f=state()
    if(f.stage!=='reel')throw Error('Failed to set hook')
    let peak=f.tension,moves=0
    for(;f.stage==='reel'&&moves<340;moves++){
       if(f.tension<.54)push('KeyJ')
       else stop('KeyJ')
       if(f.warning&&f.tension>.22)push('KeyK')
       else stop('KeyK')
       for(let i=0;i<6&&f.stage==='reel';i++){
          step();f=state()
          peak=Math.max(peak,f.tension??0)
       }
    }
    stop('KeyJ');stop('KeyK')
    qa.advance(77)
    return {peak,moves,...state()}
 })
 assert.equal(result.stage,'landing',JSON.stringify(result))
 const receipt=await p.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).species[id],{key,id:result.species})
 assert.equal(receipt.count,1)
 assert.equal(receipt.photo,undefined)
 const {cm,kg,location}=receipt.best
 assert.ok(cm>0&&kg>0)
 assert.equal(location.site,'bedok-jetty')
 assert.equal(location.habitat,catchInfo.habitat)
 assert.equal(location.depth,catchInfo.depth)
 assert.ok(Number.isFinite(location.x)&&Number.isFinite(location.z))
 await snap()
 const status=p.locator('#play-status')
 await press('j',9)
 const photographed=await status.textContent()
 assert.match(photographed,/已留影/)
 await snap('photo')
 await press('k')
 const releasing=await status.textContent()
 assert.match(releasing,/正在放流/)
 await p.evaluate(()=>{
    for(let n=0;n<180&&!qa.g.plugins.states.fishing.released;n++)qa.step()
    qa.render()
 })
 const released=await status.textContent()
 assert.match(released,/已放流/)
 await snap('release')
 await ticks(202)
 assert.equal(await p.evaluate(()=>qa.g.plugins.states.fishing.stage),'idle')
 const walking=await status.textContent()
 assert.match(walking,/抛竿.*勿洛码头垂钓/)
 assert.ok(await p.locator('#walk:not(.in-activity)').isVisible())
 if(touch)assert.ok(await p.locator('#stick').isVisible())
 const saved=await p.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)).species[id],{key,id:result.species})
 assert.equal(saved.count,receipt.count)
 assert.deepEqual(saved.best,receipt.best)
 const {src,...photo}=saved.photo
 assert.match(src,/^data:image\/jpeg;base64,\/9j\//)
 assert.deepEqual(photo,receipt.best)
 await snap('walking')
 return {...catchInfo,...result,receipt:{count:receipt.count,best:receipt.best},
    photo:{...photo,encodedLength:src.length,status:photographed},release:{releasing,released,walking}}
}

async function ball({p,touch,press,snap,ticks}){
 await press('e',34)
 await press('f',62);await press('f',52)
 const start=await p.evaluate(()=>qa.g.plugins.states.basketball)
 assert.equal(start.mode,2)
 const shots=[]
 for(let i=0;i<15;i++){
   const ready=await p.evaluate(()=>{
     const round=()=>qa.g.plugins.states.basketball
     for(let j=0;j<520&&round().phase!=='handle';j++)qa.step()
     if(qa.g.touch)qa.render()
     return round().phase==='handle'
   })
   assert.ok(ready)
   await (touch?touch.down('j'):p.keyboard.down('j'))
   const frames=await p.evaluate(()=>{
     for(let count=1;count<=90;count++){
       qa.step()
       const {releaseIn}=qa.g.plugins.states.basketball
       if(releaseIn!=null&&releaseIn<=.014)return count
     }
     throw Error('Release meter did not reach its target')
   })
   await (touch?touch.up():p.keyboard.up('j'))
   await ticks(69)
   const {attempts,made}=await p.evaluate(()=>qa.g.plugins.states.basketball)
   shots.push({attempts,made,frames})
   assert.equal(attempts,i+1)
 }
 await ticks(178);await snap()
 const result=await p.evaluate(()=>qa.g.plugins.records.basketball)
 assert.equal(result.drills,1)
 await press('e',26)
 assert.notEqual(await p.evaluate(()=>qa.g.plugins.id),'basketball')
 return {...start,shots,result:result.last}
}

async function racquet({p,touch,press,snap,ticks}){
 await press('e',31)
 await press('j',17)
 const result=touch?await touch.rally():await p.evaluate(()=>{
    const {g,push,stop,step}=qa
    const strokes={clear:1,drop:0,smash:0}
    let frames=0
    let v=g.plugins.states.badminton
    for(;frames<11000&&v.phase!=='final';frames++){
      const keys=[]
      if(v.serveReady){
         keys.push('KeyJ');strokes.clear++
      }
      if(v.returnIn!=null&&v.returnIn<.247){
         const drop=v.rivalZ< -4
         keys.push(drop?'KeyK':'Space',v.rivalX>.04?'KeyA':'KeyD')
         strokes[drop?'drop':'smash']++
      }
      for(const k of keys)push(k)
      step()
      for(const k of keys)stop(k)
      v=g.plugins.states.badminton
    }
    qa.render()
    return {frames,strokes,phase:v.phase,score:v.score,court:v.court,rallies:v.rallies,record:g.plugins.records.badminton,
      status:document.querySelector('#play-status').textContent}
 })
 assert.equal(result.phase,'final');assert.equal(result.record.games,1)
 await ticks(54);await snap()
 await press('e',28)
 assert.notEqual(await p.evaluate(()=>qa.g.plugins.id),'badminton')
 return result
}

const road=args=>ride(args,args.touch?.walk||traverse)
const activities={train,fly,tea,milk:market,gift:market,print:market,malai,maze,swim,fish,reef,ball,racquet,drive:road,cycle:road}
export async function play(args){
 const run=args.s.kind==='拍摄'?photo:activities[args.s.key]
 assert.ok(run,'No driver '+args.s.key)
 return run(args)
}
