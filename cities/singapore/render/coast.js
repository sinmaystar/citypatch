import * as T from 'three'

// The offshore survey uses 8 m texels. Sample the rendered terrain again
// around the eye so the last metre of water follows the authored banks.
export function shoreSoundings(land){
 const size=128,half=size/2,stride=32,minDepth=-2,depthRange=16
 const samples=new Uint8Array(size*size)
 const map=new T.DataTexture(samples,size,size,T.RedFormat)
 map.magFilter=map.minFilter=T.LinearFilter
 const origin=new T.Vector2()
 return {map,origin,size,minDepth,depthRange,update(x,z){
  const left=Math.round(x/stride)*stride-half,top=Math.round(z/stride)*stride-half
  if(map.version&&origin.x===left&&origin.y===top)return
  origin.set(left,top)
  for(let row=0;row<size;row++){
   for(let col=0;col<size;col++){
    const depth=-land(left+col+.5,top+row+.5)
    samples[row*size+col]=Math.round(T.MathUtils.clamp((depth-minDepth)/depthRange,0,1)*255)
   }
  }
  map.needsUpdate=true
 }}
}

// Periodic, warped cell borders concentrate light on the sea floor. Two
// independent wave slopes and one cell interior mask share the mip chain.
export function waterDetail(){
 const n=256,count=9,tau=Math.PI*2,data=new Uint8Array(n*n*4)
 const {floor,cos,sin,sqrt,max,min}=Math
 let seed=3586
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const cells=Array.from({length:count*count},()=>[.05+.9*r(),.05+.9*r()])
 for(let i=0;i<n*n;i++){
  const u=(i%n)/n,v=floor(i/n)/n,a=u*tau,b=v*tau
  const x=u*count+.32*sin(a+3*b)+.06*cos(7*a-11*b)
  const z=v*count+.23*cos(4*a-2*b)+.073*sin(9*a+6*b)
  const cx=floor(x),cz=floor(z)
  let lo=20,hi=20
  for(let j=cz-1;j<=cz+1;j++)for(let k=cx-1;k<=cx+1;k++){
   const q=cells[(j+count)%count*count+(k+count)%count]
   const dist=(k+q[0]-x)**2+(j+q[1]-z)**2
   if(dist<lo){hi=lo;lo=dist}
   else if(dist<hi)hi=dist
  }
  const edge=sqrt(hi)-sqrt(lo)
  const s=a+.21*cos(3*b-a)+.11*sin(4*a+2*b)
  const t=b+.15*sin(2*a+b)+.046*cos(7*a-4*b)
  data[4*i]=255/(1+edge*edge*324)
  data[4*i+1]=128+51*sin(7*s+13*t)+44*sin(9*s-21*t)+29*cos(21*s+24*t)
  data[4*i+2]=128+56*cos(4*s-10*t)+39*sin(7*s+19*t)+31*cos(13*s-27*t)
  data[4*i+3]=min(255,max(0,edge*439))
 }
 const map=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}

// The channels represent mineral tint, a secondary network of cracks and
// fine sandstone grain. The texture tiles seamlessly on both exposed faces.
let mineralTile
export function minerals(){
  if(mineralTile)return mineralTile
  const {sin,PI,sqrt,floor,min,max}=Math
  const clamp=x=>min(1,max(0,x))
  let seed=741982
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const n=384,cells=11,pixels=new Uint8Array(n*n*4)
  const seeds=Array.from({length:cells*cells},()=>[rand()*.86+.07,rand()*.86+.07,rand(),rand()])
  for(let i=0;i<n*n;i++){
    const u=(i%n)/n,v=floor(i/n)/n
    const x=u*cells+.19*sin(PI*2*(u+v*3))+.037*sin(PI*2*(11*v-5*u))
    const y=v*cells+.084*sin(PI*2*(5*u+v*3))+.032*sin(PI*2*(10*v+15*u))
    const a=floor(x),b=floor(y)
    let lo=10,hi=10,id=0
    for(let j=b-1;j<=b+1;j++)for(let k=a-1;k<=a+1;k++){
      const s=(j+cells)%cells*cells+(k+cells)%cells,q=seeds[s]
      const d=(k+q[0]-x)**2+(j+q[1]-y)**2
      if(d<lo){hi=lo;lo=d;id=s}
      else if(d<hi)hi=d
    }
    const gap=sqrt(hi)-sqrt(lo),feature=seeds[id]
    pixels[i*4]=255*clamp(feature[2]*.67+.193+.109*sin(x*.87-y*.57))
    const t=clamp((gap-.002)/.05)
    pixels[i*4+1]=255*clamp((1-t*t*(3-2*t))*(.4+.7*feature[3]))
    pixels[i*4+2]=255*rand()
    pixels[i*4+3]=255
  }
  const map=new T.DataTexture(pixels,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  mineralTile=map
  return map
}

// The tide wets exposed rock and sand in the same phase as the breakers.
// The salt stain stays in place between swells.
export const tideClock={value:0}
export const runUp=`
 float runUp(vec2 p,float t){
  float phase=2.24*t+.59*p.x+.67*p.y+1.8;
  return sin(phase)*.109+.051*sin(phase*1.62-.51*p.x);
 }
`
export const watermark=runUp+`
 uniform float tideClock;
 vec3 tideMark(vec3 base,vec3 pt,float grain,float rock){
   float y=pt.y+.088*(grain-.5)+.024*sin(4.1*pt.x+2.37*pt.z);
   float stain=1.-smoothstep(.09,.48,y);
   float surge=runUp(pt.xz,tideClock);
   float wet=1.-smoothstep(.031,.15,y+.47*surge);
   vec3 salt=mix(vec3(.67,.711,.73),vec3(.428,.585,.61),rock);
   vec3 damp=base*mix(vec3(1.),salt,stain);
   damp+=vec3(.046,.036,.018)*rock*(1.-smoothstep(.0,.044,abs(y-.371)));
   damp=mix(damp,damp*.58+vec3(.018,.083,.081),wet*.79);
   // A thin intermittent wash climbs a few centimetres up shallow sand.
   float crest=1.-smoothstep(-.006,.055,y+.47*surge);
   float fizz=smoothstep(.248,.77,grain+.046*sin(39.*pt.x+14.*pt.z));
   return mix(damp,vec3(.695,.858,.773),crest*fizz*(.82-.69*rock));
 }
`
