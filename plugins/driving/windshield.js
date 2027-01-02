import * as T from 'three'
import {wiperPoint} from '../../src/models/vehicles/fleet/wiper-geometry.js'
const {floor,ceil,min,max,acos,PI}=Math
const width=348,height=256
const point=new T.Vector3()
// Sweep each measured blade across the actual glass. A texel stores when
// both overlapping passes cross that location. The map is in the space of
// the car so a head turn never slides a raindrop over the windshield.
function pane(s){
 const glass=s.screen,grid=glass.grid
 const z0=min(...grid.map(p=>p[2]))-.013,z1=max(...grid.map(p=>p[2]))+.013
 const g=new T.BufferGeometry(),idx=[]
 for(let j=0;j<8;j++)for(let i=0;i<12;i++){
   const a=j*13+i
   idx.push(a,a+1,a+14,a,a+14,a+13)
 }
 g.setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(grid.flat(),3))
 const data=new Uint8Array(width*height*2)
 for(let arm=0;arm<2;arm++){
   // Paint short segments rather than a chord, preserving the edge curl.
   const N=136,K=18
   for(let j=0;j<=N;j++){
     const t=j/N,phase=1+Math.round(253*acos(1-2*t)/PI)
     let x=0,y=0
     for(let i=0;i<=K;i++){
       const p=wiperPoint(s,arm,i/K,t,point)
       const X=(p.x/glass.width+.5)*width,Y=(p.z-z0)/(z1-z0)*height
       if(i){
         const n=1+ceil(max(Math.abs(X-x),Math.abs(Y-y)))
         for(let k=0;k<=n;k++){
           const a=floor(x+(X-x)*k/n),b=floor(y+(Y-y)*k/n)
           for(let u=max(0,a-1);u<=min(width-1,a+1);u++){
             for(let v=max(0,b-1);v<=min(height-1,b+1);v++)data[2*(u+width*v)+arm]=phase
           }
         }
       }
       x=X;y=Y
     }
   }
 }
 const texture=new T.DataTexture(data,width,height,T.RGFormat)
 texture.name=s.id+' / wiper coverage'
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 return {g,texture,bounds:new T.Vector3(1/glass.width,z0,1/(z1-z0))}
}

const glsl=`
 uniform sampler2D background,zView,swept;
 uniform vec4 state;
 uniform vec3 limits;
 uniform vec2 pixels;
 varying vec3 local;
 float h21(vec2 uv){
   vec3 p3=fract(uv.xyx*vec3(.1031,.1030,.0973));
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 // Time since the rubber edge crossed the sample. Include the return
 // stroke and wrap only the most recent of the two arms' wipe times.
 float elapsed(float t){
   if(t<.002)return 3.;
   float p=t*.5;
   return min(fract(1.+state.x-p),fract(state.x+p));
 }
 vec4 bead(vec2 p,float size,float seed,float volume,float speed){
    vec2 uv=p/size;
    vec2 cell=floor(uv);
    float h=h21(cell+seed),k=h21(cell.yx+seed+48.512);
    float life=fract(h*64.+state.z*(.22+k*.46));
    float birth=smoothstep(.002,.103,life)*(1.-smoothstep(.817,1.,life));
    // The large drops sag before they part, while tiny ones remain
    // pinned. Move them a fraction of a cell at a time, without popping.
    vec2 origin=vec2(.235+.526*k,.342+.336*fract(h*24.56));
    vec2 off=fract(uv)-origin;
    float slip=life*life*.194*smoothstep(.56,.92,h);
    off.y+=slip*(1.-1.86*speed);
    off.x+=slip*sin(h*53.+life*4.)*.218;
    off.y*=.954-slip*1.245;
    float aq=volume*(.591+.739*life);
    float amount=smoothstep(h-.071,h+.164,aq)*birth;
    float radius=(.064+.139*k*k+.017*h)*sqrt(amount);
    float r=length(off),aa=clamp(fwidth(r)*.643,.015,.136);
    float shape=(1.-smoothstep(radius-aa,radius+aa,r))*min(1.,radius/aa);
    return vec4(off/max(radius,.011)*shape,shape,k*shape);
 }
 void main(){
    vec2 screen=gl_FragCoord.xy/pixels;
    if(texture2D(zView,screen).r+0.000151<gl_FragCoord.z)discard;
    vec2 lookup=vec2(.5+local.x*limits.x,(local.z-limits.y)*limits.z);
    vec2 path=texture2D(swept,lookup).rg;
    float age=min(elapsed(path.x),elapsed(path.y));
    float s=clamp(age*1.341,.0,1.);
    float volume=state.y*(.026+.917*s);
    vec2 p=vec2(local.x,local.z*1.073);
    vec4 a=bead(p,.0293,16.35,volume,state.w);
    vec4 b=bead(p,.013,22.67,volume*.9,state.w);
    vec4 c=bead(p,.0067,84.37,volume*.782,state.w);
    vec4 drop=a+.773*b+.421*c;
    float tail=(1.-smoothstep(.008,.05,age))*state.y;
    float sheen=tail*.19+state.y*(.029+.056*s);
    vec2 bend=clamp(drop.xy,-1.,1.)*vec2(17.,-22.)/pixels;
    vec3 sky=textureLod(background,screen+bend,1.24+1.32*drop.w).rgb;
    vec3 down=textureLod(background,screen+vec2(.011,-.033)-bend*.5,2.96).rgb;
    float glint=clamp(-drop.y*.855+.19*drop.x,.0,1.);
    float bright=dot(sky+down,vec3(.243,.696,.061));
    vec3 ink=vec3(.607,.771,.932)*(bright*.353+.056);
    vec3 surface=sky*(.73+.236*drop.y)+ink*(glint*glint*1.851+.079);
    vec3 wet=mix(down+ink*.44,surface,clamp(drop.z*4.,.0,1.));
    float alpha=clamp(.831*drop.z+sheen,.0,.974);
    gl_FragColor=vec4(max(wet,vec3(0.)),alpha);
    #include <colorspace_fragment>
 }
`
// Only the small curved mesh covering the glass is shaded. The dashboard,
// hands and mirror occlude it via the main scene's multisampled depth.
export function windscreen(){
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 target.texture.generateMipmaps=true
 target.texture.minFilter=T.LinearMipmapLinearFilter

 const scene=new T.Scene(),u={
    background:{value:target.texture},zView:{value:target.depthTexture},swept:{value:null},
    limits:{value:null},state:{value:new T.Vector4()},pixels:{value:new T.Vector2()}
 }
 const m=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,side:T.DoubleSide,
    uniforms:u,vertexShader:`varying vec3 local;
      void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:glsl})
 m.forceSinglePass=true
 let object=null,spec=null
 const paint=(frame,v,camera,time)=>{
   const s=v?.spec
   if(!s?.wipers||!s.screen||(v.damage?.glass&1)||v.view!==1||v.rear||!frame.quality)return
   const a=v.model.userData
   if(!(a.rainLevel>.005))return
   if(s!==spec){
     if(object){scene.remove(object);object.geometry.dispose();u.swept.value.dispose()}
     const {g,texture,bounds}=pane(s)
     object=new T.Mesh(g,m);object.matrixAutoUpdate=false;scene.add(object)
     object.name=s.id+' / windscreen beading';spec=s
     u.swept.value=texture;u.limits.value=bounds
   }
   object.matrix.copy(a.frame.matrixWorld);object.matrixWorldNeedsUpdate=true
   u.state.value.set(a.wiperPhase,a.rainLevel,time,min(1,Math.abs(v.speed)*.034))
   target.setSize(frame.width,frame.height)
   u.pixels.value.set(frame.width,frame.height)
   frame.world(camera,target)
   frame.overlay(scene,camera)
 }
 paint.dispose=()=>{
   object?.geometry.dispose()
   u.swept.value?.dispose()
   m.dispose()
   target.dispose()
   target.depthTexture.dispose()
 }
 return paint
}
