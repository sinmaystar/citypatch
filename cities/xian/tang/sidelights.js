import {AdditiveBlending,Box3,DoubleSide,Float32BufferAttribute,InstancedBufferAttribute,
  InstancedBufferGeometry,Mesh,ShaderMaterial,Sphere} from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {pressure,programme} from './programme.js'

export function movingHead(g,x,y,z,across,side=0){
  const {site,c,s}=g.frame
  const lights=g.batch.heads??={points:[],angles:[]}
  lights.points.push(site.x+c*x-s*z,site.y+y,site.z+s*x+c*z)
  lights.angles.push(across,side)
}

const vertexShader=`
  ${atmosphereFields}
  ${programme}
  attribute vec3 pivot;
  attribute vec2 angles;
  varying vec2 stroke;
  varying vec3 colour;
  varying float intensity;
  void main(){
    float u=angles.x,side=angles.y;
    vec4 cue=stages(sgTime);
    float wave=sin(.387*sgTime+side*1.839+u*.684);
    float yaw=u*(1.047+.161*sin(.316*sgTime)-.587*cue.w);
    yaw+=cue.w*sign(u)*.158;
    vec3 bearing=vec3(sin(yaw),cos(yaw),-.285-.09*wave);
    colour=mix(vec3(.283,.571,1.241),vec3(.666,.978,.036),cue.y);
    float gain=dot(cue,vec4(.007,1.,.277,1.35));
    if(side!=0.){
      yaw=-side*.437+u*.611+.242*wave;
      bearing=vec3(sin(yaw),cos(yaw),u*.296-.158);
      gain=dot(cue,vec4(.041,.002,1.,.003));
      colour=vec3(.314,.774,1.);
    }
    float f=position.y;
    vec3 p=pivot+136.*f*bearing;
    vec3 eye=cameraPosition-p;
    float range=length(eye);
    vec3 width=cross(bearing,eye);
    float width2=dot(width,width);
    width=width2>.0001?width*inversesqrt(width2):vec3(1.,0.,0.);
    float radius=(.11+2.538*f)*(1.+.121*cue.y-.47*cue.z);
    p+=position.x*width*radius;
    stroke=position.xy;
    intensity=gain*sgNight*(.315+.154*sgRain)*(1.-.7*cue.z*smoothstep(.09,.241,f))*exp(-sgHaze*range);
    if(f<0.){
      p=pivot+vec3(position.x,position.z,0.)*mat3(viewMatrix)*2.719;
      stroke=vec2(2.+position.x,position.z);
      intensity=gain*sgNight*1.711;
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`

const fragmentShader=`
  varying vec2 stroke;
  varying vec3 colour;
  varying float intensity;
  void main(){
    float x=stroke.x,t=stroke.y;
    float level=0.;
    if(x>1.){
      vec2 u=vec2(x-2.,t);
      float r=dot(u,u);
      level=.012/(.003+r)*(1.-smoothstep(.13,1.,r));
    }else{
      float profile=.313*exp(-12.*x*x)+.628*exp(-3.47*x*x);
      level=profile*(1.-smoothstep(.32,.998,t))/(1.+t*5.79);
    }
    gl_FragColor=vec4(colour,level*intensity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const cache=new WeakMap()
function fixture(u){
  if(!cache.has(u))cache.set(u,new ShaderMaterial({
    vertexShader,fragmentShader,uniforms:u,side:DoubleSide,forceSinglePass:true,
    transparent:true,blending:AdditiveBlending,depthWrite:false
  }))
  return cache.get(u)
}

export function sidelights(root,{points,angles},u){
  const g=new InstancedBufferGeometry()
  const verts=[-1,-1,-1,1,-1,-1,-1,-1,1,1,-1,1]
  const indices=[0,1,2,2,1,3]
  for(let j=0;j<=6;j++){
    const k=4+j*2
    verts.push(-1,j/6,0,1,j/6,0)
    if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
  }
  g.setIndex(indices)
  g.setAttribute('position',new Float32BufferAttribute(verts,3))
  g.setAttribute('pivot',new InstancedBufferAttribute(Float32Array.from(points),3))
  g.setAttribute('angles',new InstancedBufferAttribute(Float32Array.from(angles),2))
  const bounds=new Box3().setFromBufferAttribute(g.attributes.pivot)
  bounds.max.y+=139
  bounds.min.x-=139
  bounds.max.x+=139
  bounds.min.z-=52
  bounds.max.z+=32
  g.boundingSphere=bounds.getBoundingSphere(new Sphere())
  const mesh=new Mesh(g,fixture(u))
  mesh.name='Dayan fountain spotlights'
  mesh.raycast=()=>{}
  mesh.onBeforeRender=()=>{
    g.instanceCount=u.sgNight.value>.017&&pressure(u.sgHour.value)>0?points.length/3:0
  }
  root.add(mesh)
}
