import {hall} from './hall-plan.js'
import {paint} from './materials.js'
const {abs,min,max,ceil,cos,sin,PI}=Math
const tile=paint(0x34383b,0,.331)
const honey=paint(0x8d6c44,0,1.19)
const beam=paint(0x4b251d,0,.41)
const rim=paint(0x64686a,0,.473)
const ridge=paint(0x595e62,0,.673)
const lamp=paint(0xb59259,0,-3.09)
const gold=paint(0xb78f46,0,.93)
const teal=paint(0x27525b,0,.55)
const brackets=paint(0x263d49,0,.62)
const timber=paint(0x78362a,8,.57)
const roll=paint(0x585957,0,.166)
const lip=paint(0x666966,0,.196)
const fired=paint(0x464745,0,.151)
const clayTones=[roll,lip,fired]
const shoulders=[-.976,-.451,.317,1]
const transverse=shoulders.slice(0,-1).map((x,i)=>[x,shoulders[i+1],shoulders[i+1],x])

// Keep courses parallel up the slope. At either end each course stops
// at the hip instead of converging on the middle of the ridge.
export function panTiles(k,profile,span,hip,run,rows,at,glaze=1){
 const count=ceil(span/.237),width=span/count
 const left=profile(-1,0),right=profile(1,0)
 const axis=abs(right[0]-left[0])>abs(right[2]-left[2])?38:39
 const surface=paint(roll.color,axis)
 const finish=[1,1.086,.912].map(scale=>Array(4).fill(glaze*scale))
 const up=([x,y,z],lift)=>[x,y+lift,z]
 for(let j=0;j<count;j++){
  const center=(j+.5)*width-span*.5,across=abs(center)+.082
  const limit=across<span*.5-hip*run?1:max(0,(span*.5-across)/run)
  const tile=(u,t,over=0)=>profile((center+u)/(span*.5-min(t,hip)*run),t,over)
  const type=j%7===2?2:j%13===0?1:0
  const clay=clayTones[type]
  const section=t=>{
   const edge=t===0?.083:0
   const p=(u,v)=>up(tile(u,t,edge),v)
   return [p(-.08,.004),p(-.037,.072),p(.026,.084),p(.082,.006)]
  }
  let last=section(0)
  const l=tile(-width*.506,0,.014),r=tile(width*.506,0,.014)
  k.face(fired,l,r,up(r,-.136),up(l,-.136))
  k.rod(clay,up(tile(0,0,.069),-.004),up(tile(0,0,.128),-.004),.084,.089,8)
  k.rod(lip,up(tile(0,0,.123),-.004),up(tile(0,0,.136),-.004),.058,.039,7)
  for(let i=1;i<=rows;i++){
   const end=min(limit,at(i/rows))
   const next=section(end)
   // Interpolate across the roll so the narrow reflection on the
   // crown can taper off when the shoulder is smaller than a pixel.
   for(let d=0;d<3;d++){
    k.face(surface,last[d],last[d+1],next[d+1],next[d],1,transverse[d],finish[type])
   }
   if(limit===end)break
   last=next
  }
 }
}

function ornament({p,k},x,y,side){
 const s=side
 const a=(u,v,z=0)=>p(x+s*u,y+v,z)
 k.rod(ridge,a(-.07,.05),a(.41,.74),.35,.186,7)
 k.rod(tile,a(.41,.74),a(.242,1.079),.199,.026,6)
 k.rod(tile,a(.32,.51),a(.72,.94),.193,.042,6)
 k.rod(ridge,a(.045,.19),a(-.53,.39),.234,.115,6)
 k.rod(tile,a(-.53,.39),a(-.57,.572),.115,.026,6)
 if(k.fine){
  for(const v of [-1,1]){
   k.rod(gold,a(-.124,.35,v*.17),a(-.134,.35,v*.216),.046)
   k.rod(rim,a(-.047,.027,v*.195),a(.31,.45,v*.177),.064,.031)
  }
 }
}

// A broken hip meets the triangular gable of the top roof. Lower roofs
// terminate against the upper gallery. Pitch steepens towards the ridge
// and turns upwards only at the corners of the eaves.
export function roof(frame,w,d,y,rise,sweep,crown,reach){
 const {k,p,box,horizontal}=frame
 const a=w/2,b=d/2
 const main=frame.south&&frame.role==='gatehouse'
 const run=crown?b:reach??min(3.02,b-.38)
 const hip=crown?main?hall.hip:.56:1
 const blue=main||frame.colonnade||frame.south&&frame.role==='archers'
 const fascia=blue?paint(0x49516b,8,.75):timber
 const tileX=paint(0x515459,horizontal?3:4,.17)
 const tileZ=paint(0x515459,horizontal?4:3,.17)
 const rows=k.fine?4:2
 const count=k.fine?10:k.near?6:k.level<0?2:4
 const peak=t=>y+rise*(.41*t+.59*t*t)
 const cut=t=>min(t,hip)*run
 const point=(u,t,s,end=false,offset=0)=>{
  const h=peak(t)+sweep*abs(u)**5*(1-t)**3
  if(end)return p(s*(a-cut(t)+offset),h,u*(b-t*run))
  return p(u*(a-cut(t)),h,s*(b-t*run+offset))
 }
 const lower=([x,h,z],v)=>[x,h-v,z]
 const at=t=>crown?t<.5?2*t*hip:hip+2*(t-.5)*(1-hip):t
 for(const s of [-1,1])for(const end of [false,true]){
  const q=(u,t,offset=0)=>point(u,t,s,end,offset)
  const rafters=paint(blue?0x44516e:0x58332c,end===horizontal?15:14,.57)
  const columns=end||k.level<0?count:count+2,len=end?d:w
  for(let i=0;i<columns;i++){
   const u=2*i/columns-1,v=2*(i+1)/columns-1
   const steps=end&&crown?max(1,Math.floor(rows/2)):rows
   for(let j=0;j<steps;j++){
    const r=end&&crown?hip*j/steps:at(j/steps),t=end&&crown?hip*(j+1)/steps:at((j+1)/steps)
    k.face(end?tileZ:tileX,q(u,r),q(v,r),q(v,t),q(u,t))
   }
   const l=q(u,0),r=q(v,0)
   if(k.level<0){
    k.face(lamp,l,r,lower(r,.162),lower(l,.162))
    continue
   }
   k.face(tile,l,r,lower(r,.19),lower(l,.19))
   k.face(fascia,lower(l,.19),lower(r,.19),lower(r,.34),lower(l,.34))
   k.face(lamp,lower(l,.34),lower(r,.34),lower(r,.405),lower(l,.405))
   const inside=x=>end?p(s*(a-2.17),y-.225,x*(b-2.17)):p(x*(a-2.17),y-.225,s*(b-2.17))
   k.face(rafters,lower(l,.405),lower(r,.405),inside(v),inside(u))
   if(k.near){
    const L=q(u,0,.013),R=q(v,0,.013)
    k.face(rim,lower(L,-.04),lower(R,-.04),lower(R,.017),lower(L,.017))
    // Short, overlapping pools follow the curve. A lamp only at each
    // mesh seam would leave isolated bright discs along the eaves.
    const bulbs=ceil(len/columns/.916)
    for(let j=0;j<bulbs;j++){
     const t=u+(v-u)*(j+.5)/bulbs
     k.glow(lower(q(t,0,.052),.377),1.106,.061,.024,.003)
    }
    k.face(brackets,lower(L,.13),lower(R,.13),lower(R,.161),lower(L,.161))
   }
  }
  if(k.fine&&crown&&!end&&(frame.role==='archers'||frame.role==='gatehouse'||frame.role==='outerGate'||frame.colonnade)){
   const glaze=main?1.55:frame.south&&frame.role==='outerGate'?.671:blue?1.2:1
   panTiles(k,q,len,hip,run,rows,at,glaze)
  }else if(k.fine){
   const tiles=ceil(len/.306)
   for(let j=0;j<tiles;j++){
    const t=2*(j+.5)/tiles-1,v=.135/len
    const l=lower(q(t-v,0,.046),-.051),r=lower(q(t+v,0,.046),-.051)
    k.face(j%2?gold:rim,l,r,lower(r,.187),lower(l,.187))
    k.face(ridge,l,r,lower(q(t+v,.07),-.057),lower(q(t-v,.07),-.057))
   }
  }
 }
 if(k.level>=0)for(const s of [-1,1])for(const e of [-1,1]){
  const q=t=>point(s,t,e)
  const steps=k.fine?4:2
  for(let j=0;j<steps;j++)k.rod(ridge,q(hip*j/steps),q(hip*(j+1)/steps),.111,.118,5)
  const finial=p(s*(a+.348),y+sweep+.532,e*(b+.364))
  k.rod(tile,q(0),finial,.148,.067,5)
  if(k.near){
   k.rod(rim,finial,p(s*(a+.36),y+sweep+.79,e*(b+.318)),.082,.024,5)
   const n=k.fine?4:1
   for(let j=0;j<n;j++){
    const t=.072+.054*j,l=q(t),r=q(t+.028)
    k.rod(rim,l,lower(r,-.207),.102,.081)
    k.rod(tile,lower(r,-.207),lower(l,-.33),.068,.04)
   }
  }
 }
 if(!crown)return
 const r=a-cut(1)
 const z=b*(1-hip),foot=peak(hip)
 for(const s of [-1,1]){
  const L=point(-1,hip,s,true),R=point(1,hip,s,true),tip=point(s,1,1)
  k.face(main?paint(0xd8ccb2,13,.284):timber,L,R,tip)
  if(k.level<0)continue
  k.rod(ridge,L,tip,.125,.14,5)
  k.rod(ridge,R,tip,.125,.14,5)
  if(k.near){
   if(main){
    for(const sign of [-1,1]){
     const q=(t,d)=>p(s*(r+.072),foot+(peak(1)-foot-d)*t,sign*(1-t)*z*(1-d*.21))
     for(const d of [.27,.78]){
      k.rod(timber,q(0,d),q(1,d),.116,.109,6)
      k.rod(gold,q(0,d+.152),q(1,d+.152),.041,.041,4)
     }
     if(k.fine)for(let i=1;i<=12;i++){
      const t=i/14
      k.rod(beam,q(t,.358),q(t,.691),.049,.051,4)
     }
    }
   }else{
    k.face(beam,p(s*(r+.032),foot,-z*.72),p(s*(r+.032),foot,z*.72),p(s*(r+.032),peak(1)-.53,0))
    k.rod(beam,tip,p(s*r,foot,0),.139)
   }
   k.rod(teal,L,R,.117,.12,5)
   ornament(frame,s*r,peak(1)+.24,s)
  }
 }
 if(k.level<0){
  if(main)box(ridge,0,peak(1)+.205,0,2*r+.76,.392,.49)
  return
 }
 box(tile,0,peak(1)+.14,0,2*r+.54,.36,.395)
 box(ridge,0,peak(1)+.345,0,2*r+.76,.112,.49)
 if(k.near){
  box(paint(0xa8814e,0,-.86),0,peak(1)+.396,0,2*r+.716,.037,.502)
  box(honey,0,peak(1)+.28,0,2*r+.78,.044,.498)
  for(const s of [-1,1]){
   const end=r-.388
   for(let i=0;i<4;i++)k.rod(tile,p(s*end,peak(1)+.19,0),p(s*(end+.37*cos(i*PI/9)),peak(1)+.19+.31*sin(i*PI/9),0),.069)
  }
 }
}
