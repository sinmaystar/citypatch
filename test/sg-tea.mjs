/* global observeTea */
import {gameURL} from './game-url.mjs'
// At one of four Raffles settings. Exercise real passenger transitions,
// ballistic pour, contact, re-fill, tasting, overflow and reward persistence.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import settings from '../cities/singapore/plugins/tea.json' with {type:'json'}
import {hotelPoint} from '../cities/singapore/places/heritage/raffles-plan.js'
const [tag='trial',width='1280',which='desk']=process.argv.slice(2)
const root='test/output/sg-tea/'+tag+'/'
mkdirSync(root,{recursive:true})
const errors=[],shots=[]
const b=await launch()
try{
 for(const mode of which.split(',')){
   const touch=mode!=='desk',size=touch?mode==='tablet'?[1112,834]:mode==='port'?[390,844]:[844,390]:[+width,Math.round(+width*9/16)]
   const p=await b.newPage({hasTouch:touch,viewport:{width:size[0],height:size[1]}})
   p.on('console',e=>{if(e.type()==='error'&&!/favicon/i.test(e.text()))errors.push(e.text().slice(0,430))})
   p.on('pageerror',e=>errors.push(e.stack?.slice(0,610)||e.message))
   await p.goto(gameURL(),{timeout:90000})
   await p.waitForSelector('#city:enabled',{timeout:90000})
   await p.evaluate(()=>qa.manual());await p.click('#city')
   const pos=hotelPoint(2.42,-12.963)
   const s=await p.evaluate(({x,z})=>{
     const {g}=qa
     g.arrive({x,z,y:2.568,yaw:.565,pitch:-.224,casual:true,raw:true})
     g.sg.weather.set({mode:'clear',hour:15.25,rate:0})
     g.city.graphics.update(true);qa.advance(45);qa.clear()
     window.observeTea=()=>{
       return {...g.plugins.states.tea,coins:g.save.coins,best:g.plugins.records.tea.best,pos:g.p.toArray(),prompt:g.near()?.text,
         fps:g.renderer.info.render.calls,gl:g.renderer.getContext().getError()}
     }
     return {...observeTea(),touch:g.touch}
   },pos)
   console.log(mode,s)
   const hit=async (key,n=2)=>{await p.keyboard.press(key);await p.evaluate(n=>qa.advance(n),n)}
   const hold=async (key,n,after)=>{
      await p.keyboard.down(key);await p.evaluate(n=>qa.advance(n),n)
      await p.keyboard.up(key);await p.evaluate(n=>qa.advance(n),after)
   }
   const log={mode,s};shots.push(log)
   const snap=async(name,steps=0)=>{
     await p.evaluate(n=>qa.advance(n),steps)
     await p.screenshot({path:root+mode+'-'+name+'.jpg',quality:95})
   }
   const report=async id=>{const a=log[id]=await p.evaluate(()=>observeTea());console.log(id,a.phase,a.volume,a.waste,a.score,a.won,a.gl);return a}
   await snap('00')
   assert.match(s.prompt??'',/斟茶/)
   if(touch){
      const hit=label=>p.locator('#touch button:visible').filter({hasText:label}).tap()
      await hit('互动');await snap('01',24)
      await hit('换茶');await snap('02',17)
      await report('choose')
      const box=await p.locator('#touch button:visible').filter({hasText:'斟茶'}).boundingBox()
      const client=await p.context().newCDPSession(p)
      await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
      await snap('03',100)
      await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await snap('04',96);await report('filled')
      await hit('品茶');await snap('05',160);await report('finish')
      await hit('离席');await snap('06',22);await report('exit')
   }else{
     await hit('KeyE')
     await snap('01',21);await report('in')
     assert.equal(log.in.phase,'ready')
     await hit('KeyD',23);await hit('KeyA',20);await p.keyboard.down('KeyJ')
     for(const [i,n] of [4,8,5,6,7,5,8,32,35].entries())await snap('p'+i,n)
     await p.evaluate(()=>{let j=0;while(observeTea().volume+observeTea().falling<.803&&++j<241)qa.step()})
     await p.keyboard.up('KeyJ')
     await report('release')
     for(const [i,n] of [3,4,7,10,12,22,26].entries())await snap('r'+i,n)
     await report('filled')
     await hit('Space')
     for(const [i,n] of [11,9,13,11,10,9,10,11,9,16,17,20,13].entries())await snap('d'+String(i).padStart(2,'0'),n)
     await report('finish')
     await hit('KeyJ',17);await hit('KeyD',17);await hold('KeyJ',78,89)
     await report('first')
     await hold('KeyJ',257,97)
     await snap('overflow');await report('over')
     await hit('Space',164)
     await snap('lost');await report('lost')
     await hit('KeyR',38);await hit('KeyE',11)
     await snap('left');await report('exit')
   }
   if(!touch){
      log.seats=[]
      for(const seat of settings.config.seats){
         await p.evaluate(point=>{qa.g.arrive({...point,raw:true});qa.advance(20)},seat.position)
         await hit('KeyE',20)
         log.seats.push((await p.evaluate(()=>observeTea())).seat)
         await hit('KeyE',20)
      }
      assert.deepEqual(log.seats,[0,1,2,3])
   }
   await p.reload();await p.waitForSelector('#city:enabled',{timeout:99000})
   log.restored=await p.evaluate(()=>({best:qa.g.plugins.records.tea.best,coins:qa.g.save.coins}))
   assert.deepEqual(log.restored,{best:log.exit.best,coins:log.exit.coins})
   await p.close()
 }
 assert.deepEqual(errors,[])
 for(const a of shots){
   const {s,filled,finish,exit}=a
   assert(s.prompt.includes('斟茶')&&!s.gl)
   assert(filled.phase==='settled'&&filled.volume>.12&&filled.waste<.01)
   assert(finish.phase==='finish'&&finish.best[finish.index]===finish.score&&!finish.gl)
   if(a.mode==='desk'){
     assert(a.in.phase==='ready'&&a.in.seat===2)
     assert(finish.score>=99&&finish.won===45&&finish.coins===s.coins+45)
     assert(a.first.volume>.05&&a.first.volume<.5&&a.over.volume===1&&a.over.waste>0&&!a.lost.won)
   }else assert(a.choose.index===1&&s.touch)
   assert(!exit.phase&&exit.prompt?.includes('斟茶')&&Math.hypot(...exit.pos.map((x,i)=>x-s.pos[i]))<.34)
 }
}finally{
 writeFileSync(root+'result.json',JSON.stringify({shots,errors},null,2))
 if(errors.length)console.error(errors.slice(0,3))
 await b.close()
}
