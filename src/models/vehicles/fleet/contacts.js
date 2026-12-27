// All moving car shadows use one dynamic, terrain-following grid. Keep
// a soft chassis penumbra, a sharper patch at each tyre, and warm coloured
// light projected behind the brake lens in the same premultiplied pass.
import * as T from 'three'
const {min,max,sin,abs}=Math
export function roadContacts(stage,capacity,{roadY,land,weather,uniforms}){
 const cols=5,rows=9
 const geo=new T.BufferGeometry(),size=cols*rows*capacity
 function buffer(key,n){
   const b=new T.BufferAttribute(new Float32Array(size*n),n).setUsage(T.DynamicDrawUsage)
   geo.setAttribute(key,b)
   return b
 }
 const position=buffer('position',3),local=buffer('apron',4),axle=buffer('axle',4),optics=buffer('lamp',3)
 const idx=new Uint16Array((cols-1)*(rows-1)*capacity*6)
 let w=0
 for(let j=0;j<capacity;j++){
   for(let i=1;i<rows;i++)for(let k=1;k<cols;k++){
     const a=cols*(j*rows+i-1)+k-1,b=a+cols
     idx[w++]=a;idx[w++]=b;idx[w++]=a+1
     idx[w++]=a+1;idx[w++]=b;idx[w++]=b+1
   }
 }
 geo.setIndex(new T.BufferAttribute(idx,1))
 const material=new T.MeshBasicMaterial({transparent:true,color:0x071015,depthWrite:false,
   side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-.874,polygonOffsetUnits:-1,
   blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
 material.forceSinglePass=true
 material.onBeforeCompile=shader=>{
   const varying=`varying vec4 strip,tyres;
     varying vec3 lens;
   `
   Object.assign(shader.uniforms,uniforms)
   shader.vertexShader=varying+`attribute vec4 apron,axle;
     attribute vec3 lamp;
   `+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     strip=apron;tyres=axle;lens=lamp;
   `)
   shader.fragmentShader=varying+'uniform float sgNight,sgWet;\n'+shader.fragmentShader
   .replace('#include <premultiplied_alpha_fragment>',`
     float x=abs(strip.x),z=strip.y;
     vec2 p=vec2(x,abs(z))-strip.zw+vec2(.29,.463);
     float dist=length(max(p,vec2(0.)))+min(max(p.x,p.y),0.)-.22;
     float penumbra=.82*(1.-smoothstep(-.352,.417,dist));
     vec3 gap=abs(vec3(z)-tyres.yzw);
     float dz=min(gap.x,min(gap.y,gap.z));
     float rubber=length(vec2(x-tyres.x,dz*.787));
     float wheel=.88*(1.-smoothstep(.088,.284,rubber));
     float shadow=(penumbra+(1.-penumbra)*wheel)*(.95-.11*sgWet);
     float along=max(z-lens.y,0.);
     float behind=smoothstep(-.326,.077,z-lens.y);
     float d2=pow(abs(x-lens.x)/(.444+.189*along),2.);
     float focus=exp(-d2-along*1.53)*behind;
     float streak=exp(-d2*1.861-along*.816)*behind;
     float light=max(.0,.027+.214*lens.z)*(.009+.57*sgNight)
           *(.51*focus+sgWet*(.42*focus+.84*streak))*(1.-smoothstep(2.263,3.03,along));
     gl_FragColor=vec4(gl_FragColor.rgb*shadow+vec3(.974,.046,.009)*light,shadow);
   `)
 }
 const mesh=new T.Mesh(geo,material)
 mesh.frustumCulled=false;mesh.name='Tyre contact and brake reflection'
 mesh.renderOrder=1
 stage.add(mesh)
 let n=0
 function put(v,d,parked=false){
   const p=v.p,m=parked?v.spec:v.model
   const rx=parked?Math.cos(v.yaw):v.rx,rz=parked?sin(v.yaw):v.rz,fx=rz,fz=-rx
   const wf=m.width*.5,lf=m.length*.5,wt=m.track*.5
   const third=m.axles?.length>2?m.axles[1]:m.rearZ
   const brake=parked?-1:v.brake?1:0,near=d<69**2
   const dy=sin(v.roll),slope=sin(v.pitch)
   const wet=(weather().night||0)>.075
   for(let i=0;i<rows;i++){
     const h=i===8?lf+(wet?3.13:.741):i===7?lf+.18:-lf-.564+((2*lf+.564)*i/7)
     const first=h<.5*m.frontZ&&v.frontWay,last=h>.5*m.rearZ&&v.rearWay
     const f=first||last||v.f
     for(let j=0;j<cols;j++){
       const u=(j-2)*.5*(wf+.69)
       const X=p.x+rx*u-fx*h,Z=p.z+rz*u-fz*h
       const prediction=p.y+dy*u-slope*h
       const y=near?(parked?land(X,Z)+.024:roadY(f,X,Z)):prediction
       position.setXYZ(n,X,(abs(y-prediction)<.48?y:prediction)+.018,Z)
       local.setXYZW(n,u,h,wf,lf)
       axle.setXYZW(n,wt,m.frontZ,m.rearZ,third)
       optics.setXYZ(n,m.tailX,m.tailZ,brake)
       n++
     }
   }
 }
 function finish(){
   mesh.visible=n>0
   geo.setDrawRange(0,n/(cols*rows)*(cols-1)*(rows-1)*6)
   for(const a of [position,local,axle,optics]){
     a.clearUpdateRanges()
     if(n)a.addUpdateRange(0,n*a.itemSize)
     a.needsUpdate=true
   }
   n=0
 }
 return {put,finish,dispose(){stage.remove(mesh);geo.dispose();material.dispose()}}
}

