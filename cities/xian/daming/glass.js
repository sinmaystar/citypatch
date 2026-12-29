import * as T from 'three'
import {Masonry} from '../heritage/mesh.js'
import {M} from './finishes.js'

const sides=[-1,1]
const materials=new WeakMap()
function glazing(u){
  if(materials.has(u))return materials.get(u)
  const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide,transparent:true,depthWrite:false})
  mat.forceSinglePass=true
  mat.customProgramCacheKey=()=> 'xian_daming_glass'
  mat.onBeforeCompile=s=>{
    const {sgAir,sgZenith,sgNight,sgLightDir,sgSunTint}=u
    Object.assign(s.uniforms,{sgAir,sgZenith,sgNight,sgLightDir,sgSunTint})
    s.fragmentShader=`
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
      #include <opaque_fragment>
    `)
  }
  materials.set(u,mat)
  return mat
}

function panes(f,s){
  if(s.kind==='viewer'){
    f.wall(-s.opening,.64,s.opening,2.79,-.014,M.glass)
  }else if(s.kind==='gallery'){
    f.floor(-s.skylight,-2.43,s.skylight,2.43,4.401,M.glass)
    for(const k of sides)for(const j of sides){
      f.wall(k*2.4,.87,k*s.w,3.07,j*(s.d-.21),M.glass)
    }
  }else{
    for(const [x,z] of s.cases){
      for(const k of sides){
        f.wall(x-2.14,1.02,x+2.14,1.61,z+k*.55,M.glass)
        const u=x+k*2.14
        f.quad(M.glass,[u,1.02,z-.55],[u,1.02,z+.55],[u,1.61,z+.55],[u,1.61,z-.55])
      }
    }
    for(const k of sides){
      const x=53.75*k
      f.wall(x-4.21,3.98,x+4.21,6.23,-10,M.glass)
      for(const j of sides)f.wall(x+2.64*j,0,x+4.18*j,3.71,-10,M.glass)
    }
  }
}

// Blend after the solids so the ground, cases, windows and distant mounds
// remain visible through the pane. One transparent batch per affected tile.
export function drawGlass(root,sites,level,u){
  let batch
  for(const s of sites){
    if(s.kind!=='viewer'&&s.kind!=='gallery'&&s.kind!=='gate')continue
    batch??=new Masonry(level)
    panes(batch.facade(s),s)
  }
  if(!batch)return
  const mesh=batch.mesh(glazing(u))
  mesh.name='Daming exhibition glass'
  mesh.castShadow=mesh.receiveShadow=false
  root.add(mesh)
}
