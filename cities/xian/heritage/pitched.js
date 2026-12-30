import {straightRise} from './pitch.js'
import {M,paint} from './finishes.js'

const {hypot,min,max,round}=Math
const ceramic=[0x77746d,0x6c6b66,0x7b7469,0x77716b].map(c=>paint(c,.16,4,.228))
const seam=paint(0x534d47,.24,3,.16)
const drip=paint(0xc9c2ac,.42,9,.23)
const barge=paint(0x69372a,.46,3)
const lime=paint(0xcfbfa6,.37,3)
const darkBrick=paint(0x8c867a,.29,1,.12)
const ridge=paint(0x787269,.35,3,.2)
const coping=paint(0xb2a580,.52,3,.24)

// The long ridges of the old dormitories terminate in a flush gable.
// Carry both the profile and tile spacing into the courtyard flyover.
export function pitched(batch,site,eave){
 const {w,d,h,a,sign}=site,{level}=batch
 const cap=sign?.49:.37
 const rise=h-cap-eave
 const rows=level<0?1:level===0?2:level===1?4:7
 const span=round(2*w/.226)/8
 const colour=ceramic[round(site.x*11+site.z*13)%ceramic.length]
 const at=t=>eave+rise*straightRise(t)
 const slope=t=>{
  const f=rise*(.49+1.02*t)/d,l=hypot(f,1)
  return [0,1/l,f/l]
 }
 for(let i=0;i<4;i+=2){
  const g=batch.facade(site,i)
  for(let k=0;k<rows;k++){
   const t=k/rows,s=(k+1)/rows,y=at(t),v=at(s),z=d*(1-t),u=d*(1-s)
   const l=slope(t),r=slope(s)
   g.quad(colour,[-w,y,z],[w,y,z],[w,v,u],[-w,v,u],
    [0,(d-z)*.55,span,(d-u)*.55],[.99,.99,.87,.87],[l,l,r,r])
   if(level>=1&&(k<rows*.43||site.kind==='walk')){
    g.quad(M.soffit,[-w,y-.18,z],[w,y-.18,z],[w,v-.18,u],[-w,v-.18,u])
   }
  }
  if(level>=0)g.wall(-w,eave-.18,w,eave,d,drip,[0,0,span*2,1])
  if(level>=1){
   g.wall(-w,eave-.31,w,eave-.17,d-.18,barge)
   g.wall(-w,eave-.34,w,eave-.3,d-.2,coping)
   g.floor(-w,d-.345,w,d-.18,eave-.34,seam)
  }
 }
 for(let i=1;i<4;i+=2){
  const g=batch.facade(site,i)
  for(const side of [-1,1])for(let k=0;k<rows;k++){
   const t=k/rows,u=(k+1)/rows
   const x=side*d*(1-t),z=side*d*(1-u),l=at(t),r=at(u)
   g.quad(lime,[x,eave-.19,a],[z,eave-.19,a],[z,r,a],[x,l,a])
   if(level<0)continue
   g.quad(seam,[x,l-.21,w],[z,r-.21,w],[z,r+.065,w],[x,l+.065,w])
   if(level>=1){
    g.quad(barge,[x,l-.31,w-.06],[z,r-.31,w-.06],[z,r-.21,w-.06],[x,l-.21,w-.06])
    g.quad(ridge,[x,l+.061,w+.017],[z,r+.061,w+.017],[z,r+.061,w-.12],[x,l+.061,w-.12])
   }
  }
  if(level>=1&&site.kind!=='walk'){
   g.wall(-site.b,eave-.46,site.b,eave-.17,a+.017,darkBrick,[-d*.5,0,d*.5,.23])
   g.wall(-.26,eave+.28,.26,min(h-.61,eave+.79),a+.019,M.void)
   for(let j=-1;j<=1;j++)g.wall(j*.125-.024,eave+.28,j*.125+.024,min(h-.61,eave+.79),a+.041,seam)
  }
 }
 if(level<0)return
 const g=batch.facade(site)
 const peak=at(1)
 g.box(0,peak-.127,0,w*2,cap+.062,.29,seam)
 if(level<1)return
 g.rod([-w,peak+cap-.06,0],[w,peak+cap-.06,0],.098,ridge,6)
 const length=min(.88,w*.35)
 for(const s of [-1,1]){
  const x=s*(w-length)
  g.beam(x,peak+cap-.15,s*w,peak+cap+.08,0,.18,.31,ridge)
  g.box(s*(w-.103),peak-.26,0,.216,.46+cap,.34,seam)
  if(level<2)continue
  g.rod([x,peak+cap,0],[s*w,peak+cap+.23,0],.098,coping,6)
  g.rod([s*(w-.097),peak+.1,0],[s*w,peak+cap+.41,0],.132,ridge,6,.068)
  g.rod([s*w,peak+cap+.4,0],[s*(w-.17),peak+cap+.32,0],.065,ridge,5,.04)
 }
}
