import {faceDirection} from './face.js'
import * as T from 'three'

// An orthographic depth pass for fixed architecture beyond the player's
// detailed shadow. Singapore uses the same two scales over its waterfront.
// The camera here follows ground height all the way to the Qinling.
const layer=27,span=4999
export function castDistrict(root){
  root.traverse(o=>{
    if(!o.castShadow||!o.isMesh||!o.geometry?.attributes.position)return
    const m=o.material
    if(m.transparent||m.alphaTest||m.isShaderMaterial||o.isSkinnedMesh)return
    o.layers.enable(layer)
    root.userData.districtCaster=true
  })
  return root.userData.districtCaster
}

export function districtShadow(renderer,u,software,touch){
  const size=software||touch?1536:3072
  const camera=new T.OrthographicCamera(-1,1,1,-1,1,span+1)
  camera.layers.set(layer)
  const depth=new T.DepthTexture(size,size,T.UnsignedIntType)
  const buffer=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:depth})
  const matte=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
  const matrix=new T.Matrix4(),pixel={value:0}
  u.xaProjectionMatrix={value:matrix}
  u.xaShadowField={value:depth}
  u.xaShadowStep=pixel
  const axis=new T.Vector3(),vertical=new T.Vector3(),previous=new T.Vector3()
  const follow=new T.Vector3(),target=new T.Vector3()
  let radius=0,version=0
  return function update(scene,eye){
    pixel.value=0
    if(u.sgDirect.value*u.sgDay.value<.024)return
    const district=scene.children.find(c=>c.userData.litDistrict)
    if(!district?.visible)return
    const high=u.xaHeightAGL.value
    const r=high>451||(radius>1000&&high>343)?2080:software?364:578
    const d=u.sgLightDir.value
    const {x,y,z}=eye.position
    const grade=y-high
    const motion=Math.max(Math.abs(x-follow.x),Math.abs(z-follow.z),Math.abs(grade-follow.y))
    const stamp=district.userData.shadowVersion
    const res=2*r/size
    pixel.value=res
    if(radius===r&&motion<r*.236&&stamp===version&&previous.dot(d)>.9999984)return
    const origin=camera.position.set(x,grade,z)
    axis.set(0,1,0).cross(d).normalize()
    vertical.copy(d).cross(axis).normalize()
    for(const v of [axis,vertical]){
      const s=origin.dot(v)
      origin.addScaledVector(v,Math.round(s/res)*res-s)
    }
    target.copy(origin)
    origin.addScaledVector(d,span*.5)
    camera.lookAt(target)
    camera.updateMatrixWorld(true)
    Object.assign(camera,{left:-r,right:r,top:r,bottom:-r})
    camera.updateProjectionMatrix()
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const {shadowMap}=renderer
    const {autoUpdate,needsUpdate}=shadowMap
    const {overrideMaterial,background}=scene
    const saved=renderer.getRenderTarget()
    try{
      shadowMap.autoUpdate=shadowMap.needsUpdate=false
      scene.overrideMaterial=matte
      scene.background=null
      renderer.setRenderTarget(buffer)
      renderer.render(scene,camera)
      previous.copy(d)
      follow.set(x,grade,z)
      radius=r
      version=stamp
    }finally{
      renderer.setRenderTarget(saved)
      Object.assign(scene,{overrideMaterial,background})
      Object.assign(shadowMap,{autoUpdate,needsUpdate})
    }
  }
}

export const relief=`
  ${faceDirection}
  uniform mat4 xaProjectionMatrix,xaClose;
  uniform sampler2D xaShadowField;
  uniform float xaShadowStep;

  float outline(vec3 p,vec3 normal){
    if(xaShadowStep<=0.)return 0.;
    vec2 nearMap=abs((xaClose*vec4(p,1.)).xy-.5);
    float fade=smoothstep(.369,.498,max(nearMap.x,nearMap.y));
    vec3 uvw=(xaProjectionMatrix*vec4(p,1.)).xyz*.5+.5;
    vec2 edge=abs(uvw.xy-.5);
    fade*=1.-smoothstep(.362,.497,max(edge.x,edge.y));
    if(fade<.006)return 0.;
    float facing=clamp(dot(normal,sgLightDir),0.,1.);
    float bias=.119+xaShadowStep*(.685+1.48*(1.-facing));
    vec2 grid=vec2(textureSize(xaShadowField,0));
    vec2 q=uvw.xy*grid-.5;
    vec2 f=fract(q);
    vec2 a=(floor(q)+.5)/grid,b=a+1./grid;
    vec4 taps=vec4(texture2D(xaShadowField,a).r,texture2D(xaShadowField,vec2(b.x,a.y)).r,
      texture2D(xaShadowField,vec2(a.x,b.y)).r,texture2D(xaShadowField,b).r);
    vec4 mask=smoothstep(vec4(bias),vec4(bias+.412+.728*xaShadowStep),(uvw.z-taps)*${span}.);
    float shade=mix(mix(mask.r,mask.g,f.x),mix(mask.b,mask.a,f.x),f.y);
    return shade*fade*(.163+.837*smoothstep(.0,.266,facing));
  }

  vec3 districtLight(vec3 color,float z){
    vec3 p=world[3].xyz+mat3(world)*beam(coord)*z;
    vec3 n=surfaceFace(p);
    float range=1.-smoothstep(1720.,4250.,z);
    if(range<.001)return color;
    float l=dot(color,vec3(.21,.72,.07));
    float weight=sgDay*sgDirect*range*outline(p,n)*(1.-smoothstep(.685,1.458,l));
    return color*(1.-vec3(.658,.577,.426)*weight);
  }
`
