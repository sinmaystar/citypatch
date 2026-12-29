import {Box3,DoubleSide,Float32BufferAttribute,InstancedBufferAttribute,InstancedBufferGeometry,
  Mesh,ShaderMaterial,Sphere} from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'

import {axis,first,interval} from './dayan.js'
import {pressure,programme} from './programme.js'

const {sin,cos,PI,abs}=Math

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
  if(index===0||index===8){
    for(const s of [-1,1])for(let j=0;j<18;j++){
      const a=j*PI/9
      one(s*8.074+1.421*cos(a),.921+1.421*sin(a),3.625,-.91*cos(a),-.91*sin(a),1.48*s)
    }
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
  ${programme}
  attribute vec3 source;
  attribute vec4 head;
  uniform float pressure;
  varying vec3 mist;
  varying vec4 ribbon;
  varying float density,vertical;
  void main(){
    float q=head.w;
    float x=(source.x-${axis})/26.325;
    float run=(source.z-${first})/${interval*9};
    bool inlet=run<.111;
    bool rim=abs(x)>.782&&run<1.;
    bool mainPipe=length(head.yz)<.5;
    float f=max(position.y,0.);
    // A nozzle releases a parcel at an earlier pump setting than the
    // one at the foot of the stream. Track its full ascent and fall.
    float travel=.903*sqrt(head.x)*f;
    float clock=sgTime-travel;
    vec4 cue=stages(clock);
    float wave=.5+.5*sin(.69*clock+q);
    float crest=.5+.5*sin(.321*clock+q*.579);
    float surge=.34+.66*mix(wave,crest,mainPipe?.733:.23);
    float rise=mainPipe?1.:rim?.531:.18;
    float fade=inlet?dot(cue,vec4(.073,.235,1.,.041)):1.;
    float gate=dot(cue,vec4(.78+.22*rise,.035,.71+.29*rise,.639+.361*wave));
    gate*=fade;
    if(inlet&&!mainPipe){
      bool arc=head.x>3.77&&abs(head.z)<3.84&&x*sin(.19*clock+1.72)>.048;
      if(arc)gate+=.241*cue.y;
      else gate*=1.-cue.y;
    }
    if(inlet&&mainPipe)gate*=.332;
    if(mainPipe){
      float flank=smoothstep(.07,.583,abs(x));
      gate*=dot(cue,vec4(.102+.811*flank,.89,1.,.135+.216*flank));
    }
    float h=head.x*gate*surge*pressure;
    float span=mainPipe?1.:dot(cue,vec4(.127,1.,.387,.091));
    if(inlet)span=1.;
    vec2 reach=head.yz*sqrt(pressure*surge)*span;
    vec3 p=source+vec3(reach.x*f,4.*f*(1.-f)*h,reach.y*f);
    float fleck=sin(sgTime*8.23+source.x*37.+f*14.142+q);
    float drift=mainPipe?.682:.182;
    p.x+=drift*f*f*(.214*fleck+.592*sin(.361*sgTime+q));
    float height=sqrt(max(.001,h));
    float froth=smoothstep(.15,.689,f);
    float flare=mainPipe?.218:rim?.138:.106;
    float width=.046+height*(.021+flare*froth)+froth*.029*fleck;
    vec3 eye=cameraPosition-p;
    float range=length(eye);
    vec3 tangent=vec3(reach.x,(4.-8.*f)*h,reach.y);
    vec3 axis=cross(mainPipe?vec3(0.,1.,0.):tangent,eye);
    float a=dot(axis,axis);
    axis=a<.0001?vec3(1.,0.,0.):axis*inversesqrt(a);
    p+=axis*(width+min(.154,range*.000421))*position.x;
    vertical=mainPipe?1.:0.;
    if(mainPipe){
      float crown=1.-smoothstep(.037,.317,abs(f-.5));
      p.y+=width*position.x*crown*(.361*fleck+.233*sin(4.*sgTime+q));
    }
    vec3 lamps=electric(stages(sgTime),x,run);
    vec3 light=mix(vec3(.592,.787,.858),lamps,sgNight);
    float aerial=1.-exp(-pow(range*sgHaze,2.));
    mist=mix(light,sgAir,aerial);
    ribbon=vec4(position.x,f,travel,q);
    density=smoothstep(.039,.734,h);
    if(position.y<0.){
      // A second quad in this instance lights the turbulent air and
      // the waterline around the pipe while the pump is operating.
      float size=.178+min(.316,range*.0031);
      vec3 corner=vec3(position.x,position.z,0.)*mat3(viewMatrix);
      p=source+size*corner;
      ribbon=vec4(position.x,position.z,-1.,q);
      mist=mix(vec3(.744,.875,.923),lamps*2.384,sgNight);
      density=mix(.148,.653,sgNight)*pressure;
      if(inlet)density*=.103+.764*cue.z;
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }
`

const fragmentShader=`
  ${atmosphereFields}
  uniform sampler2D grit;
  varying vec4 ribbon;
  varying vec3 mist;
  varying float density,vertical;
  void main(){
    if(ribbon.z<0.){
      float r=dot(ribbon.xy,ribbon.xy);
      float glow=(1.-smoothstep(.13,1.,r))*.0097/(r+.012);
      gl_FragColor=vec4(mist+vec3(.313,.143,.041),glow*density);
    }else{
      vec2 uv=vec2(.057*ribbon.x+ribbon.w,.179*(ribbon.z-sgTime));
      float misting=texture2D(grit,uv).r-.5;
      float bubbles=texture2D(grit,uv*vec2(2.63,1.813)).g-.5;
      float gritLight=texture2D(grit,uv*vec2(.23,.36)).b-.5;
      float spray=1.873*misting+1.391*bubbles+1.713*gritLight;
      float crest=smoothstep(.171,.569,ribbon.y);
      float falling=smoothstep(.491,.879,ribbon.y);
      float flecks=1.-smoothstep(.419,1.,abs(ribbon.x)-.329*spray);
      float body=1.-smoothstep(.051,.79,abs(ribbon.x)+.241*spray);
      float scatter=mix(.856+.47*spray,.596+1.17*spray,crest);
      scatter=mix(scatter,.189+1.881*spray,falling);
      float shaft=mix(.207+.586*body,.152+.416*body,crest);
      // Near the top of a vertical jet a small variation in exit speed
      // spreads the turning points of the droplets over several heights.
      float edge=.077*ribbon.x*ribbon.x;
      float cap=smoothstep(.003,.162,abs(ribbon.y-.5)+.081*spray-edge);
      float weight=density*clamp(shaft*flecks*scatter,0.,.867);
      weight*=mix(1.,cap,vertical);
      vec3 light=(.543+.609*body)*mist;
      light+=vec3(.128,.172,.241)*body*(.773+.38*spray);
      gl_FragColor=vec4(light,weight);
    }
    if(gl_FragColor.a<.014)discard;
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
  const n=batch.level===2?18:batch.level>0?10:6
  const pts=[],index=[]
  for(let i=0;i<=n;i++){
    pts.push(-1,i/n,0,1,i/n,0)
    const j=2*i
    if(i)index.push(j-2,j-1,j,j,j-1,j+1)
  }
  const k=pts.length/3
  pts.push(-1,-1,-1,1,-1,-1,-1,-1,1,1,-1,1)
  index.push(k,k+1,k+2,k+2,k+1,k+3)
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
