// Sculpt, painted coat and mobile bone weights from Blender. The collared
// dog belongs to a pedestrian. It never enters the wildlife target list.
import * as T from 'three'
import {special} from '../../../art/sg-people-special.js'
import {unpack,layers,bristles,geometry} from '../../../src/models/animals/mesh.js'
import {skeleton,joint,legsPose} from '../../../src/models/animals/rig.js'
import {coatMaterial} from '../../../src/models/animals/coat.js'
import {v} from '../../../src/models/actors/actors-model.js'
const {PI,sin,cos,max,min,abs}=Math
const {smoothstep}=T.MathUtils
const rig={
 neck:[0,.453,-.176],poll:[0,.573,-.28],eye:[.049,.581,-.38],nose:[0,.549,-.49],
 ear:[.051,.628,-.292],tail:[0,.443,.2],
 legs:[[[.067,.397,-.187],[.074,.248,-.127],[.067,.079,-.154],[.066,.027,-.178]],
   [[.062,.407,.174],[.073,.256,.104],[.067,.111,.231],[.066,.027,.198]]]
}
let mesh
function animal(){
 if(mesh)return mesh
 const coat=unpack(special),layer=layers(coat)
 const {oval,sweep,surface}=layer
 bristles(coat,layer,false,false,true)
 // Short glossy nose leather, nostrils, a fine relaxed mouth line and
 // reflective corneas. The orbital socket and lower jaw are in the sculpt.
 oval(0x211c1c,2,2,0,.548,-.485,.024,.016,.013,.158,0,0,18)
 for(const s of [-1,1]){
    oval(0x100f0f,2,2,.013*s,.548,-.495,.006,.0037,.002,.19,-.198*s,-.152*s,10)
    oval(0x2e2019,2,3,.049*s,.581,-.378,.0117,.0107,.0134,-.146,0,.242*s,13)
    oval(0x120f0d,2,3,.052*s,.582,-.384,.0077,.0071,.0091,.083,.071,.412*s,13)
    oval(0xfae8c5,2,4,.055*s,.585,-.391,.0016,.0016,.0016,0,0,0,8)
    sweep(0x43291e,2,7,[[.032*s,.58,-.399,.001],[.041*s,.589,-.391,.0025],
       [.051*s,.592,-.381,.0029],[.059*s,.59,-.37,.002],[.066*s,.583,-.358,.0003]],7)
    sweep(0x452821,2,6,[[.004*s,.517,-.485,.0009],[.027*s,.516,-.466,.0012],
       [.033*s,.517,-.451,.0018],[.032*s,.521,-.423,.0024],
       [.039*s,.525,-.392,.0023],[.047*s,.533,-.369,.0003]],7)
 }
 // A tapered collar in the angled plane perpendicular to the neck.
 const loop=(u,t)=>{
   const a=t*2*PI
   const rx=.0815+.008*u,rz=.086+.004*u
   return [v(rx*sin(a),.526-.026*u+.353*rz*cos(a),-.221+.011*u+.939*rz*cos(a)),.838+.162*sin(PI*u)]
 }
 surface(0x285362,1,6,26,6,loop)
 for(const u0 of [.013,.919])surface(0x54919a,1,6,26,1,(u,t)=>{
   const [q]=loop(u0+.064*u,t);q.x*=1.006
   q.z+=.0007*cos(t*PI*2)
   return [q,1]
 })
 surface(0xae9e76,1,2,12,16,(u,t)=>{
    const a=2*PI*u,b=2*PI*t
    const r=.013+.0027*cos(b)
    return [v(.0027*sin(b),.554+r*cos(a),-.132+r*sin(a)),1]
 })
 oval(0xd2ae76,1,2,0,.445,-.302,.014,.018,.003,0,0,.012)
 sweep(0x99876c,1,2,[[0,.474,-.304,.002],[0,.459,-.303,.0025]],6)
 mesh=geometry(coat)
 return mesh
}
const aim=v(),axis=v(),up=v(0,1,0),across=v(),vector=v(),base=v(),offset=v()
function lead(){
 const n=15,m=5,geometry=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array((n+1)*m*3),3),index=[]
 pos.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=i*m+j,b=i*m+(j+1)%m
   index.push(a,b,b+m,b+m,a+m,a)
 }
 geometry.setIndex(index);geometry.setAttribute('position',pos)
 const wire=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x234251,side:T.DoubleSide}))
 wire.frustumCulled=false
 wire.name='Woven slip lead'
 wire.userData.follow=(from,to,swing)=>{
    aim.subVectors(to,from)
    const slack=min(.272,max(.046,.457-.297*aim.length()))
    across.crossVectors(aim,up).normalize()
    for(let i=0;i<=n;i++){
      const q=i/n,k=4*q*(1-q)
      base.copy(from).lerp(to,q).addScaledVector(across,k*swing*.053)
      base.y-=k*slack
      axis.copy(aim);axis.y-=(4-8*q)*slack
      axis.cross(across).normalize()
      for(let j=0;j<m;j++){
         const a=2*PI*j/m
         vector.copy(base).addScaledVector(axis,.0056*sin(a)).addScaledVector(across,.0056*cos(a))
         pos.setXYZ(i*m+j,vector.x,vector.y,vector.z)
      }
    }
    pos.needsUpdate=true
 }
 return wire
}
export function cityDog(scene){
 const material=coatMaterial(3)
 const body=new T.SkinnedMesh(animal(),material),layout=skeleton(rig)
 const bones=Array.from({length:22},()=>{
    const bone=new T.Bone();bone.matrixAutoUpdate=false;body.add(bone)
    return bone
 })
 body.name='Singapore Special'
 body.bind(new T.Skeleton(bones))
 body.frustumCulled=true
 body.boundingSphere=new T.Sphere(v(0,.385,0),.84)
 body.receiveShadow=body.castShadow=true
 const line=lead(),root=new T.Group(),hold=v(),hook=v(),inv=new T.Quaternion()
 root.name='Riverside dog walk';root.add(body,line);scene.add(root)
 const a={p:root.position,speed:0,yaw:0,phase:0,scale:1,canine:true,moment:0,pig:false}
 const chest=v(0,.386,0)
 const leash=(point)=>{
   hold.copy(point).sub(root.position).applyQuaternion(inv.copy(root.quaternion).invert())
   line.userData.follow(hold,hook,sin(2*PI*a.phase+.817))
 }
 let slopeX=0,slopeZ=0
 const path={surface:(x,z)=>a.p.y+(x-a.p.x)*slopeX+(z-a.p.z)*slopeZ}
 function move(w,t){
    const {yaw,speed}=w
    const s=sin(yaw),c=cos(yaw),side=.64+.061*sin(t*1.91),along=.816+.063*cos(t*2.031)
    const x=w.x+side*c+along*s,z=w.z+side*s-along*c
    slopeX=w.slopeX;slopeZ=w.slopeZ
    root.position.set(x,w.y+slopeX*(x-w.x)+slopeZ*(z-w.z),z)
    a.yaw=yaw+.037*sin(t*2.316)
    a.speed=speed;a.phase=w.dogPhase;a.moment=t
    root.rotation.y=-a.yaw;root.visible=true
    const step=2*PI*a.phase,pulse=smoothstep(speed,.047,1.36),bob=.012*pulse*cos(2*step-.138)
    const sway=.008*sin(step)*pulse
    const grade=Math.atan(s*slopeX-c*slopeZ)
    const spine=joint(bones[0].matrix,chest,grade+.013*sin(step),sway,-sway*1.6)
    spine.elements[12]+=sway*.57
    spine.elements[13]+=bob-.008*pulse+.003*cos(t*2.49)
    const neck=joint(bones[1].matrix,layout.neck,-.018+.037*cos(2*step+.831),.055*sin(t*1.302))
    neck.premultiply(spine)
    const head=joint(bones[2].matrix,layout.poll,.037*cos(2*step)-.035+.048*sin(2*t),
      .206*sin(1.46*t)+.27*(1-pulse),-.057*sin(step)*pulse)
    head.premultiply(neck)
    joint(bones[3].matrix,layout.tail,.018+.107*sin(t*4.3),.421*sin(t*5.812),.319*cos(t*5.812-.513)).premultiply(spine)
    for(let j=0;j<2;j++){
       const twitch=smoothstep(cos(t*2.385+j*1.733),.967,.999)
       joint(bones[4+j].matrix,layout.ears[j],.084*sin(t*5.12+j*.712)+.394*twitch,
        .297*twitch*(j?1:-1),.067*sin(t*1.263+j)).premultiply(head)
    }
    material.userData.blink.value=smoothstep(sin(t*1.831+.25*cos(t*3.1)),.992,.9994)
    material.userData.breath.value=cos(t*3.828)
    hook.set(0,.56,-.124).applyMatrix4(neck)
    for(const leg of layout.legs)legsPose(a,path,bones,leg,0)
    for(const bone of bones)bone.matrixWorldNeedsUpdate=true
    // A position estimate keeps the lead stable in a shadow-only frame.
    // The precise hand joint replaces it whenever the owner is submitted.
    offset.set(w.x+.296*c+.223*s,w.y+w.height*.972,w.z+.296*s-.223*c)
    leash(offset)
 }
 return {root,body,move,leash}
}
