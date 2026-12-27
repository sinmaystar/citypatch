// Merlion Park sits on a stone apron above the generic ground survey.
// The waterside flight keeps the original run and lower landing. Its
// shared profile keeps walking, paving and the lights on the same nosings.
export const deck=2.074,lip=.321,steps=11
export const tread=3.136/steps,rise=1.616/steps
const {hypot,max,ceil}=Math
export function quayPaving(sg){
 const rim=sg.quays[1]
 const plaza=[...rim.subarray(386*2,401*2),-3078.92,-1221.87,-3096.48,-1228.63,-3106.7,-1277.84,-3109.09,-1300.5]
 const j=394*2,x=rim[j],z=rim[j+1],dx=rim[j+2]-x,dz=rim[j+3]-z,L=hypot(dx,dz)
 const flight={x,z,L,ux:dx/L,uz:dz/L,steps,rise,tread,lip}
 function top(x,z){
   if(x< -3110||z< -1337||x> -3023||z> -1221)return
   const {x:X,z:Z,ux,uz,L}=flight
   const a=(x-X)*ux+(z-Z)*uz,b=(x-X)*uz-(z-Z)*ux
   if(a>=0&&a<=L&&b>=0&&b<lip+tread*steps)
     return deck-rise*max(0,ceil((b-lip)/tread))
   let hit=false
   for(let i=0,j=plaza.length-2;i<plaza.length;j=i,i+=2)
     if((plaza[i+1]>z)!==(plaza[j+1]>z)&&x<plaza[i]+(plaza[j]-plaza[i])*(z-plaza[i+1])/(plaza[j+1]-plaza[i+1]))hit=!hit
   if(hit)return deck
 }
 return {plaza,flight,top}
}
