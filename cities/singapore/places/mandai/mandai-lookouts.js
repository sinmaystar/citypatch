// Surveyed viewing points on Upper Seletar. The Iora's Nest is at
// the end of the western spur. Distances, openings and projection of
// the other lookouts are fitted to the nearest boardwalk alignment.
import * as T from 'three'
import {mesh} from '../../streets/kit.js'
const {sin,cos,PI,hypot,max,min,abs,atan2,ceil}=Math
const lookouts=[
 ['Kingfisher’s Cove',-10111.527,-14454.045,1.70335, 1,4.931,5.156,27.614],
 ['Damselfly’s Wing',-9786.631,-13934.168,-.74131, 1,4.073,4.617,27.089],
 ['Eagle’s Perch',-9677.246,-14238.788,2.33428,-1,4.02,4.683,27.388],
 ['Shelter',-9659.248,-14497.357,1.9393,1,3.483,3.774,27.147],
 ['Iora’s Nest',-10037.75,-13800.5,-2.063,0,5.127,5.127,27.279],
]
const outer=5.127
export function prepareLookouts(w){
 if(w.style!=='mandai')return
 const attached=[]
 for(const [name,x,z,angle,dir,r,width,y] of lookouts){
    if(x<w.f.left-8||x>w.f.right+8||z<w.f.top-8||z>w.f.bottom+8)continue
    const fx=sin(angle),fz=-cos(angle),rx=fz*(dir||1),rz=-fx*(dir||1)
    const site={x,z,r,width,fx,fz,rx,rz,dir,name,angle}
    let root,d2=100
    for(const q of w.points){
       const d=(q.x-x)**2+(q.z-z)**2
       if(d<d2){root=q;d2=d}
    }
    if(!root||d2>3.51)continue
    const group=w.points.filter(p=>hypot(p.x-x,p.z-z)<r+(dir?.8:2.487))
    const level=max(y,...group.map(p=>p.y))
    for(const p of group){
       p.y=level
       if(dir)p.omit=dir
       else if(hypot(p.x-x,p.z-z)<r+.12)p.omit=2
    }
    site.group=group;site.y=level
    attached.push(site)
 }
 w.lookouts=attached
}
const column=(sg,x,z,y,r=1.07,w=.19)=>sg.obstacle([x-w,z-w,x+w,z-w,x+w,z+w,x-w,z+w],y,r)
const rail=(sg,a,b)=>{
 const dx=b[0]-a[0],dz=b[2]-a[2],scale=.051/hypot(dx,dz)
 const x=dz*scale,z=-dx*scale
 sg.obstacle([a[0]-x,a[2]-z,b[0]-x,b[2]-z,b[0]+x,b[2]+z,a[0]+x,a[2]+z],a[1]-.132,1.22)
}
function post(k,p,a,b,r,level){
 k.rod(0x40352d,p(a,b,-.194),p(a,b,1.134),r,r,level>1?8:4)
 if(level>1)k.rod(0x9a9684,p(a,b,1.039),p(a,b,1.094),r*1.08,r*1.08,8)
}
function stool(k,sg,p,a,b,c,e,level,build){
 const A=p(a,b),B=p(c,e)
 const L=hypot(B[0]-A[0],B[2]-A[2]),nx=(B[0]-A[0])/L,nz=(B[2]-A[2])/L
 const at=(d,h,v)=>[A[0]+nx*d+nz*v,A[1]+h,A[2]+nz*d-nx*v]
 const yaw=atan2(nz,nx)
 if(build){
   const [x,y,z]=at(L*.5,0,0)
   const xy=[at(.01,0,-.221),at(L-.01,0,-.221),at(L-.01,0,.221),at(.01,0,.221)]
   sg.obstacle(xy.flatMap(v=>[v[0],v[2]]),y,.69)
   ;(sg.bankSeats??=new Map()).set(x+','+z,{x,y,z,yaw,height:.473})
   return
 }
 for(const d of [L*.164,L*.836]){
    k.box(0x3a3935,...at(d,.218,0),.092,.426,.439,yaw)
    k.box(0x262927,...at(d,.399,.021),.123,.049,.529,yaw)
 }
 if(level<2)k.box(0x856649,...at(L*.5,.432,0),L,.085,.497,yaw)
 else for(let i=0;i<5;i++){
    const t=.093*(i-2)
    k.box(i%3?0x876242:0x8f6b48,...at(L*.5,.449,t),L,.054,.086,yaw)
    for(const d of [L*.164,L*.836])k.rod(0xa49078,at(d,.464,t),at(d,.477,t),.009,.009,5)
 }
}
function alcove(q,k,d,sg,level,build){
 const {x,y,z,r,width:w,fx,fz,rx,rz,angle,dir,name}=q
 const p=(u,v,h=0)=>[x+fx*u+rx*v,y+h,z+fz*u+rz*v]
 const corner=name==='Damselfly’s Wing'?.871:.447
 const back=name==='Damselfly’s Wing'?.641:1.218
 const loop=[[-r,back],[-r,w-corner],[-r+corner,w],[r-corner,w],[r,w-corner],[r,back]]
 if(!build){
   const anchor=p(0,.98,-.007)
   for(let i=1;i<loop.length;i++){
     const a=loop[i-1],b=loop[i]
     d.triangle([anchor,p(...a,-.007),p(...b,-.007)],0x85684e,{x:fx,z:fz},q)
     k.face(0x493c31,p(...a,-.013),p(...b,-.013),p(...b,-.371),p(...a,-.371))
   }
 }
 for(let i=1;i<loop.length;i++){
    const [a,b]=loop[i-1],[c,e]=loop[i]
    if(build){rail(sg,p(a,b),p(c,e));continue}
    const n=ceil(hypot(c-a,e-b)/2.13)
    k.rod(0x71523c,p(a,b,1.128),p(c,e,1.128),.068,.068,level?7:5)
    if(!level)continue
    for(const h of [.114,.956])k.rod(0x44413d,p(a,b,h),p(c,e,h),.027,.027,6)
    for(let j=0;j<=n;j++){
       const u=a+(c-a)*j/n,v=b+(e-b)*j/n
       post(k,p,u,v,.061,level)
       if(j%2===0)k.rod(0x42362a,p(u*.936,v*.979,-.238),p(u*.936,v*.979,-2.926),.129,.152,7)
    }
    d.wire.panel(p(a,b,.114),p(c,e,.114),p(c,e,.956),p(a,b,.956),0,hypot(c-a,e-b),.842)
 }
 if(dir===1)stool(k,sg,p,-r+.69,w-.462,-r+.69,back+.542,level,build)
 else stool(k,sg,p,-r+.69,back+.542,-r+.69,w-.462,level,build)
 if(name==='Kingfisher’s Cove'||name==='Eagle’s Perch')return
 // The shade panels fan out above the water, carried by splayed
 // steel frames. Give the timber soffit a separate finish and ribs.
 for(const t of [-1,1]){
    const u=t*(r-.958)
    if(build){
       const [x,y,z]=p(u,w*.591)
       column(sg,x,z,y,3.1,.127);continue
    }
    k.rod(0x46372c,p(u,w*.591,-.149),p(u,w*.591,2.478),.141,.128,8)
    for(const j of [-1,1])k.rod(0x544439,p(u,w*.591,1.677),p(u+j*.712,w*.621+j*.927,2.911),.089,.057,6)
 }
 if(build)return
 const n=level===2?26:8
 const f=(i,j,h=0)=>{
    const a=2*i/n-1
    return p((r+.283)*a,1.375+(w-.276)*j-.701*a*a,
       2.946+.369*j+.673*a*a-.23*cos(PI*a*2.52)*j+h)
 }
 for(let i=0;i<n;i++){
    k.face(0x5c564c,f(i,0),f(i+1,0),f(i+1,1),f(i,1))
    k.face(0x9a6a45,f(i,0,-.101),f(i+1,0,-.101),f(i+1,1,-.101),f(i,1,-.101))
    for(let j=0;j<2;j++)k.rod(0x60432b,f(i,j,-.062),f(i+1,j,-.062),.089,.089,7)
    if(level)k.rod(0x744729,f(i,0,-.119),f(i,1,-.119),.038,.038,6)
 }
}
function nest(q,k,d,sg,level,build){
 const {x,y,z,fx,fz,rx,rz}=q
 const p=(u,v,h=0)=>[x+fx*u+rx*v,y+h,z+fz*u+rz*v]
 const polar=(a,r,h)=>p(cos(a)*r,sin(a)*r,h)
 const count=level===2?80:40,tau=2*PI
 if(!build){
   for(let i=0;i<count;i++){
     const a=i*tau/count,b=(i+1)*tau/count
     d.triangle([p(0,0,.013),polar(a,outer,.013),polar(b,outer,.013)],0x87684b,{x:fx,z:fz},q)
     k.face(0x433830,polar(a,outer,-.012),polar(b,outer,-.012),polar(b,outer,-.313),polar(a,outer,-.313))
     if(level&&!(i%4)){
       k.rod(0x443b30,polar(a,outer*.93,-2.667),polar(a,outer*.93,-.204),.166,.157,8)
       k.rod(0x4e4136,polar(a,outer*.874,-1.353),polar(a+.252,outer*.93,-.311),.062,.057,6)
     }
   }
 }
 // The entrance aligns with the closing landward timber path.
 // A waist-high guard is uninterrupted on the water side. Woven
 // splints turn around the open windows, rising at the side walls.
 const N=level===2?88:44
 const missing=level===2?6:3
 const angle=i=>-PI+i*(2*PI/N)
 const rim=a=>4.314-.61*cos(a)+.237*sin(2*a-.21)+.132*sin(3*a+.34)
 const opening=r=>{const x=max(0,min(1,r));return x*x*(3-2*x)}
 const slot=a=>1.049+1.781*opening((1.617-abs(a))/.779)+1.742*opening((abs(a)-1.976)/.744)
 const rad=(a,h)=>{
    const t=h/rim(a)
    return 4.149+.976*sin(PI*t)-.872*t*t+.092*cos(a*3+h*.674)
 }
 const point=(a,h,w=0)=>polar(a,rad(a,h)+w,h)
 const color=[0x78563d,0x815837,0x896142,0x6a4730,0x865839,0x745337,0x94683f]
 for(let i=0;i<N;i++){
    const a=angle(i),b=angle(i+1),door=i<missing||i>=N-missing
    if(build){
       if(!door)rail(sg,point(a,0),point(b,0))
       continue
    }
    const band=(c,lower,upper,off=.03,w=.049)=>{
       const U=point(a,lower(a),off),V=point(b,lower(b),off),W=point(b,upper(b),off),R=point(a,upper(a),off)
       const L=point(a,lower(a),off-w),M=point(b,lower(b),off-w),P=point(b,upper(b),off-w),Q=point(a,upper(a),off-w)
       k.face(c,U,V,W,R)
       k.face(c,L,Q,P,M,.803)
       if(level>1){
          k.face(c,U,L,M,V,.571)
          k.face(c,R,W,P,Q,1.221)
       }
    }
    if(i%(level===2?4:2)===0||i===missing||i===N-missing){
       const start=i<missing||i>N-missing?slot(a):-.132
       const parts=level===2?9:5
       let last=point(a,start,-.079)
       for(let j=1;j<=parts;j++){
          const next=point(a,start+(rim(a)-start)*j/parts,-.079)
          k.rod(0x4e392b,last,next,.073,.073,level===2?7:4)
          last=next
       }
    }
    if(!door){
       k.rod(0x694531,point(a,1.045,-.103),point(b,1.045,-.103),.076,.076,7)
       k.rod(0x514031,point(a,.052),point(b,.052),.057,.057,5)
       const count=level===2?12:6
       for(let j=0;j<count;j++){
          const v=x=>.061+.976*j/count+.009*sin(x*4+j*.779)
          band(color[j%7],v,x=>v(x)+.762/count,.035,.074)
       }
    }
    k.rod(0x58402c,point(a,slot(a),-.081),point(b,slot(b),-.081),.056,.056,6)
    k.rod(0x765433,point(a,rim(a),-.03),point(b,rim(b),-.03),.069,.069,6)
    const n=level===2?29:level?13:8
    for(let j=0;j<n;j++){
       const edge=(x,t)=>{
          const h=slot(x)*(1-t)+rim(x)*t
          return h+.031*sin(PI*t)*cos(5*x+2.1*t)
       }
       const low=x=>edge(x,j/n),high=x=>edge(x,(j+.768)/n)
       band(color[j%7],low,high,.057,.069)
    }
    if(level===2){
       const joins=3
       for(let j=0;j<joins;j++){
          const u=a+j*(b-a)/joins,v=(i*joins+j)%2?u+.126:u-.126
          const at=t=>{
             const r=u+(v-u)*t
             const h=slot(r)+(rim(r)-slot(r))*t
             return point(r,h,-.038+.028*cos(PI*t*5))
          }
          for(let m=0;m<5;m++)k.rod(0x563c26,at(m/5),at((m+1)/5),.023,.023,4)
       }
    }
 }
 for(let i=0;i<10;i++){
    if(i===4||i===5||i===9)continue
    const a=(i+.064)*PI*.2,b=(i+.927)*PI*.2,r=3.893
    stool(k,sg,p,r*cos(a),r*sin(a),r*cos(b),r*sin(b),level,build)
 }
}
export function installLookouts(sg,sites){
 for(const site of sites){
   site.y=max(...site.group.map(p=>p.y))
   site.tile=sg.tile(site.x,site.z)
   if(site.dir)alcove(site,null,null,sg,null,true)
   else nest(site,null,null,sg,null,true)
 }
 return (x,z,up)=>{
   for(const q of sites){
      if(abs(x-q.x)>8||abs(z-q.z)>8||up<q.y)continue
      if(!q.dir){
         if((x-q.x)**2+(z-q.z)**2<=outer**2)return q.y
      }else{
         const t=(x-q.x)*q.fx+(z-q.z)*q.fz,l=(x-q.x)*q.rx+(z-q.z)*q.rz
         if(l>.801&&l<q.width+.031&&abs(t)<q.r+.037&&abs(t)+l<q.width+q.r-.211)return q.y
      }
   }
 }
}
export function lookoutTiles(tile,k,d,sg,level){
 for(const site of sg.mandai.sites)if(site.tile===tile){
    if(site.dir)alcove(site,k,d,sg,level,false)
    else nest(site,k,d,sg,level,false)
 }
}


// A physical cable panel is a 1.5 mm strand, spanning 49 × 81 mm diamonds.
// Integrate the wire over a pixel footprint. Thin lines otherwise sparkle
// when walking parallel to a guard or viewing it from across the water.
let cable
function net(){
 if(cable)return cable
 cable=new T.MeshLambertMaterial({color:0x8d9088,transparent:true,depthWrite:false,side:T.DoubleSide})
 cable.forceSinglePass=true
 cable.customProgramCacheKey=()=> 'sg-mandai-wire'
 cable.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 wireMesh;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     wireMesh=uv;`)
    s.fragmentShader='varying vec2 wireMesh;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 grid=wireMesh*vec2(20.405,12.358);
     vec2 wires=vec2(grid.x+grid.y,grid.x-grid.y);
     vec2 px=max(fwidth(wires),vec2(.0002));
     vec2 d=abs(fract(wires+.5)-.5);
     vec2 raw=clamp((px*.5+.022-d)/px,vec2(0.),min(vec2(1.),.044/px));
     vec2 coverage=mix(raw,vec2(.044),smoothstep(.344,.97,px));
     diffuseColor.a=1.-(1.-coverage.x)*(1.-coverage.y);`)
 }
 return cable
}
export function wireBatch(){
 const p=[],uv=[],ix=[]
 return {
  panel(a,b,c,d,x,y,h){
    const i=p.length/3
    p.push(...a,...b,...c,...d)
    uv.push(x,0,y,0,y,h,x,h);ix.push(i,i+1,i+2,i,i+2,i+3)
  },
  put(root){
    if(!p.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(p,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeVertexNormals()
    mesh(root,'Mandai • woven stainless cable',g,net(),false,true)
  }
 }
}
