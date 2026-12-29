import {Box3,DoubleSide,Float32BufferAttribute,InstancedBufferAttribute,InstancedBufferGeometry,
  Mesh,ShaderMaterial,Sphere} from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'

const {min,abs}=Math
// A representative daily programme in local time. Real performances
// change with holidays and maintenance. Run the pumps on the city clock.
const hours=[12,16,19,21]
export function pressure(hour,rain=0){
  for(const start of hours){
    const elapsed=(hour-start)*60
    if(hour>=start&&hour<start+20/60)return min(1,.52+elapsed*1.26,(20-elapsed)*2)*(1-.49*rain)
  }
  return 0
}

// Position within the bed, maximum head in metres, landing offset and cue.
// The narrow combs in front of the tall pipes make a moving fan.
export function nozzles(row,emit){
  const index=row.index
  function one(x,z,h,dx,dz,q){
    emit(x,z,h,dx,dz,q+index*.814)
  }
  if(index===9){
    for(let j=-26;j<=26;j++){
      const x=j*1.82
      one(x,-6.22,5.4,x*.045,6.32,j*.497)
      one(x,6.22,5.4,-x*.045,-6.32,-j*.497)
      if(j%2===0)one(x,0,21-.275*abs(x),.22,.25,j*.478)
    }
    return
  }
  for(let i=-7;i<=7;i++){
    one(i*.261,-7.154,4.361,i*.461,3.85,.12*i)
    one(i*.261,7.154,4.362,-i*.461,-3.85,-.12*i)
  }
  for(let j=-3;j<=3;j++){
    const x=j*5.267
    for(const s of [-1,1]){
      for(let k=-1;k<=1;k++){
        one(x+k*.341,s*4.31,4.881+k,s*.934*k,-s*3.715,.471*x+s*.617)
      }
    }
    one(x,0,j===0?(index===4?33.3:17.83):10.88,.121,.231,j*.719)
  }
  for(const s of [-1,1])for(let i=-4;i<=4;i++){
    one(s*22.175,i*2.231,8.413,-s*7.152,-i*.319,i*.412+s)
  }
}

const vertexShader=`
  ${atmosphereFields}
  attribute vec3 source;
  attribute vec4 head;
  uniform float pressure;
  varying vec3 mist;
  varying vec4 ribbon;
  void main(){
    float f=position.y,q=head.w;
    bool vertical=head.x>9.;
    // A ballistic arc with a parabolic height field. Water already in
    // flight follows an earlier pump setting than water at the nozzle.
    float travel=.903*sqrt(head.x)*f;
    float clock=sgTime-travel*(vertical?.5:1.);
    float cue=.5+.5*sin(.689*clock+q);
    float wave=.5+.5*sin(.38*clock-.441*q);
    float surge=.14+.86*mix(cue,wave,vertical?.64:.25);
    float h=head.x*surge*pressure;
    float ascent=vertical?f*(2.-f):4.*f*(1.-f);
    vec2 run=head.yz*sqrt(pressure*surge);
    vec3 p=source+vec3(run.x*f,h*ascent,run.y*f);
    float fleck=sin(sgTime*8.23+source.x*37.+f*14.142+q);
    float drift=vertical?.24:.082;
    p.x+=drift*f*f*(.42*fleck+.632*sin(.361*sgTime+q));
    float width=(.041+.012*sqrt(head.x))*(.68+f*f*(vertical?3.822:1.821));
    vec3 eye=cameraPosition-p;
    vec3 axis=cross(vec3(run.x,(vertical?2.-2.*f:4.-8.*f)*h,run.y),eye);
    float a=dot(axis,axis);
    if(a<.0001)axis=vec3(1.,0.,0.);
    else axis*=inversesqrt(a);
    p+=axis*(width+min(.114,length(eye)*.000337))*position.x;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    vec3 tint=.5+.5*cos(vec3(.529,2.611,4.713)+.26*sgTime+.32*q);
    vec3 light=mix(vec3(.472,.686,.771),vec3(.092)+1.75*tint*tint,sgNight);
    float aerial=1.-exp(-pow(length(eye)*sgHaze,2.));
    mist=mix(light,sgAir,aerial);
    ribbon=vec4(position.x,f,travel,q);
  }
`

const fragmentShader=`
  ${atmosphereFields}
  uniform sampler2D grit;
  varying vec4 ribbon;
  varying vec3 mist;
  void main(){
    vec2 uv=vec2(ribbon.x*.25+ribbon.w,ribbon.z-sgTime);
    float froth=texture2D(grit,uv*vec2(1.181,3.921)).r-.5;
    float scatter=texture2D(grit,uv*vec2(3.493,1.474)).b-.5;
    float density=.826+2.73*froth+1.287*scatter;
    float filament=1.-smoothstep(.1,1.,abs(ribbon.x)+.384*froth);
    float core=filament*filament;
    float fade=1.-smoothstep(.644,1.,ribbon.y);
    float weight=clamp(.71*density*(.39+.61*fade)*filament,0.,.867);
    if(weight<.017)discard;
    vec3 light=(.437+.701*core)*mist+vec3(.114,.154,.214)*density*core;
    gl_FragColor=vec4(light,weight);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const cache=new WeakMap()
function material(u){
  if(cache.has(u))return cache.get(u)
  const mat=new ShaderMaterial({
    vertexShader,fragmentShader,side:DoubleSide,transparent:true,depthWrite:false,
    uniforms:{...u,grit:{value:plate('rock')},pressure:{value:0}}
  })
  mat.forceSinglePass=true
  cache.set(u,mat)
  return mat
}

// Share a vertical strip across all water jets in the tile. Suppress the
// draw outside show hours, leaving the metal nozzles and water in place.
export function sprays(root,batch,u){
  const n=batch.level===2?14:batch.level>0?8:4
  const pts=[],index=[]
  for(let i=0;i<=n;i++){
    pts.push(-1,i/n,0,1,i/n,0)
    const j=2*i
    if(i)index.push(j-2,j-1,j,j,j-1,j+1)
  }
  const {origins,streams}=batch
  const g=new InstancedBufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',new Float32BufferAttribute(pts,3))
  g.setAttribute('source',new InstancedBufferAttribute(Float32Array.from(origins),3))
  g.setAttribute('head',new InstancedBufferAttribute(Float32Array.from(streams),4))
  const bounds=new Box3().setFromBufferAttribute(g.attributes.source)
  bounds.min.x-=8
  bounds.min.z-=8
  bounds.max.x+=8
  bounds.max.z+=8
  bounds.max.y+=35
  g.boundingSphere=bounds.getBoundingSphere(new Sphere())
  const mesh=new Mesh(g,material(u))
  mesh.name='Great Wild Goose Pagoda water jets'
  mesh.raycast=()=>{}
  mesh.onBeforeRender=()=>{
    const pump=pressure(u.sgHour.value,u.sgRain.value)
    mesh.material.uniforms.pressure.value=pump
    g.instanceCount=pump>0?origins.length/3:0
  }
  root.add(mesh)
}
