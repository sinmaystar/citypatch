import {obstructions} from '../render/roofs.js'
import {joints,courses} from './cladding.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {atlas,BAY,varied,homes} from './atlas.js'
import {openings} from './rooms.js'
import {reveals} from './reveals.js'
import {lettering,traditionalSlots} from './letters.js'

export const FLAT_DECK=176,DOORSTEP=236,PAINTWORK=237,WINDSCREEN=238,WASH=239,PAINT=240,LAMP=241,SIGN=242,VERTICAL=243,TITLE=244

const vertex=`
  varying vec4 xaCoat;
  varying vec3 xaPoint,xaNormal;
  varying vec4 xaUV;
`
const wall=`
  ${obstructions}
  uniform bool compact;
  uniform float xaHeightAGL;
  uniform vec3 xaVisitor;
  uniform highp sampler2DArray xaBays;
  uniform sampler2D xaRock,xaSky,xaSign,xaTitle;

  float sampleBay(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  ${reveals}
  // Stay within the live 512 m half-width even before a roof-field
  // refresh (148 m drift + 222 m to the glass + 102 m along the ray).
  vec2 acrossStreet(vec3 r,vec3 n,float cosine,float level){
    float hit=0.,trees=0.;
    for(int i=0;i<6;i++){
      float k=float(i);
      float d=6.5+5.5*k+2.7*k*k;
      vec3 p=xaPoint+r*d+n*max(0.,2.8-cosine*d);
      vec4 top=textureLod(xaRoof,xaRoofUV(p),max(0.,.019*d-.39));
      float weight=(1.-hit)*xaBlock(top,p.y+.47,1.55+.047*d)*smoothstep(-.65,.94,level+r.y*d);
      hit+=weight;
      trees+=weight*(1.-smoothstep(.55,.83,top.a));
    }
    return vec2(hit,trees);
  }
  vec3 reflectedCity(vec3 ray,vec3 n,float floorY,float office,float jitter,float pane){
    vec3 r=reflect(ray,n);
    float influence=(1.-smoothstep(138.,222.,length(xaPoint-cameraPosition)))
      *(1.-smoothstep(241.,306.,xaHeightAGL))*smoothstep(.012,.25,pane)*smoothstep(.035,.29,sgDay);
    float warp=(jitter-.5)*.013+(fract(floorY)-.5)*.005;
    r.y+=warp*influence*office;
    float cosine=max(.14,dot(r,n));
    vec3 tangent=vec3(n.z,0.,-n.x);
    vec2 mirror=vec2(dot(xaPoint,tangent),3.38*floorY)+vec2(dot(r,tangent),r.y)*32./cosine;
    float tower=sampleBay(vec2(floor(mirror.x*.036),38.));
    float edge=mirror.y-7.-tower*tower*51.+jitter*.74;
    float above=smoothstep(-1.8,3.2,edge);
    float h=max(0.,r.y);
    float motion=mix(1.,smoothstep(.015,.38,h),influence);
    float latitude=mix(h*.65,asin(min(1.,h))*.63661977,influence);
    vec2 skyUV=vec2(atan(r.x,-r.z)*.159155+1.033+sgTime*.000047*motion,latitude);
    vec3 cloud=textureLod(xaSky,skyUV,3.4).rgb;
    vec3 env=mix(sgAir,sgZenith,smoothstep(.0,.57,r.y));
    env=mix(env,cloud,.73*sgDay*(1.-sgOvercast));
    vec2 city=mirror*vec2(.37,.275);
    float pattern=step(.36,fract(city.x))*step(.38,fract(city.y));
    pattern=mix(pattern,.4,smoothstep(.16,.9,length(fwidth(city))));
    vec3 opposite=vec3(.096,.089,.081)*(.84+1.4*tower-.74*pattern)*sgDay;
    opposite+=vec3(.033,.021,.014)*sgNight*pattern*tower;
    vec3 reflection=mix(opposite,env,above);
    float openSky=1.;
    if(influence>.001){
      float level=xaHeightAGL+xaPoint.y-xaVisitor.y;
      vec2 cover=acrossStreet(r,n,cosine,level);
      float facing=.5+.5*dot(r,sgSolar);
      vec3 amber=vec3(.964,.467,.201)*(.63+.74*cloud.r);
      env=mix(env,amber,sgDusk*(1.-sgOvercast)*(.23+.51*facing));
      vec3 facade=vec3(.194,.183,.172)*(.98+.27*tower-.39*pattern);
      facade*=.79+.66*max(0.,-dot(n,sgLightDir));
      vec3 block=mix(facade,vec3(.072,.116,.045),cover.y)*sgDay;
      vec3 pavement=vec3(.139,.13,.119)*sgDay;
      float sky=smoothstep(-.067,.133,r.y+.0071*level);
      vec3 local=mix(mix(pavement,env,sky),block,cover.x);
      reflection=mix(reflection,local,influence);
      openSky=mix(1.,(1.-cover.x)*sky,influence);
    }
    float sunDisk=pow(clamp(dot(r,sgSolar),0.,1.),350.);
    reflection+=sgSunTint*sgDirect*sunDisk*(.6+1.7*office)*openSky;
    float reflectance=.104+.12*office+influence*(.037+.148*office);
    return reflection*vec3(.73,.88,.97)*(reflectance+.44*pow(1.-min(1.,cosine),4.));
  }
`
const frame=({x,y,w,h})=>`vec4(${x-5}.,${y-4}.,${x+w+5}.,${y+h+8}.)`

const shading=`
  int code=int(xaCoat.w+.5);
  int clad=0;
  if(code>=48&&code<176){
    clad=(code-48)/16+1;
    code=(code-48)%16;
    if(code==${BAY.timber})code=${BAY.plaster};
  }
  vec3 base=xaCoat.rgb;
  vec2 uv=xaUV.xy,dx=dFdx(uv),dy=dFdy(uv);
  vec3 n=normalize(xaNormal);
  vec3 ray=normalize(xaPoint-cameraPosition);
  vec2 p=abs(n.y)>.7?xaPoint.xz:vec2(dot(xaPoint,vec3(n.z,.0,-n.x)),xaPoint.y);
  vec3 rock=texture2D(xaRock,p*.31).rgb-.501;
  float mottling=texture2D(xaRock,p*vec2(.123,.035)).b-.501;
  float weather=clamp(1.+rock.b*.63+mottling*.74,.78,1.23);
  float relief=.29;
  if(code>=${SIGN}){
    float slot=floor(uv.x);
    vec2 box=vec2(fract(uv.x),1.-uv.y);
    dx.y*=-1.;dy.y*=-1.;
    if(code==${VERTICAL}){
      box=vec2(box.y,1.-box.x);
      dx=vec2(dx.y,-dx.x);dy=vec2(dy.y,-dy.x);
    }
    bool high=code==${TITLE};
    vec2 size=high?vec2(128.,32.)/vec2(textureSize(xaTitle,0)):vec2(256.,64.)/vec2(textureSize(xaSign,0));
    vec2 st=(vec2(mod(slot,1./size.x),floor(slot*size.x))+box)*size;
    vec2 words=high?textureGrad(xaTitle,st,dx*size,dy*size).rg:textureGrad(xaSign,st,dx*size,dy*size).rg;
    float ink=code==${VERTICAL}?words.g:words.r;
    vec3 text=mod(slot,3.)<1.?vec3(.98,.86,.61):vec3(.99,.62,.24);
    if(!high&&slot>=${traditionalSlots}.){
      if(mod(slot,4.)<2.)text=vec3(.91,.914,.857);
      if(base.g>.39)text=mod(slot,3.)>1.?vec3(.006,.041,.097):vec3(.276,.008,.002);
    }else if(base.g>.4)text=vec3(.149,.032,.023);
    if(high)text=mix(vec3(1.,.87,.71),vec3(.96,.126,.044),step(.5,mod(slot,2.)));
    float shade=.68+.36*box.y;
    if(!high)shade*=1.-.09*smoothstep(.04,.147,-mottling-.32*rock.b);
    weather=mix(1.,weather,high?.28:.41);
    float lightbox=!high&&base.g>.39?1.:0.;
    base=mix(base*shade,text,ink);
    float open=smoothstep(5.6,7.1,sgHour)*(1.-smoothstep(22.,24.,sgHour));
    float power=(.34+.66*open)*(.76+.43*sampleBay(vec2(slot,2.)));
    totalEmissiveRadiance+=sgNight*power*(text*ink*(1.12-.97*lightbox)+(.29+.109*lightbox)*base);
    relief=.09;
  }else if(code==${LAMP}){
    float power=mix(1.57,.18,smoothstep(119.,476.,length(xaPoint-cameraPosition)));
    totalEmissiveRadiance+=base*sgNight*power;
    relief=.0;
  }else if(code==${PAINTWORK}||code==${WINDSCREEN}){
    float pane=code==${WINDSCREEN}?1.:0.;
    float rim=1.-max(0.,-dot(n,ray));
    vec3 mirror=reflectedCity(ray,n,.62,.49,.5,.0);
    float gleam=pow(max(.0,dot(reflect(ray,n),sgSolar)),165.);
    totalEmissiveRadiance+=mirror*(.24+.46*pane+.42*rim*rim)+sgSunTint*sgDirect*gleam*.91;
    weather=1.;
    relief=.0;
  }else if(code==${DOORSTEP}){
    // Worn cement down the middle, damp edges and two narrow scores
    // near the nose of each tread. UV y runs from nose to riser.
    float offset=abs(uv.x-.5+.094*rock.r+.05*mottling);
    float worn=1.-smoothstep(.073,.34,offset);
    float stain=smoothstep(-.14,.11,mottling+.56*rock.g);
    float lip=1.-smoothstep(.012,.037,uv.y+.085*rock.r);
    float rear=smoothstep(.87,1.,uv.y+.034*rock.g);
    float edge=1.-smoothstep(.012,.121,min(uv.x,1.-uv.x)+.058*rock.b);
    float joint=min(abs(uv.y-.049),abs(uv.y-.079));
    float aa=clamp(abs(dx.y)+abs(dy.y),.004,.042);
    float score=1.-smoothstep(.005-aa,.005+aa,joint);
    weather*=.98+.17*worn-.29*stain*(1.-worn)+(.34-.31*stain)*lip;
    weather*=1.-.42*rear-.19*edge-.47*score*(1.-smoothstep(.01,.04,aa));
    float wet=sgWet*max(0.,1.+dot(n,ray));
    totalEmissiveRadiance+=sgAir*sgDay*wet*wet*(.009+.056*worn);
  }else if(code==${WASH}){
    float cone=.165+.94*pow(max(.0,1.-uv.y),2.2)+.35*uv.y;
    totalEmissiveRadiance+=(base*1.66+vec3(.21,.055,.017))*cone*sgNight;
  }else if(code<${PAINT}){
    vec2 id=floor(uv);
    float roll=sampleBay(id);
    float variation=sampleBay(id+vec2(17.126,20.785));
    float row=sampleBay(vec2(code<=${BAY.utility}?0.:floor(uv.x*.045),id.y+8.4));
    float column=sampleBay(vec2(id.x,3.43));
    if(code==${BAY.apartment}&&column<.21)code=${BAY.utility};
    float layer=code<${varied}?float(code*4)+floor(roll*4.):float(code+${3*varied});
    if(code>=${BAY.retail}&&code<${varied})layer=float(code*4)+mod(id.x,4.);
    layer+=${4*homes}.;
    bool casement=code==${BAY.barred}||code==${BAY.lane};
    if(code==${BAY.loggia}||code==${BAY.enclosed}){
      // A golden-angle step with less than one slot of jitter keeps the
      // same laundry or plant arrangement off the next two storeys.
      float decor=fract(column+id.y*.381966+roll*.08);
      layer=float(code*8)+floor(decor*8.);
    }
    bool flip=(casement||code==${BAY.loggia}||code==${BAY.enclosed})&&variation>.5;
    if(casement||code==${BAY.apartment}||code==${BAY.utility}){
      float decor=windowPattern(code,id,row,column,roll,flip);
      layer=(code==${BAY.utility}?${BAY.utility*4+4*homes}.:float(code*8))+decor;
    }
    vec4 paint=bayPaint(code,uv,layer,flip,dx,dy,n,ray);
    float clear=1.-smoothstep(.25,.88,max(length(dx),length(dy)));
    float glass=paint.a;
    base=paint.rgb*mix(base,vec3(1.),glass*.58);
    if(code>=${BAY.office}&&code<=${BAY.hotel}||code==${BAY.apartment}||code==${BAY.loggia}){
      weather=mix(1.,weather,.26);
    }
    if(code<${varied}){
      bool home=code<=${BAY.utility};
      float office=code>=${BAY.office}&&code<=${BAY.hotel}?1.:0.;
      float shop=code>=${BAY.hall}&&code!=${BAY.entry}?1.:0.;
      float ground=smoothstep(-.42,1.96,uv.y);
      float fade=.59+.41*ground;
      vec2 suite=vec2(floor(id.x*.32),id.y);
      float bright=sampleBay(id+vec2(42.,6.));
      if(office>.5&&variation>.13)bright=sampleBay(suite+vec2(17.,8.));
      float late=smoothstep(4.8,6.,sgHour)*(1.-smoothstep(21.6,24.,sgHour));
      float probability=.058+late*(.227+office*(row-.56)*.55);
      probability=mix(probability,.225+.693*late,shop);
      if(code==${BAY.avenue}||code==${BAY.timber}){
        totalEmissiveRadiance+=sgNight*base*vec3(.51,.32,.184)*(1.-glass);
      }
      float lit=smoothstep(.96-probability,1.04-probability,bright);
      float level=mix(max(.035,probability*.62),lit,clear);
      float temperature=mix(variation,sampleBay(suite+vec2(2.,17.9)),office*.74);
      vec3 color=mix(vec3(1.,.54,.233),vec3(.68,.855,1.),smoothstep(.55-.33*office,.96-.33*office,temperature));
      if(home){
        if(code==${BAY.stairs}){
          if(id.x<0.){
            // Paired glazed stairwells are mostly dark. Occasional cool
            // lights on the landings stand out from the warmer flats.
            level=.006+mix(.19,smoothstep(.77,.87,bright)*2.6,clear);
            color=vec3(.78,1.,.95);
          }else{
            float landing=smoothstep(.58,.72,bright);
            level=.031+mix(.139,landing*.38,clear);
          }
        }
        float warm=sampleBay(id+vec2(1.49,32.3));
        vec3 tint=mix(vec3(.72,.84,1.),vec3(1.,.81,.62),warm);
        base=mix(base,paint.rgb*tint*(.72+variation*.46),glass*.83);
        if(code==${BAY.apartment}||code==${BAY.loggia}){
          vec2 q=fract(uv);
          if(code==${BAY.loggia}||column>.56||abs(q.x-.5)<.36&&q.y>.21&&q.y<.88){
            clad=0;
            base=mix(base,paint.rgb,clear*(1.-glass)*.48);
          }
        }
        if(casement||code==${BAY.utility}){
          bool old=code==${BAY.barred};
          vec4 frame=old?${frame(openings.barred)}:casement?${frame(openings.lane)}:${frame(openings.utility)};
          vec2 q=vec2(fract(uv.x),1.-fract(uv.y))*256.;
          bool sash=all(greaterThanEqual(q,frame.xy))&&all(lessThanEqual(q,frame.zw));
          bool beam=old&&q.y>=229.&&q.y<249.;
          if(old&&clad==0)clad=1;
          if(sash||beam){
            clad=0;
            base=mix(base,paint.rgb*(beam?.74:.83),clear*(1.-glass));
          }
          if(casement){
            float runoff=smoothstep(.023,.17,-mottling-.27*rock.b);
            float stain=smoothstep(.021,.18,.55*rock.b-mottling);
            float below=smoothstep(frame.w-3.,frame.w,q.y);
            float drip=1.-smoothstep(.0,23.,abs(abs(q.x-128.)-(128.-frame.x)));
            float damp=1.-smoothstep(0.,45.,q.y);
            float age=.41+.59*column;
            base*=1.-(1.-glass)*clear*age*(.15*runoff+stain*(.08+.225*damp+.42*below*drip));
          }
        }
      }
      float litLevel=level*(.35+.81*roll)*sgNight;
      vec3 room=vec3(.08)+paint.rgb*1.76;
      if(home){
        float through=clamp(.42+paint.b*2.4,.48,1.);
        room*=through*mix(1.,.64+.45*fract(uv.y),clear);
        if(sgNight>.001&&code!=${BAY.stairs}){
          float source=.2+.6*variation;
          float pool=1.-smoothstep(.09,.43,abs(fract(uv.x)-source));
          room*=mix(1.,.34+1.04*pool,clear);
        }
      }
      if(code>=${BAY.retail}){
        litLevel*=.91;
        float light=mix(.64,1.27,smoothstep(.32,.94,fract(uv.y)));
        room=vec3(.006)+paint.rgb*light;
        color=mix(color,vec3(.94,.871,.737),.34);
      }
      totalEmissiveRadiance+=glass*litLevel*color*room*(.96+shop*.96);
      totalEmissiveRadiance+=shop*base*(.104+.164*sgNight);
      vec3 reflection=reflectedCity(ray,n,uv.y,office,roll,glass);
      vec3 filterColor=mix(vec3(1.),mix(vec3(.21),xaCoat.rgb,.79),office*.61);
      if(home){
        float daylight=code==${BAY.barred}?.16+.23*variation:.53+.68*variation;
        reflection*=vec3(.93,.93,.9)*daylight;
      }
      totalEmissiveRadiance+=filterColor*glass*reflection*(1.-shop*.21+.16*sgWet)*fade;
      base*=fade*(1.+(variation-.5)*(home?.107:.227)*clear+(column-.5)*.067);
      base*=1.-.25*(1.-smoothstep(.0,.15,uv.y));
      base*=mix(1.,.89+(roll-.5)*.45*clear,glass);
      relief*=1.-glass;
      weather=mix(weather,1.,glass*.93);
      if(uv.y<0.){base=xaCoat.rgb*.53;totalEmissiveRadiance=vec3(.0);}
    }
    ${courses}
    if(code==${BAY.roof}||code==${BAY.tiles}||code==${BAY.steel}){
      float grain=texture2D(xaRock,xaPoint.xz*.036).b-.501;
      weather*=clamp(1.+grain*1.55,.76,1.24);
    }
    if(code==${BAY.roof}){
      vec2 pad=uv*vec2(.74,.97);
      float cut=masonry(pad,vec2(1.),vec2(.013,.018),0.);
      float repair=sampleBay(floor(pad)+floor(97.*xaCoat.rg));
      float visibility=1.-smoothstep(.096,.44,max(length(dx),length(dy)));
      float stain=1.-smoothstep(.018,.113,abs(fract(pad.y+.5)-.5));
      float seal=smoothstep(.77,.91,repair)*smoothstep(-.034,.044,mottling+.32*rock.r);
      weather*=1.+visibility*((repair-.5)*.184-.243*cut-.093*stain-.224*seal);
      if(xaUV.z>0.){
        vec2 edge=(xaUV.zw-abs(uv))*3.58;
        float d=min(edge.x,edge.y);
        float aa=clamp(1.79*max(length(dx),length(dy)),.024,.56);
        float lip=1.-smoothstep(.19-aa,.19+aa,d);
        float gutter=1.-smoothstep(.48-aa,.48+aa,d);
        float damp=1.-smoothstep(.48,1.27,d);
        float grime=smoothstep(-.103,.076,mottling+.34*rock.b);
        weather*=1.+visibility*(.84*lip-.43*gutter-.25*damp*grime);
      }
    }
    if(code==${BAY.guard}){
      totalEmissiveRadiance+=base*glass*sgNight*vec3(1.2,.94,.68);
      totalEmissiveRadiance+=reflectedCity(ray,n,.39,.0,.5,.0)*.51;
    }
    if(code==${BAY.earth}){
      float stain=texture2D(xaRock,p*.056).b-.501;
      float cover=smoothstep(-.017,.054,stain+mottling*.38+rock.b*.27);
      base=mix(base,vec3(.154,.132,.084),cover*.78);
      if(n.y>.65)base=mix(base,vec3(.083,.113,.046),.67*cover);
      weather*=clamp(1.+stain*1.83,.67,1.24);
      relief=.63;
    }
  }
  diffuseColor.rgb=base*weather*(1.-sgWet*.134);
`

export function glazing(uniforms,{slots,titles}){
  const material=new T.MeshLambertMaterial()
  let maps
  material.customProgramCacheKey=()=> 'xian-districts'
  material.onBeforeCompile=s=>{
    maps??={xaBays:{value:atlas(uniforms.compact?.value)},xaSign:{value:lettering(slots)},xaTitle:{value:lettering(titles,true)},
      xaRock:{value:plate('rock')},xaSky:{value:plate('sky')}}
    Object.assign(s.uniforms,uniforms,maps)
    s.vertexShader='attribute vec4 coat;\n'+vertex+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      xaPoint=position;xaNormal=normal;xaUV=vec4(uv,0.,0.);
      if(coat.w>=${SIGN}.)xaUV.x=floor(uv.x*.5)+.001+.998*mod(uv.x,2.);
      xaCoat=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.w);
      // The signed deck UVs share a centre. Their absolute values
      // interpolate the half-spans on nearly rectangular roofs.
      if(coat.w==${FLAT_DECK}.){
        xaCoat.w=${BAY.roof}.;
        xaUV.zw=abs(uv);
      }
    `)
    s.fragmentShader=atmosphereFields+vertex+wall+joints+s.fragmentShader
      .replace('#include <color_fragment>',shading)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 slope=rock.r*vec3(n.z,.0,-n.x)+rock.g*vec3(.0,1.,.0);
        normal=normalize(normal+mat3(viewMatrix)*slope*relief);
      `)
  }
  return material
}
