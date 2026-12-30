import * as T from 'three'
const {abs,cos,sin}=Math
const anchors=new WeakMap()
// Glass locations are read from the actual model, so cab-over and long-
// bonnet cars use different viewpoints. All three lenses face rearward.
export function mirrorLenses(body,cabin){
 if(anchors.has(body))return anchors.get(body)
 const sockets=[new T.Box3(),new T.Box3(),new T.Box3()]
 const temp=new T.Vector3()
 for(const mesh of [body,cabin]){
    const {position,treatment}=mesh.attributes
    for(let i=0;i<treatment.count;i++){
      const j=treatment.getX(i)-9
      if(j>=0&&j<3)sockets[j].expandByPoint(temp.fromBufferAttribute(position,i))
    }
 }
 const lenses=sockets.map(glass=>glass.isEmpty()?null:{glass,centre:glass.getCenter(new T.Vector3())})
 anchors.set(body,lenses);return lenses
}
// One shared atlas, only while driving. The side lenses use their own
// optical centres so kerbs and cars passing a wing can be seen at close
// range. At a steady heading the less central lens is updated between
// centre frames. No stale frame survives a vehicle change.
export function rearViews(){
 const camera=new T.PerspectiveCamera(22,3,.058,672)
 const aim=new T.Vector3(),up=new T.Vector3(),sample=new T.Vector3(),rotation=new T.Quaternion()
 const view=new T.Matrix4(),field=new T.Frustum()
 const ready=[-1,-1,-1,-1]
 let target=null,owner=null
 const release=()=>{
   if(owner){
      owner.state.rearFeed.value=null;owner.state.mirrorLive.value=0
      owner=null
   }
 }
 const render=(frame,car,viewer,time)=>{
   if(!car||car.rear||car.view!==1||!car.model.userData.mirrors){
     release();return
   }
   const u=car.model.userData
   if(owner!==u){
     release();owner=u;ready.fill(-1)
   }
   const state=u.state
   if(!target){
     target=new T.WebGLRenderTarget(1024,456,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
     target.texture.name='Driver • mirrors and parking camera'
     target.scissorTest=true
   }
   const priority=[]
   u.frame.getWorldQuaternion(rotation)
   const left=car.spec.eye[0]<0
   if(left){
     // A wide mirror can extend into the view even when its centre is
     // far off screen. Test the glass in the same frame as its bounds.
     view.multiplyMatrices(viewer.projectionMatrix,viewer.matrixWorldInverse).multiply(u.frame.matrixWorld)
     field.setFromProjectionMatrix(view)
   }
   for(let i=0;i<3;i++){
     const lens=u.mirrors[i]
     if(!lens)continue
     if(left){
       if(!field.intersectsBox(lens.glass))continue
     }else{
       u.frame.localToWorld(sample.copy(lens.centre))
       sample.project(viewer)
       if(!(sample.z<1&&sample.z> -1&&abs(sample.x)<(i?1.15:1.286)&&abs(sample.y)<1.24))continue
     }
     const age=time-ready[i]
     if(ready[i]<0||age<-.01||age>=(frame.quality?(i?.049:.032):.082))priority.push({i,age})
   }
   if(state.reverseMode.value>.5){
     if(ready[3]<0||time<ready[3]||time-ready[3]>=.031)priority.push({i:3,age:Math.max(.135,time-ready[3])})
   }else ready[3]=-1
   if(!priority.length)return
   priority.sort((a,b)=>b.age-a.age)
   state.rearFeed.value=null;state.mirrorLive.value=0
   try{
    let n=0
    for(const {i,age} of priority){
      // Keep all visible surfaces current if time advanced by a long
      // step (e.g. resuming the game or showing an unvisited wing).
      if(n&&age<.134)break
      const side=i===1?-1:i===2?1:0
      const low=i===3,height=low?288:168,width=side?256:512,x=i===1?512:i===2?768:0
      camera.aspect=width/height
      // 2/3 is the vertical half-field tangent also used to project the
      // reversing marks from the ground plane into the console display.
      camera.fov=low?2*Math.atan(2/3)*180/Math.PI:i?32:19.8
      if(low)camera.position.set(0,state.reverseLens.value.y,car.spec.length*.5+.067)
      else{camera.position.copy(u.mirrors[i].centre);camera.position.z+=i?.051:.041}
      u.frame.localToWorld(camera.position)
      camera.up.copy(up.set(0,1,0).applyQuaternion(rotation))
      const angle=side*.213
      aim.set(sin(angle),low?-.5:i?-.147:-.037,cos(angle)).applyQuaternion(rotation).add(camera.position)
      camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
      target.viewport.set(x,low?168:0,width,height)
      target.scissor.copy(target.viewport)
      frame.world(camera,target)
      n++;ready[i]=time
    }
   }finally{
     state.rearFeed.value=target.texture;state.mirrorLive.value=1
   }
 }
 render.release=release
 render.dispose=()=>{release();target?.dispose();target=null}
 return render
}
