// Every exchange is driven by ordinary keyboard taps. The assertions
// inspect the court and shuttle, but never set a score, coordinate or shot.
import assert from 'node:assert/strict'
import {writeFileSync as write} from 'node:fs'
const capture=n=>String(n).padStart(3,'0')
export async function badminton(page,shot,out,mode){
  const frames=mode==='badmintonMotion',many=mode==='badmintonCourts'||mode==='badmintonAll'
  const list=await page.evaluate(()=>{
     const {g}=qa
     const courts=g.sg.courts.badminton
     return courts.map(q=>[q.osm,q.x,q.y,q.z,q.yaw])
  })
  const idx=list.findIndex(q=>+q[0]===1158746022)
  console.log({count:list.length,idx,selected:list[idx]})
  assert.ok(idx>=0)
  const go=async(i,night=false)=>page.evaluate(([i,night])=>{
     const {g,advance,push,step,stop}=qa,q=g.sg.courts.badminton[i]
     qa.clear()
     qa.go(q.spawn.x,q.spawn.y,q.spawn.z,q.spawn.yaw,-.113)
     g.sg.weather.set({hour:night?20.976:15.064,rate:0,mode:'clear'})
     advance(15)
     const text=g.near()?.text,p0=g.p.clone()
     push('KeyE');step();stop('KeyE');advance(30)
     const p=g.plugins.states.badminton
     return {text,start:p0.toArray(),now:g.p.toArray(),kind:g.plugins.id,phase:p?.phase,court:p?.court,view:p?.view}
  },[i,night])
  if(mode==='badmintonPhone'){
     const touch=await page.evaluate(()=>qa.g.touch)
     assert.ok(touch)
     const snapshot=async name=>page.screenshot({path:out+'/'+name+'.jpg',quality:94})
     for(const [size,night] of [[{width:879,height:408},false],[{width:411,height:892},true]]){
        const label=night?'portrait':'landscape'
        await page.setViewportSize(size)
        await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
        const info=await go(idx,night)
        assert.equal(info.kind,'badminton')
        const tap=async(key,frames=1)=>{
           await page.locator('[data-bind="'+key+'"]').tap({timeout:3400})
           await page.evaluate(n=>qa.advance(n),frames)
        }
        await page.evaluate(()=>qa.advance(11))
        await snapshot(label+'ready')
        await tap('KeyF')
        assert.equal(await page.evaluate(()=>qa.g.plugins.states.badminton.assist),false)
        await tap('KeyF')
        await tap('Mouse0',49)
        await snapshot(label+'lift')
        await page.evaluate(()=>qa.advance(168))
        await tap('Space',23)
        await snapshot(label+'attack')
        const hit=await page.evaluate(()=>{const v=qa.g.plugins.states.badminton;return [v.strokes,v.flight?.kind]})
        console.log(label,hit)
        assert.ok(hit[0]>=3)
        await tap('KeyE',26)
        assert.ok(!await page.evaluate(()=>qa.g.plugins.id))
        await tap('KeyE',23)
        await tap('Mouse2',38)
        assert.equal(await page.evaluate(()=>qa.g.plugins.states.badminton.flight?.kind),'short')
        await tap('KeyE')
     }
     return
  }
  if(many){
     const report=[]
     for(const i of mode==='badmintonAll'?list.map((q,i)=>i):[...new Set([idx,0,1,2,3,4,11,24,38,43,59,73,89,101,113,122,list.length-1])]){
       const info=await go(i,i%4===1)
       report.push({i,...info})
       await shot('court'+capture(i))
       if(!info.kind||mode==='badmintonAll')continue
       await page.evaluate(()=>{qa.push('KeyK');qa.step();qa.stop('KeyK');qa.advance(46)})
       await shot('court'+capture(i)+'a')
     }
     write(out+'/courts.json',JSON.stringify(report,null,2))
     console.log('courts',report.filter(q=>q.kind==='badminton').length,report.length)
     assert.ok(report.every(q=>q.kind==='badminton'))
     return
  }
  if(mode==='badmintonRetrieve'){
     await page.keyboard.press('h')
     const angles=[]
     const r=await go(idx)
     assert.equal(r.kind,'badminton')
     const samples=[]
     for(let i=0;i<3;i++){
        const current=await page.evaluate(()=>{
          const {g,step,push,stop}=qa
          for(let k=0;k<2600;k++){
             const v=g.plugins.current.state
             if(v.phase==='final')return null
             const start=v.serveReady&&v.age>.228
             const hit=v.returnIn!=null&&v.returnIn<.245
             const keys=hit?[v.away.z< -4?'KeyK':'Space',v.away.x>.04?'KeyA':'KeyD']:start?['KeyJ']:[]
             for(const key of keys)push(key)
             step()
             for(const key of keys)stop(key)
             const next=g.plugins.current.state,p=next.receiver>0?next.home:next.away,s=p.swing
             if(s?.active&&!s.serve&&s.low>.193&&s.hit-next.time<.121){
                return {side:p.side,kind:s.kind,back:s.back,when:s.hit-next.time,height:s.height}
             }
          }
          return null
        })
        if(!current)break
        angles.push(current)
        for(let k=0;k<19;k++){
           samples.push(await page.evaluate(([side,k])=>{
              const {g}=qa,c=g.camera
              if(k)qa.step()
              const v=g.plugins.current.state,p=side>0?v.home:v.away
              const transform=g.hero.matrixWorld.clone().fromArray(p.transform)
              const set=(x,y,z)=>g.p.clone().set(x,y,z).applyMatrix4(transform)
              const pos=p.swing?.back?[-1.508,1.322,-2.381]:[1.522,1.383,-2.544]
              c.position.copy(set(...pos))
              c.lookAt(set(0,.825,-.342));c.near=.056;c.fov=47
              c.updateProjectionMatrix();c.updateMatrixWorld()
              return {k,t:v.time,until:p.swing?.hit-v.time,kind:p.swing?.kind,contact:p.swing?.contact}
           },[current.side,k]))
           await shot('s'+i+'_'+capture(k))
        }
     }
     console.log('retrievals',angles)
     write(out+'/lifts.json',JSON.stringify({angles,samples},null,2))
     assert.ok(angles.length>0)
     return
  }
  if(mode==='badmintonStudy'){
     await page.keyboard.press('h')
     const poses=[]
     for(const [kind,key,night] of [['clear','KeyJ',false],['close','KeyK',true]]){
        const r=await go(idx,night)
        assert.equal(r.kind,'badminton')
        await page.evaluate(key=>{qa.push(key);qa.step();qa.stop(key)},key)
        for(let i=1;i<=3;i++){
          const next=await page.evaluate(i=>{
             const {g,step,push,stop}=qa
             for(let j=0;j<400;j++){
                let v=g.plugins.current.state
                if(v.phase==='point'||v.phase==='final')return null
                if(v.returnIn!=null&&v.returnIn<.245){
                   push('Space');step();stop('Space')
                   v=g.plugins.current.state
                }
                const p=i===2?v.away:v.home
                if(v.strokes===i-1&&p.swing?.active&&p.swing.hit-v.time<.074){
                   return [p.swing.kind,p.swing.hit-v.time,p.x,p.z]
                }
                step()
             }
             return null
          },i)
          if(!next)break
          for(const [j,count] of [0,1,1,1,1,1,1,1,1,2,3,4,5,8].entries()){
            const state=await page.evaluate(([i,count])=>{
               const {g,step}=qa,c=g.camera
               for(let k=0;k<count;k++)step()
               const v=g.plugins.current.state,p=i===2?v.away:v.home
               const transform=g.hero.matrixWorld.clone().fromArray(p.transform)
               const height=i===1?1.014:i===2?1.139:1.408
               const set=(x,y,z)=>g.p.clone().set(x,y,z).applyMatrix4(transform)
               const source=i===1?[1.745,1.126,-1.507]:i===2?[1.703,1.771,-2.726]:[2.971,1.394,-2.394]
               c.position.copy(set(...source));c.lookAt(set(.161,height,-.255));c.near=.036
               c.fov=i===1?53:47;c.updateProjectionMatrix();c.updateMatrixWorld()
               return {time:v.time,strokes:v.strokes,type:p.swing?.kind,contact:p.swing?.contact,offset:(p.swing?.hit||0)-v.time,
                  origin:[p.x,0,p.z],spot:p.racket,ball:v.ball,distance:Math.hypot(...v.ball.map((x,i)=>x-p.racket[i]))}
            },[i,count])
            const name=kind+i+'_'+capture(j)
            poses.push({name,...state});await shot(name)
          }
        }
     }
     write(out+'/poses.json',JSON.stringify(poses,null,2))
     const strikes=poses.filter(q=>q.contact!=null&&q.offset>=-.019&&q.offset<=.0001)
     console.log(strikes.map(q=>[q.name,q.contact,q.distance]))
     assert.ok(strikes.length>=3)
     return
  }
  if(mode==='badmintonNet'){
     let tally=0
     for(const [key,wait] of [['cord',.991],['fault',1.053],['wide',1.325]]){
        const info=await go(idx)
        assert.ok(info.kind)
        const r=await page.evaluate(wait=>{
           const {g,push,stop,step}=qa
           const state=()=>g.plugins.current.state
           const tap=k=>{push(k);step();stop(k)}
           tap('KeyJ')
           for(let i=0;i<254&&(state().returnIn==null||state().returnIn>wait);i++)step()
           if(wait>1.22)push('KeyD')
           tap(wait>1.22?'KeyJ':'Space')
           stop('KeyD')
           for(let i=0;i<210&&state().strokes<3;i++)step()
           for(let i=0;i<170;i++){
              const {time,struck,flight}=state()
              if(time-struck>=flight.cross-.047)break
              step()
           }
           const {time,struck,flight}=state()
           return {net:flight.net,t:time-struck,end:flight.end,quality:flight.quality,hit:flight.kind}
        },wait)
        for(let i=0;i<16;i++){
           await shot(key+capture(i))
           await page.evaluate(()=>qa.step())
        }
        const result=await page.evaluate(()=>{
           const state=()=>qa.g.plugins.current.state
           for(let i=0;i<194&&!state().result;i++)qa.step()
           const v=state()
           return {reason:v.result,seen:v.seenNet,inside:v.flight.inside,strokes:v.strokes}
        })
        console.log(key,r,result)
        await shot(key+'result')
        if(key==='cord'&&r.net.tape&&!r.net.fault)tally++
        if(key==='fault'&&r.net.fault&&result.reason==='未能过网')tally++
        if(key==='wide'&&!result.inside)tally++
     }
     assert.equal(tally,3)
     return
  }
  const info=await go(idx)
  console.log(info)
  await shot('arrival')
  assert.equal(info.kind,'badminton')
  assert.equal(info.phase,'ready')
  const report=[]
  let count=0
  while(count<7300){
    const r=await page.evaluate(([mode,count])=>{
       const {g,push,stop,step}=qa
       const trace=[]
       let v=g.plugins.states.badminton
       if(!v)return {missing:1}
       const digit=x=>+x.toFixed(4)
       const vec=v=>v.map(digit)
       const short=mode==='badmintonShort'
       const stand=mode==='badmintonIdle'
       const n=mode==='badmintonMotion'&&count<392?1:31
       const taps=[]
       for(let i=0;i<n;i++){
          const keys=[]
          if(v.serveReady&&v.age>.212)keys.push(short?'KeyK':'KeyJ')
          const mark=v.returnIn
          if(!stand&&mark!=null&&mark<.247){
             keys.push(v.rivalZ< -4?'KeyK':'Space')
             keys.push(v.rivalX>.04?'KeyA':'KeyD')
          }
          for(const k of keys){push(k);taps.push(k)}
          step()
          for(const k of keys)stop(k)
          v=g.plugins.current.state
          const s=v.home.swing,p=v.sender>0?v.home:v.away
          const screen=vec(g.p.clone().fromArray(v.shuttle).project(g.camera).toArray())
          trace.push({time:digit(v.time),phase:v.phase,taps:keys,strokes:v.strokes,rally:v.rallies,score:v.score,
              type:v.flight?.kind,side:v.sender,hp:vec([v.home.x,v.home.z]),ap:vec([v.rivalX,v.rivalZ]),
              shot:s?.kind,until:s?digit(s.hit-v.time):null,mark:mark==null?null:digit(mark),
              contact:p.swing?.contact,reason:v.result,p:vec(v.ball),player:vec(v.home.racket),screen})
          if(v.phase==='final')break
          if(keys.length||v.struck>0&&v.time-v.struck<.017||v.result&&v.age<.017)break
       }
       return {trace,n:trace.length,phase:v.phase,score:v.score,last:v.flight?.kind,
          rallies:v.rallies,age:v.age,taps,strokes:v.strokes,data:g.plugins.records.badminton}
    },[mode,count])
    assert.ok(!r.missing,'unexpected match exit')
    count+=r.n;report.push(...r.trace)
    if(r.phase==='final'){
       await page.evaluate(()=>qa.advance(75))
       await shot('final')
       console.log('finish',r.score,r.data)
       break
    }
    if(frames&&count<392||r.rallies<1||r.taps.length||r.phase==='point'&&r.age<.019){
       await shot('play'+String(count).padStart(4,'0'))
    }
  }
  write(out+'/trace.json',JSON.stringify(report))
  const exit=await page.evaluate(base=>{
    const {g,step,push,stop,advance}=qa
    const tap=k=>{push(k);step();stop(k);step()}
    tap('KeyJ');advance(18)
    const next=g.plugins.states.badminton?.phase
    tap('KeyE');advance(19)
    const off=g.plugins.id
    const offset=g.p.distanceTo(g.p.clone().fromArray(base))
    tap('KeyE');advance(24)
    const again=g.plugins.states.badminton?.phase
    tap('KeyE');advance(36)
    return {off,offset,next,again,visible:g.hero.visible}
  },info.start)
  await shot('leave')
  console.log(exit)
  assert.ok(exit.visible&&exit.offset<.064&&!exit.off)
  assert.equal(exit.next,'ready')
  assert.equal(exit.again,'ready')
  assert.equal(report.at(-1).phase,'final')
}
