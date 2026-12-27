import * as T from 'three'
import {windSpectrum} from '../../materials/wind.js'
const stillWater=`vec3 seaState(vec2 p){return vec3(0.);}`
const {sin,cos,min,max,abs}=Math
const slots=30,rows=53,columns=13,particles=840
// Anchoring the turbulence in water space rather than on the vessel stops
// foam patterns appearing glued to the ship. The short wave spectrum and
// wake surface use exactly the same displacement as the water itself.
const water=`
  varying vec4 mark;
  varying vec4 wash;
  varying vec2 seaPoint;
  attribute vec4 track;
  attribute vec4 power;
  void main(){
    vec2 p=position.xz;
    vec3 state=seaState(p);
    float size=track.w;
    float trough=abs(track.x)-.323*track.y-.116*size;
    float crest=exp(-abs(trough)*1.73/max(.25,size*.294))*power.x;
    float face=max(.0,1.-power.y)*crest;
    float offset=.024+size*.0031+.079*face;
    vec3 q=vec3(p.x,position.y+state.z+offset,p.y);
    seaPoint=position.xz;mark=track;wash=power;
    gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
  }
`
const wakeFragment=`
 varying vec4 mark;
 varying vec4 wash;
 varying vec2 seaPoint;
 uniform sampler2D drift;
 uniform float time;
 void main(){
   float beam=mark.w,beamRoot=sqrt(beam),L=mark.z;
   float age=wash.y,power=wash.x;
   vec2 p=seaPoint;
   float dist=length(cameraPosition.xz-p);
   float offshore=smoothstep(7.,22.,beam);
   float size=mix(.51,2.82,offshore);
   vec4 field=texture2D(drift,p*(.065/size)+vec2(-.021,.025)*time)-.502;
   vec2 warp=field.xy*.118+field.zw*.084;
   vec4 fine=texture2D(drift,p*(.218/size)+warp+time*vec2(.018,-.032))-.502;
   vec4 rip=texture2D(drift,p*(.791/size)+warp*.412+time*vec2(-.013,.015))-.502;
   float chop=dot(field,vec4(.517,.521,.792,.347));
   float streak=chop+.812*fine.x-.717*fine.w+.852*rip.z;
   float spread=.21+min(1.,power*1.314)*.109;
   float aft=mark.y,stern=aft-L;
   float u=abs(mark.x);
   float a=clamp(aft/L,0.,1.);
   float lip=beam*(.07+.363*smoothstep(.0,.328,a));
   float crossline=u-(spread*aft+.117*beam);
   float blur=beamRoot*mix(.231,.655,age)+aft*.0084;
   float front=exp(-abs(crossline+.742*chop*blur)/blur);
   float shoulder=exp(-abs(u-lip+(streak-.1)*.154)/(.113*beamRoot+.013*beam));
   shoulder*=smoothstep(.0,.087,a)*(1.-smoothstep(.433,1.,a));
   float keel=smoothstep(L*.784,L*1.157,aft);
   float radius=beam*(.193+.228*power)+max(.0,stern)*.077;
   float r=(u+beam*.072*chop)/radius;
   float trail=exp(-1.74*r*r)*keel;
   float turn=streak*.449+aft*(2.349/beamRoot);
   float peaks=.5+.5*cos(turn+mark.x*mark.x*.063);
   float crest=max(front*.924,shoulder*.81);
   float kelvin=exp(-abs(crossline+2.8*blur)/max(.13,blur*.93))*(.66+.34*peaks);
   float pressure=crest+.49*kelvin;
   float prop=(.77+.54*peaks)*trail;
   float edge=smoothstep(.012,.138,a)*(1.-smoothstep(.61,1.,age));
   float decay=pow(max(.0,1.-age),.68)*power*edge;
   float foam=smoothstep(.178,.73,pressure*1.41+prop+streak*.916);
   float wet=clamp(pressure+prop,0.,1.);
   float alpha=wet*decay*(.34+.672*foam);
   alpha*=1.-smoothstep(.53,1.,abs(wash.z));
   alpha*=1.-smoothstep(wash.w*.61,wash.w,dist);
   if(alpha<.006)discard;
   vec3 bubbles=mix(vec3(.132,.373,.401),vec3(.843,.926,.912),foam);
   bubbles+=vec3(.079,.086,.1)*(streak+.54*chop);
   gl_FragColor=vec4(bubbles,min(.91,alpha));
   #include <colorspace_fragment>
 }
`
const sprayV=`
 uniform float time;
 uniform float pixels;
 attribute vec4 velocity;
 attribute vec4 randoms;
 varying float fade;
 void main(){
   float u=randoms.x,h=randoms.y;
   vec2 forward=velocity.xy,side=vec2(-forward.y,forward.x)*sign(velocity.w);
   float rate=velocity.z;
   float life=.214+h*.419;
   float age=fract(time/life+u);
   float t=age*life;
   float drift=(.18+.61*h)*abs(velocity.w);
   vec3 q=position;
   q.xz+=side*(drift+(.413+rate*.204)*t)+forward*(-t*rate*(.65+u*.23)+randoms.z);
   q.y+=.021+4.9*t*(life-t)*smoothstep(.17,3.,rate);
   vec4 p=modelViewMatrix*vec4(q,1.);
   gl_Position=projectionMatrix*p;
   gl_PointSize=clamp((.011+randoms.w*.036)*pixels/max(.46,-p.z),1.,13.);
   fade=sin(age*3.14159)*(.156+.474*h)*smoothstep(.49,5.,rate)*(1.-smoothstep(18.,72.,-p.z));
 }
`
const sprayF=`
 varying float fade;
 void main(){
   float r=length(gl_PointCoord-.5);
   gl_FragColor=vec4(.79,.9,.95,fade*(1.-smoothstep(.167,.5,r)));
   #include <colorspace_fragment>
 }
`
function attr(g,key,count,n){
 const a=new T.BufferAttribute(new Float32Array(count*n),n).setUsage(T.DynamicDrawUsage)
 g.setAttribute(key,a);return a
}
export function wakes(scene,seaState=stillWater,level=0){
 const g=new T.BufferGeometry(),total=slots*columns*rows
 const pos=attr(g,'position',total,3),uv=attr(g,'track',total,4),power=attr(g,'power',total,4)
 const index=[]
 for(let n=0;n<slots;n++)for(let i=1;i<rows;i++)for(let j=1;j<columns;j++){
   const b=n*columns*rows+i*columns+j
   index.push(b-columns-1,b-columns,b,b-columns-1,b,b-1)
 }
 g.setIndex(index)
 const time={value:0},boat={value:new T.Vector4()},pixels={value:1080}
 const uniforms={time,boat,isCity:{value:1},drift:{value:windSpectrum()}}
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms,vertexShader:seaState+water,fragmentShader:wakeFragment})
 mat.forceSinglePass=true
 const surface=new T.Mesh(g,mat)
 surface.name='foam along sailing track'
 surface.frustumCulled=false;surface.renderOrder=3;surface.visible=false;scene.add(surface)
 const g2=new T.BufferGeometry()
 const sprayPos=attr(g2,'position',particles,3),velocity=attr(g2,'velocity',particles,4),seed=attr(g2,'randoms',particles,4)
 const spray=new T.Points(g2,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time,pixels},vertexShader:sprayV,fragmentShader:sprayF}))
 spray.name='bow spray';spray.frustumCulled=false;spray.renderOrder=4;spray.visible=false;scene.add(spray)
 let random=3434
 const uniform=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296)
 for(let i=0;i<particles;i++)seed.setXYZW(i,uniform(),uniform(),(uniform()-.5)*1.08,uniform())
 const q={}
 const upload=(n,...arrays)=>{
   for(const a of arrays){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
 }
 const update=(vessels,view)=>{
   time.value=view.time
   pixels.value=view.pixels??1080
   const b=view.boat
   if(b)boat.value.set(b.x,b.z,b.yaw,min(1,max(0,b.speed/11)))
   else boat.value.w=0
   let n=0,P=0
   for(const v of vessels){
     if(n>=slots||!v.sampleWake||v.speed<.16)continue
     const L=v.length,B=v.width,big=B>11
     const cutoff=big?2235:v.kind==='ferry'?1122:652
     if(v.distance>cutoff+L*.5||view.observer.y>cutoff*.77)continue
     const strength=min(1,v.speed/(big?8.3:v.kind==='launch'?10.1:6.13))
     const trail=L+(big?173:13+v.speed*5.65)
     // Sample back along the actual lane. Blend the rigid ship's axis
     // into the wake gradually over the first metre past the stern.
     for(let i=0;i<rows;i++){
       const age=i/(rows-1),aft=trail*(age*.525+age*age*.475),offset=L*.48-aft
       const t=T.MathUtils.smoothstep(aft,L*.66,L*1.7)
       const h=(B*.603+aft*.415+1.6)
       if(t>0)v.sampleWake(offset,q)
       const x=(v.x+v.fx*offset)*(1-t)+(q.x||0)*t
       const z=(v.z+v.fz*offset)*(1-t)+(q.z||0)*t
       const rx=v.rx*(1-t)-(q.fz||0)*t,rz=v.rz*(1-t)+(q.fx||0)*t
       for(let j=0;j<columns;j++){
         const a=j*2/(columns-1)-1,u=a*h,slot=n*columns*rows+i*columns+j
         pos.setXYZ(slot,x+u*rx,level,z+u*rz)
         uv.setXYZW(slot,u,aft,L,B)
         power.setXYZW(slot,strength,aft/trail,a,cutoff)
       }
     }
     n++
     if(v.distance>82+L*.5||big||P>=particles-162)continue
     for(const side of [-1,1]){
       const o=L*.338,a=B*.416*side
       const x=v.x+v.fx*o+v.rx*a,z=v.z+v.fz*o+v.rz*a
       for(let i=0;i<80;i++){
         sprayPos.setXYZ(P,x,.024+v.y,z)
         velocity.setXYZW(P,v.fx,v.fz,v.speed,.114*side)
         P++
       }
     }
   }
   if((surface.visible=n>0)){
     g.setDrawRange(0,n*(rows-1)*(columns-1)*6)
     upload(n*rows*columns,pos,uv,power)
   }
   if((spray.visible=P>0)){g2.setDrawRange(0,P);upload(P,sprayPos,velocity)}
 }
 update.dispose=()=>{
   for(const obj of [surface,spray]){
     obj.removeFromParent();obj.geometry.dispose();obj.material.dispose()
   }
 }
 return update
}
