import * as T from 'three'
import {rnd} from '../engine/math.js'

const waterFoam=5

const noiseGLSL=`
    float hash(vec2 s){vec3 q=fract(s.xyx*.1257);q+=dot(q,q.yzx+39.15);return fract((q.x+q.y)*q.z);}
    float noise(vec2 q){vec2 u=fract(q),i=floor(q);u=u*u*(3.-2.*u);
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
`

export class Plumes{
 constructor(scene){
  this.live=[]
  const n=570,geo=new T.PlaneGeometry(2,2)
  this.attr=new T.InstancedBufferAttribute(new Float32Array(n*4),4)
  geo.setAttribute('props',this.attr)
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec4 props;
    varying vec2 p; varying vec4 dye;varying vec2 shape;
    void main(){
      vec3 center=instanceMatrix[3].xyz;
      vec4 pos=viewMatrix*vec4(center,1.);
      float cs=cos(props.x),sn=sin(props.x);
      vec2 offset=mat2(cs,sn,-sn,cs)*position.xy*props.y;
      if(props.w==${waterFoam}.) {
       offset=mat2(cs,sn,-sn,cs)*(position.xy*vec2(.67,1.53))*props.y;
       pos+=viewMatrix*vec4(offset.x,0.,offset.y,0.);
      }
      else if(props.w==2.)pos+=viewMatrix*vec4(offset.x,0.,offset.y,0.);
      else if(props.w==3.)pos.xy+=position.xy*vec2(.68,1.82)*props.y;
      else pos.xy+=offset;
      gl_Position=projectionMatrix*pos;
      p=position.xy;
      dye=vec4(instanceColor,props.z);
      shape=vec2(props.w,props.x*9.5);
    }`,
   fragmentShader:`varying vec2 p;varying vec4 dye; varying vec2 shape;
    ${noiseGLSL}
    void main(){
      float d=dot(p,p);
      if(d>1.)discard;
      float k=noise(p*3.6+shape.y)*.7+noise(p*9.-shape.y)*.3;
      float a=(1.-smoothstep(.0,1.,d))*(.38+.78*k);
      if(shape.x==2.)a=(1.-d)*smoothstep(.26,.68,k+.09);
      if(shape.x==${waterFoam}.)a=(1.-smoothstep(.12,1.,d))*smoothstep(.29,.72,k+.24*(1.-d));
      if(shape.x==3.)a=1.-smoothstep(.1,.86,d);
      if(shape.x==1.)a=1.-smoothstep(.27,.96,d+.43*(k-.5));
      vec3 rgb=dye.rgb;
      // Incandescent particle with a white core, diffraction and soft halo.
      if(shape.x==4.){
       float hot=exp(-d*86.);
       vec2 ray=exp(-abs(p)*38.);
       a=clamp(hot+(.41*ray.x+.43*ray.y)*pow(1.-d,3.)+.34*exp(-d*4.6),0.,1.);
       rgb*=vec3(2.8,1.63,.86)+hot*vec3(6.,7.,7.);
      }
      gl_FragColor=vec4(rgb,dye.a*a);
      #include <colorspace_fragment>
    }`
  })
  const inst=this.inst=new T.InstancedMesh(geo,material,n)
  inst.setColorAt(0,new T.Color())
  inst.frustumCulled=false;inst.renderOrder=3;inst.count=0;scene.add(inst)
  this.transform=new T.Matrix4()
 }
 emit(p,v,color,r,life,type=0,alpha=.38,gravity=0,water=null){
   if(this.live.length>=566)return
   this.live.push({p:p.clone(),v,color:new T.Color(color),r,life,type,alpha,gravity,age:0,
     spin:water?.heading??rnd(0,6.28),water})
 }
 wake({p,v,color,r,life,alpha,owner,heading,foam=false,gravity=0}){
  if(owner.active)this.emit(p,v,color,r,life,foam?waterFoam:1,alpha,gravity,{owner,heading})
 }
 update(dt){
  let i=0
  const mesh=this.inst
  for(let j=this.live.length-1;j>=0;j--){
   const a=this.live[j],q=(a.age+=dt)/a.life
   const owner=a.water?.owner
   if(q>=1||(owner?!owner.active:a.p.y<-.04)){this.live.splice(j,1);continue}
   a.v.y-=a.gravity*dt;a.p.addScaledVector(a.v,dt)
   if(owner){
    const surface=owner.levelAt(a.p.x,a.p.z)
    if(a.type===waterFoam)a.p.y=surface+.083
    else if(a.p.y<surface){this.live.splice(j,1);continue}
   }
   mesh.setMatrixAt(i,this.transform.makeTranslation(a.p.x,a.p.y,a.p.z))
   mesh.setColorAt(i,a.color)
   const size=a.r*(a.type===waterFoam?1+q*.49:a.type===1||a.type>=3?1-q*.53:.29+q)
   const opacity=a.alpha*(owner?(1-q)*(1-.25*q):1-q*q)
   this.attr.setXYZW(i++,a.spin+q*.22,size,opacity,a.type)
  }
  mesh.count=i
  if(i)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=this.attr.needsUpdate=true
 }
}
