// HDB blocks are not tiled office façades. The front is often a shared
// access gallery with concrete parapets, the other side has projecting rooms,
// sun hoods, condensers and clothes poles. The block year, where linked to the
// HDB registry, distinguishes the linear slab and later point-block types.
import {WALL as W} from './texture.js'
import {VoidDeck} from './void.js'
import {contains} from '../../map/data.js'
const {round,ceil,floor,hypot,min,max,abs,cos,sin}=Math
const cream=0xfffaee,mortar=0xd2d0c3,steel=0x748284,iron=0x404e53
const paints=[
 [0xfff4de,0xefad80,0x946044,0xf2ead8],[0xf7fdff,0xa9c6d3,0x527e96,0xe3eee7],
 [0xf0f4e2,0xafd1b8,0x467363,0xe1e9dc],[0xf8efdf,0xd6be9a,0x7c6858,0xede6d8],
 [0xf6f0e5,0xd6b0a9,0x995955,0xf9eada],[0xebedef,0x97a8aa,0x52676e,0xf6f0de],
 [0xf5f3e8,0xe8d195,0xac7951,0xf4f4da],[0xf8f6f1,0xccbaa0,0x5e6263,0xe9e6df]
]
const linen=[0xb2ced8,0xe3ded0,0x574d46,0x354f6b,0xb05341,0xc69d7e,0x738d87,0xcda98d,0xf2f1e5,0x736779]
function selectPaint(f,record){
 const {x,z}=f
 if(abs(x+3718)<143&&abs(z+6998)<149)return [0xfff1da,0xf0a36c,0x6e625d,0xfcdfbe]
 const sector=(Math.imul(round(x/296),367)^Math.imul(round(z/257),373))>>>0
 const modern=record&&record.year>=2002
 return paints[modern?[7,5,2,1,3][sector%5]:sector%paints.length]
}
const at=(c,k)=>((c>>16)*k<<16)+((c>>8&255)*k<<8)+((c&255)*k|0)
const random=i=>{let t=Math.imul(i^(i>>>16),0x45d9f3b);return (t^(t>>>16))>>>0}
// Local u runs along the building face from left to right, d is normal
// depth towards the street. Inputs are in metres; a reveal is really inset.
export class Front{
 constructor(b,x,z,ux,uz,w){
   this.b=b;this.x=x;this.z=z;this.ux=ux;this.uz=uz;this.w=w
 }
 X(u,d){return this.x+this.ux*u-this.uz*d}
 Z(u,d){return this.z+this.uz*u+this.ux*d}
 face(u,v,y,h,d,c,k=W.render,U=1,V=1,u0=0,v0=0){
   this.b.wall(this.X(u,d),this.Z(u,d),this.X(v,d),this.Z(v,d),y,h,-this.uz,this.ux,k,c,U,V,0,u0,v0)
 }
 rib(u,y,h,d,D,c,side){
   this.b.wall(this.X(u,d),this.Z(u,d),this.X(u,D),this.Z(u,D),y,h,this.ux*side,this.uz*side,W.render,c,.38,1)
 }
 top(u,v,y,d,D,c,k=W.render,up=1){
   const b=this.b
   b.quad(up<0)
   b.vertex(this.X(u,d),y,this.Z(u,d),0,0,0,up,0,k,c)
   b.vertex(this.X(u,D),y,this.Z(u,D),0,(D-d)/3,0,up,0,k,c)
   b.vertex(this.X(v,D),y,this.Z(v,D),(v-u)/3,(D-d)/3,0,up,0,k,c)
   b.vertex(this.X(v,d),y,this.Z(v,d),(v-u)/3,0,0,up,0,k,c)
 }
 beam(u,v,y,h,d,D,c,ends=false){
   this.face(u,v,y,h,D,c)
   if(ends){
     this.rib(u,y,h,d,D,c,-1);this.rib(v,y,h,d,D,c,1)
   }
   this.top(u,v,h,d,D,c)
   this.top(u,v,y,d,D,at(c,.72),W.render,-1)
 }
 column(u,v,y,h,d,D,c){
   this.face(u,v,y,h,D,c)
   this.rib(u,y,h,d,D,c,-1);this.rib(v,y,h,d,D,c,1)
 }
 component(u,v,y,h,d,id,c=0xffffff){
   const U=id%2,V=id>>1
   this.face(u,v,y,h,d,c,W.hardware,U+.989,V+.989,U+.011,V+.011)
 }
 box(u,v,y,h,d,D,c){
   this.column(u,v,y,h,d,D,c)
   this.top(u,v,h,d,D,c)
   this.b.wall(this.X(v,d),this.Z(v,d),this.X(u,d),this.Z(u,d),y,h,this.uz,-this.ux,W.render,c,1,1)
 }
 label(number,y,scale,x=this.w*.5,d=.146){
   const w=.72*scale
   let left=x-.5*number.length*w
   this.face(left-.22,left+number.length*w+.22,y-.18,y+scale+.16,d-.034,0xfffdf3)
   for(const letter of number){
     const code=letter.charCodeAt(0),id=code<58?code-48:code-55
     const U=((id>>4)&1)+(id%4)/4,V=(id>>5)+(3-((id>>2)&3))/4
     this.face(left,left+w,y,y+scale,d,0xffffff,W.blockNo,U+.249,V+.249,U+.001,V+.001)
     left+=w
   }
 }
}
export function station(b,p,i,reverse){
 const j=(i+2)%p.length,m=reverse?j:i,n=reverse?i:j
 const x=p[m],z=p[m+1],dx=p[n]-x,dz=p[n+1]-z,w=hypot(dx,dz)
 return w>.05?new Front(b,x,z,dx/w,dz/w,w):null
}
export function fits(f,F,u,d,width,depth){
 for(const x of [u-width*.5,u+width*.5])for(const z of [d-depth*.5,d+depth*.5])
   if(!contains(f,F.X(x,z),F.Z(x,z)))return false
 return true
}
function core(F,f,x0,z0){
 let u=F.w*.5,d=-5.4
 const ax=F.X(0,0),az=F.Z(0,0)
 const x=x0-ax,z=z0-az
 for(const [a,v] of [[u,d],[x*F.ux+z*F.uz,-x*F.uz+z*F.ux],[F.w*.35,-6.7],[F.w*.65,-6.7],[F.w*.5,-3.05]]){
   if(fits(f,F,a,v,6.4,4.4))return {u:a,d:v}
 }
 return null
}
function rooftop(F,f,top,centre,high,modern,trim,section){
 if(!centre)return
 const {u,d}=centre
 // The lift overrun, vents and elevated service tank produce a stepped
 // silhouette even at the medium LOD. The mapped floor stack is unchanged.
 F.box(u-2.95,u+2.95,top,top+2.93,d-1.82,d+1.82,section)
 F.box(u-3.11,u+3.11,top+2.93,top+3.14,d-1.96,d+1.96,cream)
 F.component(u-.84,u+.84,top+1.02,top+2.3,d+1.848,3)
 if(high){
   F.box(u-2.6,u+2.54,top+3.11,top+3.47,d-1.71,d+1.68,trim)
   F.box(u-2.3,u+2.26,top+3.47,top+4.97,d-1.51,d+1.46,0xa0a9a9)
   for(let j=0;j<5;j++){
     const x=u-2.3+1.14*j
     F.column(x,x+.06,top+3.45,top+4.98,d+1.455,d+1.53,steel)
   }
   F.box(u-.16,u-.046,top+4.95,top+6.31,d-.1,d+.1,steel)
 }
 for(const side of [-1,1]){
   if(!fits(f,F,u+side*6.7,d,4.5,2.5))continue
   const p=u+side*6.7
   if(!modern){
     F.box(p-1.91,p+1.91,top,top+.9,d-.92,d+.92,0xc5c8c5)
     F.component(p-1.71,p+1.71,top+.12,top+.81,d+.948,3)
   }else{
     // Solar collectors tilt about a common support rail.
     for(let i=0;i<(high?3:1);i++){
       const a=p-2.06,b=p+2.06,D=d+i*.73
       const B=F.b
       B.quad()
       B.vertex(F.X(a,D),top+.25,F.Z(a,D),.01,1.01,0,1,0,W.hardware,0xffffff)
       B.vertex(F.X(a,D+.71),top+.51,F.Z(a,D+.71),.01,1.99,0,1,0,W.hardware,0xffffff)
       B.vertex(F.X(b,D+.71),top+.51,F.Z(b,D+.71),.99,1.99,0,1,0,W.hardware,0xffffff)
       B.vertex(F.X(b,D),top+.25,F.Z(b,D),.99,1.01,0,1,0,W.hardware,0xffffff)
       F.face(a,b,top,top+.51,D+.71,steel)
     }
   }
 }
}
// Recessed cabinets share the lift core's collision. Model the reveals,
// aluminium tray, ventilation slots and pins in a single near-tile batch.
// A bare panel on the rear of the core used to face most of the deck.
function foyer(F,sg,u,d,top,panel,trim,record){
 const side=(k)=>new Front(F.b,F.X(u+2.84*k,d+1.82*k),F.Z(u+2.84*k,d+1.82*k),
                          F.uz*k,-F.ux*k,3.64)
 const back=new Front(F.b,F.X(u+2.84,d-1.82),F.Z(u+2.84,d-1.82),-F.ux,-F.uz,5.68)
 const mail=side(-1),service=side(1)
 const floorAt=P=>sg.land(P.X(P.w*.5,.14),P.Z(P.w*.5,.14))
 const a=floorAt(mail),b=floorAt(back),c=floorAt(service)
 if(a+2.23<top){
   const n=record.floors>=11?6:5
   const style=record.year<1990?0xc5bfaf:0xc6cacc
   const z=a+.617,h=z+n*.181
   mail.column(.286,3.354,z-.155,h+.111,0,.046,steel)
   mail.face(.319,3.322,z-.017,h+.018,.055,iron)
   mail.beam(.262,3.385,z-.153,z-.094,0,.085,trim,true)
   mail.beam(.241,3.411,h+.088,h+.151,0,.115,0xe4e5df,true)
   // A4-size apertures sit near the upper edge of each small door.
   for(let y=0;y<n;y++)for(let k=0;k<9;k++){
      const x=.339+k*.33,t=z+.181*y
      mail.face(x,x+.321,t,t+.173,.063,at(style,.89+.105*((k*7+y*3)%5)/4))
      mail.face(x+.029,x+.263,t+.118,t+.144,.074,0x343e42)
      mail.face(x+.027,x+.266,t+.147,t+.158,.081,0xe7e9e6)
      mail.face(x+.28,x+.301,t+.061,t+.087,.078,0x5b6261)
      mail.face(x+.122,x+.202,t+.051,t+.082,.074,(k+2*y)%7===2?0xd6b597:0xf0ede7)
   }
 }
 if(b+2.435<top){
   // Glass-fronted community board with an uneven mix of A4 and A3
   // sheets. These are colour blocks, without fictional public notices.
   back.column(.47,3.133,b+.803,b+2.148,0,.061,trim)
   back.face(.519,3.086,b+.851,b+2.097,.071,0x647f7b)
   back.beam(.421,3.189,b+2.136,b+2.202,0,.122,steel,true)
   for(let j=0;j<2;j++)for(let k=0;k<6;k++){
     const hash=(k*5+j*7+record.floors)%11
     if(hash===8||hash===1)continue
     const x=.601+k*.401+.003*hash,y=b+.934+j*.555+.006*hash
     const h=hash===2?.392:.434
     const ink=[0x4b7383,0x8d523e,0x326766][hash%3]
     back.face(x,x+.31,y,y+h,.083,[0xf6f3e8,0xd9e8ed,0xe3e6d8,0xf2dec4][hash%4])
     back.face(x+.016,x+.292,y+h-.077,y+h-.028,.094,ink)
     if(hash%3===1)back.face(x+.034,x+.265,y+.146,y+.279,.093,0x9bb2ab)
     back.face(x+.028,x+.258,y+.081,y+.105,.094,0xa7ada9)
     back.face(x+.028,x+.19,y+.043,y+.063,.094,0xa7ada9)
   }
   back.column(3.476,4.94,b-.214,b+2.273,0,.039,iron)
   for(let k=0;k<2;k++){
     const x=3.496+k*.722
     back.face(x,x+.694,b+.007,b+2.25,.049,0xa2b2ae)
     for(let j=0;j<7;j++)back.face(x+.092,x+.608,b+.229+j*.046,b+.245+j*.046,.062,steel)
     const p=k?x+.045:x+.636
     back.face(p,p+.014,b+.92,b+1.174,.069,iron)
   }
   back.face(3.672,4.039,b+1.58,b+1.765,.066,0x8c372f)
   back.face(3.725,3.978,b+1.65,b+1.694,.078,0xf1e7d4)
   if(record.number&&top-b>2.805)back.label(record.number,b+2.447,.192,4.206,.086)
 }
 if(c+2.46<top){
   // Fire and water services on the return nearest the utility alcove.
   for(const [x,col] of [[.287,0x994539],[.504,0xe0daca],[.682,0x999e98]]){
     service.column(x-.046,x+.046,c-.114,top-.08,0,.088,col)
     for(let j=0;j<3;j++){
       const y=c+.218+(top-c-.624)*j*.5
       service.column(x-.067,x+.067,y,y+.066,0,.103,steel)
     }
   }
   service.column(1.099,2.406,c+.828,c+1.994,0,.083,0x913d36)
   service.face(1.17,2.34,c+.893,c+1.925,.096,0xae5146)
   service.face(1.451,2.065,c+1.55,c+1.708,.107,0xefe6cd)
   service.face(2.203,2.247,c+1.147,c+1.442,.113,iron)
   service.column(2.845,3.024,c-.07,top-.034,0,.045,0xe8e0cd)
   service.column(2.694,3.178,c+1.054,c+1.812,0,.099,panel)
   service.face(2.792,3.079,c+1.526,c+1.691,.116,steel)
 }
 // Surface-mounted fittings and cable runs turn the core. No fixtures
 // below head height project into walkable space beyond the wall trim.
 for(const q of [mail,back,service]){
   const m=q.w*.5
   q.beam(.017,q.w-.017,top-.244,top-.173,0,.089,0xb0aba2)
   q.beam(m-.681,m+.681,top-.31,top-.221,.061,.169,iron,true)
   q.face(m-.634,m+.634,top-.296,top-.231,.181,0xfff9da)
 }
}
function lobby(F,f,sg,centre,deck,base,high,panel,trim,record){
 if(!centre)return
 const {u,d}=centre
 const top=deck.ceiling,y=min(base-.22,sg.land(F.X(u,d),F.Z(u,d))-.29)
 F.box(u-2.84,u+2.84,y,top,d-1.82,d+1.82,panel)
 deck.add(F.X(u,d),F.Z(u,d),F.ux,F.uz,5.68,3.64)
 if(!high)return
 const sill=sg.land(F.X(u,d+1.95),F.Z(u,d+1.95))-.047
 for(const a of [u-1.09,u+1.09]){
   // Fit the landing to the actual low end of each bay. The island
   // heightfield may fall several centimetres between the two doors.
   let y=Infinity
   for(const x of [a-.918,a,a+.918])y=min(y,sg.land(F.X(x,d+1.95),F.Z(x,d+1.95))-.053)
   const head=min(sill+2.63,top-.175)
   F.component(a-.91,a+.91,y,head,d+1.849,1)
   for(const e of [a-.912,a+.875])F.column(e,e+.052,y,head,d+1.804,d+1.916,trim)
   F.beam(a-.913,a+.926,head-.011,head+.065,d+1.822,d+1.925,trim,true)
   F.face(a-.853,a+.865,head-.033,head-.006,d+1.883,iron)
   F.column(a-.845,a-.796,y,head-.029,d+1.844,d+1.883,steel)
 }
 if(record&&top-sill>3)F.label(record.number,sill+2.68,.235,u,d+1.879)
 if(record)foyer(F,sg,u,d,top,panel,trim,record)
}
function columns(F,f,sg,deck,high,paint,seed,close){
 const {w}=F,height=deck.ceiling
 if(w<3.96)return
 const n=max(1,round(w/4.64)),step=(w-.55)/n
 const offset=w<6?-.44:-.86
 let last=0
 for(let i=0;i<=n;i++){
   const u=.27+i*step
   const x=F.X(u,offset),z=F.Z(u,offset)
   if(!contains(f,x,z))continue
   if(deck.obstacles.some(q=>{
     const a=x-q.x,b=z-q.z
     if(q.w<=.72)return a*a+b*b<.91
     // A circular exclusion clipped the corners of long lift cores.
     // Keep the usable apron clear at both doors and the letterboxes.
     const s=abs(a*q.ux+b*q.uz),t=b*q.ux-a*q.uz
     return (s<q.w+1.5&&abs(t)<q.l+.52)||
            (s<q.w+.54&&t> -q.l-1.44&&t<q.l+1.92)
   }))continue
   const floor=sg.land(x,z)
   const foot=floor-.33,d=offset-.34,D=offset+.34
   // Independent piers leave sight lines clear from one side of the block
   // to the other. The collision map uses these exact dimensions.
   if(close){
     F.column(u-.217,u+.217,foot,height,d,D,0xfff8ea)
     F.face(u-.217,u+.217,foot,height,d,0xf4efe3)
   }else if(i%2===0){
     F.face(u-.259,u+.259,foot,height,D,0xfff8ea)
     F.rib(u,foot,height,d,D,0xfff8ea,-1)
   }
   deck.add(x,z,F.ux,F.uz,.434,.68)
   if(high){
     F.column(u-.234,u+.234,foot,floor+.91,d-.022,D+.022,paint)
     F.face(u-.234,u+.234,foot,floor+.91,d-.022,paint)
     F.face(u-.21,u+.21,floor+.91,floor+.97,D+.013,0xe9d8b2)
     F.column(u-.277,u+.277,height-.21,height,d,D+.052,cream)
     if(last&&((seed+i)&1)){
       const m=(u+last)*.5
       F.box(m-.69,m+.69,height-.16,height-.092,D+.094,D+.25,steel)
       F.top(m-.66,m+.66,height-.177,D+.097,D+.25,0xfffcdf,W.render,-1)
     }
   }
   last=u
 }
 if(close&&w>4.4){
   F.beam(0,w,height-.228,height-.002,offset-.3,offset+.32,0xe3e2d4,true)
   if(high)F.face(.08,w-.08,height-.19,height-.163,offset+.341,steel)
 }
}
function gallery(F,first,top,steps,high,paint,trim,seed,close){
 const {w}=F,dy=(top-first)/steps
 const n=max(2,round(w/4.52)),span=w/n
 // The private grille wall sits behind the entire shared access corridor.
 F.face(0,w,first,top,0,0xe9e6db,W.entry,n,steps)
 const D=1.39
 for(let i=0;i<steps;i++){
   const y=first+dy*i
   if(close)F.top(0,w,y+.037,.002,D,0xb0aea6)
   if(close)F.face(0,w,y-.23,y+.154,D,cream)
   F.face(0,w,close?y+.151:y-.113,y+.945,D-.055,(i%5===4&&seed%2)?paint:0xe7e3d8)
   if(close)F.top(0,w,y-.224,.001,D,0xb7b9b5,W.render,-1)
   if(high){
     F.top(0,w,y+.943,D-.207,D-.023,cream)
     F.face(0,w,y+.894,y+.968,D-.018,trim)
     F.face(0,w,y+.971,y+1.014,D-.031,0xdbe1dd)
     F.face(0,w,y+.123,y+.255,D+.014,paint)
   }
 }
 for(let j=0;j<=n;j++){
   const u=j*span
   if(!close&&j%2)continue
   const a=max(0,u-.108),c=min(w,u+.108)
   F.column(a,c,first-.223,top,.984,D+.003,j%5===0?paint:cream)
   if(high&&j%3===0)F.column(a+.086,c+.018,first,top,D,D+.146,0xadb7b1)
 }
 for(const x of [0,w])F.rib(x,first-.23,top,0,D,paint,x?1:-1)
 F.beam(0,w,top-.225,top+.07,0,D+.14,cream,true)
}
function faceted(F,first,top,steps,high,paint,trim,seed,modern,record,close){
 const w=F.w,n=max(1,round(w/(modern?3.84:3.48))),bay=w/n
 const dy=(top-first)/steps
 const useBalcony=modern&&w>5.25&&(seed%5===1||seed%5===4)
 const depth=useBalcony?1.02:.306
 F.face(0,w,first,top,0,0xe8e6db,W.unit,n,steps)
 for(let i=0;i<=n;i++){
   const a=i*bay,g=modern?.164:.218
   const left=max(0,a-g),right=min(w,a+g)
   const face=i%3===0?paint:cream
   if(close||useBalcony)F.column(left,right,first-.09,top,.006,depth,face)
   else F.face(left,right,first,top,.116,face)
   if(high&&i!==n&&i%4===2){
     const u=left+.016
     F.column(u,u+.086,first-.106,top,depth,depth+.102,0x999d92)
   }
 }
 for(let i=0;i<steps;i++){
   const y=first+dy*i
   const shade=i%5===4&&steps>8?trim:paint
   if(!high&&!useBalcony){
     F.face(0,w,y-.058,y+.919,depth-.081,shade)
     if(close){
       F.face(0,w,y-.104,y+.067,depth+.187,cream)
       F.top(0,w,y-.104,.001,depth+.187,0xd1d3c8,W.render,-1)
     }
     continue
   }
   // Sills, slab lines and the rain hood are separate ledges, viewed from
   // beneath and above. Balcony walls are more than a metre off the glass.
   const d=depth-.081
   F.face(0,w,y-.096,y+.937,d,shade)
   F.top(0,w,y+.937,useBalcony?d-.135:0,d,cream)
   F.face(0,w,y+.877,y+.962,d+.046,cream)
   F.top(0,w,y-.104,.001,depth+.187,0xd1d3c8,W.render,-1)
   F.face(0,w,y-.104,y+.067,depth+.187,cream)
   F.top(0,w,y+.067,.001,depth+.187,0xe3e1d7)
   if(useBalcony&&high)F.face(0,w,y+.96,y+1.034,d+.019,steel)
 }
 if(!high)return
 for(const s of [0,w])F.rib(s,first-.094,top,0,depth,paint,s?1:-1)
 // Some windows open onto steel condenser racks. Do not place compressors
 // inside a common corridor or over a balcony parapet.
 if(useBalcony||w<2.57)return
 for(let i=0;i<steps;i++){
   const y=first+dy*i
   for(let j=0;j<n;j++){
     const key=random(seed+683*j+62233*i)
     const left=(j+.042)*bay
     if(key%10<3&&bay>2.63){
       const a=left+((key>>5)&1?bay-1.622:.381),c=a+.872
       F.column(a,c,y+.148,y+.763,.21,.664,0xdbdcd4)
       F.top(a,c,y+.763,.21,.667,0xdcded6)
       F.component(a+.009,c-.014,y+.163,y+.756,.682,0)
       F.face(a-.096,c+.096,y+.083,y+.147,.726,steel)
     }
     if(i>6||bay<2.64)continue
     if(key%17<2)openWindow(F,left,y,dy,bay,key)
     if(record&&key%19<2)clothes(F,left,y,dy,bay,key)
   }
 }
}
// A pivoting window projects beyond the painted casing. Variation is stable
// under tile eviction and the outdoor light reaches both faces.
function openWindow(F,u,y,h,span,seed){
 const d=span*.214
 const a=u+span*.228,c=a+.69*d,Z=.26+.53*d
 F.b.wall(F.X(a,.04),F.Z(a,.04),F.X(c,Z),F.Z(c,Z),y+1.1,y+h-.277,
   -.615*F.ux-.789*F.uz,.789*F.ux-.615*F.uz,W.unit,0xe9ede6,.77,.787,0,.51,.254)
 F.column(c-.038,c+.011,y+1.09,y+h-.26,Z-.032,Z+.023,iron)
}
function clothes(F,u,y,h,span,seed){
 const a=u+.386
 const count=2+(seed%3)
 for(let k=0;k<count;k++){
   const offset=a+span*.154*k
   const c=offset+.081
   const Y=y+1.31+.058*k
   const D=1.57+(seed>>>(k+4))%8*.098
   F.rib(offset,Y-.013,Y+.015,.024,D,0x967355,1)
   const size=.31+.11*((seed+k)%5)
   const hue=linen[(seed+k*7)%linen.length]
   F.rib(c,Y-size,Y,.554,D-.119,hue,1)
   F.rib(c+.02,Y-size+.051,Y,.554,D-.119,at(hue,.94),-1)
   F.top(c,c+.02,Y,.554,D-.119,hue)
 }
}
export function housingLevels(f,record){
 const span=f.h-f.bot
 const floors=record&&abs(record.floors-span/3.12)<1.54?record.floors:max(4,round(span/3.12))
 return {floors,firstHeight:f.bot?span/floors:min(4.42,max(3.37,span/floors*1.145))}
}

export function housing(f,b,sg,level,info){
 const {reverse,longest,seed,record,roofTint,paint,lid}=info
 const high=level===2,close=level>1,mid=level>0,p=f.pts
 const main=station(b,p,longest,reverse)
 if(!main)return
 // A residential wing may sit on a retail podium. The elevated lower
 // boundary is a real underside; never extend it down over the shops.
 const bottom=f.bot,span=f.h-bottom
 const {floors,firstHeight}=housingLevels(f,record)
 const base=sg.base(f)+bottom,top=base+span+((f.flags&2) ? .03 : 0)
 const first=base+(bottom?0:firstHeight)
 const steps=max(1,floors-(bottom?0:1))
 const palette=selectPaint(f,record)
 const field=paint||palette[0],accent=paint?at(paint,.86):palette[1],trim=palette[2],section=palette[3]
 const modern=record?record.year>=1996:f.h>42||seed%4===2
 const galleryBlock=!!record&&main.w>18&&(!modern||main.w>38)
 lid(b,p,top,roofTint,W.concrete)
 if(bottom&&mid)lid(b,p,base,0xb8b7af,W.render,true)
 const centre=mid?core(main,f,f.x,f.z):null
 const deck=mid&&!bottom&&!(f.flags&2)&&record&&!record.shops&&record.year>=1968&&f.h>10.8&&floors>3?new VoidDeck(first-.239):null
 if(deck){
   // A hillside may protrude through the undercroft. Only open storeys with
   // enough clearance along the actual footprint, including the uphill end.
   for(let i=0;i<p.length;i+=2){
     if(deck.ceiling-sg.land(p[i],p[i+1])<2.32){
       deck.blocked=true;break
     }
   }
   if(!deck.blocked){
     f.voidDeck=deck
     lid(b,p,deck.ceiling,0xd6d4cc,W.render,true)
     lobby(main,f,sg,centre,deck,base,high,section,trim,record)
   }
 }
 if(mid)rooftop(main,f,top,centre,high,modern,trim,section)
 const facades=[]
 let address=null
 for(let i=0;i<p.length;i+=2){
   const F=station(b,p,i,reverse)
   if(!F)continue
   F.id=i;F.dot=F.ux*main.ux+F.uz*main.uz
   facades.push(F)
   if(abs(F.dot)<.39&&F.w>4.3&&(!address||F.w>address.w))address=F
 }
 for(const F of facades){
   const w=F.w,bays=max(1,round(w/3.61))
   const key=random(seed^F.id*733)
   const foot=bottom?base:min(base-.4,sg.land(F.x,F.z)-.43,sg.land(F.X(w,0),F.Z(w,0))-.43)
   const end=F===address&&record,other=record&&abs(F.dot)<.32&&w>7&&main.w>26
   const blind=w<2.21||end||other||w<3.18&&key%4!==0
   const access=galleryBlock&&F.dot>.82&&w>6
   if(!mid){
     F.face(0,w,foot,top,0,blind?section:field,blind?W.render:access?W.corridor:W.flat,bays,floors)
     continue
   }
   if(w>=.52){
     F.face(0,w,top-.214,top+.453,.069,trim)
     if(high){
       F.top(0,w,top+.457,-.132,.072,0xd2d4d2)
       F.face(0,w,top,top+.453,-.123,section)
     }
   }
   if(deck&&!deck.blocked){
     columns(F,f,sg,deck,high,trim,key,close)
     F.face(0,w,deck.ceiling,first+.029,.013,section)
   }else if(!bottom){
     F.face(0,w,foot,first,0,field,record?.shops?W.shop:blind?W.render:W.entry,bays,1,0,max(-.45,(foot-base)/(first-base)))
     if(high&&w>5){
       F.beam(0,w,first-.246,first,0,.738,section,true)
       for(let j=0;j<=bays;j++)F.column(max(0,j*w/bays-.103),min(w,j*w/bays+.11),foot,first-.21,0,.512,field)
     }
   }
   if(blind){
     F.face(0,w,first,top,0,section,W.render,w/4.8,(top-first)/5)
     if(w>2.51){
       const A=w*.096,B=w*.173
       if(high){F.column(A,B,first-.18,top,0,.207,accent);F.column(w-B,w-A,first-.18,top,0,.207,accent)}
       else F.face(A,B,first,top,.035,accent)
     }
     if(end&&record){
       const size=min(2.95,w*.669/(.72*record.number.length))
       F.label(record.number,top-min(5.1,(top-first)*.37),size)
       if(high&&w>5.46)F.label(record.number,first+.6,.681)
     }
   }else if(access)gallery(F,first,top,steps,high,accent,trim,key,close)
   else if(close&&(record||w>5.88)||w>5&&record&&modern&&key%5===1)
      faceted(F,first,top,steps,high,accent,trim,key,modern,record,close)
   else{
     F.face(0,w,first,top,0,field,W.flat,bays,steps)
     if(w>4)F.face(0,min(.343,w*.15),first,top,.114,accent)
   }
 }
}
