/* global ballGame, data, tap, timeShot */
import {gameURL} from './game-url.mjs'
// Half court QA. After one normal map visit we only press game controls.
// Every release, basket, change of possession and award uses the game code.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='run',width='1184',which='desk',court='1025757591']=process.argv.slice(2)
const root='test/output/sg-hoops/'+tag+'/'
mkdirSync(root,{recursive:true})
const errors=[],runs=[]
const b=await launch()
try{
 for(const mode of which.split(',')){
   const touch=['phone','port','tablet'].includes(mode)
   const size=touch?mode==='tablet'?[1112,834]:mode==='port'?[390,844]:[844,390]:[+width,Math.round(+width*9/16)]
   const p=await b.newPage({hasTouch:touch,viewport:{width:size[0],height:size[1]}})
   p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push([e.text().slice(0,580),e.location().url?.slice(0,265)])
   })
   p.on('requestfailed',r=>console.error(mode,r.url().slice(0,286),r.failure()?.errorText))
   p.on('pageerror',e=>errors.push(e.stack?.slice(0,610)||e.message))
   await p.goto(gameURL(),{timeout:90000})
   await p.waitForSelector('#city:enabled',{timeout:90000})
   await p.evaluate(()=>qa.manual());await p.click('#city')
   const s=await p.evaluate(({mode,court})=>{
     const {g}=qa
     const courts=g.sg.courts.basketball
     const q=court==='half'?courts.find(c=>c.half):court==='raised'?courts.find(c=>c.raised):courts.find(c=>String(c.osm)===court)
     if(!q)throw Error('Court not found: '+court)
     qa.go(q.spawn.x,q.spawn.y,q.spawn.z,q.spawn.yaw,-.119)
     g.sg.weather.set({mode:'clear',hour:mode==='port'||mode==='night'?20.924:15.711,rate:0})
     qa.advance(51);qa.clear()
     window.ballGame=()=>g.plugins.id==='basketball'?g.plugins.current.state:undefined
     window.data=()=>{
       const v=ballGame()
       return {phase:v?.phase,mode:v?.mode,score:v?.score[0],rival:v?.score[1],role:v?.owner,
         attempts:v?.attempts,made:v?.made,shot:v?.home.shot?.age,read:v?.read,ball:v?.ball.position,result:v?.result,
         coins:g.save.coins,log:g.plugins.records.basketball,xyz:g.p.toArray(),prompt:g.near()?.text,
         fov:g.camera.fov,gl:g.renderer.getContext().getError()}
     }
     window.tap=k=>{qa.push(k);qa.step();qa.stop(k);qa.step()}
     window.timeShot=()=>{
        let i=0
        while((ballGame().releaseIn==null||ballGame().releaseIn>.014)&&i++<84)qa.step()
        qa.render()
        return i
     }
     return {...data(),touch:g.touch,id:q.osm,courts:courts.length}
   },{mode,court})
   const log={mode,s};runs.push(log)
   console.log(mode,s)
   const snap=async(name,n=0)=>{
     await p.evaluate(n=>qa.advance(n),n)
     await p.screenshot({path:root+mode+'-'+name+'.jpg',quality:95})
   }
   const record=async key=>{const a=log[key]=await p.evaluate(()=>data());console.log(key,a.phase,a.score,a.rival,a.shot,a.read,a.gl);return a}
   await snap('00')
   if(!s.prompt?.includes('篮球'))continue
   const key=async k=>{
     if(touch)await p.locator('[data-bind="'+k+'"]').first().tap({timeout:3400})
     else await p.evaluate(k=>tap(k),k)
     await p.evaluate(()=>qa.advance(1))
   }
   await key('KeyE');await snap('01',26)
   const start=await record('in')
   if(start.phase!=='handle')continue
   const client=touch?await p.context().newCDPSession(p):null
   const release=async()=>{
     if(touch)await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     else await p.keyboard.up('j')
   }
   if(touch){
     const button=await p.locator('[data-bind="Mouse0"]').first().boundingBox()
     await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:button.x+button.width/2,y:button.y+button.height/2}]})
   }else await p.keyboard.down('j')
   await snap('02',18)
   await p.evaluate(()=>timeShot());await snap('03')
   await release()
   await snap('04',8);await record('flying')
   await snap('05',32);await snap('06',28)
   await record('scored')
   await snap('07',91)
   if(mode==='motion'){
     await p.evaluate(()=>qa.push('KeyJ'))
     for(let i=0;i<135;i++){
        await p.evaluate(()=>{
           const {releaseIn}=ballGame()
           if(releaseIn!=null&&releaseIn<=.017)qa.stop('KeyJ')
        })
        await snap('f'+String(i).padStart(3,'0'),1)
     }
   }
   await key('KeyF');await snap('08',63);await record('duel')
   if(!touch){
     await key('KeyK');await p.evaluate(()=>{qa.push('KeyA');qa.push('KeyW');qa.push('ShiftLeft')})
     await snap('09',24)
     await p.evaluate(()=>{qa.stop('KeyA');qa.stop('KeyW');qa.stop('ShiftLeft')})
     await snap('10',27)
     await key('KeyR');await snap('11',49)
     if(mode==='desk'||mode==='full'){
       const game=await p.evaluate(()=>{
          const {g,push,stop,step}=qa,cam=g.camera
          const keys=['KeyJ','KeyW','KeyA','KeyS','KeyD','Space','KeyK']
          const held=new Set()
          let peaks={frame:0,step:0,cam:0,fov:0,ball:0,visible:0,rim:0}
          const proj=g.p.clone(),foot=g.p.clone(),eye=cam.position.clone()
          const court=g.hero.matrixWorld.clone().fromArray(ballGame().transform)
          const control=(k,down)=>{
            if(!down&&held.has(k)){stop(k);held.delete(k)}
            else if(down&&!held.has(k)){push(k);held.add(k)}
          }
          for(let i=0;i<12240&&ballGame().phase!=='end';i++){
             const v=ballGame(),{home:p,ball:b}=v
             const [bx,by,bz]=b.position
             const defend=v.owner===-1,attack=v.owner===1
             const t=defend?v.away:attack?p:{x:bx,z:bz}
             const aim=attack?{x:p.x,z:v.clear?v.arc+.67:p.z}:defend?{x:t.x*.746,z:t.z*.738}:t
             const shooting=attack&&!v.wait&&!v.clear&&p.recover<.04&&(!p.shot||p.shot.age<p.shot.ideal-.014)
             control('KeyJ',!!shooting&&(!held.has('KeyJ')||!!p.shot))
             control('KeyA',p.x>aim.x+.32);control('KeyD',p.x<aim.x-.32)
             control('KeyS',p.z<aim.z-.32);control('KeyW',p.z>aim.z+.32)
             control('Space',!!(defend&&t.shot&&t.shot.age>.21||!attack&&!defend&&!b.through&&by>1.86&&by<3.03&&b.velocity[1]<0))
             control('KeyK',!!(defend&&!t.shot&&Math.hypot(p.x-bx,p.z-bz)<.79&&by>.476))
             foot.copy(g.p);eye.copy(cam.position);const f=cam.fov,was=v.phase
             step()
             if(was!=='reset')peaks.step=Math.max(peaks.step,g.p.distanceTo(foot))
             peaks.cam=Math.max(peaks.cam,cam.position.distanceTo(eye))
             peaks.fov=Math.max(peaks.fov,Math.abs(cam.fov-f))
             const next=ballGame()
             if(!next.wait&&next.phase!=='reset'&&next.phase!=='end'){
                const size=q=>Math.max(Math.abs(q.x),Math.abs(q.y))
                const max=q=>size(q.applyMatrix4(court).project(cam))
                peaks.ball=Math.max(peaks.ball,max(proj.fromArray(next.ball.position)))
                peaks.rim=Math.max(peaks.rim,max(proj.set(0,3.05,0)))
                peaks.visible=Math.max(peaks.visible,max(proj.set(next.home.x,next.home.jump+.202,next.home.z)),max(proj.set(next.home.x,next.home.jump+1.743,next.home.z)))
             }
             peaks.frame++
          }
          keys.forEach(stop);qa.render()
          return {peaks,...data()}
       })
       log.game=game;console.log(game.peaks,game.result)
       await snap('12')
       await key('KeyR')
     }
   }
   await key('KeyF');await snap('13',51)
   const spot=await record('station')
   if(spot.mode===2&&mode==='desk'){
      for(let i=0;i<15;i++){
         const result=await p.evaluate(()=>{
           let t=0
           while((ballGame().phase!=='handle'||ballGame().home.shot)&&t++<500)qa.step()
           if(t>=500)return data()
           qa.push('KeyJ');timeShot();qa.stop('KeyJ')
           qa.advance(68);return data()
         })
         if(i%3===0)await snap('spot'+(i/3))
         if(result.attempts!==i+1)break
      }
      await snap('14',163);await record('drill')
      await key('Mouse0');await snap('15',36)
   }
   await key('KeyE');await snap('16',32)
   await record('out')
   await p.close()
 }
}finally{await b.close();writeFileSync(root+'report.json',JSON.stringify({runs,errors},null,2))}
console.log(errors)
assert.equal(errors.length,0)
for(const r of runs){
 assert.equal(r.flying?.phase,'flight')
 assert.equal(r.scored?.made,1)
 assert.equal(r.duel?.mode,1)
 assert.equal(r.station?.mode,2)
 assert.equal(r.out?.phase,undefined)
 if(r.mode==='desk'){
    assert.equal(r.game.phase,'end')
    assert.equal(r.drill.made,15)
    assert.equal(r.drill.score,45)
    assert.equal(r.drill.log.best,45)
    assert.ok(r.game.peaks.step<.178)
 }
}

