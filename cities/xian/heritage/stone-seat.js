import {lightKind,paint} from './finishes.js'

const {PI,cos,sin,abs}=Math
const granite=paint(0xcac9c5,.39,3,.092,lightKind.granite)
const split=paint(0x716f68,.194,3,.05,lightKind.granite)

// Broad upper arrises, the split in the cap and the two broken facets
// on the south face are visible from both reference photographs.
export function pedestal(g){
 const detailed=g.level>0
 const sections=[
  [-.071,1.063,.915],[.161,1.073,.93],[.447,1.064,.954],[.584,.995,.933],
  [.742,.993,.888],[.903,.988,.872],[1.062,1,.854],[1.212,.993,.875],
  [1.222,.983,.861],[1.235,.995,.872],[1.484,.992,.868],[1.62,.963,.821],
  [1.702,.902,.712],[1.72,.731,.575]
 ]
 const angle=(u,w,h)=>1-Math.min(1,Math.max(0,abs(u-w)/h))
 const row=([h,w,d],i)=>{
  const points=[]
  for(let side=0;side<4;side++){
   for(const t of detailed?[-.872,-.723,-.532,-.351,-.181,.024,.277,.467,.68,.851]:[-.865,0,.865]){
    const a=side*PI*.5,c=cos(a),s=sin(a)
    const x=w*(t*c+s),z=d*(c-t*s)
    let v=h,b=0
    if(i>0&&i<13){
     const seam=i>=7&&i<=9
     b=(seam?.006:.014)*sin(22*t+4*h+side)
     v+=(seam?.007:i>9?.035:.047)*cos(8*t+h+side)
     if(side===0){
      b+=.21*angle(h,.495,.317)*angle(t,-.695,.309)
      b-=.177*angle(h,.828,.322)*angle(t,.524,.268)
      b+=.142*angle(h,.769,.316)*angle(t,-.199,.29)
      if(i>=10){
       b-=.084*angle(t,.232,.628)
       v-=.094*angle(t,.124,.713)*angle(h,1.591,.196)
      }
     }
    }
    points.push([x+s*b,v,z+c*b])
   }
  }
  return points
 }
 let below
 for(const [i,r] of sections.entries()){
  if(!detailed&&![0,4,10,13].includes(i))continue
  const ring=row(r,i)
  if(below)for(let j=0;j<ring.length;j++){
   const k=(j+1)%ring.length
   const paint=i===8?split:granite
   g.quad(paint,below[j],below[k],ring[k],ring[j])
  }
  if(detailed&&i>=9&&i<13){
   const end=row(sections[i+1],i+1)
   const crack=pts=>pts[5].map((a,j)=>a+(pts[6][j]-a)*(.048+.12*(pts[5][1]-1.224)))
   g.rod(crack(ring),crack(end),.0046,split,4,.0054,false)
  }
  below=ring
 }
 const top=[0,1.72,0]
 for(let j=0;j<below.length;j++)g.quad(granite,top,below[j],below[(j+1)%below.length],top)
}
