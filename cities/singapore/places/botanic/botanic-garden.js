import {tau,hash,occupied} from '../../streets/kit.js'
const {abs,min,max,sin,cos,floor,hypot}=Math
// Keep the open sight-lines from Upper Ring Road, Lawn D and Palm Valley.
// These are inferred groups. Individually surveyed trees outside stay put.
export function cultivated(x,z){
  return (x+7305.8)**2+(z+3912.6)**2<33.44**2||
    (x+7286)**2+(z+3572.8)**2<22.84**2||
    x< -7403&&x> -7507&&z< -4108&&z> -4330||
    x< -7264&&x> -7303&&z< -3619&&z> -3744&&
     (x+7280)**2+(z+3682)**2<44**2
}
export function horticulturalBeds(sg){
 const beds=[],trees=new Map(),tall=[]
 function plant(x,z,k,s,h,tint,relax=false){
   const p=sg.land(x,z)
   if(p<.18||sg.inside(x,z)||occupied(sg,x,z,relax?.14:k===3?.46:1.276))return
   if(tall.some(t=>(x-t[0])**2+(z-t[2])**2<(k===3?2.571:4.908)**2))return
   const rot=hash(z,x,312)*tau
   const t=[x,p-.119,z,k,rot,s,h,tint]
   const {id}=sg.tile(x,z)
   if(!trees.has(id))trees.set(id,[])
   trees.get(id).push(t);tall.push(t)
 }
 function shrub(x,z,k,s,h,tint){
   const y=sg.land(x,z)
   if(sg.inside(x,z)||occupied(sg,x,z,.184)||y<.173)return
   beds.push([x,y-.071,z,k,tau*hash(z,x,1102),s,h,tint,76])
 }
 for(let i=0;i<13;i++){
   const a=tau*(i+.231)/13
   if(cos(a)>.866)continue
   const r=22.067+hash(i,3,726)*3.171,h=hash(i,59,33)
   plant(-7305.79+cos(a)*r,-3912.614+sin(a)*r,i%3?1:0,.653+h*.267,.711+h*.253,i%3?6:5)
 }
 // The yellow rain-tree allee frames the entrance without crossing the steps.
 for(const sign of [-1,1]){
   for(let j=0;j<4;j++){
      const x=-7295.832+j*6.548,z=-3912.88+sign*(4.266+hash(j,sign,79)*1.585)
      plant(x,z,1,.426+j*.024,.582+j*.063,j%2?6:5,true)
   }
   for(let j=0;j<13;j++){
      const x=-7299.246+j*.539,z=-3912.542+sign*(1.666+.443*sin(j*.238))
      shrub(x,z,j%3===1?29:23,.953,.773+hash(x,z,333)*.21,sign>0?2:3)
   }
 }
 for(let i=0;i<64;i++){
   const a=tau*i/64
   if(cos(a)>.899)continue
   const r=6.597+sin(a*8)*.184+hash(i,6,72)*.216,x=-7305.792+cos(a)*r,z=-3912.614+sin(a)*r
   shrub(x,z,5,.615,.433+hash(i,3,5)*.163,3)
   if(i%2===0)shrub(x+cos(a)*.642,z+sin(a)*.642,23,.836,.741,1)
 }
 // Cycad beds and red-flowered banks behind the ironwork.
 for(let i=0;i<35;i++){
   const a=tau*hash(i,91,73),r=4.811+hash(i,6,173)*4.726
   const x=-7286+cos(a)*r,z=-3572.94+sin(a)*r
   shrub(x,z,[29,23,20,5,7][i%5],.751+.57*hash(x,z,49),.673+.623*hash(x,z,129),i%5)
 }
 for(const [x,z,k,s] of [[-7283,-3589,14,.92],[-7271,-3576,1,.789],[-7291,-3561,16,.792],[-7274,-3559,0,.914],[-7287,-3594,3,.897],[-7292,-3588,3,.671],[-7285,-3564,15,.781],[-7291,-3555,3,.951],[-7281,-3583,3,.733],[-7278,-3578,30,.811],[-7279,-3566,30,.802],[-7301,-3556,28,.927],[-7298,-3601,28,1.003]]){
    plant(x,z,k,s,s*1.129,Math.floor(hash(x,z,56)*5),true)
 }
 // Two valley edges, with enough room to stand or sit on the lawn and
 // look across the water. Follow the shallow contour toward the plaza.
 for(const side of [-1,1])for(let j=0;j<23;j++){
   const q=hash(side,j,716),s=hash(side,j,916),t=hash(side,j,816)
   const x=-7449+side*(21.14+sin(.261*j)*4.274+3.76*q+j*.056),z=-4266+6.953*j+2.71*t
   const k=j%7===1?30:3
   const scale=.881+.396*s
   plant(x,z,k,scale,scale*(1.063+.327*q),j%5)
   if(j%3===1)plant(x+3.871*side,z+3.612,15,.833+.212*t,.712+.276*q,j%5)
   if(j%3===0)for(let n=0;n<10;n++){
      const a=hash(j,n,513)*tau,r=1.249+hash(n,j,915)*1.326
      shrub(x+r*cos(a),z+r*sin(a),[20,7,5,29,23][n%5],.816+.573*s,.811+t*.446,n%5)
   }
 }
 for(let j=0;j<32;j++){
   const x=-7479.75-hash(j,66,17)*10.893,z=-4307+j*2.838
   plant(x,z,j%3?2:3,.641+.364*hash(x,z,98),.782+.463*hash(x,z,249),j%5,true)
 }
 for(let i=0;i<13;i++){
   const x=-7478.823+6.39*i,z=-4314.257+hash(x,93,98)*8.826
   plant(x,z,i%3?1:28,1.044,.987,i%5)
 }
 for(let i=0;i<22;i++){
   const n=hash(i,76,751),q=hash(i,22,972),z=-3648+4.673*i
   const x=-7369.24-18.3*q-max(0,-z-3610)*.435
   plant(x,z,i%6===1?3:i%3===1?13:i%4===1?16:14,.712+.41*n,.811+.353*q,i%5,true)
   if(i%3!==0)plant(x-17.81,z+4.132,2,.931,.976,n*5|0,true)
 }
 // Shade the western promenade with a layered grove. The open
 // amphitheatre lawn on the east remains clear from the path to the crest.
 for(let i=0;i<12;i++){
   const z=-4302-i*7.36+3.31*hash(i,29),x=-7491-8.44*hash(i,75)-i*1.72
   if(sg.land(x,z)<sg.water(x,z)+.48)continue
   const n=hash(i,214),k=i%4===1?15:i%3===1?2:i%3===2?16:0
   const s=.76+.37*n
   plant(x,z,k,s,s*(1.07+.243*n),i%5)
   for(let j=0;j<4;j++){
      const X=x-1.9+4.77*hash(i,j,778),Z=z-2.9+5.38*hash(i,j,992)
      if(sg.land(X,Z)<sg.water(X,Z)+.3)continue
      const h=.87+.49*hash(X,Z,871)
      shrub(X,Z,j%2===1?20:4,h,h*.91,i%5)
   }
 }
 return {trees,beds}
}
