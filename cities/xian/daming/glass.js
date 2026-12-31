import {studyGlass} from './study.js'
import * as T from 'three'
import {Masonry} from '../heritage/mesh.js'
import {M} from './finishes.js'

const sides=[-1,1]
const materials=new WeakMap()
function glazing(u,museum,study){
  if(materials.has(u))return materials.get(u)
  const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide,transparent:true,depthWrite:false})
  mat.forceSinglePass=true
  mat.customProgramCacheKey=()=> 'xian_daming_glass'
  mat.onBeforeCompile=s=>{
    const {sgAir,sgZenith,sgNight,sgLightDir,sgSunTint}=u
    Object.assign(s.uniforms,{sgAir,sgZenith,sgNight,sgLightDir,sgSunTint})
    s.uniforms.studyOrigin={value:new T.Vector3(study.x,study.y,study.z)}
    s.uniforms.caseOrigin={value:new T.Vector3(museum.x,museum.y,museum.z)}
    s.vertexShader='varying vec3 casePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      casePoint=position;
    `)
    s.fragmentShader=`
      varying vec3 casePoint;
      uniform vec3 caseOrigin,studyOrigin;
      uniform vec3 sgAir,sgZenith,sgLightDir,sgSunTint;
      uniform float sgNight;
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 viewDir=normalize(vViewPosition);
      vec3 direction=inverseTransformDirection(reflect(-viewDir,normal),viewMatrix);
      float grazing=pow(clamp(1.-dot(viewDir,normal),0.,1.),4.);
      vec3 sky=mix(sgAir,sgZenith,smoothstep(.02,.85,direction.y));
      vec3 reflected=mix(vec3(.07,.077,.068)*(1.-sgNight),sky,smoothstep(-.25,.09,direction.y));
      float glint=pow(max(0.,dot(direction,sgLightDir)),127.)*(1.-sgNight);
      outgoingLight=.056*outgoingLight+.61*reflected+sgSunTint*.73*glint;
      diffuseColor.a=.125+.46*grazing+.206*glint;
      vec3 room=casePoint-caseOrigin;
      vec3 galleryPoint=casePoint-studyOrigin;
      bool caseGlass=abs(galleryPoint.x)<15.26&&abs(galleryPoint.z)<10.37&&galleryPoint.y<3.79;
      if(caseGlass||(room.y<4.1&&abs(room.x)<14.&&room.z< -5.&&room.z> -37.)){
        float lamps=smoothstep(.989,1.,cos(direction.x*24.)*cos(direction.y*19.));
        outgoingLight=vec3(.076,.07,.064)+vec3(1.,.87,.68)*lamps*max(0.,direction.y);
        diffuseColor.a=.068+.21*grazing;
      }
      #include <opaque_fragment>
    `)
  }
  materials.set(u,mat)
  return mat
}

function panes(f,s){
  if(s.kind==='study')return studyGlass(f,s)
  if(s.kind==='rail'){
    f.quad(M.glass,[-s.w,.11,0],[s.w,.11+s.rise,0],[s.w,1.02+s.rise,0],[-s.w,1.02,0])
  }else if(s.kind==='viewer'){
    f.wall(-s.opening,s.sill+s.bevel,s.opening,s.head,-s.d+.025,M.glass)
  }else if(s.kind==='cabinet'){
    const {w,d,height,work}=s
    const bottom=work==='court'||work==='settlement'||work==='park'?.72:.83
    f.wall(-w,bottom,w,height,d,M.glass)
    if(work==='court'||work==='settlement'||work==='park'){
      f.wall(w,bottom,-w,height,-d,M.glass)
      f.floor(-w,-d,w,d,height,M.glass)
      for(const x of [-w,w])f.quad(M.glass,[x,bottom,-d],[x,bottom,d],[x,height,d],[x,height,-d])
    }
  }else if(s.kind==='gallery'){
    f.floor(-s.skylight,-2.43,s.skylight,2.43,4.401,M.glass)
    for(const k of sides)for(const j of sides){
      f.wall(k*2.4,.87,k*s.w,3.07,j*(s.d-.21),M.glass)
    }
  }else{
    for(const [x,z,h] of s.cases){
      for(const k of sides){
        f.wall(x-2.14,h+1.02,x+2.14,h+1.61,z+k*.55,M.glass)
        const u=x+k*2.14
        f.quad(M.glass,[u,h+1.02,z-.55],[u,h+1.02,z+.55],[u,h+1.61,z+.55],[u,h+1.61,z-.55])
      }
    }
    for(const {side,end} of s.wings){
      const x=(end-.77)*side
      const pane=(l,r,y,h)=>f.quad(M.glass,[x,y,l],[x,y,r],[x,h,r],[x,h,l])
      for(const k of sides)pane(2.46*k,3.96*k,.21,3.54)
      pane(-3.96,3.96,3.54,5.26)
    }
  }
}

// Blend after the solids so the ground, cases, windows and distant mounds
// remain visible through the pane. One transparent batch per affected tile.
export function drawGlass(root,sites,level,u,museum,study){
  let batch
  for(const s of sites){
    if(s.kind==='cabinet'&&(s.work==='plans'||s.work==='street'))continue
    if(s.kind!=='cabinet'&&s.kind!=='viewer'&&s.kind!=='study'&&s.kind!=='gallery'&&s.kind!=='gate'&&s.finish!=='display')continue
    batch??=new Masonry(level)
    panes(batch.facade(s),s)
  }
  if(!batch)return
  const mesh=batch.mesh(glazing(u,museum,study))
  mesh.name='Daming exhibition glass'
  mesh.castShadow=mesh.receiveShadow=false
  root.add(mesh)
}
