/* global inspectWalk, motion */
import {gameURL} from './game-url.mjs'
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {solve,steps,first} from '../plugins/canopy/board.js'
import boards from '../cities/singapore/art/sg-resort/finger-maze.json' with {type:'json'}
import {mazePoints} from './support/airport-diagnostic.js'
const [tag='dev',width='1320',which='desk',phase='board']=process.argv.slice(2)
const root='test/output/sg-hedge/'+tag+'/'
mkdirSync(root,{recursive:true})
const errors=[],runs=[]
const b=await launch()
const solutions=boards.map(edges=>solve(edges))
const keys=['KeyD','KeyS','KeyA','KeyW']
try{
 for(const mode of which.split(',')){
   const touch=['phone','port','tablet'].includes(mode)
   const size=touch?mode==='tablet'?[1112,834]:mode==='port'?[390,844]:[844,390]:[+width,Math.round(+width*9/16)]
   const p=await b.newPage({hasTouch:touch,viewport:{width:size[0],height:size[1]}})
   p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,580))})
   p.on('pageerror',e=>errors.push(e.stack?.slice(0,610)||e.message))
   await p.goto(gameURL(),{timeout:90000})
   await p.waitForSelector('#city:enabled',{timeout:90000})
   await p.evaluate(()=>qa.manual());await p.click('#city')
   const info=await p.evaluate(({mode,phase,site})=>{
      const {g}=qa
      const enter=phase==='walk'?site.approach:site.plaques[0]
      g.arrive({...enter,raw:true,casual:true,pitch:phase==='walk'?.012:-.192})
      g.sg.weather.set({mode:'clear',hour:['night','port'].includes(mode)?20.235:11.2,rate:0})
      g.city.graphics.update(true)
      qa.advance(31);qa.clear();qa.hud.hidden=false;qa.hud.until=0
      const meters=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
      window.stats={travel:0,rise:0,ticks:0,pop:0,deltaRotation:0}
      window.motion=(n=1)=>{
         for(let i=0;i<n;i++){
           const o=g.p.clone(),a=g.camera.position.clone(),q=g.camera.quaternion.clone()
           qa.step()
           stats.travel+=o.distanceTo(g.p)
           stats.ticks++
           stats.rise=Math.max(stats.rise,Math.abs(o.y-g.p.y))
           const jump=a.distanceTo(g.camera.position)
           if(jump>stats.pop){stats.step=stats.ticks;stats.pop=jump;stats.pos=g.p.toArray()}
           stats.deltaRotation=Math.max(stats.deltaRotation,q.angleTo(g.camera.quaternion))
         }
      }
      window.inspectWalk=()=>{
        const state=g.plugins.states.canopy,w=state.board
        return {q:g.p.toArray(),near:g.near()?.text,mode:g.touch,active:state.active,stamps:state.stamps,
          pos:w?.position,tip:w?.tip,camera:g.camera.position.toArray(),coins:g.save.coins,score:state.record.best,wins:state.record.wins,
          gl:g.renderer.getContext().getError(),stats}
      }
      return {site,entry:inspectWalk(),signs:site.plaques.map(q=>site.path.findIndex(t=>meters(q,t)<.01))}
   },{mode,phase,site:mazePoints})
   const client=touch?await p.context().newCDPSession(p):null
   const stats=async()=>p.evaluate(()=>inspectWalk())
   const draw=async(n=1)=>p.evaluate(t=>{motion(t);qa.render()},n)
   const snap=async name=>p.screenshot({path:root+mode+'-'+name+'.jpg',type:'jpeg',quality:95})
   const press=async(k,n=2)=>{
      if(touch)await p.locator('#touch [data-bind='+k+']:visible').tap()
      else await p.keyboard.press(k)
      await draw(n)
   }
   async function move(path,index,method){
      const k=steps.indexOf(path[index]-path[index-1])
      const dx=[1,0,-1,0][k],dy=[0,1,0,-1][k]
      const [cx,cy]=size.map(v=>Math.floor(v*.5))
      if(method==='touch'){
         const d=Math.max(12,Math.round(size[1]*.048))
         const touchTo=(type,a=0)=>client.send('Input.dispatchTouchEvent',{type,
            touchPoints:type==='touchEnd'?[]:[{x:cx+a*dx,y:cy+a*dy,id:1}]})
         await touchTo('touchStart');await touchTo('touchMove',d);await touchTo('touchEnd')
      }else if(method==='mouse'){
         const d=Math.round(size[1]*.071/1.063*.92)
         await p.mouse.move(cx,cy);await p.mouse.down()
         await p.mouse.move(cx+d*dx,cy+d*dy);await p.mouse.up()
      }else await p.keyboard.press(keys[k])
      await draw(10)
      const s=await stats()
      if(s.pos!==path[index]){await snap('move-fail-'+index);console.log('input',method,k,s)}
      assert.equal(s.pos,path[index])
   }
   runs.push({mode,entry:info.entry})
   await snap('entry')
   console.log(mode,info.entry.near,info.signs)
   await press('KeyE',47);await snap('start')
   if(phase==='walk'){
      assert.ok((await stats()).active)
      const walk=async(q,cut,allowed=0)=>p.evaluate(([q,cut,allowed])=>{
         const {g,push,stop}=qa
         let at=0
         const dist=()=>Math.hypot(g.p.x-q.x,g.p.z-q.z)
         while(dist()>cut&&at++<211){
            const a=Math.atan2(q.x-g.p.x,g.p.z-q.z)
            const diff=Math.atan2(Math.sin(a-g.yaw),Math.cos(a-g.yaw))
            g.yaw+=Math.sign(diff)*Math.min(Math.abs(diff),.079)
            if(Math.abs(diff)<.312)push('KeyW')
            else stop('KeyW')
            motion()
         }
         stop('KeyW')
         if(!allowed)motion(14)
         if(at>210)throw Error('Stuck '+g.p.toArray()+' -> '+JSON.stringify(q))
         return inspectWalk()
      },[q,cut,allowed])
      await press('KeyF',153)
      await snap('route')
      for(const [j,q] of info.site.path.slice(1).entries()){
         const i=j+1,plaque=info.signs.indexOf(i)
         const climbing=q.y>27.19
         const here=await walk(q,climbing?.146:.201,climbing&&i<info.site.path.length-1)
         if(i%4===0){await draw(1);await snap('bend'+i)}
         if(plaque===-1)continue
         console.log('arrive',plaque,here.near,here.q)
         await draw(1);await snap('plaque'+plaque)
         assert.ok(here.near?.includes('迷宫牌'))
         await press('KeyE',42);await snap('face'+plaque)
         assert.equal((await stats()).pos,first)
         if(plaque===0){
            await p.keyboard.press('KeyD');await draw(3)
            assert.equal((await stats()).pos,first)
            await press('KeyF',5);await snap('hint')
            assert.equal((await stats()).tip,solutions[0][1])
            await p.keyboard.press('KeyA');await draw(8)
            assert.equal((await stats()).pos,40)
            await press('KeyE',37)
            assert.equal((await stats()).pos,undefined)
            await press('KeyE',44)
            assert.equal((await stats()).pos,40)
            await p.keyboard.press('KeyJ');await draw(11)
            assert.equal((await stats()).pos,41)
            await p.keyboard.press('KeyA');await draw(11)
            await press('KeyR',6);assert.equal((await stats()).pos,41)
         }
         const path=solutions[plaque]
         for(let i=1;i<path.length;i++){
             await move(path,i,touch?'touch':plaque===0?'keys':'mouse')
             if(i%8===0){await draw(1);await snap('trace'+plaque+'-'+i)}
         }
         await draw(13);await snap('solved'+plaque)
         await draw(78)
         assert.equal((await stats()).pos,undefined)
      }
      await draw(13);await snap('landing')
      const end=await stats()
      console.log('tower',end.near,end.stamps,end.q)
      assert.equal(end.stamps,3)
      assert.ok(end.near.includes('完成'))
      await press('KeyE',51)
      await snap('tower')
      const prize=await stats()
      assert.equal(prize.wins,1)
      assert.ok(prize.score>0)
      assert.equal(prize.coins,info.entry.coins+245)
      for(const [i,q] of info.site.returning.slice(1).entries()){
         await walk(q,.187,q.y>27.19)
         if(i%8===0){await draw(1);await snap('exit'+i)}
      }
      await draw(23);await snap('out')
      const returned=await stats()
      runs.at(-1).returned=returned
      console.log('returned',mode,returned.q,returned.coins,returned.score,returned.stats)
      assert.equal(returned.gl,0);assert.ok(returned.stats.rise<.24)
      assert.ok(returned.stats.pop<.57)
   }
   if(phase==='board'){
      await press('KeyF',9);await snap('hint')
      assert.equal((await stats()).tip,solutions[0][1])
      const path=solutions[0]
      for(let i=1;i<16;i++){
         await move(path,i,touch?'touch':'keys')
      }
      await snap('halfway')
      const here=await stats()
      console.log(mode,here.pos,here.tip,here.stats,here.camera)
      assert.equal(here.pos,path[15]);assert.equal(here.gl,0)
   }
   await p.close()
 }
 assert.deepEqual(errors,[])
}finally{
 await b.close()
 if(errors.length)console.log(errors.slice(0,2))
 writeFileSync(root+'report.json',JSON.stringify({runs,errors},null,2))
}
