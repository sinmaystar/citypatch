// Top-down coverage for the rain field. Terrain, walks, decks, solid roofs
// and arcades share this surface. Ignore actors and vehicles so drops
// cannot leave a moving dry patch underneath them.
import * as T from 'three'
const channel=28,span=128
export const underCover=`
 uniform sampler2D eaves;
 uniform vec2 canopyAnchor;
 float rainCeiling(vec2 at){
   vec2 uv=(at-canopyAnchor)*vec2(1.,-1.)/128.;
   if(max(abs(uv.x),abs(uv.y))>.499)return -300.;
   return 2400.-textureLod(eaves,uv+.5,0.).r*3199.;
 }
`
export function shelter(renderer){
 const camera=new T.OrthographicCamera(-64,64,64,-64,1,3200)
 camera.up.set(0,0,-1);camera.layers.set(channel)
 const side=1024
 const depth=new T.DepthTexture(side,side,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(side,side,{format:T.RedFormat,depthTexture:depth})
 const opaque=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 const centre=new T.Vector2(1e6,1e6)
 const fields={eaves:{value:depth},canopyAnchor:{value:centre}}
 function enroll(o){
   if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.isSprite||o.geometry?.isInstancedBufferGeometry)return
   if(o.material?.transparent||o.material?.alphaTest||o.material?.isShaderMaterial||!o.geometry?.attributes.position)return
   o.layers.enable(channel)
 }
 let dirty=false,show=false
 function update(g){
   const w=g.sg?.weather
   if(!w||!g.city?.graphics||max(w.rain,w.wet)<.002){show=false;return}
   const p=g.camera.position
   if(show&&abs(centre.x-p.x)<23&&abs(centre.y-p.z)<23&&!dirty){
     g.city.people?.canopy?.sample(renderer,fields)
     return
   }
   show=true
   const queued=g.city.graphics.queue.length
   dirty=queued>0
   const scene=g.scene
   g.city.graphics.root.traverseVisible(enroll)
   for(const layer of g.scene.children)if(layer.userData?.shelter)layer.traverseVisible(enroll)
   centre.set(round(p.x/8)*8,round(p.z/8)*8)
   camera.position.set(centre.x,2401,centre.y)
   camera.lookAt(centre.x,0,centre.y);camera.updateMatrixWorld(true)
   const prev=renderer.getRenderTarget(),back=scene.background,mat=scene.overrideMaterial
   const auto=renderer.shadowMap.autoUpdate,need=renderer.shadowMap.needsUpdate
   scene.background=null;scene.overrideMaterial=opaque
   renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false
   try{
     renderer.setRenderTarget(target);renderer.render(scene,camera)
   }finally{
     scene.background=back;scene.overrideMaterial=mat
     renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=need
     renderer.setRenderTarget(prev)
   }
   g.city.people?.canopy?.sample(renderer,fields)
 }
 return {fields,update}
}
const {max,abs,round}=Math
