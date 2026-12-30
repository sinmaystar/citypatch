import * as T from 'three'
import {Shell} from '../blocks/mesh.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {COURT} from './finishes.js'
import {sculpture} from './t11.js'
import {shopArt,signRow} from './shop-art.js'

const materials=new WeakMap()
const fields=`
  const vec2 t11Lamp=vec2(${sculpture.join(',')});
  varying vec4 ink;
  varying vec2 sheet;
  varying vec3 world, perpendicular;
`

// The glass has two depths. Trace in bay space to the counter and
// the far wall, then to the ceiling, floor or jamb for oblique views.
const shade=`
  vec3 hue=ink.rgb;
  int surface=int(ink.w+.5);
  vec3 n=normalize(perpendicular),eye=world-cameraPosition;
  float distanceAway=length(eye);
  eye/=distanceAway;
  float facing=max(.02,-dot(n,eye));
  vec2 xy=sheet;
  if(surface==${COURT}){
    // Cut stone in half-bond courses, with a darker transverse band.
    vec2 p=world.xz;
    vec2 unit=p/vec2(.795,.394);
    vec2 blur=max(fwidth(unit)*.56,vec2(.001));
    unit.x+=mod(floor(unit.y),2.)*.5;
    vec2 edge=min(fract(unit),1.-fract(unit));
    vec2 line=1.-smoothstep(vec2(.004,.008)-blur,vec2(.004,.008)+blur,edge);
    float focus=1.-smoothstep(.05,.83,max(blur.x,blur.y));
    float joint=max(line.x,line.y)*focus;
    float course=mod(floor(unit.y),12.);
    float strip=step(10.,course);
    if(p.y<3100.)hue=mix(hue,vec3(.81,.77,.68),.63*step(8.,course)*(1.-strip));
    float color=fract(52.983*fract(dot(floor(unit),vec2(.06711,.005837))));
    vec3 grain=texture2D(shopRock,p*.91).rgb-.5;
    float moisture=texture2D(shopRock,p*.068).r;
    float damp=sgWet*smoothstep(.19,.74,moisture+.19);
    hue*=xy.x*(.83+.2*moisture-.15*strip-.53*joint+(.27*color-.123)*focus+.68*grain.r);
    hue*=1.-.27*damp;
    totalEmissiveRadiance+=sgNight*hue*vec3(.79,.54,.34)*xy.y;
    // Project the opposite shop lights across wet paving. The virtual
    // strips end at the court corners, including at glancing incidence.
    vec3 r=reflect(eye,n);
    bool east=r.x>0.;
    float t=(13.65-sign(r.x)*(p.x+5010.28))/max(abs(r.x),.00001);
    vec2 wall=vec2(p.y+t*r.z,t*r.y)+grain.rb*mix(1.62,.71,damp);
    float fade=smoothstep(.0,4.,t)*(1.-smoothstep(36.,62.,t));
    float end=east?2433.625:2388.125;
    fade*=smoothstep(end,end+3.,wall.x)*(1.-smoothstep(2486.,2489.,wall.x));
    fade*=1.-smoothstep(13.,14.,abs(p.x+5010.28));
    float bar=1.-smoothstep(.02,.27,abs(fract((wall.x-end)/4.12)-.5));
    float interior=1.-smoothstep(2.8,5.,wall.y);
    float shop=.63+.21*sin(wall.x*.83)+.13*cos(wall.x*4.3);
    vec3 signLight=mix(vec3(.037,.47,.56)*bar,vec3(.67,.27,.071)*shop,interior);
    fade*=1.-smoothstep(20.,25.,wall.y);
    totalEmissiveRadiance+=sgNight*fade*signLight*(.048+.52*damp)*(1.-joint*.9);
    if(p.y>3100.){
      vec2 delta=p-t11Lamp;
      float radius=length(delta);
      float angle=atan(delta.y,delta.x+.00001);
      float turn=.11*sin(.46*sgTime);
      float cone=pow(.5+.5*cos((angle+turn)*11.+.06*radius),4.);
      float falloff=1.-smoothstep(2.7,12.,radius);
      vec3 wash=vec3(.53,.021,.005)*(.096+.63*cone)*falloff;
      // Project the moving spots past the sculpture and under the gallery.
      vec2 axis=delta-vec2(15.,-.45);
      float carpet=1.-smoothstep(.42,1.,length(axis/vec2(18.,12.)));
      float spot=pow(.5+.5*cos((angle+turn)*56.+.067*radius),8.);
      spot*=pow(.5+.5*cos(3.02*radius-angle*6.),5.);
      float fan=sin(1.61*angle+.84*turn)*4.6+.9;
      vec3 red=mix(vec3(.89,.0,.073),vec3(1.21,.024,.002),smoothstep(.1,2.7,fan));
      wash+=carpet*red*(.54+.46*cos(fan));
      wash+=carpet*vec3(46.,23.,.31)*spot*smoothstep(1.3,3.8,abs(fan));
      // Red stage light dominates the usual amber pools beneath the arc.
      totalEmissiveRadiance*=1.-carpet*sgNight*vec3(.24,.89,.67);
      totalEmissiveRadiance+=sgNight*wash*(1.-joint*.62);
    }
    totalEmissiveRadiance+=sgAir*pow(1.-facing,3.)*(.057+.28*damp);
  }else if(surface==9){
    float alpha=texture2D(shopAtlas,xy).a;
    if(alpha<.32)discard;
    float flare=1.-smoothstep(12.,26.,length(world.xz-t11Lamp));
    totalEmissiveRadiance+=hue*(.29+sgNight*(2.28+4.48*flare));
  }else if(surface==10){
    vec3 poster=texture2D(shopAtlas,xy).rgb;
    float edges=sin(world.y*190.)*sin(dot(world,vec3(n.z,0.,-n.x))*190.);
    float screen=.95+.15*edges*(1.-smoothstep(2.,8.,distanceAway));
    hue*=.19;
    totalEmissiveRadiance+=poster*(.67+1.77*sgNight)*screen;
  }else if(surface==11){
    float u=world.z-t11Lamp.y;
    float seam=1.-smoothstep(.004,.023,abs(sheet.y-.5));
    float glow=1./(1.+.037*u*u);
    hue*=.8-.41*seam;
    totalEmissiveRadiance+=sgNight*vec3(.245,.058,.011)*glow*(1.-.64*seam);
  }else if(surface==12){
    // The underside of T11's gallery has six fixtures in each bay.
    vec2 uv=fract(xy)-.5;
    float bulb=dot(uv,uv);
    float spill=1./(1.+32.*bulb);
    vec3 gel=mix(vec3(1.,.35,.046),vec3(.045,.18,.97),step(.77,fract(floor(xy.x)*.83)));
    totalEmissiveRadiance+=sgNight*gel*(.38*spill+6.*(1.-smoothstep(.004,.017,bulb)));
  }else{
    vec3 axis=vec3(n.z,0.,-n.x);
    vec2 grad=max(fwidth(xy),vec2(.0001));
    float tile=float(surface-1);
    vec2 origin=vec2(mod(tile,4.)*.25,floor(tile*.25)*.125);
    vec2 dir=vec2(dot(eye,axis)*.5,eye.y)/facing;
    vec2 u=fract(xy);
    vec2 side=mix(u,1.-u,step(vec2(0.),dir))/max(abs(dir),vec2(.00001));
    float depth=min(.92,min(side.x,side.y));
    vec2 farWall=clamp(u+depth*dir,.006,.994);
    vec2 backUV=origin+vec2(.25,.125)*vec2(farWall.x,1.-farWall.y);
    vec3 interior=texture2D(shopAtlas,backUV).rgb;
    if(depth<.92){
      if(side.y<side.x){
        vec2 q=vec2(farWall.x,depth/.92);
        if(dir.y>0.){
          vec2 bulbs=(fract(q*vec2(7.,4.))-.5)*vec2(.84,1.);
          float spot=length(bulbs);
          float slat=step(.7,fract(q.x*55.))*(1.-smoothstep(.004,.027,grad.x));
          interior=vec3(.132,.082,.046)*(.94-.33*slat);
          interior+=vec3(1.,.73,.43)*(.16/(1.+94.*spot*spot)+1.52*(1.-smoothstep(.03,.083,spot)));
        }else{
          vec2 tile=fract(q*vec2(13.,6.));
          float seam=step(.022,min(tile.x,tile.y));
          interior=vec3(.162,.112,.079)*(.68+.32*seam);
        }
      }else{
        vec2 sideUV=vec2(.003+.036*depth,(1.-farWall.y)*.125);
        interior=texture2D(shopAtlas,origin+sideUV).rgb*.59;
      }
    }
    vec2 nearWall=clamp(u+dir*.31,.006,.994);
    vec2 frontUV=origin+vec2(0.,.25)+vec2(.25,.125)*vec2(nearWall.x,1.-nearWall.y);
    vec4 furniture=texture2D(shopAtlas,frontUV);
    interior=mix(interior,furniture.rgb,furniture.a*step(.31,depth));
    vec3 r=reflect(eye,n);
    float fresnel=pow(1.-facing,3.);
    vec3 sky=mix(sgAir,sgZenith,smoothstep(.07,.58,r.y));
    vec3 reflection=sky*(.08+.46*fresnel)*sgDay*(.27+.73*smoothstep(-.08,.52,r.y));
    vec3 hit=world+r*23./facing;
    float band=dot(hit,axis)*.27;
    float strip=1.-smoothstep(.04,.19,abs(fract(band)-.5));
    vec3 tint=mix(vec3(.038,.381,.458),vec3(.98,.29,.084),step(.73,fract(floor(band)*.631)));
    reflection+=tint*strip*sgNight*(.091+.38*fresnel)*(1.-smoothstep(51.,130.,distanceAway));
    float stain=texture2D(shopRock,vec2(dot(world,axis),world.y)*vec2(.59,.15)).b;
    float edge=min(min(u.x,1.-u.x),min(u.y,1.-u.y));
    float amount=.61+.39*smoothstep(.01,.17,edge);
    totalEmissiveRadiance+=interior*hue*amount*(.43+1.17*sgNight)*(1.-.8*fresnel)+reflection*(.93+.16*stain);
    // Reflected light from the sculpture reaches the two facing arcades.
    vec2 delta=world.xz-t11Lamp;
    float spill=1.-smoothstep(13.,36.,length(delta));
    float bandLight=sin(.83*world.y+sin(.59*delta.x)+sgTime*.32);
    vec3 bounce=mix(vec3(.086,.036,.164),vec3(.47,.12,.018),smoothstep(-.53,.95,bandLight));
    totalEmissiveRadiance+=sgNight*spill*bounce*(.09+.67*fresnel+.43*stain);
    hue*=.033;
  }
  diffuseColor.rgb=hue;
`

function material(uniforms){
  if(materials.has(uniforms))return materials.get(uniforms)
  const mat=new T.MeshLambertMaterial()
  let map
  mat.customProgramCacheKey=()=> 'xian-retail'
  mat.onBeforeCompile=shader=>{
    if(!map){
      map=new T.CanvasTexture(shopArt())
      map.colorSpace=T.SRGBColorSpace
      map.flipY=false
      map.anisotropy=4
    }
    Object.assign(shader.uniforms,uniforms,{shopAtlas:{value:map},shopRock:{value:plate('rock')}})
    shader.vertexShader=fields+'attribute vec4 coat;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      world=position;perpendicular=normal;
      sheet=uv;ink=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.w);
    `)
    shader.fragmentShader=atmosphereFields+fields+'uniform sampler2D shopAtlas,shopRock;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',shade)
  }
  materials.set(uniforms,mat)
  return mat
}

export class Displays extends Shell{
  lights=[]
  cladding(edge,a,b,lo,hi,d,tint){
    this.panel(edge,a,b,lo,hi,d,11,tint)
  }
  soffit(a,b,c,d,tint){
    this.face(a,b,c,d,12,tint,6,1)
  }
  store(edge,a,b,lo,hi,d,type,repeats=1,tint=0xffffff){
    this.panel(edge,a,b,lo,hi,d,type+1,tint,repeats)
  }
  label(edge,name,u,y,d,w,h,tint=0xfff2df){
    const [x,v]=signRow(name)
    this.panel(edge,u-w*.5,u+w*.5,y-h*.5,y+h*.5,d,9,tint,x+.25,v,x,v+1/32)
  }
  poster(edge,type,u,y,d,w,h){
    this.panel(edge,u-w*.5,u+w*.5,y-h*.5,y+h*.5,d,10,0x35363b,(type+1)*.125,.8125,type*.125,1)
  }
  mount(root,uniforms,level){
    if(!this.indices.length)return
    if(this.lights.length)(root.userData.emitters??=[]).push(...this.lights)
    const mesh=this.put(root,material(uniforms),level)
    mesh.name='Xi’an shops'
    mesh.castShadow=false
    if(this.projector&&level>0)showLights(root,uniforms,this.projector)
  }
}

// Limit the light haze to the space above T11's sculpture. Each fragment
// measures the distance between its sight line and the beams from the hub.
const beams=new WeakMap()
function showLights(root,uniforms,hub){
  let material=beams.get(uniforms)
  if(!material){
    material=new T.ShaderMaterial({
      uniforms:{hub:{value:new T.Vector3(...hub)},sgNight:uniforms.sgNight,sgTime:uniforms.sgTime},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        varying vec3 point,radial;
        void main(){
          point=position;radial=normal;
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform vec3 hub;
        uniform float sgNight,sgTime;
        varying vec3 point,radial;
        void main(){
          if(sgNight<.01)discard;
          vec3 ray=normalize(point-cameraPosition);
          vec3 diff=cameraPosition-hub;
          vec3 p=diff-ray*dot(diff,ray);
          float energy=6.4/(1.+9.*dot(p,p));
          for(int i=0;i<9;i++){
            float a=6.283185*float(i)/9.+.11*sin(.46*sgTime);
            vec3 beam=normalize(vec3(.36*cos(a),1.,.36*sin(a)));
            vec3 axis=beam-ray*dot(ray,beam);
            float h=clamp(dot(p,axis)/max(.001,dot(axis,axis)),0.,5.7);
            vec3 miss=p-h*axis;
            float radius=.008+.003*h*h;
            float shaft=radius/(radius+dot(miss,miss));
            energy+=.69*shaft*shaft*(1.-smoothstep(1.2,5.7,h));
          }
          float rim=smoothstep(.0,.59,-dot(ray,normalize(radial)));
          gl_FragColor=vec4(vec3(1.,.32,.014)*energy,sgNight*rim);
        }`
    })
    beams.set(uniforms,material)
  }
  const volume=new T.SphereGeometry(4.82,24,16).translate(hub[0],hub[1]+2.06,hub[2])
  const mesh=new T.Mesh(volume,material)
  mesh.name='T11 light beams'
  root.add(mesh)
}
