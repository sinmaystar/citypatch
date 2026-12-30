import * as T from 'three'
import {aroma} from '../../../src/models/structures/cook.js'

const edge=0xbcc0bd,seal=0x596061

// A folded steel frame carries a glass hood. Leave the rear open for
// serving and vent the right-hand side over the bamboo steamers.
export function cabinet(root,body,id){
  const glass=new T.MeshPhongMaterial({color:0xb4ccd4,specular:0xe7f2fe,shininess:55,
    transparent:true,opacity:.073,depthWrite:false,side:T.DoubleSide})
  glass.forceSinglePass=true
  glass.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
      diffuseColor.a+=.181*grazing*grazing;
      vec3 window=reflect(-normalize(vViewPosition),normal);
      float strip=smoothstep(.805,.951,abs(window.x+.31*window.y));
      outgoingLight+=vec3(.77,.81,.834)*(.32+strip);
      #include <opaque_fragment>`)
  }
  const panels=new T.Group()
  root.add(panels)
  function pane(w,h,x,y,z,top){
    const p=new T.Mesh(new T.PlaneGeometry(w,h),glass)
    p.name='Counter / glass'
    p.position.set(x,y,z)
    if(top)p.rotation.x=-Math.PI/2
    panels.add(p)
  }
  for(const x of [-.772,.772]){
    const vent=x>0&&id!=='qujiang'
    const depth=vent?.112:.334,z=-.851+depth*.5
    for(const end of [x-.369,x+.369]){
      body.box(edge,end,1.123,-.851,.017,.382,.017)
      body.box(edge,end,1.316,z,.015,.013,depth+.011)
    }
    for(const end of [-.851,-.851+depth]){
      body.box(edge,x,1.316,end,.755,.015,.014)
      body.box(seal,x,1.324,end,.722,.002,.004)
    }
    body.box(seal,x,.937,-.851,.744,.012,.013)
    pane(.735,.38,x,1.124,-.851,false)
    pane(.736,depth,x,1.317,z,true)
  }
  if(id!=='xiaozhai')return
  const pot=new T.Group()
  pot.position.set(.846,1.134,-.472)
  pot.scale.set(1.24,1.39,1.12)
  root.add(pot)
  const heat=aroma(pot,{steady:true})
  return (t,visible)=>{
    pot.visible=visible
    if(visible)heat(t,1)
  }
}

// Abrasion follows the roll direction of the worktop. Fade sub-pixel
// scratches before they can crawl when walking past the cart.
export const steelTop=`
  if(abs(stallPos.y-.9295)<.0003&&stallPos.z<-.05){
    vec2 point=stallPos.xz;
    vec2 centre=point-vec2(.12,-.42);
    float foot=min(length(centre),length(centre+vec2(.347,0.)));
    float vessel=smoothstep(.03,.104,foot);
    float bottle=min(length(point-vec2(.248,-.343)),length(point-vec2(.349,-.343)));
    float squeeze=smoothstep(.022,.068,bottle);
    float scratch=sin(2351.*point.y+6.*sin(point.x*3.5));
    scratch*=.5+.5*sin(256.*point.y+point.x*19.1);
    scratch*=1.-smoothstep(.00082,.0044,fwidth(point.y));
    float mark=.58+.35*sin(8.61*point.x+1.42*cos(8.*point.y));
    float wear=.331+.115*mark+.073*grain+.071*scratch;
    float shade=.32+.68*vessel*squeeze;
    diffuseColor.rgb=vec3(.706,.764,.79)*wear*shade;
    float band=sin(18.42*point.x+3.25*sin(4.36*point.y));
    totalEmissiveRadiance+=shade*vec3(.058,.064,.072)*(.59+.44*band);
  }`
