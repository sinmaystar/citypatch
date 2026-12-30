import * as T from 'three'
import {CityKit,random,rgb,tau} from './kit.js'
const {sin,cos,PI,abs}=Math
const surface=new Map()
function glaze(id){
 if(surface.has(id))return surface.get(id)
 const [roughness,metalness]=[[.323,.04],[.549,.007],[.382,.009],[.227,.762],[.288,.047],[.146,.194]][id]
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness,metalness})
 if(id===5){
   m.transparent=true;m.opacity=.128;m.depthWrite=false
   m.forceSinglePass=true
 }
 if(id===1||id===2||id===3||id===0||id===4){
   m.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 platePt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        platePt=position;`)
      s.fragmentShader='varying vec3 platePt;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float flakes=sin(platePt.x*19.+platePt.y*13.+sin(platePt.z*7.))*sin(platePt.z*23.-platePt.x*4.-platePt.y*16.);
        flakes*=1.-smoothstep(.075,.27,length(fwidth(platePt)));
        float coarse=sin(.83*platePt.x+1.516*platePt.y+cos(.973*platePt.z))*
                        sin(2.311*platePt.z-1.347*platePt.y+sin(2.02*platePt.x));
        float wet=step(.23,diffuseColor.r-diffuseColor.g);
        float whiteware=smoothstep(.45,.681,diffuseColor.b);
        diffuseColor.rgb*=1.+(.189*flakes+.106*coarse)*(1.-whiteware);
        diffuseColor.rgb+=vec3(.042,.031,.015)*(1.-whiteware)*wet*max(0.,coarse);
      `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+flakes*.14,.214,.699);`).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        float dampness=wet*.721+.162;
        normal=normalize(normal+vec3(flakes,.6*coarse,coarse*.591)*.149*dampness);
      `).replace('#include <opaque_fragment>',`
        {
          vec3 localN=inverseTransformDirection(normal,viewMatrix);
          vec3 localI=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
          vec3 glint=reflect(-localI,localN);
          float sky=pow(max(0.,dot(glint,normalize(vec3(-.46,.81,.61)))),7.);
          float rim=pow(clamp(1.-dot(localI,localN),0.,1.),3.);
          float spot=pow(max(0.,dot(normal,normalize(vec3(-.18,.61,.78)))),18.);
          float specular=pow(1.-roughnessFactor,1.4);
          outgoingLight+=diffuseColor.rgb*.149;
          outgoingLight+=vec3(.994,.826,.718)*(.104*sky+.178*rim+.133*spot)*(specular+.539*wet);
          outgoingLight+=vec3(.695,.814,.901)*(.391*sky+.31*spot)*metalnessFactor;
        }
        #include <opaque_fragment>
      `)
   }
 }
 surface.set(id,m);return m
}
const signed=(u,e)=>Math.sign(u)*abs(u)**e
export class Cook extends CityKit{
 constructor(seed){
   super();this.rng=random(seed)
 }
 // One continuous index grid per lathed or hand-formed part. The wrap
 // vertex is shared to keep normals smooth along the silhouette.
 skin(C,n,m,sample){
   const base=this.p.length/3,col=rgb(C)
   for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
      const [x,h,z,light=1]=sample(i*tau/n,j/m,j,i)
      this.p.push(x,h,z);this.c.push(col.r*light,col.g*light,col.b*light)
      if(!j)continue
      const u=base+(j-1)*n+i,v=base+(j-1)*n+(i+1)%n
      this.ix.push(u,u+n,v+n,u,v+n,v)
   }
 }
 oval(C,x,h,z,w,r,d,a=0,e=1,n=13,m=7,tilt=0){
    const ux=cos(a),uz=sin(a),v=cos(tilt),t=sin(tilt)
    this.skin(C,n,m,(s,b)=>{
       const el=(b-.5)*PI,k=cos(el)**e
       const Q=r*signed(sin(el),e),X=w*signed(cos(s),e)*k,Z=d*signed(sin(s),e)*k
       const dx=X*v-Q*t,dy=X*t+Q*v
       return [x+ux*dx-uz*Z,h+dy,z+uz*dx+ux*Z,.731+.306*b+.043*this.rng()]
    })
 }
 curve(C,x,z,pattern,n=36){
    this.skin(C,n,pattern.length-1,(s,t,j)=>{
       const [r,h,a=1]=pattern[j]
       return [x+r*cos(s),h,z+r*sin(s),a]
    })
 }
 disc(C,x,h,z,r,fill=.041,n=27){
    this.curve(C,x,z,[[.0001,h-fill],[r-.024,h-fill],[r,h],[.0001,h]],n)
 }
 part(root,label,id){
    const t=this.put(root,label,false,glaze(id))
    if(t){t.scale.setScalar(.01);t.receiveShadow=true}
    return t
 }
}
// Thin twisting steam threads, always in the local frame of the food.
// The time base follows the plate and is reset for newly placed orders.
export function aroma(tray,{steady=false}={}){
 const clock={value:0},amount={value:0}
 const geometry=new T.BufferGeometry(),p=[],uv=[],index=[]
 for(let j=0;j<7;j++)for(let i=0;i<17;i++){
    const u=i/16,x=cos(j*1.157)*.076,z=sin(j*3.493)*.061
    const n=p.length/3
    for(const s of [-1,1]){
       p.push(x,u*.144,z)
       uv.push(j*3+(s+1)*.5,u)
    }
    if(i)index.push(n-2,n-1,n+1,n+1,n,n-2)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setIndex(index)
 const m=new T.MeshBasicMaterial({transparent:true,opacity:.164,side:T.DoubleSide,color:0xfff5ef,depthWrite:false})
 m.forceSinglePass=true
 m.onBeforeCompile=s=>{
   s.uniforms.vapourTime=clock;s.uniforms.vapourAmount=amount
   const shared='uniform float vapourTime; uniform float vapourAmount; varying vec4 wave;\n'
   s.vertexShader=shared+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     float id=floor(uv.x*.333333+.019);
     float t=vapourTime*(1.749+.104*id)+id*8.131;
     float x=uv.x-id*3.;
     float y=uv.y;
     float curl=cos(y*9.22-t*1.282)+.561*cos(y*15.56-t*2.95);
     transformed.x+=.036*y+.018*curl*(.211+y)+(2.*x-1.)*(.009+.019*y);
     transformed.z+=.017*sin(y*8.33-t*1.436)+.017*y;
     transformed.y+=.026*y*sin(t*.926);
     wave=vec4(x,y,t,id);
   `)
   s.fragmentShader=shared+s.fragmentShader.replace('#include <opaque_fragment>',`
     float u=wave.x-.5,v=wave.y;
     float pulse=.531+.237*cos(v*7.521-wave.z*2.151)+.261*sin(v*9.43-wave.z);
     float cover=(1.-smoothstep(.12,.92,v))*smoothstep(0.,.204,v)*exp(-u*u*17.);
     diffuseColor.a*=vapourAmount*pulse*cover;
     #include <opaque_fragment>
   `)
 }
 const mesh=new T.Mesh(geometry,m)
 mesh.name='River table • warm steam'
 mesh.visible=false
 tray.add(mesh)
 return (time,meal)=>{
    if(time<0||(!steady&&time>32)){mesh.visible=false;return}
    mesh.position.set(-.061,meal===1?.067:meal===2?.052:.031,.037)
    mesh.visible=true
    clock.value=time
    const heat=steady?1:Math.min(1,time*1.49)*Math.max(0,1-time/32)
    amount.value=[.32,.981,.678][meal]*heat
 }
}
