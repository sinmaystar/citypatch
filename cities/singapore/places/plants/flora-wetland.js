import {gardenSite} from './flora-sites.js'
import {hash,occupied,tau} from '../../streets/kit.js'
const {sin,cos,min,max,floor,abs,ceil,hypot}=Math
export const gardens=(x,z)=>x> -2430&&x< -1350&&z> -1240&&z< -124&&z<(.342*x+532)
const rasau=(x,z)=>x> -17340&&x< -17005&&z> -6630&&z< -6100
const tanglin=(x,z)=>x> -7502&&x< -7241&&z> -4434&&z< -3526
const greenway=(x,z)=>gardens(x,z)||rasau(x,z)
const clear=(sg,x,z,r)=>sg.inside(x,z)||sg.parking?.inside(x,z)||sg.airsideClear?.(x,z)||gardenSite(sg,x,z)||sg.gardenPlan?.(x,z)||sg.durians?.clear(x,z)||occupied(sg,x,z,r)
function shoreSegments(sg,tile,act){
 const {x,z}=tile,page=sg.bankCells[((x+37888)>>8)+((z+24576)>>8)*240]
 if(!page)return
 const done=new Set()
 for(const cell of page){
   if(!cell?.edges)continue
   for(const e of cell.edges){
     if(done.has(e))continue
     done.add(e)
     const n=ceil(1/Math.sqrt(e.inv)/1.463)
     for(let j=0;j<n;j++){
       const t=(j+.48)/n,X=e.x+t*e.dx,Z=e.z+t*e.dz
       if(X<x||X>=x+256||Z<z||Z>=z+256)continue
       act(e,X,Z)
     }
   }
 }
}
export function plantedShore(sg,tile,add){
 const wet=[]
 shoreSegments(sg,tile,(e,x,z)=>{
    const ornamental=gardens(x,z)||tanglin(x,z),red=rasau(x,z),bed=red||ornamental
    const reservoir=e.y>0
    const wind=.47+.221*sin(.151*x+.123*z)+.186*cos(.068*x-.102*z)+.124*sin(.444*x+.248*z)
    const h=hash(x,z,584),q=hash(x,z,373)
    if(wind+h*.367>(bed?.181:reservoir?.215:.459)||red)wet.push({x,z,nx:e.nx,nz:e.nz,y:e.y,wind,ornamental,red,reservoir})
    const chance=bed?.166:reservoir?.048:.083
    if(q<chance){
       const r=2.981+4.641*h,u=x+e.nx*r,v=z+e.nz*r
       if(sg.water(u,v)!==e.y||sg.land(u,v)<e.y+.39||clear(sg,u,v,1.817))return
       if(abs(x+5603)<65&&abs(z+7363)<62)return
       const type=red?(q<chance*.524?3:30):ornamental?(q<chance*.553?28:q<chance*.813?30:15):reservoir?(h<.48?16:2):(h<.47?28:3)
       const chosen=add(u,v,type,red?.91+.432*h:type===28?1.051+.496*h:.632+.372*h)
       if(chosen){
          chosen.a=Math.atan2(e.nz,-e.nx)+q*.317
          chosen.range=129+16*h
          if(type===28)chosen.shade=q*8|0
       }
    }
 })
 return wet
}
function spawn(actors,x,y,z,k,s,h,a,tint,r){
 actors.push({x,y,z,k,s,h,a,tint,r})
}
// The roots sit just above or below the local contour according to species.
// Refresh only the neighbourhood of a visible boardwalk, never the entire
// shore when an aircraft first brings the lake into view.
function stonyFringe(sg,out,x,z,nx,nz,y,wind){
 const mandai=x< -9250&&x> -10480&&z< -13625&&z> -14880
 const patch=.31*sin(.194*x+.14*z)+.391*cos(.037*x-.179*z)+.27*sin(x*.318-z*.289)
 const seed=hash(x,z,11015)
 const exposed=wind<.764&&patch+seed*.682>(mandai?.288:.521)
 const shoreline=mandai?.329:.216
 // The upper reservoirs have a sloping apron, unlike the seawall. Vary
 // the soil, riprap and sedge line independently across the tidal fringe.
 if(exposed){
    for(let j=0;j<3;j++){
       const a=hash(x,z,7139+31*j),b=hash(x,z,6671+j*73)
       const h=-.641+.622*j+.633*(a-.5),v=(b-.5)*1.842
       const X=x+nx*h+nz*v,Z=z+nz*h-nx*v
       const H=sg.land(X,Z)
       if(H<y-.374||H>y+.593||clear(sg,X,Z,.316))continue
       const r=.312+.524*b+.258*a
       spawn(out,X,H-.063,Z,18,r,r*(.324+.337*a),.55+6.28*seed+j*.943,floor(5*b),113)
    }
 }
 if(seed>shoreline||patch<-.161)return
 const count=seed<.147?4:2
 for(let j=0;j<count;j++){
    const a=hash(x,z,5813+61*j),b=hash(x,z,4165+j*113)
    const h=.711+a*1.624+.128*j,v=(b-.5)*2.347
    const X=x+nx*h+nz*v,Z=z+nz*h-nx*v
    const H=sg.land(X,Z)
    if(H<y-.086||H>y+1.448||clear(sg,X,Z,.353))continue
    const k=b<.38?23:b<.782?24:25
    const r=.657+.672*a
    spawn(out,X,H-.07,Z,k,r,r*(.67+.397*b),tau*b,floor(a*5),k===23?69:74)
 }
}
function marsh(sg,wet,actors){
 for(const item of wet){
   const {x,z,nx,nz,y,wind,red,ornamental,reservoir}=item
   if(sg.water(x,z)!==y)continue
   if(reservoir&&!ornamental&&!red||tanglin(x,z))stonyFringe(sg,actors,x,z,nx,nz,y,wind)
   const extra=red||ornamental
   const n=extra?3:2
   for(let j=0;j<n;j++){
     const s=hash(x,z,96+j*742),t=hash(x,z,243+j*767),f=hash(x,z,378+j*37)
     const a=(j+(s-.5))*(extra?.661:.759)-.473,b=(t-.5)*1.237
     const u=x+a*nx+b*nz,v=z+a*nz-b*nx,Y=sg.land(u,v)
     if(Y<y-.61||Y>y+.911||s+wind<(extra?.405:.822)||clear(sg,u,v,.384))continue
     const k=t<(extra?.337:.201)?25:24
     const size=(.525+.568*f)*(extra?1.288:.894)
     spawn(actors,u,Y-.076,v,k,size,size*(.722+.718*t),s*tau,floor(t*5),k===25?76:61)
   }
   const t=hash(x,z,238),u=hash(x,z,784),b=hash(x,z,348)
   if(t<(red?.369:ornamental?.227:.071)){
     const reach=.597+u*1.921,X=x+nx*reach,Z=z+nz*reach
     if(!clear(sg,X,Z,1.14)){
       const Y=sg.land(X,Z)
       if(Y>=y-.157&&Y<y+2.1){
         const k=red?17:b<.356?29:b<.767?25:17
         const s=k===17?.531+.693*b:.724+.839*b
         spawn(actors,X,Y-.113,Z,k,s,s*(.893+.25*u),tau*u,floor(u*5),k===17?119:81)
       }
     }
   }
   // Floating leaves follow the shallow, sheltered interior of small
   // embayments. Leave completely open reaches along the deeper banks.
   if(wind<(tanglin(x,z)?.437:reservoir?.641:.529)||t>(extra?.852:.411))continue
   const count=1+floor(b*(extra?5:2.218))
   for(let j=0;j<count;j++){
     const r=hash(x,z,976+j*73),f=hash(x,z,291+j*732),h=hash(x,z,712+j*169)
     const a=.976+r*(extra?3.651:1.717),d=(f-.5)*2.894
     const X=x-nx*a+nz*d,Z=z-nz*a-nx*d
     if(sg.land(X,Z)>y-.157||sg.water(X,Z)!==y||occupied(sg,X,Z,.279))continue
     const k=h<(ornamental?.265:.102)?27:26,s=.543+.721*f
     spawn(actors,X,y,Z,k,s,s,tau*h,floor(r*5),k===27?56:73)
   }
 }
}
function drifts(sg,tile,out){
 const u=2.918
 const x0=ceil(tile.x/u),x1=ceil((tile.x+256)/u),z0=ceil(tile.z/u),z1=ceil((tile.z+256)/u)
 for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){
   const x=(i+hash(i,j,571)*.88)*u,z=(j+hash(i,j,246)*.88)*u
   if(!greenway(x,z))continue
   const c=sg.cover(x,z)
   if(!c||c===2||c===6)continue
   const red=rasau(x,z),bay=gardens(x,z)
   const h=hash(i,j,212),n=hash(i,j,463)
   const drift=.41*sin(x*.104+z*.062)+.22*sin(x*.218-z*.154)+.37*cos(z*.121+.069*x)
   if(drift+.815*h<(red?.292:.644))continue
   const y=sg.land(x,z)
   if(y<.196||y>(red?5.328:5.843)||clear(sg,x,z,.814))continue
   // Keep the performance lawn and the main gathering area under the
   // Supertrees clear. Palms and broad leaves form the garden's rim.
   if(bay&&((x+2017)**2+(z+744)**2<48**2||((x+1886)/96)**2+((z+526)/139)**2<1))continue
   const kind=red?(n<.21?25:n<.418?17:n<.665?23:n<.842?29:5):(n<.238?29:n<.401?20:n<.536?17:n<.713?5:n<.837?23:7)
   const s=kind===17?.437+.364*n:kind===29?.693+.411*n:.644+.886*n
   const range=kind===17?106:kind===29||kind===25?83:61
   spawn(out,x,y-.069,z,kind,s,s*(.786+.447*h),tau*h,floor(n*5),range)
   if(h>.421){
     const count=red?2:1
     for(let t=0;t<count;t++){
       const a=h*tau+t*2.399,r=.561+.616*n,X=x+r*cos(a),Z=z+r*sin(a)
       const H=sg.land(X,Z)
       if(abs(H-y)>.613||H<.124||occupied(sg,X,Z,.399))continue
       const k=red?24:n<.163?29:23,size=k===24?1.224:.788+.33*h
       spawn(out,X,H-.063,Z,k,size,size*.942,a,floor(h*5),58)
     }
   }
 }
}
export function waterside(sg,tile,entry,p,close,mid){
 if(!entry.wet.length&&!gardens(tile.x+128,tile.z+128)&&!rasau(tile.x+128,tile.z+128)&&
    !(tile.x> -2670&&tile.x< -1350&&tile.z> -1499&&tile.z< -100))return
 if(!entry.aquatic){
    const out=entry.aquatic=[]
    marsh(sg,entry.wet,out)
    if(tile.x> -2670&&tile.x< -1350&&tile.z> -1499&&tile.z< -100||tile.x> -17598&&tile.x< -17000&&tile.z> -6895&&tile.z< -6100)drifts(sg,tile,out)
 }
 for(const o of entry.aquatic){
    const d=(p.x-o.x)**2+(p.z-o.z)**2+(p.y-o.y)**2
    if(d>o.r*o.r)continue
    const near=d<(o.k===17?28:o.k===27?24:22)**2
    const pool=near||!mid[o.k]?close[o.k]:mid[o.k]
    const fade=o.k===17?min(1,(o.r*o.r-d)*.00041):1
    pool.put(o.x,o.y,o.z,o.a,o.s,o.h*fade,o.tint,null,null,o.r)
 }
}
