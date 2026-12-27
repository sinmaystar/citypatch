// The camera, actor's fingers, upper forearm, serving spoon and morsel
// share one time base. The utensil stays at rest until fingertip contact.
import * as T from 'three'
import {playerPalm} from '../../src/models/people/model.js'
import {spoonful} from './kitchen.js'
const {min,max,sin,cos,PI,hypot}=Math,tau=PI*2
const clamp=t=>max(0,min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
function spoonHand(){
 const geometry=playerPalm(1,true),p=geometry.attributes.position,a=geometry.attributes.occlusion
 const c=new T.Color(0xb98060),color=[]
 // Narrow the original large diameter grip to a lightly pinched handle.
 // Retain finger lengths and let the wrist turn out towards the elbow.
 for(let j=0;j<p.count;j++){
   let x=p.getX(j),y=p.getY(j)+.319,z=p.getZ(j)
   const r=hypot(x,y)
   const ratio=mix(.51,1,smooth((r-.019)/.046))
   x*=ratio;y*=ratio
   const u=smooth((y-.013)/.073)
   z+=u*.062
   const h=a.getX(j)
   color.push(c.r*h,c.g*h,c.b*h)
   p.setXYZ(j,y,x,-z+u*.138)
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));geometry.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.762,side:T.DoubleSide})
 const hand=new T.Mesh(geometry,mat);hand.name='River table • grip';hand.castShadow=hand.receiveShadow=true
 const root=new T.Group();root.add(hand)
 // Use a transverse loft for the wrist and the changing section towards
 // the elbow. The final rows remain behind the player's near foreground.
 const faces=[],pos=[],tint=[]
 const axis=[
   [.061,.008,.049,.021,.022],[.073,.008,.067,.025,.031],[.086,.01,.083,.026,.032],
   [.104,.011,.102,.029,.034],[.138,.012,.143,.034,.039],[.166,.011,.18,.042,.046],
   [.206,.002,.226,.047,.053],[.267,-.026,.284,.051,.054],[.354,-.054,.426,.057,.057]
 ]
 const n=19
 for(let i=0;i<axis.length;i++){
    const [x,y,z,s,t]=axis[i]
    for(let j=0;j<n;j++){
       const a=2*PI*j/n,u=sin(a),h=cos(a)
       pos.push(x+u*t*.749,y+h*s,z-u*t*.657)
       const weight=.874+.116*h-.108*max(0,1-i*.51)
       tint.push(c.r*weight,c.g*weight,c.b*weight)
       if(i){
         const v=i*n+j,r=i*n+(j+1)%n
         faces.push(v-n,v,r,r,r-n,v-n)
       }
    }
 }
 const arm=new T.BufferGeometry()
 arm.setAttribute('position',new T.Float32BufferAttribute(pos,3));arm.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 arm.setIndex(faces);arm.computeVertexNormals()
 const body=new T.Mesh(arm,mat);body.receiveShadow=true
 // Keep the elbow near the diner's side when the spoon rotates in the
 // hand. Only the first ring is carried rigidly by the wrist, with the
 // following rings lofted toward the moving elbow in table coordinates.
 const world=new T.Vector3(),start=new T.Vector3(),mid=new T.Vector3(),end=new T.Vector3()
 const normal=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3(),local=new T.Vector3()
 const lift=(tray,tool,t)=>{
    if(body.parent!==tray)tray.add(body)
    body.visible=root.visible
    if(!body.visible)return
    const reach=(x,y,z,out)=>out.set(x,y,z).applyQuaternion(root.quaternion).add(root.position)
      .applyQuaternion(tool.quaternion).add(tool.position)
    reach(.061,.009,.046,start)
    const approach=1.-smooth(t/.409)
    end.set(.354+.22*approach,.066+.067*smooth((t-.69)/.977),.627)
    const a=arm.attributes.position
    const dir=new T.Vector3(.611,.029,.77).applyQuaternion(root.quaternion).applyQuaternion(tool.quaternion)
    const len=start.distanceTo(end)
    const bend=min(.114,len*.392)
    mid.copy(start).addScaledVector(dir,bend)
    for(let i=0;i<axis.length;i++){
        const [, , ,s,w]=axis[i]
        const f=[0,.033,.078,.144,.26,.41,.583,.781,1][i],v=1-f
        const taper=.913+.064*v
        world.copy(start).multiplyScalar(v*v).addScaledVector(mid,2*v*f).addScaledVector(end,f*f)
        normal.subVectors(mid,start).multiplyScalar(v).addScaledVector(local.subVectors(end,mid),f).normalize()
        right.set(normal.z,0,-normal.x).normalize()
        up.crossVectors(normal,right)
        for(let j=0;j<n;j++){
           const a0=j*tau/n
           local.copy(world).addScaledVector(right,taper*w*sin(a0)).addScaledVector(up,taper*s*cos(a0))
           a.setXYZ(i*n+j,local.x,local.y,local.z)
        }
    }
    a.needsUpdate=true
    arm.computeVertexNormals();arm.computeBoundingSphere()
 }
 return {root,lift}
}
const keys=[
 // seconds, grip base x y z, wrist yaw pitch roll
 [0,.132,.001,.029,0,0,0],[.33,.132,.001,.029,0,0,0],
 [.52,.132,.083,.064,.588,-.302,.114],
 [.756,.049,.138,.109,1.036,-.376,.193],
 [1.012,.023,.089,.139,1.292,-.261,.184],
 [1.137,.011,.073,.146,1.363,-.301,.007],
 [1.361,.019,.154,.205,1.217,-.209,-.123],
 [1.58,.051,.251,.348,1.178,-.072,-.041],
 [1.799,.063,.354,.476,1.223,-.097,.183],
 [1.978,.064,.369,.509,1.231,-.121,.246],
 [2.135,.081,.266,.447,1.109,-.137,.103],
 [2.381,.244,.101,.327,.878,-.279,0],
 [2.66,.643,.008,.255,.707,-.11,.012]
]
function pose(t){
 let idx=1
 while(idx+1<keys.length&&keys[idx][0]<t)idx++
 const a=keys[max(0,idx-2)],b=keys[idx-1],c=keys[idx],d=keys[min(keys.length-1,idx+1)]
 const u=clamp((t-b[0])/(c[0]-b[0])),s=smooth(u)
 return b.slice(1).map((v,j)=>{
    const i=j+1
    const begin=idx<3?0:(c[i]-a[i])/(c[0]-a[0])
    const end=idx<2?0:(d[i]-b[i])/(d[0]-b[0])
    return mix(v,c[i],s)+u*(1-u)*(c[0]-b[0])*(begin*(1-u)-end*u)
 })
}
export function tasting(tray,fork){
 const tool=new T.Group(),{root:hand,lift}=spoonHand(),bites=[0,1,2].map(spoonful)
 const spoon=fork.getObjectByName('Steel tableware')
 tool.add(spoon);tool.add(hand);tool.add(...bites)
 tray.add(tool)
 return (t,id)=>{
    const [x,y,z,a,b,c]=pose(t)
    const contact=smooth((t-.767)/.284)*smooth((1.422-t)/.318)
    const scoop=(id===1?.021:id===2?-.026:-.011)*contact
    tool.position.set(x+(id===0?-.048:id===1?-.024:0)*contact,y+scoop,z-(id===0?.092:id===1?.056:0)*contact)
    tool.rotation.set(b,a,c,'YXZ')
    hand.visible=t>0&&t<2.659
    const off=1-smooth(t/.367)
    hand.position.set(.52*off,.009+.02*(1-smooth((t-.356)/.175))+.133*off,.059+.337*off)
    hand.rotation.set(-.064,-a*.341,-.063,'YXZ')
    lift(tray,tool,t)
    for(let i=0;i<bites.length;i++){
       const scoop=smooth((t-1.018)/.126)*smooth((1.966-t)/.129)
       const b=bites[i]
       b.visible=i===id&&scoop>.01
       b.scale.set(.35+.65*scoop,scoop,1)
       b.position.y=.0096*(1-scoop)
    }
 }
}

