// OSM 1412689277, the low public convenience on the first bastion
// west of Yongning. The survey includes the projecting roof edges.
import {paint} from './materials.js'
import {panTiles} from './roofs.js'
import {standard} from './standards.js'

const {sin,cos,PI,pow,abs}=Math
const x=-202.5,north=849.861,south=858.58,half=1.888
const ash=paint(0x777677,1,.216),tile=paint(0x515359,4,.167)
const stone=paint(0xafa8a3,5,.157),cap=paint(0x646263,1,.183)
const iron=paint(0x353c42,9,.118),vent=paint(0x222937,13,.096)
const shade=paint(0x3c3e48,1,.062),porcelain=paint(0xd0c9bb,5,.249)
const racks=[[-204.89,849.19],[-210.14,847.87]]
const gable=t=>2.913+.838*pow(cos(t*PI/2),1.35)
const pole=[-200.8,849.26]

export function placeFacilities(data,place,y){
 const wall=(x,z,w,d,h,lo=0)=>{
  const l=x-w*.5,r=x+w*.5,a=z-d*.5,b=z+d*.5
  return data.obstacle([l,a,r,a,r,b,l,b],y,h,lo)
 }
 const z=(north+south)*.5
 const house=wall(x,z,half*2,south-north,3.92)
 house.roofY=u=>y+.107+gable(Math.min(1,abs(u-x)/2.235))
 for(const [u,v] of racks)wall(u,v,1.048,.556,1.07)
 wall(...pole,.259,.259,6.36)
 place([x,y,z],{kind:'facilities',y})
}

export function bins(k,u,v,y){
 for(const side of [-1,1]){
  const p=(x,h,z=0)=>[u+side*.261+x,y+h,v+z]
  k.box(iron,...p(0,.449),.448,.898,.435)
  k.box(iron,...p(0,1.022),.492,.079,.511)
  k.box(shade,...p(0,.916),.35,.181,.256)
  if(!k.near)continue
  for(const t of [-1,1]){
   k.box(iron,...p(t*.183,.89),.049,.277,.412)
   for(let i=-3;i<=3;i++)k.box(cap,...p(i*.058,.448,.226*t),.015,.781,.018)
   k.box(stone,...p(0,.726,.239*t),.157,.086,.019)
  }
 }
}

export function facilities(k,{y}){
 const q=(u,h,z)=>[x+u,y+h,z]
 const center=(north+south)/2,span=south-north+.427
 const box=(tone,u,h,z,w,d,b)=>k.box(tone,...q(u,h,z),w,d,b)
 box(ash,0,1.343,center,2*half,2.69,south-north)
 box(cap,0,.211,center,2*half+.041,.422,south-north+.032)
 for(const side of [-1,1]){
  const p=(u,h,d=0)=>q(u,h,side<0?north-d:south+d)
  // A pale ogee band below the grey pan tiles. Its two edges turn
  // together into the central ridge above the octagonal vent.
  for(let i=0;i<16;i++){
   const a=i/8-1,b=(i+1)/8-1
   const band=(tone,w,l,r,z)=>k.face(tone,
    p(w*a,gable(a)-l,z),p(w*b,gable(b)-l,z),
    p(w*b,gable(b)-r,z),p(w*a,gable(a)-r,z))
   k.face(ash,p(half*a,2.68),p(half*b,2.68),p(half*b,gable(b)-.198),p(half*a,gable(a)-.198))
   band(stone,2.018,.422,.102,.049)
   band(porcelain,2.058,.151,.083,.071)
   band(cap,2.121,.089,-.034,.104)
   band(tile,2.195,.039,-.057,.158)
   band(porcelain,2.017,.429,.394,.077)
  }
  const profile=(u,t,over=0)=>q(side*((1-t)*2.235+over),gable(1-t),center+u*span*.5)
  for(let i=0;i<8;i++){
   const a=i/8,b=(i+1)/8
   k.face(tile,profile(-1,a),profile(1,a),profile(1,b),profile(-1,b))
  }
  if(k.fine)panTiles(k,profile,span,0,0,8,t=>t)
  box(cap,side*2.037,2.781,center,.312,.19,span)
  if(k.level<0)continue
  const ventPoint=(i,r,d)=>p(r*cos(PI*i/4),2.856+r*sin(PI*i/4),d)
  for(let i=0;i<8;i++){
   const a=(r,d)=>ventPoint(i,r,d),b=(r,d)=>ventPoint(i+1,r,d)
   k.face(stone,a(.223,.092),b(.223,.092),b(.159,.092),a(.159,.092))
   k.face(shade,a(.159,.092),b(.159,.092),b(.148,.017),a(.148,.017))
   k.face(vent,a(.149,.017),b(.149,.017),p(0,2.856,.017))
  }
  if(k.near)for(let i=-2;i<=2;i++){
   k.rod(cap,p(.045*i,2.857-.132,.033),p(.045*i,2.857+.132,.033),.009,.009,4)
  }
 }
 k.rod(cap,q(0,3.816,north-.296),q(0,3.816,south+.272),.107,.107,9)
 if(k.level<0)return
 for(const z of [north+.942,south-.942]){
  box(vent,-half-.012,1.032,z,.092,2.068,1.236)
  for(const t of [-1,1])box(cap,-half-.061,1.091,z+t*.648,.127,2.196,.122)
  box(stone,-half-.102,2.154,z,.131,.144,1.49)
 }
 for(const p of racks)bins(k,...p,y)
 if(!k.near)return
 // Projecting entrance sign with paired pictograms.
 box(iron,-1.151,2.302,north-.087,1.117,.132,.174)
 box(iron,-1.162,2.518,north-.092,.307,.316,.133)
 for(const side of [-1,1]){
  const p=(u,h)=>q(-1.162+.063*side+u,h,north-.167)
  k.rod(porcelain,p(0,2.598),p(0,2.636),.025,.021,6)
  k.rod(porcelain,p(0,2.477),p(0,2.581),side<0?.048:.022,.032,5)
  for(const dir of [-1,1])k.rod(porcelain,p(dir*.023,2.409),p(dir*.017,2.495),.011,.013,4)
 }
 standard(k,(u,h,d)=>[pole[0]+.45*u+.893*(d+.78),y+h,pole[1]-.893*u+.45*(d+.78)],0)
}
