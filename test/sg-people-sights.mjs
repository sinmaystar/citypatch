// The three relays belong to CityPatch's fictional offshore range.
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export async function sights(page,shot,out,mode){
 const motion=mode==='sightMotion',side=mode==='sightSide',portrait=mode==='sightMobile'
 const samples=[]
 const barrelMode=mode==='sightAction',angles=mode==='sightAngles',rapid=mode==='sightRapid'
 if(portrait)await page.setViewportSize({width:468,height:884})
 async function action(name,frames,keys=[],lock=false){
   const part=[]
   for(let i=0;i<frames;i++){
      const row=await page.evaluate(({keys,i,lock})=>{
         const {g}=qa
         if(i===0){qa.clear();for(const k of keys)qa.push(k)}
         const aim=g.p.clone().copy(window.relayAim)
         if(lock){
           const p=g.camera.position
           g.yaw=Math.atan2(aim.x-p.x,p.z-aim.z)
           g.pitch=Math.atan2(aim.y-p.y+(g.mount&&g.plugins.id==='tank'?.154:0),Math.hypot(aim.z-p.z,aim.x-p.x))
           g.lastLook=g.t
         }
         qa.step()
         const {combat,tank}=g.plugins.states
         const {glass}=g.plugins.lens()??{}
         const {hitmark}=g.plugins.query('combat.status')
         return {i,scope:combat.scope,mount:g.mount?g.plugins.id:undefined,eye:g.camera.position.toArray(),fov:g.camera.fov,
            helm:g.hero.visible,rounds:combat.ammo[1],shell:tank.shots,sight:tank.zoom,barrel:tank.stroke,
            hit:hitmark,breath:glass?.z===1,relay:combat.station.count,aim:aim.project(g.camera).toArray(),
            phase:glass?.x??0,focus:glass?.y??0}
      },{keys,i,lock})
      part.push(row)
      if(!motion&&![0,1,2,3,5,6,9,14,21,27,34,48,frames-1].includes(i))continue
      if(side||barrelMode)await page.evaluate(()=>{
         const {g}=qa,c=g.camera,h=g.hero,p=g.p.clone()
         window.sideKeep=[c.position.clone(),c.quaternion.clone(),c.near,c.fov,h.visible,qa.hud.hidden,h.userData.eyeCover.opacity]
         if(g.mount&&g.plugins.id==='tank'){
            c.position.set(-9.77,3.673,-4.26).add(p)
            c.lookAt(p.add(p.clone().set(0,1.941,-1.926)));c.fov=34
         }else if(window.actionView){
            c.position.set(1.86,1.668,-1.861).add(p)
            c.lookAt(p.add(p.clone().set(0,1.434,-.67)));c.fov=34
         }else{
            c.position.set(-1.361,1.671,-.952).add(p)
            c.lookAt(p.add(p.clone().set(0,1.487,-.287)));c.fov=42
         }
         c.near=.07;c.updateProjectionMatrix();c.updateMatrixWorld(true)
         h.visible=true;h.userData.eyeCover.opacity=1;qa.hud.hidden=true
      })
      await shot(name+String(i).padStart(3,'0'))
      if(side||barrelMode)await page.evaluate(()=>{
         const {g}=qa,c=g.camera
         const [p,q,n,f,v,h,o]=window.sideKeep
         c.position.copy(p);c.quaternion.copy(q);c.near=n;c.fov=f;c.updateProjectionMatrix();c.updateMatrixWorld(true);g.hero.visible=v;g.hero.userData.eyeCover.opacity=o;qa.hud.hidden=h
      })
   }
   const last=part.at(-1)
   console.log('end',name,last.mount,last.scope,last.sight,last.rounds,last.relay,last.fov.toFixed(2),last.aim.map(v=>+v.toFixed(3)))
   samples.push({name,part})
   writeFileSync(out+'/optics.json',JSON.stringify(samples))
   return last
 }
 await page.evaluate(()=>{
    const {g}=qa
    qa.clear();qa.hud.hidden=false
    g.arrive({x:856.5,z:897.6,y:2.25,raw:true,yaw:.036,pitch:.003})
    g.city.graphics.update(true);qa.advance(7)
    window.relayAim=g.plugins.query('combat.targets').find(target=>target.kind==='relay')?.aim
    if(!window.relayAim)throw Error('No relay found on the fictional offshore range')
 })
 if(mode==='sightLow')await page.evaluate(()=>{qa.g.save.quality=false;qa.g.touch=true})
 await action('rifle',18,['Digit2'])
 if(mode==='sightSnap'){
    await page.evaluate(()=>{const {g}=qa,v=g.p.clone().copy(window.relayAim).sub(g.camera.position)
       g.yaw=Math.atan2(v.x,-v.z);g.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))})
    const v=await action('quick',8,['KeyK','KeyJ'])
    assert.equal(v.rounds,5)
    assert.equal(v.relay,1)
    assert.ok(samples.at(-1).part[0].phase<.05)
    await action('stay',18,['KeyK'])
    const baseline=await page.evaluate(()=>[qa.g.yaw,qa.g.pitch])
    for(const k of [1,-1]){
       await page.evaluate(({k,baseline:[yaw,pitch]})=>{const {g}=qa
         g.yaw=yaw+k*.237;g.pitch=pitch+k*.078;g.lastLook=g.t
       },{k,baseline})
       const name=k<0?'left':'right'
       const tail=await action(name,17,['KeyK'])
       const [start]=samples.at(-1).part
       assert.ok(k*start.aim[0]<-.5,'the camera moves the target to the opposite side')
       assert.ok(Math.abs(tail.aim[0]-start.aim[0])<.04&&tail.focus>.8,'the aim settles without losing focus')
    }
    await action('reload',102,['KeyR','KeyK'])
    assert.equal(samples.at(-1).part.at(-1).rounds,6)
    return
 }
 if(angles){
    await page.evaluate(()=>{
      qa.clear();qa.push('KeyK')
      qa.advance(27)
      const {g}=qa
      qa.clear();qa.hud.hidden=true
    })
    for(const crouch of [0,1])for(const pitch of [-1,-.43,0,.43,1]){
       for(const side of [-1,1]){
          await page.evaluate(({crouch,pitch,side})=>{
            const {g}=qa,c=g.camera,h=g.hero
            for(let i=0;i<16;i++)h.userData.pose({t:g.t,dt:1/60,animation:{weapon:1,aim:true},crouch,pitch})
            h.visible=true;h.userData.eyeCover.opacity=1
            const p=h.getObjectByName('pilot-helmet').getWorldPosition(g.p.clone())
            c.position.set(1.31*side,.178,-.918).add(p)
            c.lookAt(p.add(p.clone().set(0,-.189+.179*Math.sin(pitch),-.24*Math.cos(pitch))))
            c.fov=30;c.near=.07;c.updateProjectionMatrix();c.updateMatrixWorld(true)
          },{crouch,pitch,side})
          await shot('angle'+crouch+(side>0?'R':'L')+Math.round(100+100*pitch))
       }
    }
    return
 }
 if(rapid){
    await page.evaluate(()=>{qa.g.save.shake=true})
    for(const [name,hold,n] of [['enter',true,23],['release',false,2],['again',true,8],['short',false,4],['peek',true,3],['leave',false,17]]){
       const v=await action(name,n,hold?['KeyK']:[])
       assert.equal(v.scope,hold)
    }
    await page.evaluate(()=>{qa.g.save.shake=false})
    await action('still',22,['KeyK'])
    let v=await action('stillFire',9,['KeyK','KeyJ'])
    assert.equal(v.rounds,5)
    assert.ok(v.scope&&v.fov<30)
    await page.evaluate(()=>{const {g}=qa
       qa.clear();g.arrive({x:-11967,z:-8759,yaw:.27,pitch:.036})
       if(g.plugins.lens()||g.plugins.states.combat.scope)throw Error('stale sight after travel')
    })
    await shot('arrival')
    return
 }
 if(barrelMode){
    await page.evaluate(()=>{window.actionView=true})
    await action('hip',37,['KeyJ'])
    await action('carbine',23,['Digit1'])
    await action('carbineFire',19,['KeyJ'])
    return
 }
 let a=await action('in',31,['KeyK'],true)
 assert.equal(a.scope,true)
 a=await action('hold',34,['KeyK','ShiftLeft'],true)
 assert.ok(a.breath)
 a=await action('fire',38,['KeyK','ShiftLeft','KeyJ'])
 assert.equal(a.rounds,5);assert.equal(a.relay,1)
 await action('out',32)
 await page.evaluate(()=>{
   const {g}=qa
   qa.clear();g.plugins.reset('reset')
   const tank=g.scene.getObjectByName('tank')
   if(!g.arrive({x:tank.position.x+2.71,z:tank.position.z,y:tank.position.y,raw:true,yaw:.036,pitch:.003})){
      throw Error('Cannot reach the parked tank')
   }
   qa.advance(7)
   if(g.near()?.text!=='驾驶坦克')throw Error('Parked tank interaction: '+g.near()?.text)
 })
 a=await action('tank',63,['KeyE'])
 assert.equal(a.mount,'tank')
 a=await action('optic',32,['KeyK'],true)
 assert.equal(a.sight,true)
 a=await action('launch',55,['KeyK','KeyJ'],true)
 assert.ok(a.shell>0)
 assert.equal(a.relay,1)
 await action('loading',46,['KeyK'])
 await action('release',32)
 await action('heavy',19,['KeyJ'])
 await action('recover',31)
}
