import * as T from 'three'
import {batch} from '../../../src/models/structures/batch.js'
import {pave} from '../art/flight-deck/surface.js'
import {superstructure} from '../art/flight-deck/island.js'
import {grain} from '../../../src/models/materials/stone.js'

const navy=0x213447,iron=0x354858,shadow=0x162633,steel=0x6e8491,
  silver=0xa8b7bb,white=0xe1e5db,orange=0xe8552a,amber=0xffbb31,
  cyan=0x44f2fa
const sides=[-1,1],pi=Math.PI

function hull(model,detail,floors){
 const {box,face}=model
 // Sloping hull plates, broad upper sponsons and a flared bow. Carry the
 // sharp waterline through the reflected image without a second sea mesh.
 const water=[[-68,184],[-56,176],[-29,173.1],[52,173.1],[68,176.2],[68,192],
   [48,195],[-44,195.1],[-57,192.5]]
 const deck=[[-69.8,184],[-67,172.4],[-40,172.4],[63,172.4],[69.8,173.7],[69.8,194.8],
   [54,195.7],[-53,195.7],[-66,195.7]]
 function section(y,blend){
  return water.map(([x,z],i)=>[x+(deck[i][0]-x)*blend,y,z+(deck[i][1]-z)*blend])
 }
 let last=section(-1.7,-.12)
 for(const [top,r,tint] of [[.42,.05,0x923b32],[.66,.12,shadow],[2.63,.85,iron],[3.58,1,navy]]){
   const next=section(top,r)
   for(let j=0;j<next.length;j++){
    const k=(j+1)%next.length
    face(tint,last[j],next[j],next[k],last[k])
   }
   last=next
 }
 for(const [x,z,w,d] of floors){
   box(navy,x,3.79,z,w-.34,1.05,d-.3)
   box(steel,x,4.19,z,w-.13,.32,d-.13)
   // No coplanar top under the non-skid. A close parallel face z-fights
   // with the stencil on a long aerial camera boom.
   const rim=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
   for(let j=0;j<4;j++){
     const [u,v]=rim[j],[a,b]=rim[(j+1)%4]
     face(0x2d3d4c,[u,4.31,v],[u,4.5,v],[a,4.5,b],[a,4.31,b])
   }
 }
 for(const [x,z,w,d] of floors.slice(1)){
   box(0x923b32,x,.02,z-1.62,w-6,.83,d-.83)
   box(iron,x,1.93,z-1.62,w-6,3.03,d-.83)
   box(shadow,x,.65,z-1.62,w-5.94,.52,d-.79)
   for(let i=1;i<w/4;i++){
    const u=x-w/2+i*4
    detail.bar(iron,[u,.95,z+d/2-2.07],[u,3.33,z+d/2-.3],.41,true)
   }
 }
 function mirrorHull(x,z,n,sign){
   const length=n*4,mid=x+length/2,zp=z+.14*sign
   box(shadow,mid,3.47,z,length,.26,.43)
   box(0xa4afb0,mid,3.67,zp,length,.12,.16)
   for(let j=0;j<n;j++){
    const u=x+2+4*j
    detail.box(iron,u,3.93,zp,3.96,.47,.14)
    detail.box(steel,u,3.96,zp+.058*sign,3.72,.37,.087)
    detail.box(shadow,u,3.95,zp+.12*sign,3.37,.19,.055)
    detail.box(amber,u+1.72,3.99,zp+.15*sign,.083,.26,.04)
    detail.box(white,u-1.47,3.95,zp+.151*sign,.21,.061,.04)
    if(j%3===0){
     detail.box(shadow,u,3.18,z,2.43,.33,.49)
     detail.glow(()=>detail.box(0xffc267,u,3.2,z+.268*sign,1.24,.097,.083))
    }
    if(j%3!==1)continue
    // Cylindrical life raft canisters in cradles.
    const start=z-.12*sign
    for(let k=0;k<2;k++){
     const cx=u-1.12+k*2.24
     detail.cyl(silver,cx,2.61,start,.36,.36,2.05,10,0,0,pi/2)
     for(const s of sides){
      detail.cyl(navy,cx+s*.63,2.61,start,.389,.389,.11,9,0,0,pi/2)
      detail.bar(navy,[cx+s*.71,2.15,z-.59*sign],[cx+s*.71,2.15,z+.28*sign],.14,true)
      detail.bar(steel,[cx+s*.71,2.15,z+.28*sign],[cx+s*.71,2.56,z+.24*sign],.116,true)
     }
    }
   }
 }
 mirrorHull(-68,172,26,-1)
 mirrorHull(42,172,7,-1)
 mirrorHull(-22,211,20,1)
 mirrorHull(-48,206,6,1)
 mirrorHull(-69,196,5,1)
 mirrorHull(58,196,3,1)
 for(const s of sides){
   box(iron,s*69.88,3.51,184,.31,.74,23.6)
   for(let i=0;i<11;i++){
     detail.box(steel,s*70.08,3.62,174+i*2,.19,.36,1.91)
     detail.box(shadow,s*70.17,3.61,174+i*2,.078,.18,1.63)
     if(i%2===1)detail.glow(()=>detail.box(s<0?0x55ffad:orange,s*70.26,3.61,174+i*2,.083,.146,1.38))
   }
 }
 // Flush lights guide a launch from either the runway or the apron.
 for(const sign of sides){
  for(let i=0;i<21;i++){
   const x=-65+i*6.5,z=184+sign*7.77
   detail.box(shadow,x,4.513,z,1.21,.025,.28)
   detail.glow(()=>detail.box(i<3?0x64ffba:i>17?amber:cyan,x,4.54,z,.92,.038,.171))
  }
 }
}

function gangway(model,detail,block){
 const {box,bar}=model
 // A swimmer can walk directly up the 19cm risers. Contact follows the
 // pitch line through the tread centres so the camera doesn't pop 24 times.
 const count=24,rise=4.5/count,run=8.1/count
 for(let i=0;i<count;i++){
   const z=163.9+(i+.5)*run,top=rise*(i+.5)
   box(iron,39,top-.104,z,3.6,.202,run)
   detail.box(0x8c9da1,39,top-.05,z,3.57,.095,run)
   detail.box(i%5===0||i===23?amber:silver,39,top-.039,z-run*.421,3.55,.091,.064)
   for(const s of sides)detail.box(shadow,39+s*1.53,top-.044,z-.04,.235,.092,.114)
   block(39,z,1.8,run/2+.0001,-.3,rise*(i+1)).roof=(_,v)=>top+Math.max(-.5,Math.min(.5,(v-z)/run))*rise
 }
 for(const s of sides){
   const x=39+s*1.77
   bar(navy,[x,-.16,163.92],[x,4.36,172.1],.28,true)
   bar(amber,[x,1.08,164],[x,5.53,172],.059)
   bar(silver,[x,.54,164],[x,4.99,172],.04)
   for(let i=0;i<=5;i++){
     const y=i*.89,z=164+i*1.6
     bar(iron,[x,y-.15,z],[x,y+1.08,z],.054)
     detail.cyl(amber,x,y+.96,z,.062,.062,.28,8)
   }
   const b=block(x,168,.079,4,-.13,5.55)
   b.roof=(_,z)=>1.08+(z-164)*.556
   box(navy,x,3.72,172,.3,1.63,.37)
   box(orange,x,4.89,172,.15,.81,.15)
   model.glow(()=>box(0x59f9dc,x,5.39,172,.25,.2,.25))
   for(let i=0;i<3;i++)box(iron,x,1.14+.48*i,169.2+.91*i,.19,2.61+.72*i,.22)
 }
}

function deck(floors){
 const root=new T.Group(),minor=new T.Group()
 root.name='South Cape • Flight deck 27'
 root.add(minor)
 const colliders=[]
 function block(...volume){
   const definition={volume}
   colliders.push(definition)
   return definition
 }
 const model=batch(),detail=batch()
 const updateShadows=pave(root,floors)
 hull(model,detail,floors)
 gangway(model,detail,block)
 const spin=superstructure(root,model,detail,block)
 model.finish(root,'South Cape • Hull')
 detail.finish(minor,'South Cape • Deck fittings')
 // batch() normally shares material with the port roofs. The carrier
 // must stay solid even when the port's near-wall cutout is active.
 const surface=grain(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,metalness:.19,roughness:.67}),'rock',.28)
 const windows=new T.MeshStandardMaterial({vertexColors:true,metalness:.42,roughness:.18,envMapIntensity:.95})
 root.traverse(o=>{
   if(o.material?.vertexColors&&o.material.isMeshStandardMaterial)
     o.material=o.name==='South Cape • Bridge glazing'?windows:surface
 })
 return {root,detail:minor,colliders,spin,updateShadows, detailBounds:{x:0,y:6,z:188,halfLength:66}}
}

export function layer(){
 return {deck}
}
