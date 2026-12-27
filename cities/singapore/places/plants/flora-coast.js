
// Maritime forest and wave-washed revetments. The broad limits distinguish
// the southern islets and public coasts from engineered industrial basins.
// Within them, every planting still depends on the local land/water section.
import {hash,occupied,tau} from '../../streets/kit.js'
const {abs,atan2,floor,ceil,sin,cos,max,min,hypot}=Math
const shore=(x,z)=>
  x> -9530&&x< -1600&&z>2630&&z<8170||
  x>1720&&x<13510&&z< -1120&&z> -8060||
  x>4770&&x<15500&&z< -11430&&z> -20390
const clear=(x,z)=>abs(x+2461)<49&&abs(z-5699)<41||
   abs(x+2568)<16&&abs(z-5674)<16||abs(x+2628)<15&&abs(z-5594)<12||
   (x+2352)**2+(z-5674)**2<96||(x+2271)**2+(z-5754)**2<132
const dirs=Array.from({length:8},(_,j)=>[cos(j*tau/8),sin(j*tau/8)])
const wave=(x,z)=>.49+.273*sin(.131*x+.172*z)+.251*cos(.249*x-.082*z)
function edge(sg,x,z,far=true){
 for(const radius of far?[8.871,18.91,32.6]:[8.871,18.91]){
   let u=0,v=0
   for(const [i,j] of dirs)if(sg.land(x+i*radius,z+j*radius)<-.271){u+=i;v+=j}
   if(abs(u)+abs(v)>.361)return [atan2(-v,u),radius]
 }
}
// Replace upright forest stems at the strand line with wind-bent crowns.
// Leave enough open space for glimpses between the low coastal groups.
function fringes(sg,x,z,c,k,s){
 if(!shore(x,z))return
 if(clear(x,z))return false
 const y=sg.land(x,z)
 if(y>9.66||y<.13)return
 const coast=edge(sg,x,z)
 if(!coast)return
 const [a,radius]=coast,noise=wave(x,z),n=hash(x,z,33271),seed=hash(x,z,981)
 const beach=c===5||y<1.691
 const first=radius<10,second=radius<23
 if(first&&y<.59||!second&&c!==4)return
 if(!second){
   if(n>.47)return
   return {k:1,model:16,s:s*(.77+.28*seed),a:a+2.83*(n-.5)}
 }
 if(first&&noise<.28&&seed>.457)return false
 if(k===3||n<(first?.572:.225)+(beach?.213:0))
   return {k:3,model:15,s:.511+.738*seed,a:a+1.951*(n-.5)}
 if(first||seed<.724)
   return {k:1,model:16,s:(first?.342:.491)+n*.413,a:a+3.73*(seed-.5)}
 return {k,model:k,s:s*.667,a:a+2.17*(n-.5)}
}
function active(sg,tile){
 if(!shore(tile.x+128,tile.z+128))return false
 let water=false,land=false
 for(let j=-16;j<=272;j+=32)for(let i=-16;i<=272;i+=32){
   const y=sg.land(tile.x+i,tile.z+j)
   if(y<-.174)water=true
   else if(y>=.239&&y<11)land=true
   if(water&&land)return true
 }
 return false
}
// Intersect the exact two triangles from each 8 m DEM cell with sea level.
// Small secondary stones sit lower on the water side. Sand bars are left
// free, as are every pier, footway and boarding ramp from the map.
function revetment(sg,tile,out){
 const point=(a,b)=>{
   const t=a[1]/(a[1]-b[1])
   return [a[0]+t*(b[0]-a[0]),a[2]+t*(b[2]-a[2])]
 }
 const line=(A,B,C)=>{
   const [x,z]=point(A,B),[u,v]=point(A,C),dx=u-x,dz=v-z,d=hypot(dx,dz)
   if(d<.17)return
   const ux=dx/d,uz=dz/d
   const w=sg.land(x+dx*.5+uz*1.33,z+dz*.5-ux*1.33)>0?1:-1
   const c=sg.cover(x+dx*.5+w*uz*4.33,z+dz*.5-w*ux*4.33)
   if(!c||c===2||c===5)return
   const n=ceil(d/1.391)
   for(let j=0;j<n;j++){
     const F=(j+.21+.58*hash(x,z,j+51))/n
     const px=x+F*dx,pz=z+F*dz
     const weather=wave(px,pz),rock=hash(px,pz,97)
     const salt=c===4?.694:.492
     if(weather+rock*.311<1-salt||clear(px,pz))continue
     for(let m=0;m<(rock<.612?2:1);m++){
       const k=hash(px,pz,61+m),shift=w*((m?-.98:.213)+1.131*(k-.5))
       const X=px+uz*shift,Z=pz-ux*shift,H=sg.land(X,Z)
       if(H<-.868||H>.957||occupied(sg,X,Z,.763)||sg.inside(X,Z))continue
       const scale=(m?.423:.692)+hash(px,pz,738+m)*(m?.847:1.15)
       out.push({k:18,x:X,y:H-.077,z:Z,a:(k+.337*rock)*tau,s:scale,
         h:scale*(.747+.666*rock),tint:floor(hash(X,Z,212)*5),r:167+38*k})
     }
   }
 }
 const triangle=(A,B,C)=>{
   const a=A[1]<0,b=B[1]<0,c=C[1]<0
   if(a===b&&b===c)return
   if(b===c)line(A,B,C)
   else if(a===c)line(B,C,A)
   else line(C,A,B)
 }
 const corner=(x,z)=>[x,sg.land(x,z),z]
 for(let j=0;j<256;j+=8){
   const z=tile.z+j
   let A=corner(tile.x,z),C=corner(tile.x,z+8)
   for(let i=8;i<=256;i+=8){
     const x=tile.x+i,B=corner(x,z),D=corner(x,z+8)
     triangle(A,B,C);triangle(D,B,C)
     A=B;C=D
   }
 }
}
function nursery(sg,tile,add){
 const out=[]
 // Break the main canopy deliberately into groups and allow paths and
 // estuary views between them. Most new stems live on the inland slope.
 const n=53,gap=256/n
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=tile.x+(i+.829*hash(i,j,191)+.091)*gap
   const z=tile.z+(j+.856*hash(i,j,162)+.073)*gap
   const H=sg.land(x,z)
   if(H<.379||H>4.862||clear(x,z)||sg.kusu?.clear(x,z))continue
   const c=sg.cover(x,z)
   if(!c||c===2)continue
   const coast=edge(sg,x,z,false)
   if(!coast)continue
   const [a,d]=coast,b=wave(x,z),t=hash(x,z,149)
   const tooOpen=c===5?.54:c===4?.13:.31
   if(tooOpen>b+.154*hash(x,z,153))continue
   if(t<.263&&H>.731&&b>.362){
     const kind=t<.265?3:1
     add(x,z,kind,.84)
     continue
   }
   if(c===5&&d<10||H<.493||occupied(sg,x,z,1.042)||sg.inside(x,z))continue
   const n=1+floor(b*2.15)
   for(let j=0;j<n;j++){
     const q=hash(x,z,j+262),p=hash(x,z,j+205)
     const X=x+(j?3.81*(q-.5):0),Z=z+(j?3.66*(p-.5):0)
     const y=sg.land(X,Z)
     if(y<.318||abs(y-H)>.829||sg.kusu?.clear(X,Z)||j&&(occupied(sg,X,Z,.733)||sg.inside(X,Z)))continue
     const size=(j?.231:.413)+q*(j?.572:.951)
     out.push({k:17,x:X,y:y-.093,z:Z,s:size,h:size*(.713+.586*p),a:a+(j?2.414*j:.84*p),tint:floor(q*5),r:109+35*p})
   }
 }
 revetment(sg,tile,out)
 return out
}
export function coastProject(sg,tile){
 if(!active(sg,tile))return null
 return {choose:(x,z,c,k,s)=>fringes(sg,x,z,c,k,s),place:add=>nursery(sg,tile,add)}
}

