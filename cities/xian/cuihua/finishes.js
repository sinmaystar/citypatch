import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {paint} from '../heritage/finishes.js'
import {haze} from '../terrain/outlook.js'
import {groundLights,relief} from '../render/roofs.js'
import {textures} from '../canopy/material.js'
import {leafYear} from '../canopy/year.js'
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
  stair:paint(0x99948a,0,8),riser:paint(0x918b81,0,9),
  trail:paint(0x958b7e,0,13),hollow:paint(0x675e56,0,13,.12)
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
    if(kind>16.5){
      albedo*=foliage(3.,world);
      return vec3(0.);
    }
    if(kind>15.5){
      vec3 flake=stone(q*6.2,wt);
      vec3 wash=stone(q*.96,wt);
      float chalk=smoothstep(.111,.281,wash.r+.73*flake.y);
      albedo=mix(albedo,vec3(.42,.37,.27),chalk*.39);
      albedo*=clamp(1.+.76*wash.b+1.2*flake.b,.48,1.37);
      return vec3(flake.x,flake.z,flake.y)*.48;
    }
    if(kind>14.5){
      vec3 bed=stone(q*.88,wt);
      vec3 sand=stone(q*4.12,wt);
      vec2 cell=trail/vec2(.63,.312)+sand.xy*.058;
      cell.x+=mod(floor(cell.y),2.)*.5;
      float seam=lines(cell,.023);
      float run=texture2D(granite,trail*vec2(.176,.016)+.21*bed.xy).b;
      float drain=smoothstep(.57,.745,run+1.19*bed.g+.64*sand.x);
      float moss=smoothstep(.42,.65,.64*run+1.57*bed.b+.64*sand.g);
      vec3 dark=vec3(.045,.062,.024);
      albedo=mix(albedo,dark,moss*.84);
      albedo*=clamp(1.+1.63*bed.b+1.47*sand.g+.36*parcel(cell),.44,1.46);
      albedo*=(1.-.54*seam)*(1.-.41*drain);
      return vec3(sand.x+bed.x,seam*.23+bed.g,sand.y)*.68;
    }
    if(kind>13.5){
      vec2 tiles=trail/vec2(.176,.284);
      vec3 soot=stone(q*.78,wt);
      float fade=1.-smoothstep(.155,.63,fwidth(tiles.x));
      float rib=sin(tiles.x*6.283);
      float lip=lines(tiles,.036);
      albedo*=clamp(1.+.94*soot.b+.18*parcel(tiles)+.21*rib*fade-.47*lip,.43,1.46);
      return vec3(.079,.22,.11)*rib*fade;
    }
    if(kind>12.5){
      vec3 rough=stone(q*1.92,wt);
      vec3 fine=stone(q*7.12,wt);
      vec3 coarse=stone(q*.39,wt);
      // Irregular flag joints follow the coarse grain of the path.
      vec2 cell=q.xz*1.82+.63*coarse.xy+.17*rough.xy;
      vec2 base=floor(cell);
      vec2 local=fract(cell);
      float first=5.,second=5.,hue=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 stepTo=vec2(float(i),float(j));
        vec2 point=base+stepTo;
        vec2 delta=local-stepTo-.5-.68*vec2(parcel(point),parcel(point.yx));
        float v=dot(delta,delta);
        if(v<first){second=first;first=v;hue=parcel(point);}
        else second=min(second,v);
      }
      float cut=1.-smoothstep(.016,.095,second-first);
      cut*=1.-smoothstep(.032,.26,max(fwidth(cell).x,fwidth(cell).y));
      albedo*=clamp(1.+2.16*rough.b+1.14*coarse.g+2.54*fine.b,.29,1.76)*(1.+hue*.36);
      albedo*=1.-.67*cut;
      return vec3(rough.x,cut*.17,rough.y)*1.23;
    }
    if(kind>9.5){
      float fold=sin(trail.x*13.6+trail.y*11.);
      vec3 grit=stone(q*9.2,wt);
      float border=abs(abs(trail.x-.5)-.412);
      vec2 motif=abs(vec2(trail.x-.5,fract(trail.y*10.)-.5));
      float gilt=1.-smoothstep(.019,.053,min(border,abs(motif.x+motif.y-.324)));
      albedo=mix(albedo,vec3(.93,.563,.213),gilt*.8*step(10.5,kind));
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
      float stepId=floor(trail.y*.5+.125);
      float along=trail.y-2.*stepId;
      float stagger=.202*sin(stepId*4.13);
      float joint=abs(trail.x+stagger+grit.x*.069+fine.b*.048);
      float mortar=(1.-smoothstep(.014,.029,joint))*(1.-smoothstep(.019,.075,fwidth(trail.x)));
      float seam=1.-smoothstep(.025,.12,along+.13*grit.b);
      float moss=smoothstep(.287,.54,.33*abs(trail.x)+.88*coarse.x+.62*tint.g+.63*grit.x);
      albedo*=clamp(1.+1.69*fine.b+5.13*grit.g+1.08*coarse.b,.26,2.03)*grain;
      if(kind<8.5&&stepId>.5){
        vec2 chisel=mod(stepId,3.)<.5?vec2(along*6.,.5):vec2(trail.x*24.,.5);
        float groove=lines(chisel+grit.xy*.42,.11);
        float worn=smoothstep(.053,.229,coarse.r+.71*grit.g);
        albedo*=1.-(.36-.24*worn)*groove;
        float edge=smoothstep(.53,.86,abs(trail.x)+.27*fine.b+.34*grit.g);
        albedo=mix(albedo,vec3(.061,.036,.014),edge*.73);
      }
      albedo=mix(albedo,vec3(.461,.451,.427)*(1.+grit.g*2.57),mortar*.72);
      albedo*=1.-.44*seam;
      albedo=mix(albedo,vec3(.038,.041,.018),moss*.82);
      vec2 chip=(grit.xy+fine.xy+coarse.xy)*(1.-mortar*.86);
      return vec3(chip.x,chip.y,chip.x-chip.y)*1.44;
    }else if(kind>6.5){
      vec2 uv=trail*vec2(1.35,1.52)+.043*coarse.xy;
      vec3 bark=texture2D(rind,uv).rgb;
      float grain=texture2D(rind,uv*vec2(2.2,1.27)).g;
      float tone=clamp(.19+3.66*bark.g+1.7*grain+2.9*fine.x,.18,2.05);
      float cut=trail.x*194.+2.57*sin(trail.y*24.+trail.x*18.)+13.*fine.y+8.*coarse.x;
      float relief=1.-smoothstep(1.2,5.2,fwidth(cut));
      float flute=sin(cut);
      float fissure=smoothstep(.18,.98,flute)*relief*(.78+.22*sin(4.*cut+9.*coarse.x));
      albedo=mix(albedo,vec3(.203,.109,.062),smoothstep(.026,.146,coarse.r+fine.x));
      albedo*=tone*(1.-.83*fissure+.36*cos(cut)*relief);
      albedo=mix(albedo,vec3(.153,.143,.12),smoothstep(.151,.312,tint.g+fine.g+coarse.g)*.77);
      return vec3(bark.g-grain+.39*cos(cut)*relief,coarse.x+fine.y,fine.x+.15*fissure)*1.27;
    }else if(kind<1.5){
      albedo*=grain;
    }else if(kind<3.5){
      vec2 cell=kind<2.5?trail/vec2(.62,.263):trail/vec2(.83,.41);
      cell.x+=.5*mod(floor(cell.y),2.);
      float edge=lines(cell,.009);
      if(abs(part.w-1.)<.5){
        edge=lines(vec2(.5,trail.y/.61),.006);
        float grip=1.-smoothstep(.003,.007,abs(fract(trail.x/.031+.5)-.5)*.031);
        edge=max(edge,.71*grip*(1.-smoothstep(.004,.018,fwidth(trail.x))));
      }
      albedo*=grain*(1.-edge*.61)*(1.+parcel(cell)*.22+tint.b*.43);
    }else{
      vec3 grit=stone(q*13.6,wt);
      vec3 seam=stone(q*1.13,wt);
      float relief=coarse.b+.26*seam.x+.27*fine.y;
      float moss=smoothstep(.084,.224,relief+.82*tint.b+.071*n.y+.32*grit.g);
      float lichen=smoothstep(.126,.204,.62*seam.x+tint.y+1.29*fine.g+.32*grit.x);
      vec2 cracks=vec2(dot(q,vec3(.29,.052,.46)),dot(q,vec3(.114,.63,-.096)))+
        .161*coarse.xy+.043*seam.xz+.149*tint.xy+part.w*.21;
      float fissure=lines(cracks,.014)*smoothstep(-.097,.051,coarse.g+seam.x);
      float lip=(1.-smoothstep(.02,.087,trail.x+.21*grit.b))*smoothstep(-.18,.045,relief);
      float veins=lines(cracks*2.8+seam.xy*.33,.029)*smoothstep(-.02,.164,tint.b+coarse.b);
      albedo=mix(albedo,vec3(.45,.432,.368),lichen*.84);
      albedo=mix(albedo,vec3(.034,.048,.016),moss*.96);
      albedo*=clamp(1.+coarse.b*1.79+tint.g*1.56+seam.b*2.14+grit.g*3.8+fine.b*2.73,.16,2.49);
      albedo*=grain*(1.-.92*fissure+.42*veins+.29*lip);
      float wet=1.-smoothstep(.094,.61,trail.y+.38*seam.b+.41*coarse.g);
      albedo=mix(albedo,albedo*vec3(.34,.387,.296),wet);
      // From across the lake the upper ledges are speckled with
      // low bushes, below the size of a rendered tree.
      float cover=smoothstep(124.,547.,length(cameraPosition-world));
      float mat=smoothstep(-.05,.64,n.y+.57*coarse.x+.33*tint.b);
      albedo=mix(albedo,vec3(.026,.038,.021),cover*(.18+.77*mat));
      vec3 detail=seam+fine+grit+coarse;
      vec3 bump=vec3(detail.x,detail.y,detail.x-detail.y);
      return (bump-n*dot(n,bump))*2.11;
    }
    vec2 change=(coarse.xy+fine.xy)*.43;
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
        if(inlay.w==13.){
          float wave=sin(sgTime*1.78-position.x*.996+position.z*.768);
          transformed.xz+=vec2(.042,.027)*wave;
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
    s.fragmentShader=fields+atmosphereFields+haze+relief+leafYear+finish+s.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        vec3 wn=inverseTransformDirection(normal,viewMatrix);
        vec3 hue=dye.rgb;
        vec3 bump=weather(wn,hue);
        float damp=sgWet*.26;
        diffuseColor.rgb=hue*dye.a*(1.-damp);
        normal=normalize(normal+mat3(viewMatrix)*bump);
        if(abs(part.w-16.)<.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.79,.56)*part.y*.0037*sgNight;
        else totalEmissiveRadiance+=dye.rgb*part.y*.079*sgNight;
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
