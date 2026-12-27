import * as T from 'three'
import {aquatic} from './fish-water.js'
import {tideRandom} from '../../engine/sampling.js'
const {sin,cos,PI,min,max,atan2,hypot}=Math

export function suspended(scene,u,dive){
 const r=tideRandom(3137),xyz=[],data=[]
 const w=dive?16:5,h=dive?8:3.6,n=dive?1180:416
 for(let i=0;i<n;i++){
   xyz.push(r()*w,r()*h,r()*w)
   data.push(.31+.96*r(),r()*2*PI,.36+.74*r(),r()>.952?1:0)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('motion',new T.Float32BufferAttribute(data,4))
 const mat=new T.ShaderMaterial({uniforms:{...u,span:{value:new T.Vector3(w,h,w)}},
   transparent:true,depthWrite:false,
   vertexShader:`
    uniform float waterTime,pixels,waterY;
    uniform vec3 span;
    uniform vec2 phaseOrigin;
    attribute vec4 motion;
    varying vec3 flake;
    void main(){
      float a=motion.y;
      float t=waterTime;
      float r=motion.w;
      vec3 p=position+vec3(-.031,.023+r*.154,.021)*t*motion.x;
      p.xz+=vec2(.072*sin(.64*t+2.*a),.057*sin(a+.416*t));
      vec3 c=cameraPosition+vec3(phaseOrigin.x,0.,phaseOrigin.y);
      vec3 shift=mod(p-c+.5*span,span)-.5*span;
      p=cameraPosition+shift;
      float d=length(shift);
      vec3 fade=smoothstep(vec3(.22),vec3(.5),abs(shift/span));
      float opacity=(1.-max(max(fade.x,fade.y),fade.z))*smoothstep(.084,.41,d);
      opacity*=.66+.28*sin(t*motion.z+3.1*a)+.24*r;
      if(p.y>waterY)opacity=0.;
      float soft=1.-smoothstep(.0,.646,d);
      flake=vec3(opacity*(.36+.33*motion.z),r,soft);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      float k=pixels*(.0018+.0011*motion.x)*(1.+4.3*r+soft);
      gl_PointSize=clamp(k/max(.14,gl_Position.w),1.14,9.+18.*r);
    }`,
   fragmentShader:`
    varying vec3 flake;
    void main(){
      vec2 p=gl_PointCoord-.5;
      float d=length(p);
      float rim=smoothstep(.26,.45,d);
      float glint=1.-smoothstep(.006,.149,length(p+vec2(.2,.222)));
      float a=mix(.67*(1.-smoothstep(.07,.48,d)),.11+.64*rim+.9*glint,flake.y);
      a*=1.-smoothstep(.423,.499,d);
      vec3 c=vec3(.71,.834,.766)+vec3(.19,.13,.174)*glint;
      gl_FragColor=vec4(c,flake.x*a*(1.-flake.z*.39));
    }`
 })
 const motes=new T.Points(geometry,mat)
 motes.frustumCulled=false;motes.renderOrder=7;scene.add(motes)
}

// A small school still gets a rounded trunk, tapered wrist, separate fins,
// eyelids and a swept lateral band. One instanced draw handles the entire
// school. A darting fry can pass close to the diver without turning flat.
let fryMesh
function fry(){
 if(fryMesh)return fryMesh
 const P=[],C=[],ids=[],charts=[]
 const point=(x,y,z,c)=>{P.push(x,y,z);C.push(c>>16,c>>8&255,c&255)}
 const tau=PI*2
 function grid(part,n,m,fn){
   const off=P.length/3
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
     const u=i/n,v=j/m
     point(...fn(u,v,i,j))
     charts.push(part,u,v)
     if(i&&j){
       const k=off+i*(m+1)+j
       ids.push(k-m-2,k-1,k-m-1,k-m-1,k-1,k)
     }
   }
 }
 const rings=[[0,.003,.004],[.021,.025,.017],[.057,.048,.029],[.092,.071,.038],[.137,.092,.047],
   [.189,.108,.054],[.249,.119,.059],[.326,.126,.061],[.383,.125,.06],[.44,.121,.061],[.511,.108,.056],
   [.576,.093,.047],[.655,.061,.034],[.704,.044,.029],[.751,.034,.021],[.797,.024,.014],[.827,.016,.007],[.836,.009,.002]]
 const tones=[0x375563,0x5d7b87,0x9fb7b9,0xbfd0d1,0xe1ddd1,0xe3e6d9,0xe5e5db,0xeff3e4,0xeeece0]
 grid(0,rings.length-1,16,(u,v,i,j)=>{
   const [x,h,w]=rings[i],t=v*tau
   return [-x,h*cos(t)-.004,w*sin(t),tones[j<=8?j:16-j]]
 })
 for(const s of [-1,1]){
   grid(1,9,4,(u,v)=>{
     const x=.783+.036*u+v*(.119+.068*u*u)
     const y=s*((1-v)*(.025*u+.003)+v*(.153*u**.772+.002))
     return [-x,y,.004*sin(5.4*u+v)*v,v>.767?0xb99e4f:0x788479]
   })
   grid(2,7,3,(u,v)=>[-.226-.246*v+.051*u*v,-.04*u-.059*sin(v*2.38)+.017*v,s*(.057+.045*v),0x768e87])
   grid(3,6,3,(u,v)=>[-.289-.044*u-.071*v,-.103-.071*v*(1-.5*u),s*(.034+.02*v),0x8a9690])
   grid(4,9,4,(u,v)=>{
     const a=u*tau,b=(v-.5)*3.131
     return [-.109+.033*cos(a)*cos(b),.023+.034*sin(b),s*(.038+.024*sin(a)*cos(b)),0x162123]
   })
 }
 const top=[[.224,.10,.002],[.292,.11,.064],[.301,.118,.071],[.359,.117,.05],[.413,.113,.013],[.441,.10,.006],[.481,.098,.038],[.558,.086,.036],[.711,.039,.017],[.754,.024,.008]]
 for(const s of [-1,1]){
   grid(5,18,4,(u,v)=>{
     const a=u*(top.length-1),j=Math.min(Math.floor(a),top.length-2),k=a-j
     const [x,h,H]=top[j].map((z,i)=>z+(top[j+1][i]-z)*k)
     return [-x-.607*H*v,s*(h+v*(s<0&&u<.48?.004:H))-.005,.004*cos(9*tau*u),0x749189]
   })
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
 geo.setAttribute('pigment',new T.Uint8BufferAttribute(C,3,true))
 geo.setAttribute('section',new T.Float32BufferAttribute(charts,3))
 geo.setIndex(ids);geo.computeVertexNormals()
 return fryMesh=geo
}
export function school(scene,u,dive,sampleFloor){
 const r=tideRandom(17),count=dive?54:32
 const geo=fry(),obj=new T.Object3D()
 const paths=Array.from({length:count},(_,i)=>[(r()-.5)*2.3,r()-.5,r()*1.79,i*.921,.067+.066*r(),i%3===1?-1:1])
 const mat=new T.ShaderMaterial({uniforms:{...u,estuary:{value:0},transmission:{value:1}},
   side:T.DoubleSide,transparent:dive,
   vertexShader:`
     attribute vec3 pigment,section;
     uniform float waterTime,estuary;
     varying vec3 vWorld,vNormal,colour,vLocal,web;
     void main(){
       vec3 p=position;vLocal=p;web=section;
       float q=clamp((-p.x-.23)/.77,0.,1.);
       if(section.x==1.)p.x+=estuary*section.z*(.097*section.y-.087);
       if(section.x==2.)p.z+=section.z*.028*sign(p.z)*sin(waterTime*4.69+float(gl_InstanceID));
       float t=waterTime*9.76+float(gl_InstanceID)*2.47+p.x*8.;
       float wave=.126*q*q*sin(t);
       float derivative=.306*q*sin(t)-1.008*q*q*cos(t);
       p.x+=derivative*p.z;
       p.z+=wave;
       p.y*=1.+estuary*.338;
       vWorld=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
       vNormal=normalize(mat3(modelMatrix*instanceMatrix)*(normal+vec3(derivative*normal.z,.0,0.)));
       colour=pow(pigment,vec3(2.24));
       colour=mix(colour,colour*vec3(.63,.65,.589),estuary);
       if(estuary>.5)colour*=.879+.124*sin(53.*position.x);
       gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
     }`,
   fragmentShader:`
     ${aquatic}
     varying vec3 vWorld,vNormal,colour,vLocal,web;
     uniform float transmission,estuary;
     void main(){
       vec3 v=normalize(cameraPosition-vWorld);
       vec3 n=normalize(vNormal);
       if(dot(n,v)<0.)n=-n;
       float glint=pow(abs(dot(n,normalize(v+vec3(.47,.46,.76)))),32.);
       float silver=exp(-18.*pow(abs(reflect(-v,n).y-.353),2.));
       vec3 c=colour;
       float alpha=1.;
       if(web.x<.5){
         float stripe=abs(vLocal.y-.026+.026*smoothstep(.22,.731,-vLocal.x));
         float band=(1.-smoothstep(.009,.021,stripe))*smoothstep(.143,.247,-vLocal.x);
         float mark=1.-smoothstep(.006,.022,length(vLocal.xy-vec2(-.212,.052)));
         c=mix(c,vec3(.955,.684,.084),band*(1.-estuary)*.77);
         c=mix(c,vec3(.016,.025,.023),mark);
         float cover=length((vLocal.xy-vec2(-.145,.019))*vec2(1.,.856));
         c*=1.-.269*(1.-smoothstep(.001,.006,abs(cover-.083)));
         float lip=vLocal.y-.17*vLocal.x;
         c*=1.-.743*(1.-smoothstep(.001,.007,abs(lip)))*(1.-smoothstep(.052,.088,-vLocal.x));
         c*=.317+.611*max(.0,n.y)+.237*lightNet(vWorld);
         c+=vec3(.37,.451,.46)*glint+vec3(.351,.451,.465)*silver*(1.-.737*estuary);
       }else if(abs(web.x-4.)<.5){
         float ring=smoothstep(.016,.025,length(vLocal.xy-vec2(-.109,.023)));
         c=mix(vec3(.004,.013,.014),vec3(.334,.314,.191),ring);
         c+=vec3(.793,.812,.817)*glint;
       }else{
         float ribs=cos(web.y*62.83);
         c*=.61+.15*ribs;
         alpha=.691+.219*ribs;
       }
       c*=solar(vWorld);
       gl_FragColor=vec4(finishWater(medium(c,vWorld)),transmission*alpha);
       #include <colorspace_fragment>
     }`
 })
 mat.forceSinglePass=true
 const group=new T.InstancedMesh(geo,mat,count)
 group.frustumCulled=false;group.name='Nearshore shoal'
 scene.add(group)
 return (t,habitat,X=0,Y=0,Z=0,yaw=0,originX=0,originZ=0,alpha=1,viewer=null)=>{
   mat.uniforms.estuary.value=habitat==='fresh'?1:0
   mat.uniforms.transmission.value=alpha
   for(let i=0;i<count;i++){
     const [x,y,z,a,L,s]=paths[i]
     const angle=t*.253+(s===1?.29:2.916)+.077*x+.042*sin(t*.879+a)
     const l=dive?2.92:1.43,k=dive?1.83:1
     const dx=k*x+l*sin(angle)+.043*cos(a+t*4)
     const dz=dive?1.37*z+l*cos(angle)+3.721:1.481+z+.282*cos(angle)
     let h=dive?1.2+y*1.1:y*.688+(s===1?.24:.76)
     let X0=dive?X+dx*cos(yaw)+dz*sin(yaw):dx,Z0=dive?Z+dx*sin(yaw)-dz*cos(yaw):-dz
     let scale=L*(dive?1.:1.156),avoid=0
     if(dive){
       if(viewer){
         const rx=X0-viewer.x,rz=Z0-viewer.z
         const d=hypot(rx,rz)
         // Curve the path around the diver instead of resizing the school
         // in screen space. A side bias leaves the optical axis clear.
         avoid=1.-T.MathUtils.smoothstep(d,.0,1.73)
         const a=atan2(rz,rx)+s*.476*avoid
         X0+=.924*cos(a)*avoid;Z0+=.924*sin(a)*avoid
       }
       const low=sampleFloor(X0,Z0)
       scale*=T.MathUtils.smoothstep(-low,.22,.721)
       h=min(-.246,max(low+.295,Y+h-.91))
     }
     obj.position.set(X0-originX,h+sin(a+t*1.74)*.045,Z0-originZ)
     obj.rotation.set(.091*cos(t*3+a),-yaw+atan2(-(dive?l:.281)*sin(angle),l*cos(angle))+.121*sin(t*3.7+a)+s*.54*avoid,.044*cos(t*2.36+a))
     obj.scale.setScalar(max(.0001,scale));obj.updateMatrix()
     group.setMatrixAt(i,obj.matrix)
   }
   group.instanceMatrix.needsUpdate=true
 }
}
