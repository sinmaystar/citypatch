// The public walks sit above a sloping edge of laterite, granite and reeds.
// Use the same contour used by the terrain and water collision so the two
// levels of detail meet even across a tile boundary.
import {hash,tau,occupied} from '../../streets/kit.js'
import {frame} from './botanic-kit.js'
const {cos,sin,hypot,abs,min,max,round,ceil,floor}=Math
function rock(k,q,r){
 const {x,y,z,nx,nz,t}=q
 const c=[0x807a6d,0x86836f,0x877b65,0x7d776b,0x767965,0x898271][min(5,t*6|0)]
 const p=(a,h,d)=>[x+nx*a+nz*d,y+h,z+nz*a-nx*d]
 let last
 const N=5+(t*3|0),span=.731+hash(x,z,431)*.55
 const cap=p(.131,.175+r*.304,.133)
 for(let j=0;j<=N;j++){
    const angle=((j%N)+.568*t)*tau/N
    const a=.494*r*cos(angle),b=.614*span*r*sin(angle)
    const h=.082+.171*hash(x,z,j%N)
    const A=p(a-.077,-.784,b-.037),B=p(a,h-.066,b),C=p(.799*a+.081,.094+h,.823*b)
    if(last){
      k.face(0x524735,last.A,A,B,last.B,.788)
      k.face(c,last.B,B,C,last.C,.949)
      k.face(c,last.C,C,cap)
    }
    last={A,B,C}
 }
}
export function lakeside(sg,name,beds,tiles){
 const lake=sg.lakes.find(t=>t.name===name),ring=lake?.contours[0]
 if(!ring)return
 const swan=name==='Swan Lake'
 const byId=new Map()
 const section=(x,z)=>{
    const id=sg.tile(x,z).id
    if(byId.has(id))return byId.get(id)
    const courses=[],stone=[]
    const site={p:frame(x,0,z),model(k,l){
       if(!l)return
       for(const c of courses){
          const [a,b,f,g]=c
          k.face(0x706953,a,b,g,f)
          k.face(0x564737,[a[0],-.881,a[2]],[b[0],-.881,b[2]],b,a,.711)
       }
       if(l>1)for(const q of stone)rock(k,q,q.r)
    }}
    tiles.push(site)
    byId.set(id,{courses,stone});return byId.get(id)
 }
 for(let i=0;i<ring.length;i+=2){
   const x0=ring[i]*.25,z0=ring[i+1]*.25,x1=ring[(i+2)%ring.length]*.25,z1=ring[(i+3)%ring.length]*.25
   const dx=x1-x0,dz=z1-z0,d=hypot(dx,dz),nx=dz/d,nz=-dx/d
   const n=ceil(d/.851)
   for(let j=0;j<n;j++){
      const x=x0+dx*(j+.5)/n,z=z0+dz*(j+.5)/n
      const near=swan?z> -3655:z> -4325
      if(!near)continue
      const p=hash(x,z,93),q=hash(x,z,142),t=hash(x,z,903),m=section(x,z)
      // Retaining face below a lakeside path, with a grass shelf behind it.
      if(occupied(sg,x+nx*.84,z+nz*.84,1.749)){
         const rim=(a,u,H)=>[x0+dx*a+nx*u,H,z0+dz*a+nz*u]
         m.courses.push([rim(j/n,.271,.316),rim((j+1)/n,.271,.316),rim(j/n,1.296,.376),rim((j+1)/n,1.296,.376)])
      }
      const drift=.41*sin(.417*x+.287*z)+.241*cos(.093*x-.276*z)
      if(p+drift>(swan?.455:.684)){
         m.stone.push({x:x+.104*nx,y:swan?0:-.118,z:z+.104*nz,nx,nz,t,r:swan?.549+.568*q:.376+.477*q})
      }
      if(q+drift<(swan?.178:-.067))continue
      const X=x+(.51+q*.944)*nx,Z=z+(.51+q*.944)*nz,H=sg.land(X,Z)
      if(H<=.036||H>.95||occupied(sg,X,Z,.314))continue
      const h=hash(X,Z,771),s=.497+.71*h
      const k=h<(swan?.394:.469)?24:h<(swan?.761:.648)?23:25
      beds.push([X,H-.13,Z,k,t*tau,s,s*(.612+.392*q),q*5|0,62])
   }
 }
}
export function pathEdges(sg,sites,ways){
 for(const id of ways){
   const f=sg.ways[id]
   if(!f||f.flags&1||f.type!==20)continue
   const a=f.pts,w=f.h*.5
   sites.push({p:frame(f.x,0,f.z),model(k,l){
     if(l<1)return
     for(let i=0;i<a.length-2;i+=2){
       const x=a[i],z=a[i+1],dx=a[i+2]-x,dz=a[i+3]-z,d=hypot(dx,dz)
       const m=ceil(d/(l===2?.567:1.167)),nx=-dz/d,nz=dx/d
       for(const b of [-1,1]){
          const q=(t,u)=>{
            const X=x+dx*t+nx*u,Z=z+dz*t+nz*u
            const H=sg.roadY(f,X,Z)
            return [X,H-.055,Z]
          }
          let last
          for(let j=0;j<=m;j++){
             const A=q(j/m,b*(w-.025)),B=q(j/m,b*(w+.094))
             const C=[B[0],B[1]-.919,B[2]]
             if(last){
                const tint=j%3?0xaca797:0xbfb6a5
                k.face(tint,last.A,A,B,last.B)
                k.face(0x8a8474,last.B,B,C,last.C)
             }
             last={A,B,C}
          }
       }
     }
   }})
 }
}
