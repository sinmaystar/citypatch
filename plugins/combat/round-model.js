import * as T from 'three'

export function makeRound(kind){
 const model=new T.Group()
 const metal=new T.MeshStandardMaterial({roughness:.36,metalness:.46,color:kind==='shell'?0xe5b272:0x535a44})
 const band=new T.MeshStandardMaterial({color:0xb77d31,roughness:.48})
 const add=(g,m=metal)=>{const part=new T.Mesh(g,m);model.add(part);return part}
 if(kind==='frag'){
   const body=add(new T.SphereGeometry(.093,10,7))
   body.scale.y=1.17
   add(new T.CylinderGeometry(.043,.062,.044,8),band).position.y=.103
   add(new T.BoxGeometry(.034,.158,.027),band).position.set(.082,.065,0)
 }else{
   const r=.085,h=.417
   const casing=add(new T.CylinderGeometry(r*.8,r,h,12))
   casing.rotation.x=Math.PI/2
   add(new T.SphereGeometry(r,12,7)).position.z=-h*.495
   add(new T.CylinderGeometry(r*1.012,r*1.012,h*.059,12),band).rotation.x=Math.PI/2
 }
 model.visible=false
 return model
}
