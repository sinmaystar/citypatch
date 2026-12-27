// Neutral CC0 Blender Studio palm. A single source drives both hands and
// every grip. Bend the phalanges in bind space before instancing the mesh.
import {hand} from '../../../art/sg-people-head.js'
import {MathUtils} from 'three'
const {sin,cos}=Math
const {smoothstep:smooth}=MathUtils
let atlas
export function palm(){
 if(atlas)return atlas
 const bytes=Uint8Array.from(atob(hand),s=>s.charCodeAt(0))
 const raw=new DataView(bytes.buffer),n=raw.getUint16(0,true)
 const points=[]
 for(let i=0,k=2;i<n;i++,k+=7){
   const x=raw.getInt16(k,true)/16384,y=raw.getInt16(k+2,true)/16384,z=raw.getInt16(k+4,true)/16384
   points.push([x,y,z,raw.getUint8(k+6)/255])
 }
 const faces=[]
 for(let k=2+n*7;k<bytes.length;k+=6)faces.push([raw.getUint16(k,true),raw.getUint16(k+2,true),raw.getUint16(k+4,true)])
 return atlas={points,faces}
}
export function citizenHand(b,s,pose,fitted){
 const {points,faces}=palm()
 const skin=1,offset=b.pos.length/3
 const phone=pose==='phone',fist=pose==='fist',grip=pose==='grip'
 const shooting=pose==='basketball',swimming=pose==='swim',typing=pose==='typing'
 const scale=fitted?.806:.851
 const curl=phone?.713:fist?.908:grip?.857:pose==='walk'?.441:shooting?.139:swimming?.057:pose==='applause'?.064:.269
 for(const [x0,y0,z0,occ] of points){
    const a=-z0
    // The thumb sits above the other fingers and sweeps across the palm.
    const thumb=smooth(x0-.31*a,.025,.038)*smooth(a,.022,.071)
    const digit=x0<-.027?0:x0<.001?1:x0<.028?2:3
    const pivot=[.091,.098,.102,.101][digit]
    const tip=[.157,.183,.192,.179][digit]
    const yAxis=.006
    const close=curl*(1.14-.072*digit)
    let x=x0,y=y0,z=z0
    for(const [k,f] of [[.819,.678],[.466,1.171],[0,.97]]){
       const joint=-pivot-(tip-pivot)*k
       const angle=f*close*smooth(a+joint,-.017,.014)*(1-thumb)
       const dy=y-yAxis,dz=z-joint
       y=yAxis+dy*cos(angle)-dz*sin(angle)
       z=joint+dz*cos(angle)+dy*sin(angle)
    }
    const finger=smooth(a,.079,.169)*(1-thumb)
    x*=1-(shooting?-.281:swimming?.094:.137+close*.18)*finger
    if(thumb){
       const angle=thumb*(phone?1.03:shooting?-.028:swimming?.28:.302+curl*.615)
       const px=x-.036,py=y-.016
       x=.036+px*cos(angle)-py*sin(angle)
       y=.016+py*cos(angle)+px*sin(angle)
       x-=thumb*(phone?.033:.018*curl)
       z+=thumb*curl*.008
    }
    // Fade the cuff into the wrist, preserving the tendons on the back.
    const wrist=1-smooth(a,-.019,.023)
    const lx=-s*(y+.003*wrist)*scale
    const ly=-.229+z*scale
    const lz=-x*scale
    const tilt=phone?.507:grip?.147:fist?.115:-.058
    const t=smooth(a,-.023,.043)*tilt
    const ox=lx*cos(t)-s*(ly+.229)*sin(t)
    const oy=-.229+(ly+.229)*cos(t)+s*lx*sin(t)
    // The nail bed follows each digit's own curve in the neutral hand.
    // Keep slightly brighter keratin on the dorsal side only. A tiny
    // warm crease separates it from the distal knuckle.
    const nx=[-.049,-.0132,.0184,.052][digit],na=[.1577,.1844,.1951,.1803][digit]
    const base=[.0136,.0123,.0068,.0049][digit]+[.322,.584,.485,.371][digit]*(a-na)
    const u=(x0-nx)/(digit===0?.0055:.0066),v=(a-na)/(digit===0?.0069:.0083)
    const plate=(1-smooth(u**4+v**4,.446,1.518))*(1-smooth(y0-base,.0018,.0043))*(1-thumb)
    const joint=(1-smooth(Math.abs(a-na+.017),.001,.006))*(1-smooth(y0-base,.002,.009))*(1-thumb)
    const edge=plate*smooth(v,.604,.943)
    const curlWeight=typing?smooth(a,pivot,na)*(1-thumb):0
    b.dye(skin,[ox,oy,lz],occ*(.996-.165*wrist-.097*joint+.117*edge),typing?4+digit:0,curlWeight)
    const m=b.colors.length
    b.colors[m-3]*=1+.071*finger+.103*plate
    b.colors[m-2]*=1-.047*finger+.259*plate
    b.colors[m-1]*=1-.036*finger+.392*plate
 }
 for(const [a,d,e] of faces){
    if(s>0)b.idx.push(offset+a,offset+d,offset+e)
    else b.idx.push(offset+a,offset+e,offset+d)
 }
}

// The pole runs up a separate hand space. Wrap each fingertip around
// the handrail, not the diagonally rising forearm. Keep the wrist edge
// below the palm so it disappears naturally into the sleeve.
export function railHand(b,fitted){
 const {points,faces}=palm(),offset=b.pos.length/3
 const height=fitted?.748:.789
 for(const [x,y,z,occ] of points){
    const a=-z
    const thumb=smooth(x-.31*a,.027,.042)*smooth(a,.014,.065)
    const finger=smooth(a,.076,.115)
    const depth=a*.808-.065
    const arc=Math.max(0,depth)
    const angle=arc*38
    const radius=.027-.49*(y-.006)+finger*.002
    const wrist=1-smooth(a,-.008,.069)
    let px=radius*cos(angle)-.012*wrist
    let py=(x*height)*(1-.293*finger)-.017*wrist
    let pz=depth>0?-radius*sin(angle):-depth
    if(thumb){
       const u=(x-.031)*.55+(a-.033)*.35
       const phase=.593+u*32.1
       const r=.031+.611*(.019-y)
       px+=(r*cos(phase)-px)*thumb
       py+=(.022+(.87*a-.83*x)*.575-py)*thumb
       pz+=(r*sin(phase)-pz)*thumb
    }
    b.dye(1,[px,py,pz],occ*(.997-.164*wrist))
 }
 for(const [a,d,e] of faces)b.idx.push(offset+a,offset+d,offset+e)
}

// Guide readers support the paper block with four fingertips below
// the outside corner. The thumb comes around the fore edge onto the page.
export function bookHand(b,s){
 const {points,faces}=palm(),offset=b.pos.length/3
 for(const [x0,y0,z0,occ] of points){
    const a=-z0,x=.777*x0,y=.718*y0,z=.775*z0
    const thumb=smooth(x0-.31*a,.025,.038)*smooth(a,.022,.071)
    const finger=smooth(a,.033,.109)
    let h=.17+.721*x+.691*z,level=-.046+y+.0228*finger,d=.09-.691*x+.721*z
    if(thumb){
       const turn=smooth(a,.043,.116)
       h+=(.171-.058*turn+.482*(x-.031)-h)*thumb
       level+=(-.032+.052*turn+y*.604-level)*thumb
       d+=(.064-(a-.046)*.812-d)*thumb
    }
    b.dye(1,[s*h,level,d],occ*(.911+.064*finger))
 }
 for(const [a,d,e] of faces){
    if(s>0)b.idx.push(offset+a,offset+d,offset+e)
    else b.idx.push(offset+a,offset+e,offset+d)
 }
}


// A phone is only 11 mm thick. The four fingers go behind it, while
// the thumb can still reach the on-screen shutter. Work in handset
// coordinates so the grip survives a turn from portrait to landscape.
export function shutterHand(b,side,fitted){
 const {points,faces}=palm(),offset=b.pos.length/3
 const f=fitted?.948:1
 for(const [x,y,z,occ] of points){
    const a=-z
    const thumb=smooth(x-.297*a,.021,.036)*smooth(a,.025,.076)
    const t=smooth(a,.069,.151),j=smooth(a,0,.103)
    const outside=1-t
    let h=.134-.31*a-.423*t*Math.max(a-.088,0)-y*outside*.616
    let depth=.06-.081*j-.018*t*(1-t)+(.247+.44*t)*y
    const above=smooth(x,.029,.041)*t
    let up=-.053+.045*j+(.78-.249*t)*f*x
    if(side>0){
       // The index clears the row of lenses. The middle finger
       // stays under it and curls around the lower corner instead.
       up+=.021*above+(-.017+.007*smooth(x,-.014,.002))*t*(1-above)
    }
    if(thumb){
       const tip=smooth(a,.042,.121)
       const u=x-.017-.604*a
       h+=(.107-.052*tip+.23*u-h)*thumb
       depth+=(.041-.017*tip-.788*(y-.021)-depth)*thumb
       up+=(-.016+.012*tip+.662*u-up)*thumb
    }
    b.dye(1,[h*side,up,depth],occ*(.867+.127*t))
 }
 for(const [a,d,e] of faces){
    if(side>0)b.idx.push(offset+a,offset+d,offset+e)
    else b.idx.push(offset+a,offset+e,offset+d)
 }
}

// One level of Loop subdivision preserves the outer silhouette and
// rounds the finger joints. Both hands share the same neutral atlas.
let detailedPalm
function palmSurface(){
 if(detailedPalm)return detailedPalm
 const scan=palm(),n=scan.points.length,points=[],faces=[],edges=new Map()
 const neighbours=scan.points.map(()=>new Set())
 function edge(i,j,k){
   neighbours[i].add(j);neighbours[j].add(i)
   const key=Math.min(i,j)*n+Math.max(i,j)
   let e=edges.get(key)
   if(!e){
     e={i,j,o:k,p:n+edges.size}
     edges.set(key,e)
   }else e.r=k
   return e.p
 }
 for(const [i,j,k] of scan.faces){
   const a=edge(i,j,k),b=edge(j,k,i),c=edge(k,i,j)
   faces.push([i,a,c],[a,j,b],[c,b,k],[a,b,c])
 }
 const seam=new Map(),rim=new Map()
 const weighted=(i,j,a,b,u,v)=>scan.points[i].map((x,k)=>{
   const y=x+scan.points[j][k]
   return u!=null?y*a+(scan.points[u][k]+scan.points[v][k])*b:y*a
 })
 for(const e of edges.values()){
   const {i,j,o,p,r}=e
   if(r==null){
     seam.set(i,p);seam.set(p,j)
     rim.set(i,j);rim.set(j,i)
     points[p]=weighted(i,j,.5)
   }else points[p]=weighted(i,j,.375,.125,o,r)
 }
 for(let i=0;i<n;i++){
   const links=neighbours[i],count=links.size,b=count===3?.1875:.375/count
   points[i]=scan.points[i].map((x,k)=>{
      if(rim.has(i))return x
      let s=0
      for(const j of links)s+=scan.points[j][k]
      return x*(1-b*count)+s*b
   })
 }
 return detailedPalm={points,faces,seam}
}

// Match all 44 boundary vertices of the hand to the arm, including
// the soft hollow behind the thumb. Each bridge ring follows the
// forearm-to-palm rotation without a rigid wrist cap.
export function greetingHand(b,s,fitted,arm,peace){
 const {points,faces,seam}=palmSurface()
 const start=b.pos.length/3,scale=fitted?.828:.877,index=+(s>0)
 const skin=1,soft=(x,w)=>Math.exp(-(x*x)/(w*w))
 b.set(10+index)
 const B=(x,y,z,g,a,u=0)=>{
   b.dye(skin,[x,y,z],g,u&&!peace?2.43+u:0,a)
   b.blend(12+index,smooth(a,-.036,.028))
 }
 for(const [x0,y0,z0,occ] of points){
   const a=-z0
   const thumb=smooth(x0-.31*a,.025,.038)*smooth(a,.022,.071)
   const digit=x0<-.027?0:x0<.001?1:x0<.027?2:3
   const pivot=[.091,.098,.102,.101][digit]
   const tip=[.16,.186,.194,.18][digit]
   const near=[-.031,-.014,.006,.031][digit]
   const end=[-.049,-.0132,.0184,.052][digit]
   const along=smooth(a,pivot-.011,tip)
   const axis=near+(end-near)*along
   const pad=smooth(y0,-.002,.012),outer=1-pad
   const base=pivot-.007+digit*.001
   const distal=pivot+.771*(tip-pivot)
   const middle=pivot+.419*(tip-pivot)
   const crease=(soft(a-base,.0022)+soft(a-middle,.0024)+.84*soft(a-distal,.0023))*(1-thumb)
   const knuckle=(soft(a-base,.0086)+soft(a-middle,.0068)+.75*soft(a-distal,.0056))*(1-thumb)
   const digitWidth=soft(x0-axis,.009)
   const wrist=1-smooth(a,-.019,.022)
   const tendon=soft(x0-(near+.005)*(a+.032)*7.31,.0028)*soft(a-.053,.049)
   const folded=peace&&digit<2?1:0
   const web=smooth(x0,-.014,.005)*(1-smooth(a,.114,.132))
   const curl=peace?(folded?1.087-.376*web:.032):[.219,.142,.096,.057][digit]
   // Both pads rise around the thumb crease, which bends back to the
   // wrist. Transverse creases taper across the palm before the web.
   const thumbArc=.007+13*(a-.055)**2
   const thumbCrease=soft(x0-thumbArc,.0033)*soft(a-.044,.032)
   const thenar=soft(x0-thumbArc-.017,.0175)*soft(a-.043,.026)
   const heelPad=soft(x0+.031,.023)*soft(a-.03,.025)
   const headLine=soft(a-.057-.22*x0-3.2*x0*x0,.0031)*soft(x0+.012,.041)
   const heartLine=soft(a-.078-.126*x0+4.7*x0*x0,.0026)*soft(x0+.013,.032)
   const wristLine=soft(a-.013+.147*x0,.0021)*soft(x0,.032)
   const valley=.61*headLine+.74*heartLine+.92*thumbCrease+.56*wristLine
   let x=x0,y=y0+pad*(.00124*thenar+.00146*heelPad)
   y-=outer*(.00141*knuckle*digitWidth+.00111*tendon)
   y+=pad*(.00115*digitWidth-.00132*crease-.00119*valley)
   let z=z0
   for(const [k,f] of [[.819,.678],[.466,1.171],[0,.97]]){
     const joint=-pivot-(tip-pivot)*k
     const angle=f*curl*smooth(a+joint,-.013,.012)*(1-thumb)
     const dy=y-.006,dz=z-joint
     y=.006+dy*cos(angle)-dz*sin(angle)
     z=joint+dz*cos(angle)+dy*sin(angle)
   }
   const finger=smooth(a,.077,.158)*(1-thumb)
   if(peace)x+=(digit===2?-.013:digit===3?.009:digit===0?.021:.004)*finger
   else x*=1+(.026-.025*digit)*finger
   if(thumb){
      if(peace){
         const arc=thumb*smooth(a,.019,.063)
         const k=1.364*arc,h=.608*arc
         const px=x-.034,py=y-.016,pa=-z-.034
         const bent=pa*cos(h)-py*sin(h)
         x=.034+px*cos(k)-bent*sin(k)
         y=.016+py*cos(h)+pa*sin(h)
         z=-(.034+px*sin(k)+bent*cos(k))
      }else{
         const k=thumb*.168
         const px=x-.036,py=y-.016
         x=.036+px*cos(k)-py*sin(k)-thumb*.001
         y=.016+py*cos(k)+px*sin(k)
         z+=thumb*.002
      }
   }
   const u=(x0-end)/(digit===0?.0059:.0065),v=(a-tip)/(digit===0?.0074:.0086)
   const baseY=[.0136,.0123,.0068,.0049][digit]+[.322,.584,.485,.371][digit]*(a-tip)
   const nail=1-smooth(u**4+v**4,.512,1.341)
   const plate=nail*(1-smooth(y0-baseY,.0027,.0065))*(1-thumb)
   y-=plate*.00065
   const edge=plate*smooth(v,.559,.896)
   const ao=occ*(.978+.073*outer*digitWidth-.225*crease-.086*wrist-.257*valley*pad-.092*knuckle+.146*edge)
   B(-s*(y+.0011*wrist)*scale,-.229+z*scale,-x*scale,ao,a,x0)
   const m=b.colors.length
   const warm=.044*knuckle+.048*finger+.034*pad
   b.colors[m-3]*=1+warm+.122*plate
   b.colors[m-2]*=1-warm*.62+.241*plate+.108*pad
   b.colors[m-1]*=1-warm*.38+.407*plate+.137*pad
 }
 for(const [a,d,e] of faces){
    if(s>0)b.idx.push(start+a,start+d,start+e)
    else b.idx.push(start+a,start+e,start+d)
 }
 let first=0,best=Infinity
 for(const i of seam.keys()){
   const offset=3*(start+i)
   const angle=Math.abs(Math.atan2(b.pos[offset],b.pos[offset+2]))
   if(angle<best){best=angle;first=i}
 }
 const edge=[]
 let p=first
 for(let i=0;i<seam.size;i++){edge.push(start+p);p=seam.get(p)}
 if(s>0)edge.splice(1,edge.length-1,...edge.slice(1).reverse())
 const n=edge.length
 const top=b.pos.length/3
 for(let j=1;j<5;j++)for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,t=j/5,k=edge[i]*3
   const shape=smooth(t,.035,1)
   const bulge=.00087*soft(t-.42,.193)
   const x=sin(a)*((fitted?.0249:.0274)+bulge)*(1-shape)+b.pos[k]*shape
   const z=cos(a)*((fitted?.0277:.0302)+bulge)*(1-shape)+b.pos[k+2]*shape
   const y=-.19+(b.pos[k+1]+.19)*t
   B(x,y,z,.982-.049*soft(t-.71,.22),-y-.229)
 }
 for(let i=0;i<22;i++){
   const a=arm+i,d=arm+(i+1)%22,l=top+2*i,m=l+1,r=top+2*(i+1)%n
   b.idx.push(a,l,m,m,r,d,d,a,m)
 }
 for(let j=0;j<4;j++)for(let i=0;i<n;i++){
   const a=top+j*n+i,d=top+j*n+(i+1)%n
   const lo=j===3?edge[i]:a+n,hi=j===3?edge[(i+1)%n]:d+n
   b.idx.push(a,lo,hi,hi,d,a)
 }
}
