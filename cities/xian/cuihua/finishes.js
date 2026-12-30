import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {paint} from '../heritage/finishes.js'
import {haze} from '../terrain/outlook.js'
import {groundLights,relief} from '../render/roofs.js'
import {textures} from '../canopy/material.js'
import {lettering} from './lettering.js'

export const M={
  flags:paint(0xaba499,0,3),tread:paint(0xb5aea1,0,3,0,1),
  nosing:paint(0xc7c1ae,0,1),wall:paint(0x887e6d,0,2),concrete:paint(0x959184,0,1),
  slats:paint(0x99765b,0,4),edge:paint(0x513e32,0,5),cut:paint(0xc1a277,0,1),
  bark:paint(0x796351,0,5),drift:paint(0x8b8174,0,5),
  iron:paint(0x424448,0,0,.42),ring:paint(0x887c68,0,0,.53),
  ivory:paint(0xe9ebe7,0,0,.25),shrub:paint(0x64713c),
  lamp:paint(0xffdc9d,1.4),black:paint(0x262931,0,0,.13),
  log:paint(0x8a817d,0,7),pole:paint(0x7a6d68,0,7),chip:paint(0xab9b87,0,1),
  stair:paint(0x99948a,0,8),riser:paint(0x918b81,0,9)
}

const materials=new WeakMap()
const fields=`
  varying vec3 world;
  varying vec2 trail;
  varying vec4 dye,part;
`
const finish=`
  uniform sampler2D granite,cedar,rind,boards;
  vec3 stone(vec3 p,vec3 weight){
    return weight.x*texture2D(granite,p.zy).rgb+
      weight.y*texture2D(granite,p.xz).rgb+weight.z*texture2D(granite,p.xy).rgb-.5;
  }
  float lines(vec2 cell,float joint){
    vec2 texel=max(fwidth(cell),vec2(.0001));
    vec2 cut=abs(fract(cell+.5)-.5);
    vec2 width=(1.-smoothstep(vec2(joint)-texel*.5,vec2(joint)+texel*.5,cut))*
      min(vec2(1.),joint*3.6/texel);
    return max(width.x,width.y);
  }
  float parcel(vec2 cell){
    return fract(52.982*fract(dot(floor(cell),vec2(.06711056,.00583715))))-.5;
  }
  vec3 weather(vec3 n,inout vec3 albedo){
    vec3 q=world-vec3(6000.,1100.,30900.);
    vec3 wt=n*n;
    wt*=wt;
    wt/=max(.001,dot(wt,vec3(1.)));
    float kind=part.x;
    if(kind<.5)return vec3(0.);
    if(kind>39.5){
      float page=floor(kind+.5)-40.;
      vec2 sheet=vec2(mod(page,2.),floor(.25+.5*page));
      vec2 uv=vec2(trail.x,1.-trail.y);
      albedo=texture2D(boards,(sheet+.01+.98*uv)*vec2(.5,.25)).rgb;
      return vec3(0.);
    }
    if(kind>9.5){
      float fold=sin(trail.x*13.6+trail.y*11.);
      vec3 grit=stone(q*9.2,wt);
      float gilt=(1.-smoothstep(.06,.115,abs(abs(trail.x-.5)-.37)))*step(10.5,kind);
      albedo=mix(albedo,vec3(.84,.466,.133),gilt*.88);
      albedo*=clamp(1.+.232*fold+2.64*grit.b,.31,1.64);
      return vec3(fold,grit.x,grit.y)*.21;
    }
    if(kind>3.5&&kind<5.5){
      vec2 cell=kind>4.5?trail:vec2(trail.x/.144,trail.y*.26);
      vec2 tex=kind>4.5?cell*vec2(1.43,1.12):vec2(.172,.51)*cell;
      vec3 rough=texture2D(cedar,tex).rgb-.5;
      vec3 spots=stone(q*2.5,wt);
      if(kind<4.5){
        float cut=lines(vec2(cell.x,.5),.023);
        float tone=parcel(vec2(cell.x,0.));
        albedo*=vec3(1.+tone*.36,1.+tone*.4,1.+tone*.52)*(1.-cut*.73);
      }
      albedo*=clamp(1.+1.43*rough.b+.86*spots.b,.34,1.94);
      return vec3(rough.x,spots.x,rough.y)*.44;
    }
    vec3 coarse=stone(q*.282,wt);
    vec3 fine=stone(q*3.64,wt);
    vec3 tint=stone(q*.064,wt);
    float grain=clamp(1.+1.38*fine.b+.86*coarse.b,.47,1.53);
    if(kind>7.5){
      vec3 grit=stone(q*12.6,wt);
      float stagger=.21*sin(floor((world.y-.11*trail.y)*5.5));
      float joint=abs(trail.x+stagger+fine.x*.128+coarse.b*.093);
      float mortar=(1.-smoothstep(.017,.05,joint))*(1.-smoothstep(.018,.064,fwidth(trail.x)));
      float seam=1.-smoothstep(.025,.12,trail.y+.13*grit.b);
      float moss=smoothstep(.287,.54,.33*abs(trail.x)+.88*coarse.x+.62*tint.g+.63*grit.x);
      albedo*=clamp(1.+1.85*fine.b+2.93*grit.g+1.8*coarse.b,.26,2.03)*grain;
      albedo=mix(albedo,vec3(.31,.29,.257),mortar*.77);
      albedo*=1.-.44*seam;
      albedo=mix(albedo,vec3(.038,.041,.018),moss*.82);
      vec2 chip=(grit.xy+fine.xy+coarse.xy)*(1.-mortar*.86);
      return vec3(chip.x,chip.y,chip.x-chip.y)*1.44;
    }else if(kind>6.5){
      vec2 uv=trail*vec2(1.35,1.52)+.043*coarse.xy;
      vec3 bark=texture2D(rind,uv).rgb;
      float grain=texture2D(rind,uv*vec2(2.2,1.27)).g;
      float tone=clamp(.17+3.56*bark.g+1.7*grain+2.9*fine.x,.18,2.05);
      float flute=sin(uv.x*48.+18.*fine.y+6.*coarse.x);
      float fissure=smoothstep(.34,.99,flute)*(1.-smoothstep(.012,.075,fwidth(uv.x)));
      albedo*=tone*(1.-.41*fissure);
      albedo=mix(albedo,vec3(.154,.154,.147),smoothstep(.08,.29,tint.g+fine.g+coarse.g)*.82);
      return vec3(bark.g-grain,coarse.x+fine.y,fine.x+.15*fissure)*1.27;
    }else if(kind<1.5){
      albedo*=grain;
    }else if(kind<3.5){
      vec2 cell=kind<2.5?trail/vec2(.62,.263):trail/vec2(.83,.41);
      cell.x+=.5*mod(floor(cell.y),2.);
      float edge=lines(cell,.009);
      if(part.w>.5){
        edge=lines(vec2(.5,trail.y/.61),.006);
        float grip=1.-smoothstep(.003,.007,abs(fract(trail.x/.031+.5)-.5)*.031);
        edge=max(edge,.71*grip*(1.-smoothstep(.004,.018,fwidth(trail.x))));
      }
      albedo*=grain*(1.-edge*.61)*(1.+parcel(cell)*.22+tint.b*.43);
    }else{
      float moss=smoothstep(.102,.206,.62*coarse.b+1.41*tint.b+.055*n.y+.34*fine.g);
      albedo=mix(albedo,vec3(.088,.116,.027),moss*.88);
      float strata=sin(dot(q,vec3(.92,.47,.27))*8.2+.75*coarse.x+.56*tint.g);
      float vein=smoothstep(.66,.998,strata)*(1.-smoothstep(.013,.33,fwidth(strata)));
      albedo*=clamp(1.+coarse.b*2.4+tint.g*1.52+fine.g*2.64+.1*vein,.16,2.17)*grain;
    }
    vec2 change=(coarse.xy+fine.xy)*(kind>5.5?.93:.43);
    return vec3(n.y*change.x+n.z*change.y,n.x*change.x+n.z*change.x,n.y*change.y+n.x*change.y);
  }
`

export function finishTrail(u){
  if(materials.has(u))return materials.get(u)
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
  m.customProgramCacheKey=()=> 'Cuihua stone and timber'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{granite:{value:plate('rock')},cedar:{value:plate('wood')},
      boards:{value:lettering()},rind:{value:textures().bark}})
    s.vertexShader=fields+'uniform float sgTime; attribute vec4 pigment,inlay;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if(inlay.w==12.){
          float flutter=sin(sgTime*3.16+position.x*4.8+position.z*4.15-uv.y*2.65);
          transformed.xz+=vec2(.029,.017)*flutter*uv.y*uv.y;
        }
        if(inlay.w>=32.){
          float a=inlay.w*2.38+sgTime*1.73;
          float roll=.012*sin(a*.614);
          float pitch=.006*sin(a*.873);
          transformed.y+=.026*sin(a)+roll*uv.x+pitch*uv.y;
          transformed.xz+=vec2(.022*cos(a*.73),.031*sin(.52*a));
        }
        world=transformed;
        trail=uv;
        dye=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
        part=inlay;
      `)
    s.fragmentShader=fields+atmosphereFields+haze+relief+finish+s.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        vec3 wn=inverseTransformDirection(normal,viewMatrix);
        vec3 hue=dye.rgb;
        vec3 bump=weather(wn,hue);
        float damp=sgWet*.26;
        diffuseColor.rgb=hue*dye.a*(1.-damp);
        normal=normalize(normal+mat3(viewMatrix)*bump);
        totalEmissiveRadiance+=dye.rgb*part.y*.079*sgNight;
      `)
      .replace('#include <lights_fragment_begin>',`
        vec2 xaShade=xaProjection(world);
        float xaSunVisibility=xaShade.x;
        ${groundLights}
      `)
      .replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        float shine=pow(max(0.,dot(normal,normalize(mat3(viewMatrix)*sgLightDir+eye))),126.);
        float rim=pow(1.-clamp(dot(normal,eye),0.,1.),4.);
        float polish=part.z/255.+sgWet*.44;
        outgoingLight*=xaShade.y;
        outgoingLight+=polish*(sgAir*(.021+.247*rim)+xaSunVisibility*sgDirect*sgSunTint*shine*.36);
        outgoingLight=airColor(outgoingLight,world,distance(cameraPosition,world));
        #include <opaque_fragment>
      `)
      .replace('#include <fog_fragment>','')
  }
  materials.set(u,m)
  return m
}
