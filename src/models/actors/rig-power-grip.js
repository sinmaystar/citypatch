// The centre of the bar is (0, -319, 0) in elbow space, in millimetres.
// Each phalanx sweeps a soft, varying-width section around the object.
// Wider thenar and hypothenar pads merge with the palm, while a separate
// thumb crosses the opposite face of the grip.
import * as T from 'three'
const {sin,cos,PI,exp,sqrt}=Math,{smoothstep:S,lerp:L}=T.MathUtils
const Z=new T.Vector3(0,0,1),V=(x,y,z)=>new T.Vector3(x,y,z)
const bell=(q,a=1)=>exp(-(q*q)/(a*a))
export function workshopPalm(side,traffic=false,bake=false){
 const position=[],shade=[],index=[],caps=[],dye=[]
 const put=(x,y,z,c,nail=0)=>{
    // A steering wheel curves toward the hub above and below the hand.
    const inset=bake==='cycle'?0:.00237*z*z*S(69-y,0,60)
    position.push(side*(x-inset)*.001,(y-319)*.001,z*.001)
    shade.push(c)
    if(bake)dye.push([c,nail])
 }
 const tri=(i,j,k)=>side>0?index.push(i,j,k):index.push(i,k,j)
 function patch(m,n,f){
    const start=shade.length
    if(bake){
       const row=Array.from({length:n},(_,i)=>start+i)
       caps.push([...row].reverse(),row.map(i=>i+(m-1)*n))
    }
    for(let i=0;i<m;i++)for(let j=0;j<n;j++){
       f(i,j*2*PI/n)
       if(!i)continue
       const a=start+(i-1)*n+j,b=start+(i-1)*n+(j+1)%n
       tri(a,b,a+n);tri(a+n,b,b+n)
    }
 }
 // Neutral radiocarpal join, then the rising crest and metacarpal arch.
 // The narrow last sections sit inside the knuckle pads.
 const rows=[
   [89,0,26,33,0,.97],[86,0,25.82,32.64,0,.992],
   [82,.4,25.7,32,0,.99],[76,1.4,25,32,-.2,.99],[69,2.1,24.5,34,-.6,.982],
   [61,4.1,24.7,36.7,-1.2,1.01],[54,6.7,24.6,38.6,-1.7,1],
   [47,9,24.3,40,-2,1],[40,12.3,23.6,40.8,-2,.99],
   [33,16.9,21,41.3,-1,.99],[26,21.1,18,41.3,-.13,.98],
   [20,24.6,15.3,40.8,.1,.971],[15,26.9,13.6,40.2,.2,.94],
   [9,27.8,11.85,39.4,.22,.915],[3,27.4,10.9,38,.1,.866],
   [-3,26.3,9.9,36.2,.08,.81],[-9,24.3,7.1,33.8,0,.747],[-13,22.1,1.7,28.8,0,.617]]
 if(traffic){rows.shift();rows.unshift([116,0,17,19,0,.763],[101,0,23,29,0,.913])}
 patch(rows.length,traffic?12:32,(i,a)=>{
    if(!traffic&&!i){put(26*cos(a),89,33*sin(a),.97);return}
    const [y,x,w,d,z,ao]=rows[i],s=sin(a),c=cos(a),k=S(81-y,0,44)
    const v=z+Math.sign(s)*Math.abs(s)**(1-.22*k)*d
    let dx=x+Math.sign(c)*Math.abs(c)**(1-.28*k)*w
    const pads=bell(v+27,10)+bell(v+8,9)+bell(v-11,9)+.79*bell(v-28,9)
    const tendons=bell(v+22-y*.121,4)+bell(v+7-y*.039,4)+bell(v-10+y*.059,4)+bell(v-25+y*.139,4)
    dx+=Math.max(0,c)*(.793*bell(y-37,27)*tendons+3.08*bell(y-7,12)*pads)
    dx-=Math.max(0,-c)*bell(v+15,17)*bell(y-43,18)*3
    put(dx,y+.051*v*k,v,ao*(.98+.055*c+.081*pads*bell(y-7,12)-.166*bell(y-12,14)*Math.max(0,-c)))
 })
 function finger(path,isThumb=false){
    if(traffic)path=path.filter((p,i)=>!(i%2)||i===path.length-1)
    const ends=path.length-1
    patch(path.length,traffic?8:18,(j,a)=>{
       const [x,y,z,rx,rz,dye]=path[j]
       const tangent=V(...path[Math.min(j+1,ends)]).sub(V(...path[Math.max(0,j-1)])).normalize()
       const U=V(0,0,0).crossVectors(Z,tangent).normalize()
       if(isThumb)U.negate()
       const B=V(0,0,0).crossVectors(tangent,U)
       const face=cos(a),across=sin(a)
       const nail=S(j,ends-6,ends-4)*(1-S(j,ends-2,ends))*S(face,.55,.76)
       const pad=V(x,y,z).addScaledVector(U,face*(rx+nail*.493)).addScaledVector(B,across*rz)
       const specular=.961+.106*face-.37*bell(face+1,.451)
       const webbing=.243*(1-S(j,1,15))*bell(face,.45)
       const root=.145*bell(j-ends+5,.51)*S(face,.44,.71)
       put(pad.x,pad.y,pad.z,dye*(specular-webbing-root)+nail*.171,nail)
    })
 }
 // Stagger the finger joints and their individual closure angles. Increasing
 // radial thickness at a joint stops a hard bulge on the inside of the grip.
 for(let j=0;j<4;j++){
    const x0=[-28.7,-8.8,10.16,27.79][j]
    const r=[10.05,10.39,9.74,8.67][j],k=[3.265,3.551,3.312,2.873][j]
    const path=[]
    if(bake==='cycle'&&j<2){
       // Two fingers travel beyond the grip to cover a slender lever.
       // The palm and the last two fingers stay wrapped around the bar.
       const key=[
          [24.4,13.3,11.34,11.63,.919],[27.3,8.5,11.95,11.16,.941],
          [29.74,1.66,10.32,10.51,.984],[31.2,-6.29,9.61,9.76,1.],
          [32.6,-15.6,9.29,9.22,1.],[33.72,-22.9,9.37,9.27,.977],
          [34.4,-26.3,9.99,9.51,.974],[35.01,-29.71,10.,9.68,.874],
          [35.41,-32.32,9.78,9.45,1.],[35.14,-38.28,8.78,9.12,.994],
          [34.44,-43.76,8.31,8.89,1.],[33.21,-49.43,8.36,8.81,.988],
          [31.86,-53.55,8.5,8.64,.939],[30.01,-57.84,8.44,8.57,.876],
          [27.76,-61.31,7.91,8.39,.999],[24.5,-64.35,7.05,8.26,.975],
          [20.1,-66.36,6.93,7.99,.956],[16.8,-67.27,6.4,7.84,.95],
          [14.12,-67.34,5.1,6.02,.88],[12.54,-67.54,3.39,3.83,.923],
          [11.63,-67.67,0,0,.97]]
       for(const [x,y,w,d,c] of key){
          const u=S(-y,17,64)
          path.push([x-.32*j*u,y-.28*j*u,x0+.94*sin(u*PI*.5),w,d,c])
       }
       finger(path)
       continue
    }
    for(let i=0;i<=24;i++){
       const t=i/24
       const a=L(-.368,k,t)
       const pip=bell(t-.412,.082),dip=bell(t-.697,.077)
       const tip=S(t,.91,1)
       const base=(1-S(t,0,.32))
       const cap=sqrt(Math.max(0,1-tip*tip))
       const px=r*(.964-.223*t+.226*base+.109*pip+.082*dip)
       const radius=16.09+px+base*1.92+tip*.75+pip*1.88+dip*.97
       const z=x0*(1-.059*t)+.47*j*sin(t*PI)
       path.push([radius*cos(a),-radius*sin(a),z,px*cap,(r*(1.031-.228*t+.125*base))*cap,
          .987-.173*base-.178*bell(t-.451,.024)-.173*bell(t-.704,.027)+.043*pip])
    }
    finger(path)
 }
 const thumb=[
    [0,64,-15,8,13,.892],[-2,58,-19,14,15,.896],[-4,52,-22,16,17,.942],
    [-5,46,-24,16,17,.973],[-6,41,-25,15,16,.979],[-8,36,-26,13,15,.989],
    [-11,32,-27,12.2,14.3,.997],[-14,28,-28,11.6,13.8,1.013],
    [-17,25,-29.5,11.2,12.9,1.034],[-19.7,22.4,-30.4,10.7,12.1,.959],
    [-22.8,19.3,-31.6,10.3,11.6,.878],[-25.4,15.1,-32.2,10.2,11,1.018],
    [-27,11.1,-32.6,9.88,10.61,1.007],[-27.7,7.3,-32.9,9.06,9.52,.99],
    [-27.9,4.6,-33,8.16,8.51,.976],[-27.8,2.6,-33,6.1,6.55,.989],
    [-27.6,1,-33,3.9,4.48,.991],[-27.4,.24,-33,0,0,.946]]
 finger(thumb,true)
 const g=new T.BufferGeometry()
 if(bake)g.userData={caps,dye}
 g.setIndex(index)
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('occlusion',new T.Float32BufferAttribute(shade,1))
 g.computeVertexNormals()
 if(!traffic)for(let i=0;i<32;i++){
    const a=i*PI/16
    const q=V(side*cos(a)/26,.0033,sin(a)/33).normalize()
    g.attributes.normal.setXYZ(i,q.x,q.y,q.z)
 }
 return g
}
