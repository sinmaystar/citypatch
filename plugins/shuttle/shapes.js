import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function finishes(){
  function enamel(specular,shininess){
    const m=new T.MeshPhongMaterial({vertexColors:true,specular,shininess})
    m.customProgramCacheKey=()=> 'shuttle-coves'
    // The two ceiling strips stay on at night. Limit their fill to
    // this coach so it does not light the neighbourhood at every turn.
    m.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 coachLocal;\n'+s.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\ncoachLocal=position;')
      s.fragmentShader='varying vec3 coachLocal;\n'+s.fragmentShader.replace(
        '#include <opaque_fragment>',`
          float y=coachLocal.y;
          float z=abs(coachLocal.z);
          float light=.169+.24*smoothstep(.981,1.64,y);
          light+=.238*exp(-5.26*length(vec2(y-3.,z-.61)));
          light*=1.-.59*smoothstep(.69,1.07,z)*(1.-smoothstep(.88,1.97,y));
          // Contact under the benches, at the pan and at the return
          // behind the seats. Preserve the rolling stock's own light.
          float edge=1.-smoothstep(.0,.34,abs(y-1.43));
          float seam=1.-smoothstep(.0,.069,abs(y-1.506));
          float seat=smoothstep(.497,.906,z)*smoothstep(.73,.924,abs(coachLocal.x+.58));
          float join=seat*max(.27*edge,.47*seam);
          float skirt=(1.-smoothstep(1.,1.19,y))*smoothstep(.49,.93,z);
          outgoingLight+=light*diffuseColor.rgb*vec3(.973,.988,1.);
          outgoingLight*=1.-join-.21*skirt;
          #include <opaque_fragment>
        `)
    }
    return m
  }
  return {
    paint:enamel(0x363632,21),metal:enamel(0xadb6bc,93),
    lamp:new T.MeshBasicMaterial({vertexColors:true}),
    window:new T.MeshPhongMaterial({vertexColors:true,specular:0x767e87,shininess:106,
      transparent:true,opacity:.057,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
  }
}

// Batch opaque metal, painted surfaces, lamps and glass separately. All
// parts use the coach axes. A moving leaf has its own batch and transform.
export function batch(root,materials){
  const groups=new Map(),one=new T.Vector3(1,1,1)
  function add(g,colour,m='paint'){
    const shape=g.index?g.toNonIndexed():g
    const n=shape.getAttribute('position').count
    const c=new T.Color(colour),tint=new Float32Array(n*3)
    for(let j=0;j<n;j++)c.toArray(tint,j*3)
    shape.setAttribute('color',new T.BufferAttribute(tint,3))
    if(!groups.has(m))groups.set(m,[])
    groups.get(m).push(shape)
  }
  function box(x,y,z,w,h,d,tone,round=0,m='paint',rz=0,rx=0){
    const g=round?new RoundedBoxGeometry(w,h,d,1,round):new T.BoxGeometry(w,h,d)
    if(rx)g.rotateX(rx)
    if(rz)g.rotateZ(rz)
    add(g.translate(x,y,z),tone,m)
  }
  function tube(colour,r,p,m='metal'){
    const curve=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)))
    add(new T.TubeGeometry(curve,p.length*4,r,9,false),colour,m)
  }
  function bar(a,b,r,colour,m='metal'){
    const axis=new T.Vector3(...b).sub(new T.Vector3(...a))
    const middle=new T.Vector3(...a).add(new T.Vector3(...b)).multiplyScalar(.5)
    const g=new T.CylinderGeometry(r,r,axis.length(),10)
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
    add(g.applyMatrix4(new T.Matrix4().compose(middle,q,one)),colour,m)
  }
  function put(){
    for(const [key,items] of groups){
      const mesh=new T.Mesh(mergeGeometries(items),materials[key])
      mesh.receiveShadow=key!=='lamp'&&key!=='window'
      root.add(mesh)
    }
    groups.clear()
  }
  return {box,tube,bar,put}
}
