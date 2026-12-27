import {shadow} from '../../src/models/courts/shadows.js'
import * as T from 'three'
import {pi,sides} from '../../src/models/actors/actors-model.js'
import {garment} from '../../src/models/actors/gear-tailor.js'
import {flightMaterial,canvas,alloy,enamel,leather,loft,pipe} from '../../src/models/actors/rig-surfaces.js'
const {sin,cos,sqrt,max,abs}=Math
const {clamp}=T.MathUtils
const white=canvas(0xf4f1dd),graphite=enamel(0x17232b),nickel=alloy(0xb6b8ad)
const bright=enamel(0xfcdf63),sky=enamel(0x3e90bd),ink=leather(0x27323a)
const up=new T.Vector3(0,1,0)
const axis=new T.Vector3(),q=new T.Quaternion()
export const centre=.471
function frameAt(a,depth=0){
   const c=cos(a),s=sin(a)
   return [(.098-depth)*Math.sign(c)*abs(c)**.914*(1+.056*s),centre+(.125-depth)*Math.sign(s)*abs(s)**.94,0]
}
function oval(i,n,detail,tint,bar){
   for(let k=i;k<i+n;k++)bar(tint,frameAt(pi*k/48),frameAt(pi*(k+1)/48),detail,8)
}
export function racket(root,away){
   const mat=flightMaterial()
   mat.side=T.DoubleSide
   const blade=garment(root,away?'Court • carbon red':'Court • carbon blue',mat,({add,bar,ring,tube,ball,box})=>{
      const tint=away?enamel(0xd4412d):sky
      const wrap=away?leather(0x31303b):leather(0xedecd7)
      // Grip extends 76 mm behind the palm. Cork rim, grip tape wound in
      // a continuous spiral, finishing collar, shaft and a moulded T-piece.
      add(loft([[.11,.005],[.08,.014],[.071,.0148],[.036,.01558],[-.045,.01574],[-.067,.0162],
         [-.071,.018],[-.077,.0184],[-.079,.0164],[-.079,0]],8,.946),wrap)
      const helix=[]
      for(let i=0;i<=165;i++){
         const h=.000786*i-.066
         const a=pi*i/7.77
         helix.push([.01546*sin(a),h,.01546*cos(a)])
      }
      pipe(add,away?ink:canvas(0xc6c5bb),helix,.00063,148,4)
      tube(graphite,0,.0714,0,.0159,.013,0,0,.0164,12)
      tube(tint,0,.088,0,.0067,.024,0,0,.0148,12)
      tube(nickel,0,.103,0,.006,.006,0,0,.0067,10)
      tube(graphite,0,.223,0,.00422,.244,0,0,.00438,10)
      tube(tint,0,.289,0,.00443,.083,0,0,.00438,10)
      tube(bright,0,.281,0,.00454,.007,0,0,.00461,10)
      tube(graphite,0,.338,0,.0074,.027,0,0,.0042,10)
      for(const s of sides)bar(tint,[0,.329,0],[s*.034,.353,0],.0039,7,.0056)
      for(let j=0;j<96;j++){
         const c=j%48
         const dye=c<5||c>41?tint:c<7||c>39?bright:c===15||c===30?white:graphite
         oval(j,1,.00539,dye,bar)
      }
      for(let j=0;j<80;j++){
         const p=frameAt(j*pi/40,-.0044)
         ball(ink,...p,.00203,.0021,.00306,5)
      }
      // End the string runs at the actual isometric rim.
      for(let i=-10;i<=10;i++){
         const x=i*.0085
         const d=sqrt(max(0,1-(x/.098)**2))*.125
         bar(white,[x,centre-d,.00048],[x,centre+d,.00048],.00068,4)
      }
      for(let i=-11;i<=11;i++){
         const y=i*.01024
         const x=(1-(abs(y)/.125)**(2/.94))**(.914*.5)*.098*(1+y*.448)
         bar(white,[-x,centre+y,-.00048],[x,centre+y,-.00048],.00069,4)
      }
   })
   return blade
}
function plume(root){
   const mat=flightMaterial()
   mat.side=T.DoubleSide
   const bird=garment(root,'Court • feather shuttle',mat,({add,bar,tube,ring})=>{
      add(loft([[.0132,0],[.0111,.00758],[.0075,.01083],[.0038,.01243],[0,.0132],[-.012,.0131],
        [-.0131,.0123],[-.0133,.0082],[-.012,0]],20),leather(0xf6f2e1))
      tube(graphite,0,-.0089,0,.01337,.0061,0,0,.01338,24)
      tube(sky,0,-.0079,0,.01357,.0013,0,0,.01361,24)
      const p=[],index=[],ao=[]
      for(let i=0;i<16;i++){
         const a=i*pi/8
         const base=p.length/3
         const point=(h,r,t)=>[sin(a+t)*r,h,cos(a+t)*r]
         const rows=[[-.029,.0184,.028],[-.036,.0211,.244],[-.054,.0286,.249],[-.065,.0322,.218],
           [-.068,.0334,.162],[-.069,.0335,.069]]
         for(const [y,r,width] of rows){
            const slope=(.029+y)*-2.306
            for(let j=-1;j<=1;j++){
               p.push(...point(y,r+j*.00157,slope+j*width))
               ao.push(.97+.123*j-.18*(y>-.04))
            }
         }
         for(let j=0;j+1<rows.length;j++)for(let k=0;k<2;k++){
            const n=base+j*3+k
            index.push(n,n+3,n+1,n+1,n+3,n+4)
         }
         bar(white,point(-.009,.0112,0),point(-.064,.032,.076),.00076,5,.00046)
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(index)
      g.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1));g.computeVertexNormals()
      add(g,canvas(0xfffae8))
      for(const [y,r] of [[-.021,.0161],[-.029,.0191]])ring(white,0,y,0,r,.00076,pi/2,0,24)
   })
   bird.frustumCulled=false
   return bird
}
export function feather(root){
   const bird=plume(root),mark=shadow(root,'Court • shuttle contact',.133,.737)
   const wind=new T.Vector3(0,-1,0),ideal=new T.Vector3()
   const spin=new T.Quaternion()
   let phase=0
   return {bird,draw(v,dt){
      const p=v.ball
      bird.position.copy(p)
      if(v.loose){bird.scale.setScalar(1-T.MathUtils.smoothstep(v.age,1.014,1.293))}
      else bird.scale.setScalar(v.first?1:T.MathUtils.smoothstep(v.phase==='ready'?v.age:.16,0,.162))
      if(v.phase==='rally'){
         ideal.copy(v.velocity).normalize()
         phase+=dt*(39.8+v.velocity.length()*1.984)
      }else if(v.phase==='serve'||v.phase==='ready'){
         ideal.set(.113,-1,-.183*v.server.side).normalize()
         phase=0
      }else{
         ideal.set(.91,-.28,.421).normalize()
         phase+=dt*3.2*(1-T.MathUtils.smoothstep(v.age,.158,.569))
      }
      const k=1-Math.exp(-dt*(v.phase==='rally'?63.3:20.62))
      if(wind.dot(ideal)<-.778)wind.addScaledVector(axis.set(0,1,.4),.351).normalize()
      wind.lerp(ideal,k).normalize()
      q.setFromUnitVectors(up,wind)
      spin.setFromAxisAngle(up,phase)
      bird.quaternion.copy(q).multiply(spin)
      const altitude=T.MathUtils.smoothstep(p.y,.051,4.28)
      mark.position.set(p.x,.015,p.z)
      mark.scale.setScalar(.119+.191*altitude)
      mark.material.opacity=.684-.518*altitude
   }}
}
