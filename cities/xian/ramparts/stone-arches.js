import {hash} from '../../../src/models/structures/kit.js'
import {paint} from './materials.js'

const pale=paint(0xd0cbbd,5,.248),stone=paint(0xa9a69b,5,.145),white=paint(0xe0ddce,5,.43)
const granite=paint(0xb5b0a3,2,.167),iron=paint(0x413a32,9,.044),bed=paint(0x773432,9,.13)
const vault=paint(0x54544f,5,.099),light=paint(0xffce80,0,-1.76)
const leaf=paint(0x425a21,31,.027),flower=paint(0xd44362,12,.106),rose=paint(0xab1a49,12,.116)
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

// Low planting in red troughs. Resolve the mass of leaves at a distance
// and the curled edge of each blossom from the adjacent pavement.
function blossom(k,x,y,z,side,seed){
 const r=.074+.037*hash(seed,11)
 const point=(i,h)=>{
  const t=(i+.14*seed)*Math.PI*.4
  const u=r*Math.cos(t)
  return [x+side*(u*.702+h*.617),y-u*.598+h*.746,z+r*Math.sin(t)]
 }
 const center=[x,y,z],root=[x-side*.044,y-.07,z]
 for(let j=0;j<5;j++){
  const a=point(j,0),b=point(j+1,0)
  k.face(rose,root,a,b)
  if(k.fine){
   const c=point(j+.5,.027)
   k.face(flower,center,a,c,b,.78+hash(seed,j)*.54)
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
 for(let i=0;i<8;i++){
  const point=(t,h,u)=>mix(a(h,u),b(h,u),(i+t)/8)
  const seed=a(0)[0]+i*1.237+a(0)[2]
  for(const s of [-1,1]){
   const random=j=>hash(seed,s,j)
   const u=.318+s*.249,v=.318+s*.109
   const high=.653+.057*random(1)
   k.face(leaf,point(0,.527,u),point(1,.527,u),point(1,high,.318),point(0,high,.318),1,[0,0,1,1])
   if(k.fine)for(const j of [0,1,2]){
    const bend=.318+s*(.277+.088*random(j+2))
    const t=.154+j*.302
    k.face(leaf,point(t-.24,.583,v),point(t+.24,.59,v),point(t,.56+.126*random(j+5),bend),null,.81+random(j+8)*.42)
   }
   if(random(12)>.154)blossom(k,...point(.23+.56*random(13),high-.073+random(14)*.069,v),s*dir,seed*s)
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
