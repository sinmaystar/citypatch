/* global jeans, testRide */
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
export async function boardings(page,shot,out,mode){
 const frames=mode==='crossMotion',look=mode!=='crossPlay'
 const manual=[0,3,8,15,19,24,27,31,35,39,44,49,53,57,62]
 for(const kind of ['bike','moto','tank','plane']){
   const setup=await page.evaluate(kind=>{
      const {g}=qa
      qa.clear();qa.hud.hidden=true
      const plane=kind==='plane',tank=kind==='tank'
      const near=plane?g.plugins.states.flight.planes[0].position:
        g.pack.map.vehicles.find(row=>row.kind===kind)
      const name=plane?'CityPatch • Kestrel 07':kind
      const anchor=g.p.clone().set(near.x,near.y??g.sg.land(near.x,near.z),near.z)
      const model=g.scene.getObjectsByProperty('name',name)
        .sort((a,b)=>a.position.distanceToSquared(anchor)-b.position.distanceToSquared(anchor))[0]
      if(!model)throw Error('Missing '+kind+' geometry at '+anchor.toArray())
      const {x:mx,y,z:mz}=model.position
      const bearing=-model.rotation.y
      const side=tank?2.71:1.281
      const x=plane?mx-1.65:mx+Math.cos(bearing)*side
      const z=plane?mz-5.31:mz+Math.sin(bearing)*side
      const yaw=plane?2.761:bearing-Math.PI/2,pitch=-.174
      window.testRide={kind,model}
      g.arrive({x,z,y,yaw,pitch,raw:true})
      g.city.graphics.update(true);qa.advance(12)
      window.jeans=g.hero.userData.paddles.slice(2)
      return [kind,model.position.toArray(),g.p.toArray(),g.near()?.text]
   },kind)
   console.log('visit',JSON.stringify(setup))
   assert.match(setup[3]??'',kind==='plane'?/驾驶 红隼/:kind==='tank'?/驾驶坦克/:/骑/,kind+' boarding offer')
   for(const exit of [false,true]){
     const rows=[]
     for(let i=0;i<64;i++){
       const stats=await page.evaluate(({i,look})=>{
         const {g}=qa,v=testRide
         if(i===0)qa.clear()
         if(i===1)qa.push('KeyE')
         if(i===2)qa.clear()
         if(i>0)qa.step()
         const {hero,camera}=g,{seat}=v.model.userData
         v.model.updateMatrixWorld(true);hero.updateWorldMatrix(true,true)
         const p=g.p.clone(),inverse=seat.matrixWorld.clone().invert()
         const pose=mesh=>p.setFromMatrixPosition(mesh.matrixWorld).toArray()
         const feet=jeans.map(o=>pose(o))
         const local=jeans.map(o=>p.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inverse).toArray())
         const arms=hero.userData.paddles.slice(0,2)
         const palms=arms.map(o=>p.set(0,-.319,0).applyMatrix4(o.matrixWorld).toArray())
         const hip=pose(jeans[0].parent.parent.parent.parent)
         const cam=camera.position.toArray(),head=pose(hero.getObjectByName('hero-mask')?.parent||jeans[0].parent.parent.parent.parent.children[0])
         if(look){
            const tall=v.kind==='tank'||v.kind==='plane'
            const rot=v.model.quaternion
            const at=tall?p.set(1.105,1.95,-.369):p.set(.248,1,.16)
            if(v.kind==='plane')at.set(-1.681,2.318,-2.387)
            camera.position.set(...(tall?[7.08,4.131,5.38]:[-2.836,1.812,3.96]))
            if(v.kind==='plane')camera.position.set(-5.14,3.11,-10.872)
            camera.position.applyQuaternion(rot).add(v.model.position)
            camera.lookAt(at.applyQuaternion(rot).add(v.model.position))
            camera.fov=tall?38:30;camera.near=.213;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
         }
         return {i,ride:g.mount?.seat===seat?v.kind:undefined,feet,local,palms,hip,head,cam,visible:!!hero.visible}
       },{i,look})
       rows.push(stats)
       if(frames||manual.includes(i))await shot(kind+(exit?'Out':'In')+String(i).padStart(3,'0'))
     }
     writeFileSync(out+'/'+kind+(exit?'Out':'In')+'.json',JSON.stringify(rows))
     assert.equal(rows.at(-1).ride,exit?undefined:kind)
     const moving=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
     const changes=f=>rows.slice(1).map((row,i)=>[i+1,moving(f(row),f(rows[i]))]).sort((a,b)=>b[1]-a[1]).slice(0,2)
     console.log(kind,exit?'OUT':'IN','cam,waist,heel,palm',JSON.stringify([changes(a=>a.cam),changes(a=>a.hip),changes(a=>a.feet[0]),changes(a=>a.palms[0])]))
   }
 }
}
