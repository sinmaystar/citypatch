import {architecturalDepth} from './caster.js'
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
    o.customDepthMaterial??=architecturalDepth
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

  // At a long focal length a single step in 24-bit depth can span a
  // substantial fraction of a screen pixel. Estimate a slope over
  // several pixels on the same surface, falling back at silhouettes.
  vec3 receiver(vec3 normal,float z){
    float ratio=z*focal/(16777216.*clip.x);
    if(ratio<.058)return normal;
    float stride=clamp(floor(14.*ratio+.5),2.,5.);
    vec2 stepUV=vec2(stride)/dims;
    vec3 p=beam(coord)*z;
    vec3 l=p-viewPoint(coord-vec2(stepUV.x,0.)),r=viewPoint(coord+vec2(stepUV.x,0.))-p;
    vec3 b=p-viewPoint(coord-vec2(0.,stepUV.y)),t=viewPoint(coord+vec2(0.,stepUV.y))-p;
    float edge=2.*stride*z/focal;
    vec3 h=abs(l.z-r.z)<edge?l+r:(abs(l.z)<abs(r.z)?l:r);
    vec3 v=abs(b.z-t.z)<edge?b+t:(abs(b.z)<abs(t.z)?b:t);
    vec3 slope=cross(h,v);
    float area=dot(slope,slope);
    if(area<1.e-24)return normal;
    vec3 face=mat3(world)*slope*inversesqrt(area);
    return mix(normal,face,smoothstep(.058,.153,ratio));
  }

  float outline(vec3 p,vec3 normal,float z){
    if(xaShadowStep<=0.)return 0.;
    vec2 nearMap=abs((xaClose*vec4(p,1.)).xy-.5);
    float fade=smoothstep(.369,.498,max(nearMap.x,nearMap.y));
    vec3 uvw=(xaProjectionMatrix*vec4(p,1.)).xyz*.5+.5;
    vec2 edge=abs(uvw.xy-.5);
    fade*=1.-smoothstep(.362,.497,max(edge.x,edge.y));
    if(fade<.006)return 0.;
    normal=receiver(normal,z);
    float facing=clamp(dot(normal,sgLightDir),0.,1.);
    float bias=.119+xaShadowStep*(.52+.53*(1.-facing));
    vec2 grid=vec2(textureSize(xaShadowField,0));
    vec2 q=uvw.xy*grid-.5;
    vec2 f=fract(q);
    vec2 a=(floor(q)+.5)/grid,b=a+1./grid;
    vec4 taps=vec4(texture2D(xaShadowField,a).r,texture2D(xaShadowField,vec2(b.x,a.y)).r,
      texture2D(xaShadowField,vec2(a.x,b.y)).r,texture2D(xaShadowField,b).r);
    // Compare the four texels to the receiving plane at their own
    // centres. A single depth produces checkerboarding on oblique
    // masonry, where adjacent texels can differ by several metres.
    vec3 n=mat3(xaProjectionMatrix)*normal;
    vec2 lateral=n.xy*grid*(.5*xaShadowStep);
    float along=-n.z*(.5*${span}.);
    vec2 change=lateral*(xaShadowStep*sign(along)/max(.112,abs(along)));
    vec4 plane=vec4(0.,change.x,change.y,change.x+change.y)-dot(change,f);
    vec4 delta=(uvw.z-taps)*${span}.+plane;
    vec4 mask=smoothstep(vec4(bias),vec4(bias+.412+.728*xaShadowStep),delta);
    float shade=mix(mix(mask.r,mask.g,f.x),mix(mask.b,mask.a,f.x),f.y);
    return shade*fade*smoothstep(.024,.23,facing);
  }

  vec3 districtLight(vec3 color,float z){
    vec3 p=world[3].xyz+mat3(world)*beam(coord)*z;
    vec3 n=surfaceFace(p);
    float range=1.-smoothstep(1720.,4250.,z);
    if(range<.001)return color;
    float l=dot(color,vec3(.21,.72,.07));
    float weight=sgDay*sgDirect*range*outline(p,n,z)*(1.-smoothstep(.685,1.458,l));
    return color*(1.-vec3(.658,.577,.426)*weight);
  }
`
