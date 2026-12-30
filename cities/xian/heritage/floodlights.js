import {bellTower} from './layout.js'

const c=Math.cos(bellTower.angle),s=Math.sin(bellTower.angle)

// North stairs and the three open faces use different lighting. Below
// the balcony, the cooler wash during twilight gives way to an amber
// flood. The stone railing and the gold eaves have separate lamps.
export const towerLight=/* glsl */`
  vec2 towerPlan(vec3 p){
    return abs(mat2(${c},${-s},${s},${c})*(p.xz-vec2(${bellTower.x},${bellTower.z})));
  }

  // Eight tile courses across each repeat. Resolve each lapped edge at
  // street level, then retain the broader streaks from repairs and runoff.
  float rolledTiles(vec2 uv,vec2 footprint){
    vec2 course=uv*8.;
    float x=course.x*6.2831853;
    float visible=1.-smoothstep(.36,1.,footprint.x);
    float broad=sin(x*.137+.09*course.y)*.082+cos(x*.041-.036*course.y)*.057;
    float overlap=cos(course.y*6.2831853);
    float wear=firing(floor(vec2(course.x,-course.y*.34)));
    return 1.+broad+visible*(-.43*cos(x)+.315*sin(x))
      +(wear*.21-.134*overlap)*(1.-smoothstep(.34,.94,max(footprint.x,footprint.y)));
  }

  vec3 washTiles(vec3 light,vec2 uv,vec3 point,vec3 normal,float civil){
    vec2 plan=towerPlan(point);
    float diagonal=abs(plan.x-plan.y)*.707107;
    float drop=abs(uv.y)*2.;
    float lip=exp(-1.46*drop),side=exp(-2.43*diagonal);
    float throwLight=.5+.5*cos(5.04*min(plan.x,plan.y));
    float slope=.52+.48*dot(normal,vec3(-.47,.44,.74));
    vec3 glaze=light*mix(vec3(.97,.59,.282),vec3(.85,.916,.893),civil);
    float base=(.57+.714*slope)*(.66+.341*exp(-.238*drop));
    float beam=lip*(.67+.39*throwLight)+side*(1.115+.17*lip);
    // The strip along the hip is narrower and brighter than the pool
    // reflected by the glazed barrel tiles on either side.
    float ridge=exp(-5.18*diagonal);
    beam+=civil*(1.67*ridge+lip*(.56+.36*throwLight));
    glaze+=civil*vec3(.048,.045,.035)*slope;
    vec3 lamp=mix(vec3(1.,.715,.157),vec3(.849,1.,.74),civil);
    float outer=smoothstep(11.57,12.85,max(plan.x,plan.y));
    glaze*=mix(vec3(1.),vec3(1.035,.815,.797),civil);
    vec3 wash=glaze*base+(glaze*1.21+lamp*.339)*beam;
    return wash*mix(vec3(1.),vec3(.59,.285,.162),outer*(1.-.734*civil));
  }

  vec3 illumination(vec3 light,float lamp,float layer,float power,vec2 uv,vec3 point,vec3 normal){
    vec3 warmth=vec3(1.34,1.263,.323);
    float civil=smoothstep(-.156,-.077,sgSolar.y);
    if(lamp>21.5){
      // Warm grazers under the two painted bands. The brackets shade
      // the upper edge, with brighter pools between the scrolls.
      float lap=.5+.5*cos(12.56637*uv.x);
      float edge=1.-smoothstep(.16,.873,abs(uv.y));
      float pool=.79+.21*lap+.29*edge;
      vec3 amber=light*vec3(1.63,1.24,.43);
      vec3 white=light*vec3(1.686,1.551,1.31)+vec3(.327,.232,.103)*pool;
      return mix(amber,white,civil)*pool;
    }
    if(lamp>20.5){
      float face=.38+.62*max(.0,dot(normal,vec3(-.707,.0,.707)));
      float lift=.128+.119*face;
      vec3 glow=mix(vec3(.99,.49,.12),vec3(1.,.728,.458),civil);
      return light*mix(vec3(1.12,.84,.409),vec3(1.23,1.,1.),civil)+glow*lift;
    }
    if(lamp>.5&&lamp<1.5){
      float height=platformHeight(uv);
      float heat=1.-smoothstep(.139,.821,height);
      float energy=light.r*mix(1.486,1.02,heat);
      float north=1.-smoothstep(1.44,2.02,power);
      vec3 gold=vec3(1.,mix(.393,.537,heat),mix(.069,.031,heat));
      vec3 neutral=mix(vec3(.966,.591,.458),vec3(1.13,.766,.469),heat);
      float pool=.5+.5*cos(.874*(point.x+point.z));
      float focus=pool*pool*pool;
      float beam=mix(.713+.475*focus,1.043,height);
      beam=mix(beam,1.027+.106*focus+.658*heat+.092*pool,civil);
      float trace=1.-smoothstep(.13,.43,abs(uv.x*4.-4.86));
      beam*=1.-trace*.256;
      float recess=smoothstep(.759,1.,height);
      beam*=1.-civil*.22*recess;
      energy*=beam*(.906+.224*heat+.036*civil);
      vec3 stair=light*mix(vec3(1.124,1.014,.514),vec3(1.17,1.15,.99),civil);
      gold=mix(gold,neutral,civil);
      return mix(energy*gold,stair,north*.947)*(1.-.057*north);
    }
    if(lamp>3.5&&lamp<4.5){
      float mouth=smoothstep(2.1,4.77,uv.x);
      float arch=1.-smoothstep(.1,.87,abs(normal.y));
      if(power<3.)return light*vec3(1.41,1.5,.531)*(.58+.42*arch);
      vec3 wash=mix(vec3(.762,.517,.731),vec3(1.16,.772,.135),mouth);
      vec3 amber=mix(light*wash,light.r*vec3(1.014,.525,.083),.819*mouth);
      return mix(amber,light*vec3(2.35,2.36,1.53),civil)*(.61+.39*arch);
    }
    if(lamp>4.5&&lamp<5.5){
      light*=1.+.289*civil;
      float upright=1.-abs(normal.y);
      float shadow=1.-.25*max(0.,-normal.y);
      return light*vec3(.626,.743,.864)*shadow*(.64+.356*upright);
    }
    if(lamp>7.5&&lamp<8.5){
      if(layer>4.5)return light*vec3(.87,.824,.494);
      if(layer>3.5)return washTiles(light,uv,point,normal,civil);
      float slope=.5+.5*dot(normal,vec3(-.47,.44,.74));
      vec3 tile=light*mix(vec3(.92,.637,.31),vec3(.876,.917,1.08),civil);
      return tile*(.71+.54*slope)+vec3(.082,.117,.092)*civil*slope;
    }
    if(lamp>8.5&&lamp<9.5){
      float edge=smoothstep(2.13,2.4,power);
      return light*mix(vec3(1.12,.759,.317),vec3(1.51,1.36,1.034),civil)
        +edge*mix(vec3(.68,.49,.042),vec3(.94,1.13,.56),civil);
    }
    if(lamp>9.5&&lamp<10.5){
      float paper=.5+.5*cos(uv.x*6.283);
      return light*mix(vec3(.91,1.12,.52),vec3(2.136,1.38,1.13),civil)
        +civil*vec3(.191,.018,.012)*(.54+.46*paper);
    }
    if(lamp>10.5&&lamp<11.5){
      float highlight=pow(max(0.,dot(normal,vec3(.30,.07,.951))),14.);
      return light*vec3(.273,.253,.094)*(1.+1.71*highlight);
    }
    if(lamp>11.5&&lamp<12.5){
      float h=clamp(-uv.y/1.5,0.,1.);
      float along=abs(uv.x*5.);
      float post=abs(along-6.22);
      float beam=exp(-post*post*(.31+.66*h));
      float base=smoothstep(.0,.16,h);
      float edge=1.-smoothstep(.83,1.,h);
      float wash=.43+.82*beam*(.63+.37*base);
      vec3 gold=mix(vec3(1.69,1.31,.129),vec3(2.49,1.77,.733),civil);
      return light*gold*wash*(.78+.22*base)*(.64+.36*edge);
    }
    if(lamp>16.5&&lamp<17.5){
      float broad=.56+.44*abs(dot(normal,vec3(-.772,.0,.636)));
      return light*(1.+civil*broad*vec3(.681,.106,.084))+
        vec3(.097,.007,.003)*broad*civil;
    }
    if(lamp>18.5&&lamp<19.5)return light*mix(vec3(1.),vec3(1.37,1.298,1.12),civil);
    if(lamp>15.5)return light;
    if(lamp>14.5)return light*vec3(1.21,.809,.474);
    if(lamp>13.5)return light*vec3(.37,.396,.452);
    if(lamp>12.5)return light*vec3(1.46,1.24,1.15);
    if(lamp>6.5&&lamp<7.5)return light*vec3(1.46,.81,.35);
    float turn=dot(normal,normalize(vec3(.46,-.91,.33)));
    float lit=.875+.196*turn;
    float accent=.981+.081*sin(point.x*2.01+point.z*1.844);
    if(layer<.5&&lamp<.5)warmth=vec3(1.157,1.112,.311);
    if(layer>4.5&&layer<6.5||layer>17.5){
      float hue=smoothstep(.05,.321,light.g);
      warmth=mix(warmth,vec3(1.51,1.271,.173),hue);
      light.r+=max(0.,light.g-light.r*.586)*.943;
    }
    return light*mix(warmth,vec3(1.74,1.496,1.118),civil*.737)*lit*accent;
  }
`
