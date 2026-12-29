import * as T from 'three'
import {walkMesh} from '../../../src/models/people/model.js'
import {skinFrame} from '../../../src/models/people/arms.js'
import {random} from '../../../src/engine/sampling.js'
import {pose} from './pose.js'
import {groundContact} from './contact.js'

const {sin,cos,min,hypot}=Math
const {smoothstep}=T.MathUtils
const color=new T.Color(),transform=new T.Object3D()
const skin=[0xf0bd92,0xe2b58a,0xc28b69,0xecbaa2,0xf0c399,0xd59677,0xd4a187]
const hair=[0x191615,0x241d1b,0x191715,0x2e2421,0x34201b,0x18181b,0x514138,0x171414]
const shirts=[0x25334c,0xbde1ef,0xe8e4da,0xfaf6f0,0x546472,0x24252d,0xb64039,0x1a282e,
  0x7e988d,0x355474,0xddd4c8,0xdba495,0x80b6bb,0xf7f6f1,0x73747a,0x423950,0x638f7e,0xcca05d]
const trousers=[0x26242a,0x273647,0x153047,0x577795,0x343940,0x8e8277,0x1b1b1c,0xd8ceba]
const shoes=[0x23242a,0xe6e1db,0xf4f3ee,0x433027,0x5a6267]
const accents=[0xdc3643,0x365779,0xf2c045,0x3c8e7a,0xe6a98e,0x7a3727]
export function figure(style,seed){
  const rand=random(seed)
  const fitted=[1,3,8,11,16,22].includes(style)
  const rhythm=rand()*6.28
  const height=(fitted?.892:.942)+.104*rand(),width=height*(.919+.213*rand())
  return {style,seed,fitted,rhythm,width,height}
}

function dress({style,seed,role}){
  const rand=random(seed^17938),pick=list=>list[Math.floor(list.length*rand())]
  const courier=role==='courier',trader=role==='vendor'
  const palette=new Float32Array(32)
  const jacket=courier?pick([0xffc321,0x1793ce]):trader?0xf4eee0:pick(shirts)
  const colors=[0xffffff,pick(skin),rand()<.072?0x6a6866:pick(hair),jacket,pick(trousers),pick(shoes),
    trader?0xf9f0ea:pick(trousers),courier?jacket:trader?pick([0x204941,0x883723,0x623629]):pick(accents)]
  for(let i=0;i<8;i++)color.set(colors[i]).toArray(palette,4*i)
  palette[7]=2*rand()-1
  palette[11]=2*rand()-1
  palette[19]=+trader
  return {...figure(style,seed),palette,step:{},feet:[{side:-1},{side:1}]}
}

// Each row holds fourteen joint matrices followed by eight garment colours.
// The alpha channels carry per-person face controls and the near-camera fade.
const rig=`
uniform highp sampler2D xaBones;
attribute float rigRow,swatch;
attribute vec2 jointID;
attribute vec4 link;
#ifdef DISTRICT_PORTRAIT
  attribute vec2 comb;
#endif
vec4 palette(int id){return texelFetch(xaBones,ivec2(56+id,int(rigRow)),0);}
mat4 jointAt(float id){
  ivec2 ij=ivec2(4*int(id),int(rigRow));
  return mat4(texelFetch(xaBones,ij,0),texelFetch(xaBones,ij+ivec2(1,0),0),
    texelFetch(xaBones,ij+ivec2(2,0),0),texelFetch(xaBones,ij+ivec2(3,0),0));
}
${skinFrame}
`
const expression=`
#ifdef DISTRICT_PORTRAIT
  if(jointID.x==1.){
    float width=palette(1).a;
    float shape=palette(2).a;
    float lower=smoothstep(.008,.095,-position.y);
    transformed.x*=1.+width*(.034+.089*lower);
    transformed.y*=1.+shape*.041;
    if(comb.x< -2.11&&comb.x> -3.14)vColor.rgb*=palette(2).rgb;
    if(swatch==1.){
      float cheek=smoothstep(.042,.075,-position.z)*(1.-smoothstep(.013,.048,abs(position.y+.043)));
      vColor.rgb*=vec3(.91,.824,.79)+cheek*vec3(.09,-.049,-.013);
    }
    if(comb.x==-1.){
      vec2 iris=position.xy-vec2(comb.y+.0013*shape,-.0009);
      float r=length(iris);
      vColor.rgb*=mix(vec3(.065,.033,.022),vec3(.666,.596,.535),smoothstep(.004,.0062,r));
      vColor.rgb*=.29+.71*smoothstep(.001,.0036,r);
      vColor.rgb+=.35*(1.-smoothstep(.0007,.002,length(iris-vec2(.0015,.0026))));
    }
    if(comb.x< -1.5&&comb.x>=-2.01){
      float blink=palette(0).a*(1.-smoothstep(.002,.011,abs(position.y)));
      transformed.y=mix(transformed.y,-.0012,blink);
      transformed.z-=.0012*blink;
    }
    float mouth=smoothstep(.063,.081,-position.y)*smoothstep(.054,.091,-position.z);
    transformed.y-=mouth*.006*palette(3).a;
    if(swatch==2.)vColor.rgb*=1.+.18*sin(356.*comb.x+13.*comb.y);
  }
#endif
`

function fabric(texture,u,layer,detail,shadow){
  const material=shadow?new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}):
    new T.MeshPhongMaterial({vertexColors:true,specular:0x100e0b,shininess:18})
  if(detail)material.defines={DISTRICT_PORTRAIT:1}
  material.onBeforeCompile=shader=>{
    shader.uniforms.xaBones={value:texture}
    shader.uniforms.xaLight={value:layer===5?.51:0}
    shader.uniforms.xaNight=u?.sgNight??{value:0}
    const tint=shadow?'':`
      vColor.rgb*=palette(int(swatch)).rgb;
      xaOpacity=palette(7).a;
      xaApron=palette(4).a;
      ${expression}
    `
    shader.vertexShader=rig+'varying float xaOpacity,xaApron;\n'+shader.vertexShader
      .replace('void main() {','void main() { mat4 bone=skinFrame();')
      .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=mat3(bone)*objectNormal;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        ${tint}
        transformed=(bone*vec4(transformed,1.)).xyz;`)
    if(!shadow)shader.fragmentShader='varying float xaOpacity,xaApron; uniform float xaNight,xaLight;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        if(xaOpacity<1.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>xaOpacity)discard;
        totalEmissiveRadiance+=diffuseColor.rgb*(xaLight+xaNight*(vec3(.24,.17,.12)+xaApron*vec3(.54,.37,.236)));`)
  }
  return material
}

function outfit(scene,limit,style,middle,pole,layer,cloth,shadow){
  const pattern=walkMesh(style,middle,pole)
  const geometry=new T.BufferGeometry()
  geometry.setIndex(pattern.index)
  for(const [key,attribute] of Object.entries(pattern.attributes))geometry.setAttribute(key,attribute)
  geometry.setAttribute('rigRow',new T.InstancedBufferAttribute(new Float32Array(limit),1))
  const body=new T.InstancedMesh(geometry,cloth,limit)
  body.name='Residents / '+style
  body.customDepthMaterial=shadow
  body.instanceMatrix.setUsage(T.DynamicDrawUsage)
  body.frustumCulled=false
  body.layers.set(layer)
  body.castShadow=style!==5&&layer===0
  body.receiveShadow=layer===0
  body.count=0
  scene.add(body)
  return body
}

// Standing and seated rail passengers share this renderer with the street.
// A separate batch owns each scene layer, its texture and its draw limit.
export function crowdBatch(scene,limit,u,layer=0){
  const batches=new Map(),states=new WeakMap()
  const contact=layer===0?groundContact(scene,limit):null
  const rows=new Float32Array(limit*256)
  const texture=new T.DataTexture(rows,64,limit,T.RGBAFormat,T.FloatType)
  const clothes=[false,true].map(detail=>[fabric(texture,u,layer,detail,false),fabric(texture,u,layer,detail,true)])
  function draw(actors,t,eye){
    contact?.start()
    for(const mesh of batches.values())mesh.count=0
    const count=min(actors.length,limit)
    for(let i=0;i<count;i++){
      const actor=actors[i]
      let state=states.get(actor)
      if(!state||actor.seed!==state.seed||actor.style!==state.style){
        state=dress(actor)
        states.set(actor,state)
      }
      const {x,y,z,yaw,seed,chatUntil}=actor
      const {height,width,rhythm,palette}=state
      const distance=hypot(eye.x-x,eye.z-z,eye.y-y-1)
      const detail=actor.style!==5&&distance<(layer===5?3.4:u?.compact?.value?4.7:8.4)
      const style=distance>31?5:actor.style
      const pole=detail&&!!(actor.umbrella||actor.grip)
      const key=style+(detail?0:32)+(pole?64:0)
      let mesh=batches.get(key)
      if(!mesh){
        mesh=outfit(scene,limit,style,!detail,pole,layer,...clothes[+detail])
        batches.set(key,mesh)
      }
      transform.position.set(x,y,z)
      transform.rotation.set(actor.pitch??0,-yaw,actor.bank??0,'YXZ')
      transform.scale.set(width,height,width)
      transform.updateMatrix()
      const index=mesh.count++
      mesh.setMatrixAt(index,transform.matrix)
      mesh.geometry.attributes.rigRow.setX(index,i)
      pose(actor,state,t,rows,i*256)
      contact?.shadePerson(actor,state,distance)
      palette[3]=1-smoothstep(Math.abs((t*(.237+.04*sin(seed))+rhythm)%1-.5),.001,.023)
      palette[15]=chatUntil>t?.36+.24*sin(20*t+rhythm)+.17*cos(27*t):0
      palette[31]=actor.opacity??1
      rows.set(palette,i*256+224)
    }
    contact?.finish()
    if(count)texture.needsUpdate=true
    for(const mesh of batches.values()){
      mesh.visible=!!mesh.count
      if(mesh.visible){
        mesh.geometry.attributes.rigRow.needsUpdate=true
        mesh.instanceMatrix.needsUpdate=true
      }
    }
  }
  function dispose(){
    contact?.dispose()
    for(const mesh of batches.values()){
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mesh.dispose()
    }
    for(const m of clothes.flat())m.dispose()
    texture.dispose()
    batches.clear()
  }
  return {draw,dispose}
}
