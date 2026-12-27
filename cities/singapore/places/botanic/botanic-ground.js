// Reuse the terrain's filtered photographs and survey so the lawns pick
// up the same weather, tree shadows and tile transitions as the park.
export const botanicGround=`
    if(p.x> -7590.&&p.x< -7310.&&p.y> -4470.&&p.y< -4150.){
      vec2 valley=(p-vec2(-7452.,-4309.))*vec2(.0080,.00695);
      float garden=(1.-smoothstep(.56,1.,length(valley)))*(1.-smoothstep(.44,.9,habitat.x));
      float grade=length(vec2(dFdx(groundPt.y),dFdy(groundPt.y)))/max(.01,length(dFdx(p))+length(dFdy(p)));
      float margin=riparian.y*smoothstep(-.3,.155,riparian.x)
                  *(1.-smoothstep(.24,1.04,riparian.x+.33*(stains-.5)));
      float dry=smoothstep(.37,.688,.43*big+.57*stains+.35*grade);
      float tuft=smoothstep(.22,.69,.672*grit+.328*stains);
      vec3 valleyGrass=mix(vec3(.041,.083,.024),vec3(.119,.155,.051),dry);
      vec3 nearGrass=mix(turf*vec3(.42,.762,.49),mowed*vec3(.67,.937,.65),.59);
      vec3 lawn=mix(soil*vec3(.973,.941,.81),valleyGrass,.46);
      lawn=mix(lawn,nearGrass,near*.31)*mix(.82,1.19,tuft);
      lawn=mix(lawn,mulch*vec3(.655,.749,.563),canopy*.324);
      vec3 damp=mix(vec3(.082,.077,.048),loam*vec3(.744,.722,.593),tuft);
      lawn=mix(lawn,damp,margin);
      float dryLand=smoothstep(-.085,.291,riparian.x);
      soil=mix(soil,lawn,garden*dryLand*.94);
      paved*=1.-garden*dryLand;
    }
`
