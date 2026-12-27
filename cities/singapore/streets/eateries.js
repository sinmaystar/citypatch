// Independently modelled outdoor dining on Boat Quay and the white
// parasols of Clarke Quay. Deck heights and furniture are shared with the
// walking surface, seating poses and barrier collisions.
import * as T from 'three'
import {CityKit,hash,tau} from './kit.js'
const {abs,min,max,sin,cos,floor,ceil,PI}=Math
const metal=0x555b5b,rail=0x9caaa8,bronze=0x6c6654,dark=0x303437,steel=0x778486
const wood=0x8a5b3f,slate=0x4a4945,lime=0xc4bdac,cream=0xe3dfd1
const tableFinish=new T.MeshStandardMaterial({vertexColors:true,roughness:.64,metalness:.103,side:T.DoubleSide})
const variants=new Map()
export function setting(style){return new T.Mesh(service(style,1),tableFinish)}
function service(style,detail){
 const id=style+4*detail
 if(variants.has(id))return variants.get(id)
 const k=new CityKit()
 const box=(...a)=>k.box(...a)
 const rod=(...a)=>k.rod(...a)
 const tray=style?0x79513b:0x9b7655,leg=style?0x393534:0x323733
 const chair=style?0x80523c:0x504943
 const disc=(x,y,z,r,color,n=10)=>{
    for(let i=0;i<n;i++){
       const p=j=>[x+cos(tau*j/n)*r,y,z+sin(tau*j/n)*r]
       k.face(color,[x,y,z],p(i+1),p(i))
    }
 }
 // A thin timber top and pedestal with crossed feet.
 box(tray,0,.705,0,.837,.057,.716)
 rod(leg,[0,.038,0],[0,.686,0],.055,.041,5)
 if(detail){
    box(leg,0,.034,0,.607,.053,.068)
    box(leg,0,.034,0,.068,.053,.596)
    for(const z of [-.248,-.124,0,.124,.248])box(0x5a4838,0,.734,z,.83,.003,.0028)
 }
 for(const s of [-1,1]){
   const x=s*.721
   box(chair,x,.422,0,.426,.054,.398)
   if(detail>0){
     for(const v of [-.174,.174])for(const h of [-.173,.173]){
       const u=x+h
       const height=h*s>0?.863:.414
       rod(leg,[x+h*1.244,.008,v*1.129],[u,height,v],.016,.021,4)
       if(h*s>0){
         // The back tips away from the table.
         rod(chair,[u,.471,v],[u+.048*s,.843,v],.023,.024,4)
       }
     }
     for(const h of [.682,.811])box(chair,x+s*(.176+(h-.47)*.153),h,0,.046,.107,.421)
   }else{
     box(leg,x,.211,0,.059,.417,.292)
     box(chair,x+s*.207,.703,0,.054,.274,.389)
   }
   if(detail===3){
     const u=s*.239
     // Small ceramic bowl on a blue-rimmed plate, napkin and an iced drink.
     disc(u,.739,0,.134,0xf1e9d7)
     disc(u,.742,0,.119,0x4b7987)
     disc(u,.744,0,.115,0xefe5ce)
     if(style){
       rod(cream,[u,.742,0],[u,.809,0],.052,.089,8)
       disc(u,.803,0,.079,0xb3612f,8)
       disc(u+.027,.807,.018,.036,0xd49851,6)
     }
     box(0xdecfad,u,.741,.205*s,.194,.009,.089)
     for(let j=0;j<2;j++)box(0x685848,u,.751,(.193+.021*j)*s,.207,.008,.007)
     rod(0xc08534,[u*.316,.747,.251*s],[u*.316,.867,.251*s],.031,.036,7)
     disc(u*.316,.867,.251*s,.037,0xefd892,7)
     rod(0xf9ecd3,[u*.316,.861,.251*s],[u*.316+.028,.962,.251*s],.004,.004,3)
   }
 }
 const tmp=new T.Group(),g=k.put(tmp,'Outdoor dining geometry').geometry
 g.userData.keep=true
 variants.set(id,g)
 return g
}
function furnish(root,market,list,level){
 if(!list.length||!level)return
 for(const style of [0,1]){
   const chairs=list.filter(q=>q.type===style)
   if(!chairs.length)continue
   const batches=[]
   for(let detail=0;detail<=(level===2?3:0);detail++){
     const batch=new T.InstancedMesh(service(style,detail),tableFinish,chairs.length)
     batch.name='Singapore River • al fresco dining '+detail
     batch.castShadow=detail>=2
     batch.receiveShadow=true;batch.visible=false
     batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
     batches.push(batch)
     root.add(batch)
   }
   for(const q of chairs)q.matrix=new T.Matrix4().makeRotationY(-q.yaw).setPosition(q.x,q.y,q.z)
   market.track(batches[0],p=>{
     for(const b of batches)b.count=0
     for(const q of chairs){
        if(market.hiddenFurnishing===q)continue
        const d=(p.x-q.x)**2+(p.z-q.z)**2+(p.y-q.y)**2
        if(d>231**2)continue
        const b=batches[level===1||d>104**2?0:d>39**2?1:q.busy?3:2]
        b.setMatrixAt(b.count++,q.matrix)
     }
     for(const b of batches){
        b.visible=b.count>0
        if(b.visible){b.instanceMatrix.needsUpdate=true;b.computeBoundingSphere()}
     }
   })
 }
}
function pad(k,q,level){
 const {p,radius:r,yaw}=q
 const near=level===2,l=level?16:8
 const P=(a,h,s=r)=>p(s*cos(a),s*sin(a)-.37,h)
 const rod=(c,u,v,h,U,V,H,r,R=r,n=5)=>k.rod(c,p(u,v,h),p(U,V,H),r,R,n)
 const box=(c,u,v,h,w,d,t)=>k.box(c,...p(u,v,h),w,t,d,yaw)
 // Curved cantilever rim, tapered underside, four piles and curved handrail.
 for(let j=0;j<l;j++){
    const a=PI*j/l,b=PI*(j+1)/l
    k.face(0xa8927d,p(0,-.37),P(a,0),P(b,0))
    k.face(0x847f75,P(a,0),P(b,0),P(b,-.326),P(a,-.326))
    k.face(0x525450,P(a,-.326),P(b,-.326),P(b,-.639,r-.62),P(a,-.639,r-.62))
    if(!level)continue
    k.face(0x303c3d,P(a,-.077,r+.009),P(b,-.077,r+.009),P(b,-.212,r+.009),P(a,-.212,r+.009))
    const mid=r-.17
    k.rod(rail,P(a,.012,mid),P(a,1.073,mid),.029,.034,5)
    for(const h of near?[.198,.454,.714,1.087]:[1.087]){
       const size=h>1?.05:.017
       k.rod(h>1?0x9e8460:steel,P(a,h,mid),P(b,h,mid),size,size,near?5:3)
    }
    if(j%4===2){
       const A=P(a,-.542,r-1.363)
       k.rod(0x3a4442,[A[0],-.81,A[2]],A,.283,.241,7)
       k.rod(0x69706b,A,P(a,-.228,r-.753),.239,.147,5)
    }
 }
 box(0x988573,0,-1.841,-.135,r*2,2.949,.268)
 if(near){
   for(let v=-3.144;v<r-.49;v+=.174){
     const u=v<-.37?r-.013:Math.sqrt(max(.02,(r-.046)**2-(v+.37)**2))
     k.face(0x7b6a57,p(-u,v,.002),p(u,v,.002),p(u,v+.009,.002),p(-u,v+.009,.002))
   }
 }
 // Each segment is swept along a bell section, with a small lifted seam
 // and a steel rib that converges on the flared mast head.
 const N=near?36:level?24:12
 const cover=(a,t,h=0)=>{
   const s=.162+5.558*t
   const fall=.772*t**.514+.658*t**3
   const scallop=.084*t**2*cos(12*a)
   return p(cos(a)*s,sin(a)*s,4.596-fall+scallop+h)
 }
 const tiers=near?[0,.037,.135,.327,.626,.832,1]:level?[0,.137,.625,1]:[0,1]
 for(let j=0;j<N;j++){
   const a=j*tau/N,b=(j+1)*tau/N
   for(let l=1;l<tiers.length;l++){
      const t=tiers[l-1],u=tiers[l]
      k.face(l===1?0xced6d5:0xf4f0e5,cover(a,t),cover(a,u),cover(b,u),cover(b,t),.96+.036*cos(4*a))
      if(near&&j%3===0)k.rod(steel,cover(a,t,-.047),cover(a,u,-.044),.034,.028,4)
   }
   k.face(0xd7d7d0,cover(a,1),cover(b,1),cover(b,1,-.097),cover(a,1,-.097))
   if(near&&j%3===0){
     k.rod(rail,p(0,0,2.726),cover(a,.592,-.077),.043,.033,4)
     k.rod(cream,cover(a,.589,-.059),cover(a,.626,-.2),.049,.084,6)
   }
 }
 rod(0xb4bec0,0,0,-.128,0,0,4.66,.191,.113,12)
 if(level){
    rod(0xa7b5b8,0,0,4.532,0,0,4.82,.276,.022,10)
    for(const h of [.193,2.75,4.194])rod(steel,0,0,h-.061,0,0,h+.059,.233,.233,10)
 }
}
const black=0x333539
function patio(k,q,level,labels){
 const {p,w,depth:d,yaw}=q,r=w*.5,near=level===2
 const box=(col,u,v,h,w,d,t)=>k.box(col,...p(u,v,h),w,t,d,yaw)
 const beam=(col,a,b,r=.038)=>k.rod(col,p(...a),p(...b),r,r,4)
 const style=floor(hash(q.x,q.z,66)*4)
 const roof=[0x373638,0x3d3f3e,0x4a4741,0x313c3e][style]
 box(0x877960,0,-d*.5,-.104,w,d,.208)
 const slope=v=>3.121+.139*(v+d*.5)
 const n=max(2,ceil(w/5.937))
 // Slim movable dark canvas, with narrow open intervals between the
 // sections. The high side faces the water for ventilation and views.
 for(let j=0;j<n;j++){
   const a=-r+w*j/n,b=a+w/n
   const v=.109,t=-d-.013,t2=t+(j===1&&style===2?.178*d:0)
   k.face(roof,p(a,t2,slope(t2)),p(b,t2,slope(t2)),p(b,v,slope(v)),p(a,v,slope(v)))
   for(const s of [v,t2])k.face(black,p(a,s,slope(s)),p(b,s,slope(s)),p(b,s,slope(s)-.169),p(a,s,slope(s)-.169))
   if(!level)continue
   beam(black,[a,v,slope(v)-.011],[a,t,slope(t)-.011],.059)
   if(near){
     const count=ceil(d/.659)
     for(let h=0;h<count;h++){
       const y=t2+(v-t2)*h/count
       beam(0x444545,[a,y,slope(y)-.009],[b,y,slope(y)-.009],.023)
     }
     for(const v0 of [-d*.396,-d*.739]){
       const u=(a+b)*.5
       box(0x3b3530,u,v0,slope(v0)-.112,.907,.143,.127)
       box(0xffdda4,u,v0,slope(v0)-.185,.874,.094,.026)
     }
   }
 }
 if(!level)return
 for(const s of [-1,1]){
    const u=s*(r-.238)
    for(const v of [-.398,.346-d]){
       box(black,u,v,slope(v)*.5,.129,.134,slope(v))
       box(metal,u,v,.091,.228,.216,.204)
       if(near)beam(metal,[u,v,slope(v)-.646],[u-s*.841,v,slope(v)-.092],.055)
    }
    beam(black,[u,.098,slope(.098)-.044],[u,-d,slope(-d)-.044],.086)
    if(near&&d>4.171){
       // Narrow timber screen near the edge, open on both sides.
       box(slate,u,-d*.5,.457,.079,d*.544,.898)
       for(let j=0;j<5;j++)box(wood,u,-d*.5,.127+.166*j,.114,d*.556,.132)
    }
 }
 for(const v of [-.398,.346-d])box(black,0,v,slope(v)-.134,w,.134,.162)
 if(!near)return
 for(let v=-d+.181;v<-.034;v+=.264){
    k.face(0x554f48,p(-r,v,.004),p(r,v,.004),p(r,v+.008,.004),p(-r,v+.008,.004))
 }
 const tip=slope(-d)-.164
 const u=(style&1?-1:1)*(r-1.113)
 box(0xb49561,u,-d-.031,tip,1.554,.076,.334)
 labels.label('BOAT  QUAY',1,p(u-.741,-d-.084,tip-.153),p(u+.741,-d-.084,tip-.153),p(u+.741,-d-.084,tip+.153),p(u-.741,-d-.084,tip+.153))
}
function lamps(k,entry){
 const {x,z,tree}=entry,h=2.09
 if(tree){
    k.box(0x9f9e90,x,h,z,1.726,.145,1.725)
    k.box(0x4a4d3e,x,h+.078,z,1.5,.015,1.5)
    for(let a=-.7;a<.72;a+=.142)k.box(0x61614f,x+a,h+.088,z,.052,.011,1.48)
    return
 }
 const rod=(color,a,b,r,R=r,n=7)=>k.rod(color,[x,h+a,z],[x,h+b,z],r,R,n)
 rod(0x334440,-.121,3.584,.082,.061)
 rod(0x415351,-.061,.712,.151,.117)
 rod(0x253e37,.676,.806,.164,.092)
 rod(0x334440,3.442,3.531,.086,.267)
 rod(0xd8d2b1,3.523,3.957,.263,.315)
 rod(0x334440,3.953,4.106,.334,.073)
 rod(0x334440,4.106,4.206,.053,.028)
 for(const dx of [-1,1])for(const dz of [-1,1])k.rod(0x334440,[x+dx*.191,h+3.504,z+dz*.191],[x+dx*.226,h+3.975,z+dz*.226],.018,.018,4)
}
export function diningRoom(root,market,d,level,kit,labels){
 const structure=new CityKit()
 for(const q of d.piers)pad(structure,q,level)
 for(const q of d.patios)patio(structure,q,level,labels)
 if(level)for(const q of d.lamps)lamps(kit,q)
 structure.put(root,'Singapore River • Bluebells, Lilypads and decks',level===2,tableFinish)
 furnish(root,market,d.seats,level)
}

