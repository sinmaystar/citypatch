/* global jeans */
// Exercise the aircraft through the actual game input, including the
// carrier lift, seated IK, canopy motion, two camera modes and auto-return.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function sorties(page,shot,out,justOne=false){
 const sample=async(what,frames,...keys)=>{
    const result=await page.evaluate(({frames,keys,what})=>{
       const {g}=qa
       qa.clear()
       for(const key of keys)qa.push(key)
       let n=0
       for(let i=0;i<frames;i++){
          qa.step();n++
          const flight=g.plugins.states.flight
          if(g.plugins.id!=='flight')continue
          const model=window.planeModel
          const {seat,deckHeight,legs}=model.userData
          model.updateMatrixWorld(true)
          const a=window.jetChecks
          if(flight.transfer===null){
            a.sample++
            const vec=g.p.clone(),inverse=seat.matrixWorld.clone().invert(),grips=seat.userData.flight
            for(let j=0;j<2;j++){
               const arm=g.hero.userData.paddles[j]
               vec.set(0,-.319,0).applyMatrix4(arm.matrixWorld).applyMatrix4(inverse)
               a.hand=Math.max(a.hand,vec.distanceTo(grips.hands[j]))
               a.stretch=Math.max(a.stretch,arm.scale.y)
               vec.set(0,0,0).applyMatrix4(jeans[j].matrixWorld).applyMatrix4(inverse)
               a.foot=Math.max(a.foot,vec.distanceTo(grips.feet[j]))
            }
          }
          a.speed=Math.max(a.speed,flight.speed)
          a.bank=Math.max(a.bank,Math.abs(flight.bank))
          const gap=legs.map(leg=>{
             const {wheel,offsets,radius}=leg.userData
             return Math.min(...offsets.map(dx=>wheel.localToWorld(g.p.clone().set(dx,0,0)).y-deckHeight-radius))
          })
          const extended=legs.every(leg=>leg.visible&&Math.abs(leg.rotation.x)<.002)
          if(extended&&flight.position.y-deckHeight<1.6){
             a.lowest=Math.min(a.lowest,...gap)
             if(flight.transfer===null)a.deck.push([flight.mode,model.rotation.x,flight.speed,...gap])
          }
          if(what==='touch'&&flight.mode==='home'&&extended&&Math.min(...gap)<.009)break
          if(what==='return'&&flight.mode==='park')break
          if(what==='mid'&&flight.mode==='home'&&legs.some(leg=>leg.visible))break
       }
       const flight=g.plugins.states.flight
       return {what,n,mount:!!g.mount,active:flight.active,mode:flight.mode,speed:flight.speed,
         altitude:flight.position?.y,bank:flight.bank,nose:flight.nose,battle:flight.armed,
         gear:window.planeModel.userData.legs.map(leg=>[leg.visible,leg.rotation.x])}
    },{frames,keys,what})
    console.log(JSON.stringify(result))
    return result
 }
 for(const id of justOne?[0]:[0,1,2]){
   const target=await approach(page,id)
   await page.evaluate(id=>{
      const {g}=qa
      window.jetChecks={id,sample:0,hand:0,stretch:1,foot:0,speed:0,bank:0,lowest:1e3,deck:[]}
      window.jeans=g.hero.userData.paddles.slice(2)
   },id)
   const snap=name=>shot('plane'+id+'-'+name)
   await snap('approach')
   const board=await sample('mount',32,'KeyE')
   assert.equal(board.active,target);assert.equal(board.mode,'park')
   await snap('boarding')
   const seated=await sample('seated',53)
   await snap('deck')
   await sample('parkview',21,'KeyC')
   await snap('apron')
   await sample('external',21,'KeyC')
   if(seated.battle)await sample('range',2,'KeyX')
   await sample('launch',61,'KeyW')
   await snap('launch')
   const flight=await sample('fly',88,'KeyW')
   assert.equal(flight.mode,'fly');assert.ok(flight.gear.every(([visible])=>!visible),'gear stowed in flight')
   await snap('cruise')
   const first=await sample('view',27,'KeyC','KeyW','Space','ShiftLeft')
   assert.ok(first.nose);await snap('nose')
   await page.evaluate(()=>{qa.hud.hidden=true})
   await snap('clear')
   await sample('bank',53,'KeyD','KeyW','ShiftLeft')
   await snap('inside')
   await page.evaluate(()=>{qa.hud.hidden=false})
   await sample('speed',97,'KeyC','KeyW','ShiftLeft')
   await snap('speed')
   await sample('level',21,'KeyC')
   await snap('level')
   await sample('back',1,'KeyC')
   await sample('brake',16,'KeyS')
   const home=await sample('home',4,'KeyE')
   assert.equal(home.mode,'home')
   await snap('home')
   await sample('mid',3000)
   await snap('mid')
   await sample('touch',1200)
   await snap('touch')
   const stop=await sample('return',1200)
   await snap('return')
   assert.equal(stop.mode,'park');assert.ok(stop.gear.every(([visible,angle])=>visible&&Math.abs(angle)<.002),'gear extended at the dock')
   const exit=await sample('exit',46,'KeyE')
   assert.equal(exit.mount,false)
   await snap('exit')
   const checks=await page.evaluate(()=>window.jetChecks)
   writeFileSync(out+'/plane'+id+'.json',JSON.stringify(checks,null,2))
   console.log({...checks,deck:checks.deck.length})
   assert.ok(checks.hand<.0001&&checks.foot<.001&&checks.stretch<1.025)
   assert.ok(checks.sample>0&&checks.deck.length>0&&checks.lowest>-.003&&checks.bank>.85&&checks.speed>169)
 }
}

const planeNames=['CityPatch • Kestrel 07','Manta 21','CityPatch • Kestrel 12']
async function approach(page,id){
 return page.evaluate(({id,modelName})=>{
   const {g}=qa,{name,position}=g.plugins.states.flight.planes[id]
   qa.clear()
   if(!g.arrive({x:position.x-1.65,z:position.z-5.31,y:position.y,raw:true,yaw:2.761,pitch:-.027})){
      throw Error('Cannot reach the selected aircraft')
   }
   g.city.graphics.update(true);qa.advance(8)
   window.planeModel=g.scene.getObjectByName(modelName)
   if(!window.planeModel)throw Error('Missing aircraft model '+modelName)
   return name
 },{id,modelName:planeNames[id]})
}
export async function viewSwitch(page,shot,out){
 await approach(page,0)
 await page.evaluate(()=>{
   qa.hud.hidden=true
   qa.push('KeyE');qa.advance(138);qa.clear()
 })
 const rows=[]
 for(let i=0;i<97;i++){
   rows.push(await page.evaluate(i=>{
      const {g}=qa
      qa.clear()
      if([1,24,48,55,62].includes(i))qa.push('KeyC')
      qa.step()
      const c=g.camera
      const point=window.planeModel.worldToLocal(c.position.clone()).toArray()
      return {i,point,nose:g.plugins.states.flight.nose,position:c.position.toArray(),direction:c.quaternion.toArray()}
   },i))
   await shot('cockpit'+String(i).padStart(3,'0'))
 }
 writeFileSync(out+'/switch.json',JSON.stringify(rows,null,2))
 const distance=(a,b)=>Math.hypot(...a.point.map((x,i)=>x-b.point[i]))
 assert.ok(rows[22].nose&&!rows[45].nose&&rows.at(-1).nose)
 assert.ok(distance(rows[22],rows[45])>8,'cockpit and external views are distinct')
 assert.ok(distance(rows[22],rows.at(-1))<.05,'interrupted return reaches the same cockpit view')
 assert.ok(rows.slice(1).every((row,i)=>distance(row,rows[i])<2.3),'camera transitions continuously')
}
