// Four dials, one time source. Match the plate and recess depth of
// cities/singapore/art/sg-heritage/victoria.py. Coordinates relative to the round-ended pin.
// The relief is small but conspicuous through the long lens from the lawn.
import * as T from 'three'
const tau=Math.PI*2
export function victoriaClock(root,sg){
 const a=.968,c=Math.cos(a),s=Math.sin(a)
 const centre=new T.Vector3(-3385-2.348*c+21.809*s,39.62,-1479+2.348*s+21.809*c)
 // Taper, waist and a lozenge counterweight. A small bevel rolls the
 // highlight across the polished edges, even with the hands almost aligned.
 const profile=new T.Shape()
 const half=[[0,-.231],[.24,-.178],[.21,-.142],[.104,-.112],[.133,.13],[.147,.34],[.106,.74],[.143,.866],[0,1]]
 profile.moveTo(...half[0])
 for(const [x,y] of half.slice(1))profile.lineTo(x,y)
 for(let i=half.length-2;i>0;i--)profile.lineTo(-half[i][0],half[i][1])
 profile.closePath()
 const shape=new T.ExtrudeGeometry(profile,{depth:.068,bevelEnabled:true,bevelSegments:1,bevelThickness:.01,bevelSize:.009,curveSegments:2})
 const gilt=new T.MeshStandardMaterial({color:0xe8cc89,metalness:.42,roughness:.295})
 const hands=new T.InstancedMesh(shape,gilt,8)
 hands.name='Empress Place • Singapore time'
 hands.position.copy(centre)
 hands.instanceMatrix.setUsage(T.DynamicDrawUsage)
 hands.boundingSphere=new T.Sphere(new T.Vector3(),5.02)
 const rig=new T.Object3D(),pivot=new T.Object3D()
 rig.add(pivot)
 root.add(hands)
 let then=-1
 return function update(p){
   hands.visible=centre.distanceToSquared(p)<780*780
   if(!hands.visible)return
   const hour=sg.weather.hour
   if(then===hour)return
   then=hour
   for(let i=0;i<4;i++){
     rig.rotation.y=a+i*Math.PI/2
     const depth=[4.063,4.207,4.066,4.207][i]
     for(let j=0;j<2;j++){
       pivot.position.z=depth+(j?.255:.224)
       pivot.rotation.z=-hour*tau/(j?1:12)
       pivot.scale.set(j?.244:.326,j?1.679:1.129,.302)
       rig.updateMatrixWorld(true)
       hands.setMatrixAt(i*2+j,pivot.matrixWorld)
     }
   }
   hands.instanceMatrix.needsUpdate=true
   gilt.emissive.setHex(0xffdda3).multiplyScalar(.032+.473*sg.weather.night)
 }
}

