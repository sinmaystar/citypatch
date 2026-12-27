// The same CC0 palm source as the people rigs. Very different grip radii
// are needed for a 137 mm tea tin, a 90 mm cup and a 32 mm press handle.
// Spread fingers along an arc in the plane of the object to keep their
// thickness. The thumb wraps in the opposite direction.
import * as T from 'three'
import {palm} from '../../src/models/people/hands.js'
import {closedPalm} from '../../src/models/mounts/grip.js'
const {sin,cos,min,max,PI,hypot,pow}=Math
const {smoothstep:step}=T.MathUtils
const cache=new Map()
const lerp=(x,y,t)=>x+(y-x)*t
const X=new T.Vector3(),Y=new T.Vector3(0,1,0),W=new T.Vector3(),V=new T.Vector3(),O=new T.Vector3(),B=new T.Matrix4()
let raw
function handScan(){
 if(raw)return raw
 const {points,faces:f}=palm()
 const v=points.map(([x,y,z,shade])=>[x,y,-z,shade]),n=v.length
 // Loop refinement of the shared neutral surface before bending.
 const mid=new Map(),adj=v.map(()=>new Set())
 const edge=(a,b,c)=>{
   const code=min(a,b)*n+max(a,b)
   adj[a].add(b);adj[b].add(a)
   const old=mid.get(code)
   if(old){old.s.push(c);return old.i}
   const i=n+mid.size;mid.set(code,{a,b,s:[c],i})
   return i
 }
 const faces=[]
 for(const [a,b,c] of f){
   const d=edge(a,b,c),e=edge(b,c,a),r=edge(c,a,b)
   faces.push([a,d,r],[b,e,d],[c,r,e],[d,e,r])
 }
 const refined=v.map((p,i)=>{
   const s=adj[i],b=s.size===3?3/16:3/(8*s.size)
   return p.map((a,j)=>{
      let q=0
      for(const k of s)q+=v[k][j]-a
      return a+b*q
   })
 })
 for(const {a,b,s,i} of mid.values()){
    refined[i]=v[a].map((u,j)=>s.length<2?.5*(u+v[b][j]):.375*(u+v[b][j])+.125*(v[s[0]][j]+v[s[1]][j]))
 }
 return raw={points:refined,faces}
}
function tone(arr,occ,nail=0,finger=0){
 const v=occ*(1+.076*finger)
 arr.push(.49*v*(1+.129*nail),.242*v*(1-.083*finger+.325*nail),.129*v*(1-.061*finger+.544*nail))
}
function broad(r,s){
 const {points,faces}=handScan()
 const p=[],c=[],idx=[]
 for(const [x,y,d,occ] of points){
    const thumb=step(x-.317*d,.024,.039)*step(d,.016,.061)
    const finger=step(d,.086,.168)*(1-thumb)
    const t=step(d,.033,.092)
    const R=r+.014
    const angle=(d-.089)*.88/R
    const tip=-.458-((x-.033)*.936+(d-.021)*.386)/R
    const theta=lerp(angle,tip,thumb)
    const inner=lerp(-y*.762+.0041,-(y-.016)*.744,thumb)
    const radius=max(r-.0009,R+inner)
    const height=lerp(.803*x*(1-.132*finger),.021+.392*x-.278*d,thumb)
    const wristX=s*(R*.691-y*.792)
    const wristZ=-R*.893+(d-.019)*.951
    const wrist=1-step(d,-.003,.041)
    p.push(lerp(s*radius*cos(theta),wristX,wrist),lerp(height,x*.831,wrist),lerp(radius*sin(theta),wristZ,wrist))
    const digit=x<-.027?0:x<.001?1:x<.028?2:3
    const nx=[-.049,-.0132,.0184,.052][digit],na=[.1577,.1844,.1951,.1803][digit]
    const dorsal=1-step(y-.496*(d-na),.005,.012)
    const nail=(1-step(pow((x-nx)/.0067,4)+pow((d-na)/.0081,4),.36,1.47))*dorsal*(1-thumb)
    tone(c,occ*(.971+.031*t-.19*wrist),nail,finger+thumb*.371)
 }
 for(const [a,b,d] of faces)if(s<0)idx.push(a,b,d);else idx.push(a,d,b)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geometry.setIndex(idx);geometry.computeVertexNormals()
 return {geometry,at:new T.Vector3(s*(r+.014)*.691,0,-(r+.014)*.893-.016)}
}
function curled(){
 const geometry=closedPalm(1),p=geometry.attributes.position,c=[]
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)+.319,z=p.getZ(i)
    const d=max(.012,hypot(x,y))
    const k=1-.0037*(1-step(d,.016,.047))/d
    const elbow=step(y,.044,.078)
    p.setXYZ(i,-z-.024*elbow,x*k+.013*elbow,-y*k)
    tone(c,geometry.attributes.occlusion.getX(i),geometry.attributes.keratin.getX(i)/255,1-step(y,.021,.04))
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geometry.computeVertexNormals()
 return {geometry,at:new T.Vector3(-.017,.015,-.081)}
}
let sleeveShape
function sleeve(){
 if(sleeveShape)return sleeveShape
 const p=[],c=[],index=[]
 const rings=[
  [-.019,.017,.79],[-.009,.024,.882],[0,.028,.951],[.018,.029,.981],[.044,.031,.987],[.073,.033,1.01],
  [.123,.037,.991],[.154,.042,.99],[.186,.046,1],[.223,.0467,.991],[.252,.049,.941],[.298,.053,.907],
  [.321,.057,.741],[.324,.06,.578],[.33,.061,.639],[.342,.061,.776],[.42,.068,.784],[.53,.082,.788]]
 const n=24
 for(let j=0;j<rings.length;j++){
    const [length,r,shade]=rings[j],wool=j>=13
    for(let i=0;i<n;i++){
       const a=i*2*PI/n,crease=(1-step(length,.011,.152))*.0014*sin(5*a+.421*length*17)
       p.push((r+crease)*.919*cos(a),length,(r+crease)*1.011*sin(a))
       if(wool)c.push(.031*shade,.116*shade,.137*shade)
       else tone(c,shade,.012,.1)
       if(j){
          const u=i+j*n,v=(i+1)%n+j*n
          index.push(u-n,u,v,v,v-n,u-n)
       }
    }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setIndex(index);g.computeVertexNormals()
 return sleeveShape=g
}
// The traveller's watch on the left wrist follows the main character rig.
let watchGeometry,bandGeometry
function cuffs(arm,shop,s){
 const {Fit,metal,brass,bronze,china,woven}=shop.fittings
 const cached=s>0?watchGeometry:bandGeometry
 if(cached){
   arm.add(new T.Mesh(cached,shop.material));return
 }
 const k=new Fit()
 const band=(color,y,t,r,n=34)=>{
    const point=(i,h)=>[r*1.012*sin(PI*2*i/n),h,r*cos(PI*2*i/n)]
    for(let i=0;i<n;i++){
       k.face(color,point(i,y-t*.5),point(i+1,y-t*.5),point(i+1,y+t*.5),point(i,y+t*.5))
    }
 }
 if(s>0){
   band(0x263231,.016,.033,.036)
   for(const h of [.002,.03])band(0x40514e,h,.003,.0366)
   const layer=(h,r,colour)=>{
      const p=(a,w)=>[r*cos(a),.016+r*sin(a),h+w]
      for(let j=0;j<28;j++){
         const a=j*PI/14,b=(j+1)*PI/14
         k.face(colour,p(a,0),p(b,0),p(b,.004),p(a,.004))
         k.face(colour,p(a,.004),p(b,.004),[0,.016,h+.004])
      }
   }
   layer(.032,.024,bronze);layer(.036,.023,metal);layer(.04,.021,china(0x193032))
   for(let j=0;j<12;j++){
      const p=r=>[r*cos(j*PI/6),.016+r*sin(j*PI/6),.04462]
      k.rod(0xf6ddb2,p(.0157),p(.0189),.00074,.00074,4)
   }
   k.rod(0xf4edcf,[0,.016,.0447],[.005,.003,.0447],.001,.00065)
   k.rod(0xe78657,[0,.016,.0448],[-.013,.022,.0448],.00085,.0005)
   k.rod(brass,[0,.016,.0447],[0,.016,.0467],.00168,.00168,8)
   k.rod(bronze,[-.021,.016,.034],[-.028,.016,.034],.003,.003,10)
 }else{
   band(woven(0x234243),.0025,.032,.0347)
   band(woven(0x3c6663),.016,.006,.035)
   band(0xba8652,-.012,.002,.0354)
   k.box(bronze,0,.002,.034,.019,.022,.004)
   k.box(brass,0,.002,.036,.013,.004,.002)
 }
 const part=k.build(arm,shop.material,'Pagoda House • wristband')
 if(s>0)watchGeometry=part.geometry;else bandGeometry=part.geometry
}
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.67,side:T.DoubleSide})
skin.customProgramCacheKey=()=> 'sg-pagoda-grip'
skin.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 palmPosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n palmPosition=position;')
 s.fragmentShader='varying vec3 palmPosition;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 skinTone=diffuseColor.rgb;
    float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
    float grain=fract(sin(dot(floor(palmPosition*1180.),vec3(13.717,71.879,9.104)))*1533.143);
    outgoingLight=.77*outgoingLight+skinTone*(vec3(.288,.216,.178)+vec3(.28,.144,.081)*rim);
    outgoingLight*=.966+.068*grain;
    #include <opaque_fragment>`)
}
export function hold(shop,parent,r,s=-1){
 let palm,arm,anchor
 const key=s+' '+r
 return function grip(x,y,z,strength=1,yaw=0,tilt=0,roll=0,approach=.237){
    if(strength<.0001){
       if(palm)arm.visible=palm.visible=false
       return
    }
    if(!palm){
       let q=cache.get(key)
       if(!q){q=r>.025?broad(r,s):curled();cache.set(key,q)}
       anchor=q.at
       palm=new T.Mesh(q.geometry,skin);arm=new T.Mesh(sleeve(),skin)
       palm.name='Pagoda House • hand';arm.name='Pagoda House • wrist and sleeve'
       cuffs(arm,shop,s)
       parent.add(palm,arm)
    }
    arm.visible=palm.visible=true
    const n=1-strength
    palm.rotation.set(tilt,-yaw,roll,'YXZ')
    X.set(s*approach*n,.119*n-.211*n*n,-.297*n).applyQuaternion(palm.quaternion)
    palm.position.set(x,y,z).add(X)
    W.copy(anchor).applyQuaternion(palm.quaternion).add(palm.position)
    arm.position.copy(W)
    V.set(s*(r>.025?.286:.239),.056,-.453).applyAxisAngle(Y,-yaw).normalize()
    W.crossVectors(V,Y).normalize()
    O.crossVectors(W,V).normalize()
    arm.quaternion.setFromRotationMatrix(B.makeBasis(W,V,O))
 }
}
