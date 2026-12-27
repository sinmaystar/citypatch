import * as T from 'three'
import {V,ease} from '../../../src/engine/math.js'
import {joint,piece} from '../../../src/models/actors/actors-model.js'
import {enamel,alloy,canvas,lit,pipe,flightMaterial} from '../../../src/models/actors/rig-surfaces.js'

const span=2.335
// Spanwise stations give the leading and trailing edges, dihedral and
// local camber. The lower surface meets the upper one at the trailing edge.
const ribs=[
  [0,.025,-.146,.56,.057],[.31,.086,-.12,.701,.066],
  [.62,.128,-.069,.834,.071],[.925,.154,-.011,.965,.073],
  [1.23,.191,.096,1.065,.069],[1.54,.23,.231,1.126,.062],
  [1.79,.292,.321,1.133,.056],[1.995,.412,.454,1.116,.044],
  [2.18,.568,.632,1.067,.026],[span,.705,.832,.966,.01]
]
const tip=V(span,.705,.895)
const mix=(q,r,t)=>q.map((x,k)=>x+(r[k]-x)*t)
const at=([x,y,z,w,b],t,side=1,r=0)=>[
  x,y+b*Math.sin(Math.PI*t)*.76+side*b*Math.sqrt(Math.sin(Math.PI*t))-.139*t+r,
  z+(w-z)*t
]
function foil(root){
 const mat=flightMaterial()
 mat.side=T.DoubleSide
 const wing=piece(root,'starlight-foil',mat,({bar,box,quad,ball,tube,add})=>{
   const blue=canvas(0x246785),slate=canvas(0x143656),ice=lit(0x4bd7d0)
   const saffron=enamel(0xf58132),ivory=enamel(0xffe8bf),graphite=alloy(0x23303b),brass=alloy(0xde8836)
   const rows=[[0,.037,saffron],[.037,.091,saffron],[.091,.145,ivory],[.145,.257,blue],
      [.257,.384,blue],[.384,.6,slate],[.6,.774,slate],[.774,.859,ice],[.859,.956,graphite],[.956,1,brass]]
   for(let i=0;i<ribs.length-1;i++){
     const u=ribs[i],v=ribs[i+1]
     for(const face of [-1,1]){
       for(const [top,bottom,col] of rows){
         const tint=i===7&&top>=.145&&top<.774?ivory:i===8&&top>=.145?saffron:col
         quad(tint,at(u,top,face),at(u,bottom,face),at(v,bottom,face),at(v,top,face))
       }
       if(i>0&&i<8&&i%2===1){
         const pts=[0,.15,.28,.5,.75,.92].map(t=>at(u,t,face,.003*face))
         pipe(add,graphite,pts,.009,9)
         ball(brass,...at(u,.091,face,.007*face),.025,.011,.024)
       }
     }
     bar(graphite,at(u,0),at(v,0),.036-i*.003,10)
     bar(ice,at(u,1),at(v,1),.012,7)
     if(i>=7)continue
     // Feathered control surfaces pivot on the trailing edge. Taper the
     // outer vanes to a short chisel tip and leave a slit between each.
     const a=at(u,.908,1,-.028),b=at(v,.908,1,-.028)
     const reach=.511+Math.sin((i+1)*.526)*.207-.022*i
     const e=[a[0]+.222+.042*i,a[1]-.169,a[2]+reach]
     const d=[b[0]+.201+.037*i,b[1]-.132,b[2]+reach-.065]
     for(const [l,r,tone] of [[0,.195,graphite],[.195,.843,i%2?blue:slate],[.843,.939,i===5?saffron:ivory],[.939,1,graphite]]){
       quad(tone,mix(a,e,l),mix(a,e,r),mix(b,d,r),mix(b,d,l))
     }
     bar(graphite,a,e,.011,6)
     bar(i===4?saffron:ice,mix(a,e,.205),mix(a,e,.84),.013,6)
     ball(brass,...mix(a,b,.5),.044,.038,.049,8)
   }
   bar(graphite,[0,.185,.167],[.862,.23,.379],.031,10)
   bar(brass,[.135,.176,.198],[.412,.202,.27],.04,10)
   for(const j of [-1,1]){
     pipe(add,graphite,[[0,-.052,.195],[.294,-.021,.361],[.548,.032,.472+j*.131],[.811,.095,.418+j*.135]],.016,8)
   }
   tube(graphite,.019,.046,.047,.116,.212)
   tube(brass,.019,.162,.047,.092,.034)
   tube(graphite,.019,.181,.047,.06,.022)
   box(ice,.019,.195,.047,.057,.017,.057,0,0,.785)
   ball(ice,tip.x,tip.y,tip.z,.035,.043,.09)
 })
 return wing
}

// Condensation shed at the tips. A narrow luminous spine fades into an
// expanding, soft-edged sheet whose width stays perpendicular to the view.
function trail(ctx,side){
 const n=32,columns=5,vertices=new Float32Array(3*n*columns),colors=[],indices=[]
 const history=Array.from({length:n},()=>V()),right=V(),tangent=V(),view=V()
 for(let i=0;i<n;i++){
   const alpha=(1-i/(n-1))**1.39
   for(let j=0;j<columns;j++){
     colors.push(.62,.965,1,alpha*[0,.064,.428,.064,0][j])
     const k=i*columns+j
     if(i&&j)indices.push(k-columns-1,k-columns,k,k,k-1,k-columns-1)
   }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(vertices,3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,4));geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false}))
 mesh.frustumCulled=false;mesh.visible=false;ctx.stage.add(mesh)
 function draw(pt,dt){
   if(!pt){mesh.visible=false;return}
   if(!mesh.visible||history[0].distanceToSquared(pt)>9)for(const q of history)q.copy(pt)
   for(let i=n-1;i>0;i--)history[i].lerp(history[i-1],Math.min(dt*60,1))
   history[0].copy(pt)
   const eye=ctx.camera.view.position
   for(let i=0;i<n;i++){
     const t=i/(n-1),q=history[i]
     tangent.subVectors(history[Math.min(n-1,i+1)],history[Math.max(0,i-1)])
     view.subVectors(eye,q)
     right.crossVectors(tangent,view).normalize()
     const wobble=t*t*.136*Math.sin(t*10.9+side-4*ctx.time)
     for(let j=0;j<columns;j++){
       const w=([-1,-.26,0,.26,1][j])*(.052+.266*t)+wobble
       vertices.set([q.x+right.x*w,q.y+right.y*w-.26*t*t,q.z+right.z*w],(columns*i+j)*3)
     }
   }
   geo.attributes.position.needsUpdate=true
   mesh.visible=true
 }
 return {draw,dispose(){ctx.stage.remove(mesh);geo.dispose();mesh.material.dispose()}}
}
export function starwing(ctx,pack){
 const mount=joint(pack)
 const parts=[-1,1].map(s=>{
   const root=joint(mount,s*.174,.105,.116)
   root.visible=false
   const fin=foil(root)
   fin.scale.x=s
   return {s,root,fin,trail:trail(ctx,s),point:V()}
 })
 let open=0
 function update(dt,{airborne,seated,swimming},gliding){
    open=ease(open,gliding?1:0,gliding?12:19,dt)
    if(!airborne||seated||swimming)open=0
    for(const {root,s,trail:{draw},fin,point} of parts){
      root.visible=open>.018
      if(!root.visible){draw(null,dt);continue}
      root.scale.setScalar(Math.min(1,open*1.28))
      const angle=1.515+.025*Math.sin(ctx.time*3.2)
      root.rotation.set(angle,-s*(1-open)*1.286,s*(.025+Math.sin(3*ctx.time)*.021),'YXZ')
      draw(open>.75?fin.localToWorld(point.copy(tip)):null,dt)
    }
 }
 return {
   update,
   dispose(){
     mount.removeFromParent()
     for(const part of parts){part.trail.dispose();part.fin.material.dispose()}
   }
 }
}
