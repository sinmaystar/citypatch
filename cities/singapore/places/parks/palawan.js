// 89.376 metres between the two anchors, including the two approaches.
// Keep both deck height functions in step with palawan_span.py.
import {dunePlanting} from '../../map/palawan-shore.js'
const {abs,max,min,cos,sin,floor}=Math
export const bay=[-6673.625,2913.125,0,cos(-.8041892253380666),sin(-.8041892253380666)]
export const tower=[-6749.25,2985.625,0,cos(-.68),sin(-.68)]
export const span=89.37639859
const U=9.323,B=.183,W=4.289,R=1.846,H=2.357,S=.176,G=H+26*S,T=G+26*S
const deck=b=>{
 if(b<13)return 3.968+.318*b/13
 if(b>76)return 3.379-1.294*(b-76)/(span-76)
 const s=(b-13)/63
 return 4.286-.907*s-4.648*s*(1-s)
}
const sway=(b,t)=>Math.sin(Math.PI*b/span)*(.017*Math.sin(1.621*t-.042*b)+.009*Math.sin(.883*t+.079*b))
function pair(sg,plots,custom){
 const {box,point,floor:landing}=custom('Southernmost Point • Palawan','palawan',tower,1764,[],149258)
 const [x,z,,c,s]=tower
 const lamps=sg.landmarkLamps??=[]
 for(const k of [-1,1]){
   const X=U*k,Z=B-1.425*k
   const pillar=(u,b,w,d,y,bot)=>box(X+u,Z+b,w,d,y,bot)
   for(const a of [-1,1]){
      for(const n of [-1,1]){
        pillar(2.086*a,2.092*n,.414,.414,14.47)
        const [u,v]=point(X+2.086*a,Z+2.633*n)
        lamps.push([u,4.526,v,.528,0,0,6.111])
      }
      pillar(3.429*a,2.498,.595,1.496,2.83)
   }
   pillar(0,0,2*W,2*W,H)
   pillar(-4.538*k,1.425*k,.578,2.166,2.179)
   for(const y of [H,G,T]){
     if(y>H){
       for(const side of [-1,1]){
         const cut=side<0?R:2.415
         pillar(0,side*(W+cut)*.5,W*2,W-cut,y,y-.321)
         pillar(side*(W+1.6)*.5,.2845,W-1.6,R*2+.569,y,y-.327)
         pillar(side*1.562,.2845,.074,R*2+.569,y+1.083,y-.073)
       }
       pillar(0,2.517,3.176,.112,y+1.082,y-.12)
       if(y>T-.001)pillar(-.76,-R,1.506,.123,y+1.056,y-.167)
     }
     for(const j of [-1,1])pillar(0,j*(W-.085),W*2,.108,y+1.064,y-.21)
     pillar(k*(W-.085),0,.116,W*2,y+1.082,y-.19)
     if(y===T)pillar(-k*(W-.085),0,.123,W*2,y+1.082,y-.165)
     else for(const side of [-1,1]){
       const a=1.425*k+side*(y===G?.844:1.067),b=side*(W-.085)
       pillar(-k*(W-.085),(a+b)*.5,.093,abs(a-b),y+1.064,y-.103)
     }
     if(y===T)continue
     const mid=y+13*S
     pillar(0,2.668,3.029,1.647,mid,mid-.235)
     pillar(0,3.446,3.096,.104,mid+1.047,mid-.095)
     for(const dir of [-1,1]){
       pillar(1.488*dir,2.673,.086,1.478,mid+1.038,mid-.076)
       // Both ramps are over one another. Clip the sides in short
       // pieces, leaving the half landing and inner turn unobstructed.
       for(let j=0;j<7;j++){
         const b=(j-3)*R*2/7
         const t=y+(dir===1?13:0)*S+(1-dir*b/R)*6.5*S
         for(const side of [-1,1])pillar(dir*.791+side*.679,b,.085,R*2/7,t+1.158,t-.423)
       }
     }
   }
   pillar(0,0,9.325,9.325,15.96,14.183)
   pillar(0,0,3.622,3.624,17.207,15.844)
 }
 box(0,B,10.137,1.703,G,G-.362)
 for(const side of [-1,1]){
    box(0,B+.836*side,10.18,.131,G+1.086,G-.176)
    box(-.814+1.047*side,-12.896,.135,.182,4.061)
    box(1.436+3.737*side,16.102,.097,3.1,3.153,1.936)
    box(1.436+2.494*side,14.627,2.416,.091,3.169,1.956)
    for(let j=0;j<6;j++){
       const b=9.062+j*1.047
       box(.68+.097*(11.642-b)+1.056*side,b,.13,1.078,3.126,1.992)
    }
 }
 box(-.814,-12.896,2.227,.144,3.888,2.925)
 box(1.436,16.102,7.588,3.096,2.106,1.721)
 box(1.436,17.577,7.573,.139,3.156,1.756)
 // Upper bridge and stairs must not abolish the path underneath them.
 landing((u,b,limit)=>{
   if(abs(u)<5.064&&abs(b-B)<.849&&limit>=G-.006)return G
   if(b>8.472&&b<14.797&&abs(u-.68-.097*(11.642-b))<1.135&&limit>=2.106)return 2.108
   const a=abs(u)-U,s=u<0?-1:1,v=b-B+1.425*s
   if(abs(a)>W||abs(v)>W)return
   const dx=a*s
   let best=H
   if(abs(dx)<1.583&&v>=R&&v<2.415){
      for(const z of [H+13*S,G+13*S])if(z<=limit+.015)best=max(best,z)
   }else if(abs(dx)<1.583&&v>=-R&&v<R){
      const j=dx<0?min(13,1+floor(13*(v+R)/(2*R))):min(26,14+floor(13*(R-v)/(2*R)))
      for(const floorY of [H,G]){
         const step=floorY+j*S
         if(step<limit+.012)best=step
      }
   }else{
      for(const z of [G,T])if(z<=limit+.015)best=z
      if(abs(dx)<1.516&&v>=R&&v<3.492){
         for(const z of [H+13*S,G+13*S])if(z<=limit+.015)best=max(best,z)
      }
   }
   return best
 },31)
 sg.isletStairs=p=>{
   if(abs(p.x-x)>20||abs(p.z-z)>20||p.y<1.63||p.y>T+.411)return false
   const u=c*(p.x-x)-s*(p.z-z),v=s*(p.x-x)+c*(p.z-z)
   return abs(abs(u)-U)<2.118&&abs(v-B+(u>0?1.425:-1.425))<4.281
 }
 plots.push((X,Z)=>abs(X-x)<35&&abs(Z-z)<35&&abs(c*(X-x)-s*(Z-z))<20.9&&abs(s*(X-x)+c*(Z-z))<21.917)
}

export function palawanBeach(sg,plots,custom){
 pair(sg,plots,custom)
 const [x,z,,c,s]=bay
 const along=(a,b)=>(a-x)*s+(b-z)*c
 const point=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
 const rect=(x,b,w,d,high,low=0)=>{
    const a=w/2,l=d/2
    return sg.obstacle([...point(x-a,b-l),...point(x+a,b-l),...point(x+a,b+l),...point(x-a,b+l)],0,high,low)
 }
 sg.isletBoom=p=>{
   if(p.x< -6773||p.x> -6658||p.z<2898||p.z>3011||p.y>18.37)return 0
   // Retract the shoulder before entering the stairwell. A long lateral
   // offset would push the camera through the suspension mesh at exit.
   const b=along(p.x,p.z)
   const u=abs(c*(p.x-x)-s*(p.z-z))
   const blend=q=>min(1,max(0,q))
   const path=blend(min(b+9,span+9-b)*.136)*blend((5-u)*.319)*blend((8-p.y)/2.4)
   const D=abs((p.x-tower[0])*tower[3]-(p.z-tower[1])*tower[4])
   const H=abs((p.x-tower[0])*tower[4]+(p.z-tower[1])*tower[3])
   const walk=blend(min(19.33-D,11.08-H)*.2)*blend(p.y*.5)
   return max(path*(.537+.186*blend(1-abs(b-81)*.064)),walk*(.885+.115*blend((D-1.31)*.36)))
 }
 const yAt=(x,z)=>{
    const t=min(span,max(0,along(x,z)))
    return deck(t)+sway(t,sg.weather?.uniforms?.sgTime?.value??0)
 }
 for(const i of [269892,269901,269902]){
    const f=sg.ways[i]
    f.civic='Palawan';f.civicY=yAt;f.h=1.16
 }
 for(let i=0;i<39;i++){
    const t=(i+.5)*span/39,y=deck(t)
    const platform=rect(0,t,1.13,span/39+.005,y+.136,y-.312)
    platform.platform=true
    platform.roofY=yAt
    for(const s of [-1,1])rect(s*.637,t,.082,span/39+.031,y+1.157,y-.111)
 }
 for(const side of [1,-1]){
    for(const v of [0,13,76,span])rect(side*(v===0||v===span?1.041:1.157),v,.884,1.518,deck(v)+(v===0||v===span?.91:5.451))
    for(const v of [13,76])rect(0,v,2.449,.963,deck(v)+5.504,deck(v)+4.367)
 }
 plots.push((a,b)=>{
    if(abs(a-x)>86||abs(b-z)>86)return false
    const v=along(a,b)
    return v> -4&&v<span&&abs(c*(a-x)-s*(b-z))<4.789
 })
 dunePlanting(sg)
 for(const i of [269895,269903,269904]){
   const f=sg.ways[i]
   f.civic='Palawan';f.civicY=(x,z)=>along(x,z)>113?2.106:2.067
 }
}

