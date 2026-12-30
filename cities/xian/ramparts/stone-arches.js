import {hash} from '../../../src/models/structures/kit.js'
import {paint} from './materials.js'

const pale=paint(0xd0cbbd,5,.248),stone=paint(0xa9a69b,5,.145),white=paint(0xe0ddce,5,.43)
const granite=paint(0xb5b0a3,2,.167),iron=paint(0x413a32,9,.044),bed=paint(0x773432,9,.13)
const vault=paint(0x54544f,5,.099),light=paint(0xffce80,0,-1.76)
const leaf=paint(0x425a21,12,.027),flower=paint(0xc62257,12,.106)
const mix=(p,q,u)=>p.map((v,i)=>v+(q[i]-v)*u)

function parapet(k,start,end,dir,first,high){
 // The outer 39 cm holds the posts. The panel, base moulding and
 // parapet cap follow the arch even across the tile boundary.
 const a=(h,u=.192)=>start(h,-dir*u),b=(h,u=.192)=>end(h,-dir*u)
 const band=(color,h,x,y,z)=>k.face(color,a(h,x),b(h,x),b(y,z),a(y,z))
 band(pale,0,0,.129,0)
 band(white,.129,0,.129,.473)
 band(stone,.129,.473,0,.473)
 k.shadow(a(.012,.416),b(.012,.416),b(.012,1.29),a(.012,1.29),.39)
 for(const h of [.284,.845])k.rod(pale,a(h),b(h),.072,.072,5)
 for(const p of first?[a,b]:[b]){
  k.box(pale,...p(.542),.287,.904,.298)
  if(!k.near)continue
  k.box(stone,...p(.213),.365,.203,.398)
  k.box(stone,...p(.941),.325,.084,.326)
  k.box(white,...p(1.021),.389,.088,.384)
  if(high){
   k.rod(pale,p(1.058),p(1.19),.153,.073,7)
   k.glow(p(.147,-.245),1.38)
  }
 }
 if(k.near){
  k.rod(white,a(.884),b(.884),.063,.063,6)
  for(let i=1;i<6;i++){
   const l=mix(a(.302),b(.302),i/6),r=mix(a(.82),b(.82),i/6)
   k.rod(pale,l,r,.036,.036,4)
   if(k.fine)k.rod(white,mix(l,r,.37),mix(l,r,.61),.056,.071,4)
  }
 }
}

function roadside(k,p,q,dir,first){
 const a=(h,u=.318)=>p(h,u*dir),b=(h,u=.318)=>q(h,u*dir)
 k.rod(iron,a(.275),b(.275),.046,.046,4)
 k.rod(iron,a(.712),b(.712),.053,.053,5)
 for(const t of first?[a,b]:[b]){
  k.rod(iron,t(.018),t(.871),.086,.064,6)
  if(k.near)k.rod(pale,t(.84),t(.91),.089,.063,6)
 }
 const strip=(m,h,u,v,w)=>k.face(m,a(h,u),b(h,u),b(v,w),a(v,w))
 strip(bed,.33,.21,.526,.076)
 strip(bed,.33,.438,.526,.565)
 strip(leaf,.526,.062,.526,.574)
 if(!k.near){
  strip(flower,.501,.579,.696,.274)
  strip(flower,.501,.057,.696,.274)
  return
 }
 k.shadow(a(.017,.14),b(.017,.14),b(.017,1.036),a(.017,1.036),.416)
 for(let i=0;i<7;i++){
  const k1=(h,u)=>mix(a(h,u),b(h,u),i/7)
  const k2=(h,u)=>mix(a(h,u),b(h,u),(i+1)/7)
  const seed=a(0)[2]+i,high=.636+.215*hash(seed,1)
  for(const s of [-1,1]){
   const edge=.318+s*(.241+.099*hash(seed,s))
   const sprig=hash(seed,s*2)<.28?leaf:flower
   k.face(sprig,k1(.493,edge),k2(.541,edge),k2(high,.346),k1(high-.039,.281),.78+.49*hash(seed,6))
   if(k.fine){
    const x=.318+s*.156
    k.face(hash(seed,13)<.36?leaf:flower,k1(.511,x),k1(high+.051,x+.058),k1(.527,edge))
   }
  }
 }
}

function cheek(k,a,b,dir,span){
 const edge=dir<0?'west':'east',inside=dir<0?'lo':'edge'
 const side=row=>(h,u=0)=>row.at(row[edge]+u,h)
 const lane=row=>(h,u=0)=>row.at(row[inside]+u,h)
 const p=side(a),q=side(b),l=lane(a),r=lane(b)
 const strip=(m,h,u,v,w)=>k.face(m,p(h,u),q(h,u),q(v,w),p(v,w))
 // Rampart facing with a continuous intrados and a projecting moulded
 // arch ring. Bury the springings at the two ends of the measured span.
 k.face(span?pale:stone,p(0),q(0),q(-b.depth),p(-a.depth))
 if(k.level>=0){
  strip(white,-.032,.159*dir,-.227,.159*dir)
  strip(stone,-.227,.159*dir,-.258,0)
  if(span){
   strip(light,-.272,.014*dir,-.324,.014*dir)
   const x=.076*dir,h=.382
   k.face(white,p(h-a.depth,x),q(h-b.depth,x),q(-b.depth,x),p(-a.depth,x))
   k.face(stone,p(-a.depth),p(-a.depth,x),q(-b.depth,x),q(-b.depth))
   k.face(light,p(.067-a.depth,x*1.1),p(.102-a.depth,x*1.1),q(.102-b.depth,x*1.1),q(.067-b.depth,x*1.1))
  }
 }
 k.tread(granite,p(0),q(0),r(0),l(0))
 k.face(stone,l(0),r(0),r(-.247),l(-.247))
 if(k.level>=0){
  const kerb=.336*dir
  k.tread(white,l(.018),r(.018),r(.018,kerb),l(.018,kerb))
  if(span)k.tread(pale,l(.012,dir*1.874),r(.012,dir*1.874),r(.012,dir*2.213),l(.012,dir*2.213))
 }
 return {p,q,l,r}
}

export function archedDeck(k,{rows,north,south,top}){
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i]
  const span=a.z>=north&&b.z<=south
  k.face(vault,a.at(a.west,-a.depth),a.at(a.east,-a.depth),b.at(b.east,-b.depth),b.at(b.west,-b.depth))
  if(!span){
   // Keep the shoulder paved to the dry paths beyond each bridgehead.
   const t=(row,x)=>[x,top(x,row.z)+.016,row.z]
   k.tread(0x656560,t(a,a.hi-.058),t(b,b.hi-.058),t(b,b.edge),t(a,a.edge))
  }
  for(const dir of [-1,1]){
   const {p,q,l,r}=cheek(k,a,b,dir,span)
   if(!span||k.level<0)continue
   parapet(k,p,q,dir,a.z===north,i%3===0)
   roadside(k,l,r,dir,a.z===north)
  }
 }
}
