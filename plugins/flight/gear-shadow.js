import * as T from 'three'

// Broad skylight occlusion under the airframe and two much smaller lobes at
// each tyre. The deck material and sun map handle directional shadows.
const card=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)
const shade=new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,
 vertexShader:`
   varying vec2 p;
   varying float amount;
   void main(){
     p=uv*2.-1.;
     vec4 world=instanceMatrix*vec4(position,1.);
     amount=instanceColor.r*(1.-smoothstep(39.,59.,distance(cameraPosition,world.xyz)));
     gl_Position=projectionMatrix*viewMatrix*world;
   }`,
 fragmentShader:`
   varying vec2 p;
   varying float amount;
   void main(){
     float f=max(0.,1.-dot(p,p));
     gl_FragColor=vec4(.002,.003,.006,amount*f*f);
     #include <colorspace_fragment>
   }`
})
const smooth=T.MathUtils.smoothstep
export function gearShadow(stage,v,base){
 const shadow=new T.InstancedMesh(card,shade,11)
 shadow.name='Deck contact • '+v.name
 shadow.visible=false
 stage.add(shadow)
 const stamp=new T.Object3D(),color=new T.Color(),centre=new T.Vector3()
 let deck=v.home.y
 v.model.userData.deckHeight=deck
 let count=0
 function ellipse(p,w,d,opacity,h=.022){
   stamp.position.set(p.x,deck+h,p.z)
   stamp.scale.set(w,1,d)
   stamp.updateMatrix()
   shadow.setMatrixAt(count,stamp.matrix)
   shadow.setColorAt(count++,color.setRGB(opacity,0,0))
 }
 function belly(z,w,d,a){
   centre.set(0,0,z).applyQuaternion(v.model.quaternion).add(v.p)
   ellipse(centre,w,d,a)
 }
 return dt=>{
   const {p,model,gear,mode}=v
   deck=v.field?v.pad.end.y:v.home.y;v.model.userData.deckHeight=deck
   const gap=p.y-deck
   // Keep each footprint inside its runway or VTOL stand. Fade before
   // the stern, where an approaching jet can already be very low.
   const safe=v.field?true:v.variant?Math.abs(base.lengthwise(p)-base.lengthwise(v.home))<2&&Math.abs(base.crosswise(p)-base.crosswise(v.home))<1:
     Math.abs(base.lengthwise(p))<base.halfLength-6.5&&Math.abs(base.crosswise(p)-base.crosswise(v.home))<5
   shadow.visible=model.visible&&safe&&gap>=-.1&&gap<3.5&&mode!=='fly'
   if(!shadow.visible)return
   if(mode==='park'&&dt&&shadow.userData.parked)return
   shadow.userData.parked=mode==='park'
   const edge=v.field?1:1-smooth(Math.abs(base.lengthwise(p)),base.halfLength-10,base.halfLength-6.5)
   const fade=(1-smooth(gap,0,3.5))*edge
   count=0
   stamp.rotation.y=-v.yaw
   belly(.17,2.05,5.92,.32*fade)
   belly(1.25,4.27,2.67,.16*fade)
   belly(-2.42,1.09,2.53,.17*fade)
   if(gear>.9)for(const leg of model.userData.legs){
     const {wheel,offsets,radius,halfWidth}=leg.userData
     for(const x of offsets){
       wheel.localToWorld(centre.set(x,0,0))
       const lift=Math.max(0,centre.y-deck-radius)
       const contact=(1-smooth(lift,0,.33))*edge
       if(contact>0){
         ellipse(centre,halfWidth*4.6,radius*2.1,.48*contact,.011)
         ellipse(centre,halfWidth*2.46,radius*1.02,.91*(1-smooth(lift,0,.09))*edge,.007)
       }
     }
   }
   shadow.count=count
   shadow.instanceMatrix.needsUpdate=shadow.instanceColor.needsUpdate=true
   shadow.computeBoundingSphere()
 }
}
