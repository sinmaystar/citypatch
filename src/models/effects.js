import {Plumes} from "./plumes.js"
import * as T from 'three'
import {V,rnd} from '../engine/math.js'
export class Effects{
 constructor(scene){
  this.scene=scene;this.pool=[]
  this.plumes=new Plumes(scene)
  this.inst=new T.InstancedMesh(new T.OctahedronGeometry(.56,0),new T.MeshBasicMaterial(),560)
  this.inst.frustumCulled=false;this.inst.count=0;scene.add(this.inst)
  this.tmp=new T.Object3D()
  this.speed=V()
  this.pigment=new T.Color()
  this.up=V(0,0,1)

 }
 particle(p,v,c,ttl,s,g=10,streak=false){
   if(this.pool.length>=545)return
   this.pool.push({p:p.clone(),v,c:new T.Color(c),ttl,max:ttl,s,g,streak,spin:rnd(0,6)})
 }
 burst(p,c,n=10,str=4,surface){
   const water=surface==='water',stone=surface==='stone'
   const metal=surface==='metal'||surface==='armor'
   const flash=surface==='flash'
   const explosion=surface==='blast'
   if(water){
    const at=p.clone();at.y=.059
    this.plumes.emit(at,V(0,0,0),0xc8fbff,.84,.84,2,.68)
    this.plumes.emit(at,V(0,3,0),0xc5edff,.62,.59,0,.72,7.4)
    for(let j=0;j<n;j++)this.plumes.emit(at,V(rnd(-1.46,1.46),rnd(1.5,6.7),rnd(-1.46,1.46)),0xf1ffff,rnd(.019,.072),.79,1,.93,13)
    return
   }
   if(surface==='wood'){
    this.plumes.emit(p,V(.25,.41,-.17),0xdeac74,.43,.48,0,.51)
    for(let i=0;i<n+3;i++){
     const v=V(rnd(-2.76,2.76),rnd(.63,3.83),rnd(-2.76,2.76))
     this.particle(p,v,i%2?0x894827:0xd9a36a,rnd(.19,.44),rnd(.015,.032),14,true)
    }
    return
   }
   if(stone||metal||flash){
     this.plumes.emit(p,V(.21,.39,-.05),stone?0xd5bfa2:0x8b98aa,stone?.56:.27,stone?.55:.31,0,stone?.58:.29)
     if(!stone){
       this.plumes.emit(p,V(.06,.3,0),0xffc355,flash?.42:.29,.101,0,.86)
       this.plumes.emit(p,V(),0xfff6c9,flash?.132:.083,.071,1,.96)
     }
   }
   if(explosion){
    for(let j=0;j<7;j++){
     const d=V(rnd(-1.7,1.7),rnd(.88,2.78),rnd(-1.7,1.7))
     this.plumes.emit(p,d.clone(),j%2?0xf74a0a:0xffc042,rnd(.81,1.92),rnd(.31,.77),0,.88)
     this.plumes.emit(p,d,0x48535d,rnd(.85,2.32),rnd(.9,1.68),0,.58)
    }
   }
   const count=metal?n+5:n
   for(let i=0;i<count;i++){
    const streak=metal||flash||explosion
    const v=V(rnd(-1,1),rnd(-.33,1.2),rnd(-1,1)).multiplyScalar(str*(metal?1.69:1))
    const tint=stone?(i%2?0x948675:0xc5ac87):i%3?c:0xfff7cb
    const life=flash?rnd(.054,.11):metal?rnd(.103,.324):rnd(.18,.52)
    this.particle(p,v,tint,life,streak?rnd(.016,.049):stone?rnd(.023,.089):rnd(.041,.122),streak?10:14,streak)
   }
 }
 tracer(from,to,col,width=.016,time=.085){
   const d=to.clone().sub(from),l=d.length()
   if(l<.001)return
   this.pool.push({p:from.clone().lerp(to,.5),q:new T.Quaternion().setFromUnitVectors(this.up,d.normalize()),c:new T.Color(col),ttl:time,max:time,s:width,l})
 }
 update(camera,dt){
  this.plumes.update(dt)
  const magnified=camera.fov<38
  let n=0
  const tmp=this.tmp
  for(let j=this.pool.length-1;j>=0;j--){
    const a=this.pool[j]
    if((a.ttl-=dt)<=0||n>=560){this.pool.splice(j,1);continue}
    let s=a.s*Math.sqrt(a.ttl/a.max)
    if(a.q){tmp.quaternion.copy(a.q);tmp.scale.set(s,s,a.l)}
    else{
     a.v.y-=a.g*dt;a.p.addScaledVector(a.v,dt);tmp.rotation.set(a.spin+a.ttl*5,4*a.ttl,2*a.spin)
     // At 4x zoom a spark 20 cm from the lens could fill the reticle.
     // Keep the distant impacts, with a cap on angular particle size.
     const d=camera.position.distanceTo(a.p)
     if(d<(magnified?1.8:.33))continue
     s=Math.min(s,d*(magnified?.0055:.035))
     if(a.streak){
      tmp.quaternion.setFromUnitVectors(this.up,this.speed.copy(a.v).normalize())
      tmp.scale.set(s,s,Math.min(s*11,s+a.v.length()*.033))
     }else tmp.scale.set(s,s*.72,s*1.67)
    }
    tmp.position.copy(a.p);tmp.updateMatrix();this.inst.setMatrixAt(n,tmp.matrix);this.inst.setColorAt(n++,this.pigment.copy(a.c).multiplyScalar(a.streak?.51+1.82*a.ttl/a.max:1))
  }
  this.inst.count=n;this.inst.instanceMatrix.needsUpdate=true
  if(n)this.inst.instanceColor.needsUpdate=true
 }
}
