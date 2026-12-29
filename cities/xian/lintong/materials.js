import {faceDirection} from '../render/face.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {paint} from '../heritage/finishes.js'
import {sign,atlas} from './inscriptions.js'
import {pit} from './museum.js'

// Most of the hall receives reflected light. Only the clerestories, the
// skylights and the exterior get direct sun. The light level in the dig
// changes with the sun, while the exhibits retain a warm pool after dusk.
export const P={
  dirt:paint(0xc5ae96,.35,1),loess:paint(0xbaa58f,.46,1),
  cut:paint(0xbca28c,.45,1),crust:paint(0xc6b8a6,.46,1),
  dust:paint(0xb4a28f,.65,1),chalk:paint(0xd0c2b0,.55,1),
  brick:paint(0x988e82,.38,2),shade:paint(0x574333,.14,1),
  pitWall:paint(0x826e5e,.28,1),soil:paint(0x998573,.52,1),
  plaster:paint(0xdbdad1,.78,3),concrete:paint(0xb7afa4,.39,3),
  granite:paint(0xbcb7ab,.57,3),slate:paint(0x5b534c,.52,3),
  tiles:paint(0x817771,.58,2,.35),patio:paint(0xaea697,.75,2,.18,1),
  truss:paint(0xbec3bf,.36,4,.33),web:paint(0xa5ada9,.38,4,.32),
  steel:paint(0x42494a,.32,4,.39),base:paint(0x35373b,.46,4,.25),
  gold:paint(0xd1a359,.99,4,.89),velvet:paint(0x9f0929,.86,4,.07),
  copper:paint(0x9a612d,.71,4,.54),white:paint(0xe6e4db,.86,4),
  rooflight:paint(0xb9e9e5,.49,5),daylight:paint(0xd4e5ec,.36,5),
  fanlight:paint(0xf5f3df,.27,5),fluorescent:paint(0xffe2ae,2.36,5),
  soffit:paint(0x804133,.38,6),batten:paint(0x9b5232,.39,6),
  shell:paint(0xa6a6a1,.55,7,.17,1),rib:paint(0x868782,.59,7,.25,1),
  exterior:paint(0xd2c0ac,.97,3,.12,1),black:paint(0x383536,.82,3,.16,1),
  varnish:paint(0x4b3127,.73,6,.25,1),glazing:paint(0x31404a,.55,8,.61,1),
  portal:paint(0x55312a,.65,6,.12),turf:paint(0x839839,.44,9,0,1),
  caption:paint(0x777468,.65,3),walk:paint(0xb5ad9b,.63,2,.18),chartBack:paint(0xfffcf5,.94,3),
  chart:paint(0xd8d0c0,.94,10),label:paint(0xdcd8ca,.87,3),ink:paint(0x454036,.68,3),
  badge:paint(0x377c76,.88,4),barrier:paint(0xb3292d,.98,4),
  footprint:paint(0x463b32,.44,13),lamp:paint(0xffe4bb,2.99,11),rubber:paint(0x292726,.51),
  eaves:paint(0x3e4142,.67,12,.26,1),
  marker:paint(0x323136,.31,14,.39,1),fence:paint(0xfffef7,.52,15,.23,1),
  navy:paint(0x222e42,.34,15,.31,1)
}

export function inscription(name,color=P.gold){
  return sign(name,color)
}

export const illumination=`
  ${atmosphereFields}
  uniform sampler2D stoneTile;
  uniform vec3 centre;
  uniform vec2 axis;
  vec3 hall(vec3 p){
    vec3 a=p-centre;
    return vec3(dot(a.xz,axis),a.y,dot(a.xz,vec2(-axis.y,axis.x)));
  }
  float hashCell(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  vec3 excavationLight(vec3 p,vec3 n){
    float x=p.x,z=p.z,h=p.y;
    float field=smoothstep(-64.,70.,x);
    float edge=abs(z)*.032;
    float sky=1.-smoothstep(.0,17.,abs(z));
    float upper=clamp(n.y*.5+.5,.0,1.);
    vec3 side=normalize(vec3(.49,.86,z>0.?.57:-.57));
    float light=max(dot(n,side),0.);
    float top=pow(upper,2.)*(.88+.46*sky);
    float depth=smoothstep(-5.,-1.4,h);
    float ambient=.199+.37*top+.382*light;
    float wall=mix(.36,1.,smoothstep(-5.,-3.2,h));
    float spill=.56+.46*field+.116*edge;
    float roof=.895+.105*cos((x-11.)*.754);
    vec3 day=mix(vec3(.815,.873,.965),vec3(1.,.971,.931),.83-.5*sgOvercast);
    vec3 colour=day*ambient*wall*spill*roof*(1.07-.24*sgOvercast);
    // Project the roof openings along the live sun direction. The glazed
    // lantern is continuous. The shorter lights occupy alternate bays.
    vec3 sun=vec3(dot(sgLightDir.xz,axis),sgLightDir.y,dot(sgLightDir.xz,vec2(-axis.y,axis.x)));
    vec2 hit=p.xz+sun.xz*(19.4-h)/max(.06,sun.y);
    float lantern=1.-smoothstep(1.79,2.56,abs(hit.y));
    float rib=smoothstep(.06,.61,abs(fract(hit.x/8.104+.5)-.5)*8.104);
    vec2 hatch=p.xz+sun.xz*(16.44-h)/max(.06,sun.y);
    float pair=(1.-smoothstep(.93,2.21,abs(abs(hatch.y)-17.4)))*
      (1.-smoothstep(.46,1.26,abs(fract(hatch.x/16.21-.26)-.5)*16.21));
    float shaft=max(lantern*rib,pair)*(1.-smoothstep(89.,96.,abs(hit.x)));
    float sunlit=shaft*sgDirect*max(0.,dot(n,sgLightDir))*wall*depth;
    colour+=sgSunTint*sunlit*1.34;
    // The long undercut at the back is dimmer than the upper restoration yard.
    colour*=1.-.224*(1.-field)*(1.-depth);
    float accent=.4+.6*pow(.5+.5*cos(z*.39),3.);
    vec3 lamps=vec3(1.,.664,.361)*(.026+.33*accent)*(.31+.69*top)*wall;
    return mix(colour,lamps,sgNight);
  }
  vec3 textureRelief(vec3 p,vec3 n,float scale){
    vec3 w=n*n;
    w*=w;
    w/=max(.01,w.x+w.y+w.z);
    vec3 q=p*scale;
    vec3 a=texture2D(stoneTile,q.yz).rgb;
    vec3 b=texture2D(stoneTile,q.xz).rgb;
    vec3 c=texture2D(stoneTile,q.xy).rgb;
    return w.x*a+w.y*b+w.z*c-.5;
  }
  vec3 haze(vec3 p,vec3 c){
    float h=sgHaze*distance(cameraPosition,p+centre);
    return mix(c,sgAir,1.-exp(-h*h));
  }
`

const vertexShader=`
  attribute vec4 pigment,inlay;
  varying vec4 colour,finish;
  varying vec2 st;
  varying vec3 positionAt;
  uniform vec3 centre;
  void main(){
    positionAt=position-centre;
    st=uv;
    finish=inlay;
    colour=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(position-cameraPosition),1.);
  }
`

const fragmentShader=`
  ${faceDirection}
  ${illumination}
  uniform sampler2D chips;
  uniform highp sampler2DArray names;
  varying vec4 colour,finish;
  varying vec2 st;
  varying vec3 positionAt;
  float lines(vec2 p,float width){
    vec2 e=abs(fract(p)-.5);
    vec2 t=max(vec2(.001),fwidth(p));
    return max(1.-smoothstep(.0,1.,(.5-e.x-width)/t.x+.5),
      1.-smoothstep(.0,1.,(.5-e.y-width)/t.y+.5));
  }
  void main(){
    float layer=floor(finish.x+.5),light=finish.y*.05,gloss=finish.z/255.;
    bool outdoor=finish.w>0.;
    vec3 p=hall(positionAt+centre);
    vec3 n=surfaceFace(positionAt);
    vec3 eye=normalize(cameraPosition-centre-positionAt);
    vec3 rgb=colour.rgb;
    float distanceToEye=length(cameraPosition-centre-positionAt);
    float textureLevel=1.-smoothstep(40.,127.,distanceToEye);
    float up=.5+.5*n.y;
    vec2 plane=abs(n.y)>.64?p.xz:(abs(n.x)>.64?p.zy:p.xy);
    vec3 ambient=mix(vec3(.284,.298,.327),vec3(.664,.684,.739),up);
    float upper=smoothstep(-3.,2.,p.y);
    float fringe=smoothstep(20.,34.5,abs(p.z));
    float west=1.-smoothstep(-91.,-47.,p.x);
    float entrance=smoothstep(87.,123.,p.x);
    float edge=max(max(fringe,west),entrance);
    float vaultShade=smoothstep(4.3,13.,p.y);
    float down=min(1.,.61+.49*upper);
    vec3 illumination=ambient*down*(.87+.53*edge)*(1.-.57*vaultShade);
    if(!outdoor){
      float mid=1.-smoothstep(-39.,82.,p.x);
      illumination*=1.-mid*vaultShade*.615;
      if(abs(p.z)>34.26)illumination*=1.-.44*smoothstep(1.,4.,p.y);
    }
    illumination*=1.-.186*sgOvercast;
    float scatter=pow(.5+.5*cos(p.x*.76),2.);
    vec3 lamps=vec3(1.,.736,.475)*(.128+.199*scatter)*(.57+.43*up);
    illumination=mix(illumination,lamps*light,sgNight);
    if(outdoor){
      float direct=max(dot(n,sgLightDir),0.);
      float wet=sgWet*(.17+.12*up);
      illumination=(ambient*.78+sgSunTint*direct*.81*sgDirect)*(1.-wet);
      illumination=mix(illumination,vec3(.057,.086,.139)+light*vec3(.34,.182,.083),sgNight);
    }
    if(outdoor&&p.x>96.&&p.x<129.9&&p.y<8.24){
      float underside=smoothstep(3.4,8.24,p.y)*(1.-smoothstep(13.5,17.5,abs(p.z)));
      illumination*=1.-.36*underside;
    }
    if(layer==1.){
      vec3 coarse=textureRelief(p,n,.218);
      vec3 rock=textureRelief(p,n,.79);
      vec3 fine=textureRelief(p,n,3.16);
      // Tamped courses, tool marks and a few deeper vertical rills.
      // Use a metric field so the relief flows over the broken edges.
      float band=sin(3.891*coarse.b+27.2*(p.y-.039*p.z)-1.89*rock.g);
      vec2 face=abs(n.x)>.69?p.zy:p.xy;
      vec2 run=face*vec2(2.963,.213)+vec2(.193*coarse.r,.063*rock.g);
      vec3 stamp=texture2D(stoneTile,run).rgb-.5;
      float gully=1.-smoothstep(.017,.062+.248*fwidth(run.x),
        abs(fract(run.x+.778*stamp.r+.411*coarse.b)-.5));
      float dry=smoothstep(-.151,.112,stamp.b+.53*rock.g);
      float bank=1.-smoothstep(.39,.846,abs(n.y));
      rgb*=1.+bank*(1.283*stamp.b-.337*gully*dry+.617*coarse.g)*textureLevel;
      float strata=1.+.071*band*(1.-abs(n.y));
      float grain=clamp(1.+.88*coarse.b+1.56*rock.b+2.31*fine.b,.37,1.84);
      float scratch=.059*sin(143.*p.x+7.23*rock.g+1.37*coarse.r);
      float ridge=2.187*p.x+.631*rock.g+.072*sin(7.13*p.z+coarse.b);
      float joint=smoothstep(.844,.992,fract(ridge))*(1.-smoothstep(.14,.63,fwidth(ridge)));
      rgb*=1.+textureLevel*(scratch-.354*joint)*abs(n.y);
      vec2 bump=1.173*rock.xy+1.327*fine.xy+bank*vec2(stamp.x,.4*stamp.y);
      n=normalize(n+vec3(bump.x,bump.y*.57,bump.y)*1.76);
      float iron=smoothstep(.053,.164,coarse.b-.814*rock.g);
      vec3 earth=mix(vec3(.985,.989,1.023),vec3(1.147,.941,.814),iron);
      rgb*=strata*grain*earth;
      illumination=excavationLight(p,n);
    }else if(layer==2.||layer==3.){
      vec3 stone=texture2D(chips,plane*.38).rgb-.5;
      rgb*=1.+.88*stone.b+.58*(texture2D(stoneTile,plane*.081).b-.5);
      if(layer==2.){
        vec2 tile=plane/(p.y< -2.?vec2(.58,.29):vec2(.7,.43));
        tile.x+=.5*floor(tile.y);
        rgb*=1.+.095*(hashCell(floor(tile))-.5);
        rgb*=1.-.39*textureLevel*lines(tile,.009);
        if(!outdoor&&p.y< -2.)illumination=excavationLight(p,n);
      }
    }else if(layer==4.){
      float edgeGlint=pow(max(0.,1.-abs(dot(eye,n))),2.6);
      illumination+=gloss*(.21+.64*edgeGlint)*(.57+.43*sgDay);
      if(gloss>.78){
        float angle=reflect(-eye,n).y;
        float gleam=smoothstep(.62,.86,angle)+.39*smoothstep(.93,.997,abs(angle));
        illumination*=.47+.57*angle+gleam;
      }
    }else if(layer==5.){
      vec2 cell=st*vec2(5.,4.);
      float line=lines(cell,.023)*textureLevel;
      float streak=texture2D(stoneTile,plane*.153).b;
      if(abs(p.z)>34.){
        float leaves=texture2D(stoneTile,plane*.047).b;
        float trees=smoothstep(.49,.62,leaves+.27*(streak-.5));
        rgb=mix(rgb,vec3(.328,.396,.183),trees*.79);
      }
      float filtered=1.-.593*line+.115*(hashCell(floor(cell))-.5);
      illumination=vec3(filtered*(.79+.47*streak)*(.74+.72*sgDay));
      illumination*=mix(vec3(1.),vec3(.132,.174,.245),sgNight);
    }else if(layer==6.){
      float grain=texture2D(chips,plane*vec2(.032,.57)).b-.5;
      rgb*=.973+.95*grain;
    }else if(layer==7.||layer==12.){
      float pitch=layer==12.?6.1:1.22;
      float waves=sin(6.283185*plane.x*pitch);
      rgb*=1.+.273*waves*textureLevel;
    }else if(layer==8.){
      vec3 r=reflect(-eye,n);
      vec3 sky=mix(sgAir,sgZenith,smoothstep(0.,.5,r.y));
      float horizon=smoothstep(-.04,.211,r.y);
      float pane=hashCell(floor(plane/vec2(2.49,2.06)));
      float grime=texture2D(stoneTile,plane*vec2(.423,.078)).b-.5;
      vec3 reflection=mix(vec3(.093,.099,.074)*sgDay,sky,horizon);
      rgb=mix(rgb,reflection,.093+.071*pane);
      rgb*=.84+.413*grime+.176*pane;
    }else if(layer==9.){
      vec3 l=texture2D(stoneTile,p.xz*.45).rgb-.5;
      rgb*=clamp(.9+2.65*l.b+.94*(texture2D(stoneTile,p.xz*.09).b-.5),.34,1.41);
    }else if(layer==10.){
      // Cutaway of the eleven lanes and the transverse vanguard, printed
      // on the boards along the entry corridor and the dig's east edge.
      vec2 q=st*vec2(63.,11.);
      vec2 f=fwidth(q);
      float rib=1.-smoothstep(.18,.21+.46*f.y,abs(fract(q.y)-.5));
      float wall=step(3.,q.x)*step(q.x,60.)*(1.-rib);
      float dotInk=1.-smoothstep(.31,.37+.25*f.x,length(fract(q*vec2(1.,4.))-.5));
      float guards=step(44.,q.x)*dotInk*(1.-wall);
      rgb*=1.-wall*vec3(.28,.36,.53)-guards*vec3(.75,.79,.82);
    }else if(layer==11.)illumination=vec3(light*(.28+.91*sgNight));
    else if(layer==13.){
      float d=length(st*2.-1.);
      if(d>.98)discard;
      rgb=mix(rgb,vec3(.264,.226,.203),smoothstep(.104,.981,d));
      illumination=excavationLight(p,n);
    }else if(layer==14.){
      float grain=texture2D(stoneTile,plane*2.163).b-.5;
      rgb*=.96+grain*.38;
      illumination+=mix(sgAir,sgZenith,.28)*.53;
    }else if(layer==15.){
      illumination*=1.731;
    }else if(layer>39.){
      float ink=texture(names,vec3(st.x,1.-st.y,layer-40.)).r;
      if(ink<.246)discard;
      illumination+=vec3(.35,.32,.27)+vec3(.91,.52,.23)*sgNight;
    }
    vec3 result=rgb*illumination*colour.a;
    if(gloss>.01){
      vec3 h=normalize(eye+normalize(vec3(.38,.77,.21)));
      float spec=pow(max(dot(n,h),0.),30.+65.*gloss);
      result+=gloss*gloss*spec*vec3(.77,.68,.55)*(.33+.67*sgDay);
    }
    gl_FragColor=vec4(haze(positionAt,result),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function galleryUniforms(u){
  return {...u,stoneTile:{value:plate('rock')},
    centre:{value:new T.Vector3(pit.x,pit.y,pit.z)},
    axis:{value:new T.Vector2(Math.cos(pit.angle),Math.sin(pit.angle))}}
}

const cache=new WeakMap()
export function finish(u){
  if(cache.has(u))return cache.get(u)
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{...galleryUniforms(u),chips:{value:plate('asphalt')},names:{value:null}},
    vertexShader,fragmentShader
  })
  material.onBeforeCompile=()=>{material.uniforms.names.value??=atlas(u)}
  cache.set(u,material)
  return material
}
