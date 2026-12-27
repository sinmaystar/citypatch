// The blade centreline and the GPU draw use the same bend interpolation.
// Each of the eleven distances along the sweep stores the four coefficients
// of a cubic fit across the curved windscreen, tip to heel.
import {Vector3,Vector4} from 'three'

const last=10
const origin=new Vector3(),axis=new Vector3(),point=new Vector3()
export function wiperRig(spec){
 const blades=spec.wipers||[]
 const slat=i=>{
    const q=blades[i]
    return new Vector4(...(q?.axis||[0,1,0]),q?.sweep||0)
 }
 const rows=new Float32Array((last+1)*2*4)
 for(let i=0;i<2;i++)if(blades[i])rows.set(blades[i].curve.flat(),i*(last+1)*4)
 return {wiperTravel:{value:0},wipeRows:{value:rows},wipeLeft:{value:slat(0)},wipeRight:{value:slat(1)}}
}

export function wiperPoint(spec,arm,u,t,out=new Vector3()){
 const {curve,guide,pivot,axis:normal,sweep}=spec.wipers[arm]
 u=Math.max(0,Math.min(u,1));t=Math.max(0,Math.min(t,1))
 const s=u*(guide.length-1),i=Math.min(guide.length-2,Math.floor(s))
 out.fromArray(guide[i]).lerp(point.fromArray(guide[i+1]),s-i)
 const k=Math.min(last-1,Math.floor(t*last)),f=t*last-k
 const sample=j=>{
    const [a,b,c,d]=curve[j]
    return ((a*u+b)*u+c)*u+d
 }
 const l=sample(k),r=sample(k+1)
 const a=k?(r-sample(k-1))*.5:r-l,b=k<last-1?(sample(k+2)-l)*.5:r-l
 const delta=l+(r-l)*f*f*(3-2*f)+f*(1-f)*(a*(1-f)-b*f)
 origin.fromArray(pivot);axis.fromArray(normal)
 return out.sub(origin).applyAxisAngle(axis,sweep*t).add(origin).addScaledVector(axis,delta)
}

// Requires the car's existing pivot and treatment attributes. Positions
// enter and leave in the unrotated, spindle-relative car frame.
export const wiperShader=`
uniform float wiperTravel;
uniform vec4 wipeLeft,wipeRight;
uniform vec4 wipeRows[22];
vec3 wiper(vec3 p,bool normalOnly){
   float t=clamp(wiperTravel,0.,1.);
   if(t<=0.)return p;
   bool driver=pivot.w>4.5;
   vec4 spin=driver?wipeRight:wipeLeft;
   float a=spin.w*t,c=cos(a),s=sin(a);
   vec3 n=spin.xyz;
   vec3 value=c*p+(1.-c)*n*dot(n,p)+s*cross(n,p);
   if(normalOnly)return value;
   float u=treatment.y;
   vec4 poly=vec4(u*u*u,u*u,u,1.);
   float h=t*10.;
   int k=min(9,int(h));
   float f=h-float(k);
   int j=driver?11:0;
   float l=dot(wipeRows[j+k],poly),r=dot(wipeRows[j+k+1],poly);
   float slope0=k==0?r-l:.5*(r-dot(wipeRows[j+max(k-1,0)],poly));
   float slope1=k==9?r-l:.5*(dot(wipeRows[j+min(k+2,10)],poly)-l);
   float delta=mix(l,r,f*f*(3.-2.*f))+f*(1.-f)*(slope0*(1.-f)-slope1*f);
   return value+n*(delta*treatment.z);
}
`

