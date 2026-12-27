import * as T from 'three'
import {jetTexture} from '../../places/resort/rainfall.js'

const rings=30
const disturbance=`
    // Gradients are computed before branching. In particular the tiny
    // entrained bubbles have to filter out in distant and grazing views.
    vec2 current=.034*bend.yx+.016*jitter;
    for(int i=0;i<${rings};++i){
       vec4 wake=impulses[i];
       float age=time-wake.z;
       if(age>0.&&age<2.48&&wake.w>.01){
         vec2 delta=p-wake.xy;
         float r=length(delta)+.008;
         float phase=r-.888*age-.13;
         float gain=wake.w*min(1.,age*12.)*(1.-smoothstep(.05,2.42,age));
         float trail=gain*exp(-8.37*phase*phase)/(1.+2.1*r);
         slope+=delta/r*trail*cos(phase*16.4+bend.x*.973+jitter.x*.27)*.218*(1.-smoothstep(.05,.19,pixel));
         // The gravity wave and the turbulent patch travel at different
         // speeds. Water pushed along the stroke coasts, then loses momentum.
         if(age>1.93||dot(delta,delta)>1.5)continue;
         vec3 flow=drift[i];
         vec2 wakelet=delta-flow.xy*(1.-exp(-age*2.46))+current;
         float patchR=dot(wakelet,wakelet);
         if(patchR<.797&&flow.z>.0&&age<1.93){
            vec2 axis=flow.xy/max(.001,length(flow.xy));
            float along=dot(wakelet,axis);
            float e=patchR-.538*along*along;
            float a=exp(-e/(.024+.054*age))*flow.z;
            mat2 turn=mat2(.817,.576,-.576,.817)*.269;
            // Advect the cell map at less than the bulk velocity. The
            // two differently stretched fields shear past one another.
            vec2 uv=turn*(.72*p+.28*(wake.xy+wakelet)+current);
            vec4 grain=textureGrad(froth,uv,turn*dx,turn*dy);
            mat2 shear=mat2(.128,-.253,.185,.096);
            vec4 clots=textureGrad(froth,shear*(p+current*.47-.061*flow.xy*age),shear*dx,shear*dy);
            float f=grain.g*.55+clots.b*.33+grain.b*.45+clots.r*.64+grain.r*.54;
            float pop=smoothstep(1.06,1.67,f);
            foam+=gain*min(1.,age*23.)*(1.-smoothstep(.43,1.92,age))*a*(.052+pop*.942);
            foam+=trail*.101*max(0.,cos(phase*14.7+grain.r*3.4))*pop;
            slope+=gain*a*vec2(grain.g-.5,clots.b-.5)*.394;
         }
       }
    }
`
export function ripples(material,basin,onDispose){
 const shader=material.fragmentShader,{uniforms}=material
 const impulses=Array.from({length:rings},()=>new T.Vector4(0,0,-100,0))
 const drift=Array.from({length:rings},()=>new T.Vector3())
 Object.assign(uniforms,{impulses:{value:impulses},drift:{value:drift},froth:{value:jetTexture()}})
 material.fragmentShader=shader
    .replace('/* surface uniforms */',`
       uniform sampler2D froth;
       uniform vec3 drift[${rings}];
       uniform vec4 impulses[${rings}];`)
    .replace('/* surface disturbance */',disturbance)
 material.needsUpdate=true
 onDispose(()=>{
    delete uniforms.impulses
    delete uniforms.drift
    delete uniforms.froth
    material.fragmentShader=shader
    material.needsUpdate=true
 })
 let index=0
 return ({x,z,time,strength,vx,vz,turbulence})=>{
    const {u,b}=basin.local(x,z)
    const {c,s}=basin
    const i=index++%rings
    const scale=.358/(2.71+Math.hypot(vx,vz))
    impulses[i].set(u,-b,time,strength)
    drift[i].set((vx*c-vz*s)*scale,-(vx*s+vz*c)*scale,turbulence)
 }
}
