/* global lens */
import assert from 'node:assert/strict'
export async function lawn(page,shot,out,mode){
 const variants=await page.evaluate(()=>{
     const {g}=qa
     qa.clear()
     g.arrive({x:-1227.123,y:11.28,z:-638.33,yaw:-.247,pitch:-.057,raw:true})
     g.sg.weather.set({mode:'clear',hour:16.927,rate:0})
     g.city.graphics.update(true)
     qa.advance(33);qa.clear();qa.hud.hidden=true;g.hero.visible=false
     if(!g.sg.voyagers)throw Error('The Barrage crowd was not submitted for rendering')
     window.lens=(id,shot,angle)=>{
       const crowd=g.sg.voyagers.filter(w=>w.role==='kite'||w.role==='picnic')
       const w=crowd[id],cam=g.camera
       const kite=w.role==='kite',close=shot==='grip',duo=shot==='blanket'
       const duo2=crowd[id+1]
       const [x,y,z,d,h]=close?[.37,1.37,-.35,.738,1.462]:kite?[.064,1.123,-.104,2.492,1.412]:[0,.48,-.2,1.949,.659]
       const u=duo?(w.x+duo2.x)*.5:w.x+x*Math.cos(w.yaw)-z*Math.sin(w.yaw)
       const v=duo?(w.z+duo2.z)*.5:w.z+x*Math.sin(w.yaw)+z*Math.cos(w.yaw)
       const distance=duo?2.746:kite&&!close?2.932:d
       cam.position.set(u+Math.sin(angle+w.yaw)*distance,w.y+(duo?.847:h),v-Math.cos(angle+w.yaw)*distance)
       cam.fov=close?28.1:kite?46.9:39.5;cam.near=.024
       cam.lookAt(u,w.y+y,v)
       cam.updateProjectionMatrix();cam.updateMatrixWorld()
       g.hero.visible=false
     }
     return g.sg.voyagers.filter(w=>w.role==='kite'||w.role==='picnic').map(w=>[w.role,w.style])
 })
 console.log(variants)
 assert.equal(variants.filter(w=>w[0]==='kite').length,5,'Barrage is missing its five kite flyers')
 assert.equal(variants.filter(w=>w[0]==='picnic').length,8,'Barrage is missing its eight picnic guests')
 const picture=async(id,name,shotType,angle)=>{
    await page.evaluate(p=>lens(...p),[id,shotType,angle])
    await shot(name)
 }
 for(let i=0;i<13;i++){
   if(i<5){
     await picture(i,'fly'+i,'portrait',-1.16)
     await picture(i,'grip'+i,'grip',1.098)
     if(i===0)for(let j=0;j<4;j++)await picture(i,'gripTurn'+j,'grip',j*1.571+.17)
   }else{
      await picture(i,'sit'+i,'portrait',i%2?.961:-1.197)
      if(i%2)await picture(i,'mat'+i,'blanket',1.586)
   }
 }
 if(mode.includes('Motion')){
    for(let k=0;k<60;k++){
       await page.evaluate(()=>qa.step())
       await picture(0,'kite'+String(k).padStart(3,'0'),'portrait',-1.247)
    }
    for(let k=0;k<60;k++){
       await page.evaluate(()=>qa.step())
       await picture(5,'duo'+String(k).padStart(3,'0'),'blanket',1.464)
    }
 }
}
