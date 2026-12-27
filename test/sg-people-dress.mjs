// Portrait, wrist, cuff, brake lever and steering views. No player or
// vehicle transforms are overridden while evaluating the pose.
import assert from 'node:assert/strict'
export async function dress(page,shot,motion=false){
 const enter=([x,z,yaw])=>page.evaluate(({x,z,yaw})=>{
   const {g,hud}=qa;qa.clear()
   g.arrive({x,z,yaw,raw:true,pitch:-.109})
   g.city.graphics.update(true);g.sg.weather.set({hour:14.2,mode:'clear',rate:0})
   g.strolling=true;qa.advance(31);hud.hidden=true
   window.regular={f:g.camera.fov,near:g.camera.near}
 },{x,z,yaw})
 const act=(n,...keys)=>page.evaluate(({n,keys})=>{
   qa.clear()
   for(const k of keys)qa.push(k)
   qa.advance(n)
   return qa.g.mount?qa.g.plugins.states.cycling?.kind:undefined
 },{n,keys})
 const view=async(name,target,offset,aim,f=33)=>{
   await page.evaluate(({target,offset,aim,f})=>{
      const {g}=qa,c=g.camera,h=g.hero
      window.preShot=[c.position.clone(),c.quaternion.clone()]
      h.updateMatrixWorld(true)
      const shell=h.getObjectByName('City • shaded walkwear')
      const parent=target==='face'?h.userData.headJoint:target==='body'?h:shell.skeleton.bones[target]
      const O=parent.getWorldPosition(g.p.clone())
      const Q=(target==='face'?parent:h).getWorldQuaternion(c.quaternion.clone())
      const p=a=>g.p.clone().fromArray(a).applyQuaternion(Q).add(O)
      c.position.copy(p(offset));c.near=.022;c.fov=f
      c.lookAt(p(aim));c.updateProjectionMatrix();c.updateMatrixWorld()
   },{target,offset,aim,f})
   await shot(name)
   await page.evaluate(()=>{
     const c=qa.g.camera,[p,q]=window.preShot
     c.position.copy(p);c.quaternion.copy(q);c.fov=window.regular.f;c.near=window.regular.near
     c.updateProjectionMatrix();c.updateMatrixWorld()
   })
 }
 await enter([-4183.568,-924.13,2.094])
 if(motion){
   for(let i=0;i<86;i++){
      await act(1)
      await view('eye'+String(i).padStart(3,'0'),'face',[.098,.031,-.677],[0,-.021,-.011],31)
   }
   return
 }
 for(const [k,a] of [['face',[.098,.031,-.677]],['half',[-.497,.073,-.493]],['ear',[.646,.105,-.142]],
    ['rear',[.324,-.033,.585]],['crown',[-.193,.512,.409]]])await view(k,'face',a,[0,-.021,-.011],31)
 await view('portrait','body',[-.675,1.651,-1.772],[0,1.399,0],33)
 await view('case','body',[.716,1.406,1.1],[0,1.12,0],32)
 await view('hand','body',[.824,1.15,-.283],[.256,.946,-.078],37)
 await enter([-3067.841,-1293.289,-2.29])
 assert.equal(await act(64,'KeyE'),'bike')
 await act(39,'KeyW')
 await view('sleeve',17,[.932,.207,-.359],[-.133,.113,.103])
 for(let i=0;i<=34;i++){
   await act(1,...(i<4?['KeyW']:i<23?['Space']:[]))
   if(i%3!==0)continue
   await view('squeeze'+i,17,[.086,.158,-.343],[0,0,-.018],32)
   if(i===0||i===12){
     await view('along'+i,17,[.369,.021,.069],[0,0,-.018],34)
     await view('below'+i,17,[.127,-.257,-.205],[0,0,-.018],36)
     await view('left'+i,16,[-.305,.186,-.192],[.011,0,.029],39)
     await view('top'+i,17,[.126,.383,-.028],[0,0,0],34)
   }
 }
 await view('recovery','body',[-2.8,.986,-2.9],[0,1,0],33)
 await act(64,'KeyE')
}
