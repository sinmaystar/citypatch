// Read Street and Clarke Street. Steel umbrella trusses supporting a
// cushion membrane. Each cushion has curved edges, a raised centre and
// its own radial support lines. Water pressure is sampled at emission.
import * as T from 'three'
import earcut from 'three/src/extras/lib/earcut.js'
import {CityKit,tau,hash,random} from './kit.js'
import {plate} from '../../../src/models/materials/stone.js'
const {PI,sin,cos,sqrt,hypot,atan2,min,max,abs,floor}=Math
const CX=-4066.125,CZ=-1694,Y=2.087
const axis=.410179
const paint=0xb9c2c3,bright=0xd5d9d8,steel=0x738185,iron=0x565f62
const tClock={value:0}
export function jetTime(t){tClock.value=t}
function canopy(x,z,a,w,d){
 const ux=cos(a),uz=sin(a)
 const p=(u,h,v)=>[x+ux*u+uz*v,Y+h,z+uz*u-ux*v]
 return {x,z,a,w,d,p}
}
export function makeArcade(sg,site,foot){
 const main=canopy(CX,CZ,axis,13.54,13.54)
 main.plaza=site.open.find(f=>f.type===5).pts
 main.piers=[]
 for(const i of [-1,1])for(const j of [-1,1]){
   const [x,y,z]=main.p(i*7.664,0,j*7.664)
   main.piers.push([i*7.664,j*7.664])
   foot(sg,x,z,y,.343,8.34)
 }
 site.store('arcades',main)
 // Each arm ends above a surveyed street mouth. Anchor near the outer
 // edge of the pedestrian clearway, leaving the centreline unobstructed.
 const exits=[
   [-4103.75,-1602.125,5,1],[-4019.4,-1803.7,6,0],
   [-4139.57,-1725.36,4,3],[-4000.66,-1662.418,3,2]
 ]
 for(const [X,Z,n,arm] of exits){
   const total=hypot(X-CX,Z-CZ),yaw=atan2(X-CX,CZ-Z)
   const len=(total-13.54)/n
   for(let j=0;j<n;j++){
     const v=13.54+len*(j+.5)
     const x=CX+sin(yaw)*v,z=CZ-cos(yaw)*v
     const a=canopy(x,z,yaw,arm===1?10.184:9.641,len*.5)
     a.first=j===0;a.end=j===n-1;a.arm=arm;a.index=j
     const s=(arm+j)%2===0?1:-1
     let side=3.17
     for(let off of [3.32*s,-3.32*s,2.881*s,-2.881*s,2.318*s]){
       const [X,Y,Z]=a.p(off,0,0)
       if(!sg.inside(X,Z)&&!sg.inside(X+.683*cos(yaw),Z+.683*sin(yaw))&&!sg.inside(X-.683*cos(yaw),Z-.683*sin(yaw))){side=off;break}
     }
     a.piers=[[side,0]]
     const [U,h,V]=a.p(side,0,0)
     foot(sg,U,V,h,.416,6.27)
     site.store('arcades',a)
   }
 }
}
const girders=new T.MeshStandardMaterial({vertexColors:true,roughness:.476,metalness:.272,side:T.DoubleSide})
const foil=new T.MeshStandardMaterial({color:0xe3eaeb,vertexColors:true,roughness:.462,metalness:.028,
  side:T.DoubleSide,transparent:true,opacity:.756,depthWrite:false})
foil.forceSinglePass=true
foil.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   {
     float incidence=clamp(abs(dot(normalize(vViewPosition),normal)),.0,1.);
     outgoingLight+=vec3(.188,.211,.217)*(.59+.41*incidence);
     diffuseColor.a=clamp(diffuseColor.a-.231*incidence,.42,.81);
   }
   #include <opaque_fragment>
 `)
}
function column(k,labels,q,u,v,level){
 const {p,a}=q
 const shaft=(col,l,h,r,s=r,n=8)=>k.rod(col,p(u,l,v),p(u,h,v),r,s,n)
 const rod=(col,P,Q,r,R=r)=>k.rod(col,p(...P),p(...Q),r,R,level?6:4)
 const h=q.plaza?8.144:7.24
 shaft(steel,-.128,.281,.414,.377)
 shaft(paint,.269,h,.291,.216)
 shaft(iron,h-.367,h+.195,.307,.312)
 if(level){
    for(const hh of [.354,1.183,4.286])shaft(0x737976,hh-.056,hh+.051,.3)
    shaft(steel,2.352,2.972,.313,.522,12)
    shaft(0x40494d,2.955,3.301,.542,.539,12)
    for(const hh of [2.974,3.092,3.217,3.332])shaft(0xc8d0d0,hh-.031,hh+.032,.569,.566,12)
    shaft(paint,3.362,3.626,.536,.289,12)
 }
 if(q.plaza){
   // The plaza forks meet the actual underside of the oculus truss.
   // Attach them below after the twelve knuckles have been calculated.
   return
 }
 rod(paint,[u,h-.211,v],[0,9.217,0],.258,.29)
 for(const s of [-1,1]){
   rod(steel,[u,h-.662,v],[0,9.114,1.232*s],.09,.105)
   rod(steel,[0,9.114,1.232*s],[0,9.023,0],.092,.1)
 }
 if(level===2&&q.index%2===0){
   const sign=u>0?-1:1
   const x=u+sign*.938
   const box=(col,c,h,z,w,H,d)=>k.box(col,...p(c,h,z),w,H,d,a)
   for(const hh of [4.009,5.079])box(iron,x,hh,0,1.761,.049,.049)
   box(0x273a3c,x,4.546,0,1.381,.972,.087)
   for(const s of [-1,1]){
      const l=x+s*.645,r=x-s*.645,z=s*.055
      labels.label(q.arm<2?'READ STREET':'CLARKE STREET',4,p(l,4.547,z),p(r,4.547,z),p(r,4.914,z),p(l,4.914,z))
      labels.label(q.arm%2?'SINGAPORE RIVER':'RIVER VALLEY RD',4,p(l,4.192,z),p(r,4.192,z),p(r,4.469,z),p(l,4.469,z))
   }
 }
}
function cushion(k,film,q,level){
 const {p,w,d}=q,center=!!q.plaza,near=level===2
 const radiusX=center?.681:.323
 const roof=center?13.516:10.104
 const anchors=[]
 // Pairs of cusps meet on neighbouring frames. The relieved corners
 // leave the daylight slots visible when looking up from the pavement.
 for(const [u,h,v] of [[0,.22,1],[.739,.936,1],[1,1.074,.665],[1,.326,0],
    [1,1.074,-.665],[.739,.936,-1],[0,.22,-1],[-.739,.936,-1],
    [-1,1.074,-.665],[-1,.326,0],[-1,1.074,.665],[-.739,.936,1]]){
    let x=u*w,z=v*d
    if(center){
      x*=1.021;z*=1.021
    }
    anchors.push([x,roof+(center?2.146:3.618)*h+1.118,z])
 }
 const tub=(c,A,B,r,R=r)=>k.rod(c,A,B,r,R,near&&r>.111?5:4)
 const tiers=near?[0,.224,.501,.762,1]:level?[0,.5,1]:[0,1]
 const subdivisions=near?4:level?2:1
 const start=center?.151:.074
 const hub=p(0,roof-1.033,0)
 for(let j=0;j<anchors.length;j++){
   const A=anchors[j],B=anchors[(j+1)%anchors.length]
   // In a membrane bay t measures span, v is the interval along a rim
   // chord. A small bow in both directions keeps highlights continuous.
   const pt=(t,v,delta=0)=>{
     const u=start+(1-start)*t,bow=sin(PI*v)
     const rx=(A[0]+(B[0]-A[0])*v),rz=(A[2]+(B[2]-A[2])*v)
     const y=A[1]+(B[1]-A[1])*v
     const sag=sin(PI*t)
     const h=roof+u*(y-roof)+sag*(.503+bow*.216)-u*.193*bow
     return p(rx*u,h+delta,rz*u)
   }
   for(let n=1;n<tiers.length;n++){
     const t=tiers[n-1],u=tiers[n]
     for(let l=0;l<subdivisions;l++){
        const v=l/subdivisions,V=(l+1)/subdivisions
        film.face(j%3===0?0xf4f1e3:0xe4e5e4,pt(t,v),pt(t,V),pt(u,V),pt(u,v),.934+.055*cos(j))
     }
     tub(paint,pt(t,0,-.077),pt(u,0,-.077),near?.117:.155)
     if(near&&n===2)tub(bright,pt(u,0,-.023),pt(u,1,-.023),.049)
     if(near&&n===3)tub(steel,pt(u,0,-.036),pt(u,1,-.036),.057)
   }
   if(level){
     tub(steel,pt(0,0,-.124),pt(0,1,-.124),.141)
     for(let l=0;l<subdivisions;l++)tub(steel,pt(1,l/subdivisions,-.055),pt(1,(l+1)/subdivisions,-.055),.092)
     const fin=p(A[0]*1.054,A[1]+.462,A[2]*1.046)
     const knuckle=pt(.68,0,-.731)
     const side=Math.sign(A[0]),end=Math.sign(A[2])
     if(center&&side&&end){
        const tip=p(side*7.664,8.144,end*7.664)
        tub(steel,tip,knuckle,.197,.118)
        tub(steel,tip,pt(0,0,-.124),.167,.097)
        if(near)tub(paint,tip,pt(.917,0,-.062),.093,.082)
     }
     if(!center){
        const [u]=q.piers[0]
        if(side===Math.sign(u)&&end&&abs(A[2])<d)tub(steel,p(u,6.579,0),knuckle,.096,.077)
        tub(steel,hub,knuckle,.144,.109)
        tub(steel,knuckle,fin,.11,.064)
     }else{
        tub(steel,pt(0,0,-.141),knuckle,.128,.101)
        tub(steel,knuckle,fin,.102,.081)
     }
     if(near){
       tub(bright,knuckle,pt(.59,0,-.054),.063)
       tub(bright,knuckle,pt(.806,0,-.054),.063)
       tub(steel,pt(.949,0,-.078),fin,.073)
       tub(bright,pt(0,0,-.121),pt(.355,1,-.582),.039)
       if(!center)tub(iron,hub,pt(0,0,-.024),.078)
     }
   }
 }
 if(!center){
   k.rod(0x94a4a4,p(0,roof-1.461,0),p(0,roof+.017,0),.437,radiusX*.951,10)
   if(near)k.rod(paint,p(0,roof-1.811,0),p(0,roof-1.451,0),.174,.461,10)
 }
}
let paving
function granite(){
 if(paving)return paving
 const stone=plate('rock')
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.681,metalness:.063,side:T.DoubleSide})
 if(!stone)return m
 m.onBeforeCompile=s=>{
   s.uniforms.graniteSurface={value:stone};s.uniforms.riverSeconds=tClock
   s.vertexShader='varying vec3 arcadeP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     arcadeP=position;`)
   s.fragmentShader=`varying vec3 arcadeP; uniform sampler2D graniteSurface; uniform float riverSeconds;
   float terraceLine(vec2 cell){
      vec2 edge=abs(fract(cell+.5)-.5),deriv=max(fwidth(cell),vec2(.001));
      return max((1.-smoothstep(.003,.012+deriv.x*.57,edge.x))*min(1.,.02/deriv.x),
                 (1.-smoothstep(.003,.012+deriv.y*.57,edge.y))*min(1.,.02/deriv.y));
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 aP=mat2(.917,-.399,.399,.917)*(arcadeP.xz+vec2(4066.125,1694.));
     float aR=length(aP),aA=abs(min(abs(aP.x),abs(aP.y)));
     vec2 aUV=aP*vec2(.723,1.12);
     float clayR=texture2D(graniteSurface,aUV).b-.5;
     float tileR=fract(sin(dot(floor(aUV),vec2(.1282,44.697)))*285.34);
     float mist=1.-smoothstep(5.313,7.671,aR+1.637*clayR);
     float grain=1.+clayR*1.04+.114*tileR;
     grain*=1.-.39*terraceLine(aUV);
     grain*=1.-.31*step(abs(aA-2.671),.194)*smoothstep(8.37,9.043,aR);
     grain*=1.-.36*step(abs(aR-7.79),.341);
     grain*=1.-.23*step(abs(aR-6.07),.099);
     diffuseColor.rgb*=grain*(1.-mist*.59);
     float pools=.16+.18*sin(aP.x*1.121+aP.y*.934+clayR*.439+riverSeconds*.383);
     diffuseColor.rgb+=.067*(.697+pools)*mist*vec3(.64,.85,1.);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(mix(.677,.196,mist)+clayR*.341,.088,.844);
    `)
 }
 return paving=m
}
function fountains(root,stage,q,level){
 const p=q.p,ring=q.plaza,indices=earcut(Array.from(ring))
 const point=n=>[ring[n*2],Y,ring[n*2+1]]
 for(let i=0;i<indices.length;i+=3)stage.face(0xbbb6ac,point(indices[i]),point(indices[i+1]),point(indices[i+2]))
 if(level!==2)return
 const seeds=random(7004),pos=[],times=[]
 function nozzle(u,v,style,index){
    const a=p(u,.004,v)
    for(let j=0;j<8;j++){
       const b=(s,h=0)=>p(u+.091*cos(tau*s/8),.007+h,v+.091*sin(tau*s/8))
       stage.face(0x5e6b6c,a,b(j),b(j+1))
    }
    // Separate water droplets follow gravity from a fixed, synchronised
    // source. Vary initial speed using emission time, never a frame index.
    for(let n=0;n<244;n++){
       pos.push(...a)
       const phase=(n+seeds()*.812)/244
       times.push(phase,style+.17*cos(index*2.639),seeds()*tau,.026+.271*seeds()**2)
    }
 }
 for(const [r,N,h] of [[5.117,26,1.144],[3.454,18,2.727],[1.83,10,4.116]])for(let i=0;i<N;i++){
    nozzle(cos(tau*i/N)*r,sin(tau*i/N)*r,h,i)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('spray',new T.Float32BufferAttribute(times,4))
 g.computeBoundingSphere();g.boundingSphere.radius+=4.9
 const cloud=new T.Points(g,h2o)
 cloud.name='Clarke Quay • dancing fountain'
 cloud.renderOrder=5;root.add(cloud)
}
const h2o=new T.ShaderMaterial({
 uniforms:{seconds:tClock},transparent:true,depthWrite:false,
 vertexShader:`
   attribute vec4 spray;
   varying float weight;
   uniform float seconds;
   void main(){
      float age=fract(seconds/1.63+spray.x)*1.63;
      float start=seconds-age;
      float gate=sin(start*1.431+spray.y*.541)+.61*cos(start*.735+position.x*.269+position.z*.377);
      float pressure=1.68+spray.y*.66+2.597*smoothstep(-1.368,1.411,gate);
      float h=age*(pressure-4.903*age);
      vec2 drift=vec2(cos(spray.z),sin(spray.z))*spray.w*(.029+age*age);
      drift.x+=.029*sin(start*4.)*age;
      vec4 eye=modelViewMatrix*vec4(position+vec3(drift.x,max(0.,h),drift.y),1.);
      gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp((26.+7.*cos(spray.z*23.))/max(.001,-eye.z),.74,10.);
      weight=step(0.,h)*(1.-smoothstep(32.,83.,-eye.z))*(.462+.202*cos(spray.z));
   }`,
 fragmentShader:`
   varying float weight;
   void main(){
      float r=length(gl_PointCoord-.5);
      if(r>.5||weight<.01)discard;
      gl_FragColor=vec4(vec3(.732,.834,.847)*(1.-.21*r),weight*(1.-smoothstep(.157,.5,r)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
   }`
})
export function arcadeTile(root,list,level,labels){
 const truss=new CityKit(),film=new CityKit(),stage=new CityKit()
 for(const q of list){
   for(const [u,v] of q.piers)column(truss,labels,q,u,v,level)
   cushion(truss,film,q,level)
   if(q.plaza)fountains(root,stage,q,level)
 }
 truss.put(root,'Clarke Quay • Angel roof trusses',level===2,girders)
 const m=film.put(root,'Clarke Quay • ETFE cushions',false,foil)
 if(m){m.receiveShadow=false;m.renderOrder=1}
 stage.put(root,'Clarke Quay • fountain plaza',false,granite())
}

