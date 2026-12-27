import {memorialOrigin,memorial as m,memorialBlend,memorialLand,localMemorial,terraceGrade,planting,memorialBeds,kranjiAngle} from './kranji-plan.js'
const {sin,cos,abs,min}=Math
// Preserve the OSM route as a named footpath, but use the actual grass
// vista and garden stairs instead of a strip crossing both monuments.
export function kranji(sg,custom,plots,remove){
 const {point,box,floor}=custom('Singapore Memorial','kranji',memorialOrigin,2960,[],22464)
 for(const i of [21731,21732])remove(sg.buildings[i])
 for(const i of [32252,32253]){
    const f=sg.ways[i]
    f.civic='Kranji';f.civicY=(x,z)=>28+terraceGrade(...localMemorial(x,z))
 }
 sg.memorial={
   grade:memorialLand,
   dip:(x,z)=>.619*memorialBlend(...localMemorial(x,z)),
   within:(x,z)=>abs(x+13782)<103&&abs(z+15892)<134&&memorialBlend(...localMemorial(x,z))>.125,
 }
 plots.push(sg.memorial.within)
 floor((u,b,limit)=>{
   const t=memorialBlend(u,b)
   if(t<.999)return
   return terraceGrade(u,b)
 },162)
 function turn(u,b,theta){
    const c=cos(theta),s=sin(theta)
    return (x,z,w,d,h,bot=0,ceiling=false)=>{
      const p=(j,k)=>point(u+(x+j*w*.5)*c+(z+k*d*.5)*s,b-(x+j*w*.5)*s+(z+k*d*.5)*c)
      const loop=[...p(-1,-1),...p(1,-1),...p(1,1),...p(-1,1)]
      if(ceiling)return sg.obstacle(loop,21,h+7,bot+7)
      return sg.obstacle(loop,28+bot,h-bot)
    }
 }
 // Galleries. An unbroken roof must never block walking between walls.
 const wing=turn(0,0,m.wing)
 const high=m.pad+4.68
 for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const u=m.pier+m.rib*i
      wing(u*s,0,.491,(6.065-u*.0911)*2-.537,m.pad+4.328,m.pad)
    }
    const c=cos(m.wing),a=sin(m.wing)
    for(let i=0;i<11;i++){
       const u=(i+.5)*2.763*s
       const d=(6.11-.092*abs(u))*2
       const p=(j,k)=>point((u+1.389*j)*c+k*d*.5*a,-(u+1.389*j)*a+k*d*.5*c)
       sg.obstacle([...p(-1,-1),...p(1,-1),...p(1,1),...p(-1,1)],28,high,m.pad+4.244)
    }
    wing(s*30.776,0,1.876,4.331,high,m.pad+4.25,true)
 }
 wing(0,-1.085,1.118,11.813,m.pad+20.631,m.pad)
 for(let j=-2;j<=2;j++)wing(j*.952,5.816+.057*j*j,.956,.551,m.pad+3.122,m.pad)
 wing(0,6.503,3.724,1.003,m.pad+.739,m.pad)
 const booth=turn(0,0,0)
 booth(0,27.118,3.227,3.227,m.cross+.669,m.cross)
 booth(0,27.118,2.132,2.132,m.cross+2.011,m.cross)
 booth(0,27.118,.716,.719,m.cross+7.043,m.cross)
 booth(0,126.367,3.841,1.517,m.lower+1.555,m.lower)
 for(const [u,b] of m.gates){
   const s=u>0?1:-1
   booth(u,b,7.211,7.192,m.paver+5.741,m.paver+5.303,true)
   for(const k of [-1,1]){
      booth(u,b+k*2.88,5.967,.562,m.paver+5.357,m.paver)
      booth(u-s*2.768,b+k*2.144,.465,1.077,m.paver+5.356,m.paver)
   }
   booth(u+s*2.683,b,.516,5.557,m.paver+5.367,m.paver)
   booth(u+s*2.295,b,1.037,1.564,m.paver+2.082,m.paver)
 }
 const seats=sg.bankSeats??=new Map()
 for(const s of [-1,1]){
   for(const [x,z,w,d,y,h] of [
      [3.962,106.447,.352,3,-5.761,1.119],[3.962,110.205,.354,2.921,-5.933,1.112],[3.827,137.367,.446,3.342,-8.285,2.46],
      [3.011,16.562,.906,5.44,-.488,2.375],[3.011,21.393,.902,4.31,-1.11,2.359],
      [3.662,103.684,1.582,2.292,-5.884,2.061],[3.592,33.472,1.457,2.416,-1.767,1.924],
      [4.562,118.97,1.178,2.364,-7.066,1.735],[3.69,137.059,.168,3,-6.737,1.795],
      [4.696,135.63,1.226,1.226,-6.911,3.123],[12.429,135.591,13.259,.347,-6.992,1.945],
      [4.651,13.601,2.266,.583,.817,.524],[4.651,14.218,2.769,.749,.748,1.211],
      [12.527,32.271,14.831,.863,-.683,.658],[11.249,22.484,16.65,.774,-.687,.612],[19.368,27.42,.832,10.58,-.782,.689],
      [11.577,27.43,.497,.497,-.624,2.058]
   ])booth(s*x,z,w,d,y+h,y)
   const [x,z]=point(s*4.651,13.601)
   seats.set(x+','+z,{x,y:28.866,z,yaw:-kranjiAngle,height:.483})
   turn(s*5.966,13.467-s*.193,s*.119)(s*14.744,0,29.491,.3,1.287,-.687)
 }
 for(const [u,b] of [[-39.716,-1.101],[46.754,3.714]])booth(u,b,3.399,7.376,5.539,-.792)
 const {rows,trees}=planting()
 // Delay the planting list until the player approaches this district.
 Object.defineProperty(sg.memorial,'beds',{configurable:true,get(){
    const value=memorialBeds(rows).map(([u,y,b,k,a,s,h,t,r])=>{
       const [x,z]=point(u,b)
       return [x,28+y,z,k,a,s,h,t,r]
    })
    Object.defineProperty(this,'beds',{value})
    return value
 }})
 for(const [u,b,k,size] of trees)sg.landscape.push([...point(u,b),k,size])
 // Walking lanes are open between every pair of planted rows. Keep the
 // footprint continuous where stones are less than shoulder width apart.
 for(const [u,b,n,d,s,a] of rows){
    for(let i=0;i<n;i+=5){
       const count=min(5,n-i),p=i+(count-1)/2
       const x=u+p*s*d,z=b+p*a*d
       const y=sg.land(...point(x,z))
       const end=i===0||i+count===n
       turn(x,z,-Math.atan(s*a))(0,0,d*count-(end?.372:.116),.233,y-28+.761,y-28-.107)
    }
 }
}

