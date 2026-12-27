// Millimetre sections through a left or right last, from heel to toe.
// +Z points backwards. The loaded edges at +65 and -187 are shared with
// rollSole() so an ankle can rotate through a step without skating.
const {sin,cos,PI,abs,pow,sign,sqrt,min,max,atan2}=Math
const ease=t=>t*t*(3-2*t)
const clamp=x=>max(0,min(x,1))
const mix=(a,b,t)=>a+(b-a)*t
const shoe=(k,c=0xffffff)=>[5,k,c]
const accent=k=>[7,k,0xffffff]
const fixed=(c,k=1)=>[0,k,c]
// z, half breadth, outer bias, top, bottom of sidewall
const last=[
 [70,0,0,-53,-59],[67,18,0,-20,-57],[65,23,0,-6,-57],[60,31,.5,4,-56],[47,39,.7,12,-55],
 [28,42,.5,12,-54],[6,41,0,15,-54],[-15,40,.5,18,-55],[-31,40,1,18,-56],
 [-46,41,2.5,13,-57],[-57,43,3,7,-58],[-69,45,3.8,-2,-59],[-84,48,3.2,-14,-61],
 [-99,50,2.8,-24,-62],[-116,51,1.4,-30,-63],[-133,50,-.8,-33,-64],
 [-152,46,-3.6,-35,-64],[-166,41,-5.2,-37,-63],[-179,33,-6.4,-39,-61],
 [-187,23,-7.7,-42,-58],[-193,11,-8.1,-49,-56],[-195,0,-8,-54,-54]
]
export function footwear(b,side,formal,runner){
 const {surface}=b
 const leather=formal?8:9
 const slices=last.map(([z,w,g,top,bottom],j)=>{
    const tip=ease(clamp((-z-145)/50))
    const back=ease(clamp((z-53)/17))
    const arch=ease(clamp(1-abs(z+35)/48))
    const body=w*(formal?1:runner?1.037:1.021)
    const topY=top+(formal?-2:runner?3:0)*(1-tip-back)
    // The rubber rocker starts beyond the active edge. The heel of the
    // dress shoe is separate from the ball, with a shallow arch between.
    const under=-89+max(0,-187-z)*1.27+max(0,z-65)*1.28+(formal?11.7:runner?1.63:3.2)*arch
    const base=bottom-(formal?8.6:runner?-.8:1)*(1-tip-back)
    const shift=g*side
    return {z,w:body,x:shift,top:topY,y:base,under,j}
 })
 function at(z){
   let i=0
   while(i<slices.length-2&&slices[i+1].z>z)i++
   const a=slices[i],d=slices[i+1],t=(z-a.z)/(d.z-a.z)
   return {x:mix(a.x,d.x,t),z,w:mix(a.w,d.w,t),y:mix(a.y,d.y,t),top:mix(a.top,d.top,t)}
 }
 function upper(q,t,offset=0){
   const v=sin(t),c=max(0,cos(t)),fold=pow(c,1.079)
   const x=q.x+(q.w+offset)*v
   const tuck=ease(clamp((q.z+109)/89))
   const h=q.y+(q.top-q.y)*fold+offset*c-.011*abs(q.z+8)*tuck
   return [x*.001,h*.001,q.z*.001,.747+.247*fold,undefined,leather,fold]
 }
 surface(shoe(formal?1.294:1),14,slices.length,(u,t,i,j)=>upper(slices[j],(.5-u)*PI),false)
 const section=[...slices,...slices.slice(1,-1).reverse()]
 const layers=formal?[
  [0,.009,.721],[.143,2.39,1.42],[.224,2.38,.824],[.364,1.92,.48],[.743,1.91,.694],[.955,1.37,.391],[1,.108,.262]
 ]:[[0,0,.786],[.114,2.1,.844],[.222,3.58,1.182],[.529,4.21,1.057],[.774,3.92,.89],[.821,3.571,.593],[.956,2.222,.529],[1,.347,.448]]
 const welt=formal?shoe(1.63,0xf1dac6):fixed(runner?0xe7e2d7:0xc2bdaf)
 const sole=fixed(formal?0x272526:runner?0x353736:0x554d44)
 surface(welt,section.length,layers.length,(u,t,i,j)=>{
    const [h,offset,light]=layers[j],q=section[i]
    const dir=i<slices.length?1:-1
    const flare=q.w?offset:0
    const edge=formal?j>3: j>4
    return [.001*(q.x+dir*(q.w+flare)),.001*mix(q.y+.6,q.under,h),q.z*.001,light,edge?sole:welt]
 })
 surface(sole,4,slices.length,(u,t,i,j)=>{
    const q=slices[j]
    return [.001*(q.x+(u*2-1)*q.w),q.under*.001,q.z*.001,.683]
 },false)
 // The ankle and sidewall meet in a padded, folded return.
 const trim=[
    [-.013,.027,.031],[-.003,.031,.036],[.009,.034,.042],[.012,.038,.047],[.009,.041,.048],
    [.005,.042,.048],[-.009,.042,.051],[-.023,.041,.053],[-.039,.039,.053]
 ]
 surface(shoe(formal?.981:1.032),24,trim.length,(u,t,i,j)=>{
    const [y,w,d]=trim[j],s=sin(u*2*PI),c=cos(u*2*PI)
    const lip=.014*max(0,c)**1.62-.007*abs(s)**1.33+.003*max(0,-c)
    return [s*w,y+lip+(.0012*sin(4*u*PI)),.003+d*c,.628+.302*sin(PI*t)+.169*c]
 })
 const line=formal?shoe(1.73,0xe5c7b0):shoe(.762)
 const binding=formal?shoe(.598):accent(.889)
 // Throat, stitched facings and tongue. Sample the actual vamp height
 // instead of leaving straight blocks hovering above the toes.
 surface(shoe(formal?.719:.816),6,7,(u,t)=>{
    const q=at(-36-69*t)
    return upper(q,(.5-u)*(1.226-.429*t),3.77-2.82*t)
 },false)
 for(const side of [-1,1]){
   surface(shoe(formal?1.284:.953),3,7,(u,t)=>{
     const q=at(-38-68*t)
     const a=side*(.407-.116*t)+(.5-u)*.178
     return upper(q,a,3.2-1.54*t+.656*sin(u*PI))
   },false)
   if(!formal){
     surface(binding,3,12,(u,t)=>{
       const q=at(18-101*t+9*(u-.5)*side)
       const a=side*(1.316-.492*t+.114*sin(t*PI))+(.5-u)*.111
       return upper(q,a,1.47+.88*sin(u*PI))
     },false)
     surface(shoe(.769),3,7,(u,t)=>{
       const q=at(54-84*t)
       return upper(q,side*(.639+.734*t)+(.5-u)*.117,1.56)
     },false)
   }
 }
 // Closed cap seam on leather, rubber toe guard on a running shoe.
 surface(line,15,3,(u,t)=>{
   const q=at(formal?-134.6-1.92*t:-167.2+14.1*abs(2*u-1)-5.29*t)
   return upper(q,(.5-u)*PI,.49+1.04*sin(t*PI))
 },false)
 const ties=formal?4:5
 const lace=formal?shoe(1.814):shoe(1.197)
 for(let k=0;k<ties;k++){
    const z=-50-46*k/(ties-1)
    for(const dir of formal?[1]:[-1,1]){
       surface(lace,2,10,(u,t)=>{
          const v=dir>0?t:1-t
          const q=at(z-(formal?.79:7.4)*v+(u-.5)*(formal?2.91:4.21))
          const a=(.5-t)*(.844-.147*k/ties)
          const start=2.22+1.83*(1-k/ties)
          const high=sin(PI*t)*((formal?1.4:2.44)+(dir>0?.863:0))
          return upper(q,a,start+high+.677*sin(u*PI))
       },false)
    }
 }
 if(!formal){
    const tape=runner?accent(1.123):shoe(.886)
    surface(tape,4,7,(u,t)=>{
      const f=(u-.5)*2
      return [(.0054+.0013*t)*f,.024-.071*t,.048+.0204*(1-(1-t)**1.89)-.00091*f*f]
    },false)
 }
}
