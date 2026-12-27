// Roofs of the Cool House, Mist House and adjoining orchid collection.
// The original footprints include the narrow service annexes. Both sides of
// each panel follow the ground so a high foundation cannot bridge the slope.
import {frame,blade} from './botanic-kit.js'
const {PI,max,min,ceil,cos,sin,hypot}=Math
const tint=[0x4a615f,0x344846,0x435652,0x405150,0x4a615f]
const rib=0xdbded6
export function horticulture(sg,id,x,z,major=false){
 const f=sg.buildings[id]
 const p=frame(x,sg.land(x,z),z)
 const hi=major?28.12:p.y+8.142
 const eave=(a,b)=>major?21.936+(a+7511)*-.157+.107*(b+4274):p.y+3.432
 const raw=f.pts
 f.flags|=1
 f.baseY=major?5.32:p.y-2.989
 f.h=hi-f.baseY
 f.roofY=(a,b)=>max(eave(a,b),hi-.0174*((x-a)**2+(z-b)**2))
 function model(k,l){
   const m=l?major?6:4:3
   const hinge=(a,b)=>{
     const y=sg.land(a,b)
     return step=>{
       const t=step/m,r=cos(t*PI*.5)
       return [x+(a-x)*r,eave(a,b)+(hi-eave(a,b))*sin(t*PI*.5),z+(b-z)*r]
     }
   }
   for(let i=0;i<raw.length;i+=2){
     const j=(i+2)%raw.length
     const x0=raw[i],z0=raw[i+1],dx=raw[j]-x0,dz=raw[j+1]-z0
     const n=max(1,ceil(hypot(dx,dz)/(l?major?2.302:1.612:4)))
     let prev
     for(let q=0;q<=n;q++){
        const a=x0+dx*q/n,b=z0+dz*q/n,t=hinge(a,b)
        const base=sg.land(a,b)-.971,belt=min(base+3.746,t(0)[1]-1.673)
        const A=[a,base,b],B=[a,belt,b]
        if(q>0){
           const p=prev.t
           k.face(0x687049,prev.A,A,B,prev.B)
           k.face(tint[(q+2*i)%5],prev.B,B,t(0),p(0))
           for(let s=0;s<m;s++)k.face(tint[(s+q+i)%5],p(s),t(s),t(s+1),p(s+1))
           if(l){
              blade(k,rib,B,prev.B,.124,.193)
              blade(k,rib,t(0),p(0),.151,.187)
              for(let s=0;s<m;s++){
                k.rod(rib,t(s),t(s+1),.071,.071,5)
                if(s>0)k.rod(0xa8b5aa,t(s),p(s),.04,.04,4)
              }
              if(major){
                 k.rod(0x4f5e52,t(1),p(2),.031,.031,4)
                 const h=(t(0)[1]-belt)*.413
                 k.rod(rib,[B[0],B[1]+h,B[2]],[prev.B[0],prev.B[1]+h,prev.B[2]],.044,.044,5)
              }
           }
        }
        if(l)k.rod(rib,A,t(0),q===0?.161:.076,q===0?.113:.063,5)
        prev={t,A,B}
     }
   }
 }
 return {p,model}
}
