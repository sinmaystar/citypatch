import * as T from 'three'
import {CityKit} from '../../src/models/structures/kit.js'
const {min,max,sin,cos,abs}=Math
export const reelHeight=1.548

export function air(A,t){
 const c=sin(.497*t+A[3]*.71),gust=sin(.817*t+.75*A[3]+c*.3)
 return {pitch:1.008+.098*sin(.247*t+A[3])+.069*gust,
   side:-2.434+.157*sin(.317*t+A[3])+.044*c,wind:5.836+1.36*gust+.79*c}
}
export function tether(A,t,q,anchorHeight){
 const [x,z,L]=A,{pitch,side}=q??air(A,t)
 const length=q?.length??L
 return [x+length*cos(pitch)*cos(side),anchorHeight+sin(pitch)*length,z+length*cos(pitch)*sin(side)]
}
function foil(root,a,P,anchorHeight,silk,night,thread){
 const k=new CityKit(),palette=a[4]
 const front=[0,1.019,.049]
 for(const sign of [-1,1]){
   const edge=t=>[1.445*sign*t,-1.094+t*.586+.364*sin(t*3.14),-.2*sin(t*3.14)+.736*t]
   for(let i=0;i<8;i++){
     const p=edge(i*.125),q=edge((i+1)*.125)
     k.face(palette[min(3,(i>>1))],front,p,q)
     k.rod(0x3e392e,p,q,.013)
   }
   k.rod(0x352f2b,front,edge(1),.018)
 }
 k.rod(0x61503f,[0,-1.105,0],front,.014)
 k.face(palette[0],front,[0,-.348,-.482],[0,-1.071,.01])
 const obj=k.put(root,'Marina Green Roof • delta sail',false,silk)
 const strip=new T.BufferGeometry(),idx=[]
 const n=28,pos=new T.Float32BufferAttribute(new Float32Array((n+1)*6),3)
 pos.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<n;i++){let p=i*2;idx.push(p,p+1,p+2,p+1,p+3,p+2)}
 strip.setAttribute('position',pos);strip.setIndex(idx)
 const paint=new T.Color(palette[1])
 const streamer=new T.Mesh(strip,new T.MeshBasicMaterial({side:T.DoubleSide,color:palette[1]}))
 obj.add(streamer);streamer.frustumCulled=false
 const wire=new T.BufferGeometry()
 const p=new T.Float32BufferAttribute(new Float32Array(18*3),3)
 p.setUsage(T.DynamicDrawUsage)
 wire.setAttribute('position',p)
 const loop=new T.Line(wire,thread);loop.frustumCulled=false;root.add(loop)
 const base=P(a[0],anchorHeight,a[1])
 return (t,flight)=>{
    const [u,h,v]=tether(a,t,flight,anchorHeight)
    const yaw=P.angle+Math.PI*.5+(flight??air(a,t)).side
    obj.position.set(...P(u,h,v))
    streamer.material.color.copy(paint).multiplyScalar(.82-.652*night.value)
    obj.rotation.set(.614+.117*sin(.726*t+a[3]),Math.PI-yaw,(flight?.bank??.234*cos(.822*t+a[3]))+.069*sin(2.11*t),'YXZ')
    for(let i=0;i<=n;i++){
       const f=i/n,q=f*(6.6+a[3]*.427),wave=sin(q*2.264-t*4.634+a[3])
       const y=-1.074-.436*q+.317*f*cos(q*1.95-t*4.211)
       const z=q*.735+wave*f*.227,w=.074-.041*f
       const x=f*(.81*wave+.518*cos(t*2.16-q))
       pos.setXYZ(2*i,x-w,y,z);pos.setXYZ(2*i+1,x+w,y+w*wave,z)
    }
    pos.needsUpdate=true
    for(let i=0;i<=17;i++){
       const f=i/17,c=f*(1-f)
       p.setXYZ(i,base[0]+(obj.position.x-base[0])*f+c*.374,base[1]+(h-base[1])*f-c*1.589,
         base[2]+(obj.position.z-base[2])*f+c*.745)
    }
    p.needsUpdate=true
 }
}
export function kiteShow(stage,site){
 const silk=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x17110d})
 const night={value:0}
 silk.onBeforeCompile=s=>{
  s.uniforms.flyingNight=night
  s.vertexShader='varying vec3 weavePt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweavePt=position;')
  s.fragmentShader='varying vec3 weavePt; uniform float flyingNight;\n'+
   s.fragmentShader.replace('#include <opaque_fragment>',`
      float span=abs(weavePt.x);
      float edge=abs(1.019-1.059*span-weavePt.y);
      float trim=1.-smoothstep(.014,.041,edge);
      float spine=1.-smoothstep(.011,.039,span);
      float seq=abs(fract(span*13.2)-.5);
      float led=(1.-smoothstep(.184,.413,seq))*trim;
      float seam=abs(fract(span*2.765)-.5);
      float stitch=1.-smoothstep(.451,.496,seam);
      vec3 tint=normalize(diffuseColor.rgb+vec3(.175,.143,.095));
      outgoingLight*=.844+.132*stitch;
      outgoingLight+=(led*1.628+trim*.661+spine*.594+.065)*tint*flyingNight;
      #include <opaque_fragment>`)
 }
 const thread=new T.LineBasicMaterial({color:0xc1c6ae,transparent:true,opacity:.41,depthWrite:false})

 const {frame:P,anchors,height}=site
 let root,step
 return (p,t,nightlight,flight)=>{
    if(abs(p.x-P.x)>535||abs(p.z-P.z)>535||p.y>545){
       if(root)root.visible=false
       return
    }
    if(!root){
       root=new T.Group();stage.add(root)
       step=anchors.map(q=>foil(root,q,P,height+reelHeight,silk,night,thread))
    }
    root.visible=true
    night.value=nightlight;thread.opacity=.41-.34*night.value
    for(let i=0;i<step.length;i++)step[i](t,flight?.i===i?flight:null)
 }
}
