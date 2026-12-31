import {stratus} from './stratus.js'

// The high sun exposes detail across the plain. The backlit towers
// beyond Zhuque Gate are about 2 km away. Let the ordinary aerosol
// layer take over gradually between them and the distant ridges.
export const plainAir=`
  float highSunOnPlain(float height){
    return smoothstep(.18,1.,sgDirect)*smoothstep(.185,.515,sgSolar.y)
      *(1.-smoothstep(497.,920.,height));
  }
  float clearReach(float sun,float range){
    return sun*(1.-smoothstep(1960.,7830.,range));
  }
`

// Clouds between two slopes scatter light well above the aerosol layer.
// The horizon mesh has no scene depth, so it also calls this directly.
export const mountainAir=`
  vec3 mountainLight(vec3 colour,vec3 eye,vec3 p,float range){
    float hill=smoothstep(686.,1120.,min(eye.y,p.y));
    float deck=sgOvercast*(1.-.78*sgRain)*smoothstep(.036,.36,sgSolar.y);
    if(hill*deck<.001)return colour;
    float path=range*smoothstep(59.,466.,range);
    float mist=hill*deck*(1.-exp(-path*.00088));
    vec3 diffuse=mix(sgAir,vec3(.423,.623,.907),.8);
    return mix(colour,diffuse,.613*mist);
  }
`

// The survey is roughly 400 m above sea level. The low, dusty layer is
// measured from the plain so it fades on a climb into the Qinling.
export const colour=`
  ${stratus}
  ${plainAir}
  ${mountainAir}
  vec3 streetscape(vec3 colour, float z) {
    vec3 ray=mat3(world)*beam(coord);
    vec3 eye=world[3].xyz;
    vec3 p=eye+z*ray;
    float range=length(ray)*z;
    float sunlit=sgDay*sgDirect;
    float clear=highSunOnPlain(eye.y);
    float l=dot(colour,vec3(.2126,.7152,.0722));
    if(z<clip.y*.994){
      if(sunlit>.01 && z<1900.){
        vec2 cloud=p.xz+sgLightDir.xz*max(0.,1175.-p.y)/max(sgLightDir.y,.21);
        vec2 uv=(cloud+sgTime*vec2(-5.636,2.86))*.00026415;
        float density=.69*texture2D(airMass,uv).r+.31*texture2D(airMass,uv*1.84-.127).r;
        float shade=smoothstep(.49,.68,density)*sunlit*(1.-smoothstep(760.,1900.,z));
        colour*=1.-vec3(.214,.193,.169)*shade*(1.-smoothstep(.4,1.6,l));
      }
      // Most materials already include quadratic long-distance fog.
      // Only add the first part of the path here. Skip the sky dome.
      float density=range*sgHaze;
      float low=exp(-max(0.,(eye.y+p.y)*.5-420.)*.0027);
      float film=low*exp(-density*density)*(1.-exp(-density*1.22));
      float forward=smoothstep(.3,.97,dot(normalize(ray),sgSolar));
      // On clear days, retain the sunward veil. In the opposite direction
      // the shaded faces of towers remain distinct across the Ba River.
      float side=1.-forward*smoothstep(112.,963.,range);
      film*=1.-.65*sunlit*side*(1.-.41*sgDusk);
      float reach=clearReach(clear,range)*smoothstep(120.,553.,range);
      film*=1.-.916*reach;
      vec3 haze=sgAir*vec3(.879,.859,.835)+.12*forward*sunlit*sgSunTint;
      float close=smoothstep(12.,139.,range)*mix(.265,1.,smoothstep(64.,420.,range));
      close=mix(close,smoothstep(7.,128.,range),max(sgRain,sgOvercast*.76));
      colour=mix(colour,haze,film*close*(.44+.56*sgDay)*(1.-.54*sgRain));
      float dust=sunlit*(1.-sgDusk)*low*(1.-exp(-.00041*max(0.,range-247.)));
      dust*=1.-.95*reach;
      float along=1.-smoothstep(.038,.41,abs(ray.y)/length(ray));
      vec3 scattered=sgAir*mix(vec3(1.033,1.258,1.72),vec3(.912,1.008,1.145),clear);
      colour=mix(colour,scattered,dust*along*(.64+.308*forward));
      colour=mountainLight(colour,eye,p,range);
      colour=nightMist(colour,eye,p,range);
    }else{
      float day=sgDay*(1.-sgDusk)*(1.-sgOvercast);
      colour=mix(colour,sgAir,.061*day*(1.-smoothstep(.41,.95,l)));
      float nearPlain=1.-smoothstep(542.,1306.,eye.y);
      vec3 direction=normalize(ray);
      float path=1.-smoothstep(.0,.223,abs(direction.y));
      colour*=1.-vec3(.117,.141,.107)*path*clear;
      // Looking west from the wall, forward scatter desaturates the
      // lower sky. Across the Ba River the opposite sky stays blue.
      float lowSky=clear*(1.-smoothstep(.172,.455,direction.y))*smoothstep(-.014,.136,direction.y);
      float glare=smoothstep(.34,.77,dot(direction,sgSolar));
      colour.r*=1.-.106*lowSky*(1.-glare);
      colour=mix(colour,sgAir*vec3(.947,.843,.804),.565*glare*lowSky);
      colour+=sgAir*vec3(.368,.562,.77)*(1.-clear)*path*sunlit*(1.-sgDusk)*nearPlain;
    }
    return colour;
  }

  varying float sceneKey;
  vec3 printColour(vec3 light){
    vec3 weight=vec3(.2126,.7152,.0722);
    vec3 rgb=max(vec3(0.),light);
    float l=dot(rgb,weight);
    float day=sgDay*(1.-sgDusk*.78);
    float darkStreet=1.-smoothstep(.058,.182,sceneKey);
    float exposure=darkStreet*day*smoothstep(.11,.54,sgSolar.y);
    float blueHour=smoothstep(-.124,-.026,sgSolar.y)*(1.-smoothstep(.018,.216,sgSolar.y));
    float shade=1.-smoothstep(.017,.259,l);
    float sky=smoothstep(.011,.15,rgb.b-rgb.r);
    float sun=smoothstep(.1,.56,l);
    float green=smoothstep(.005,.11,rgb.g-.5*(rgb.r+rgb.b));
    float amber=smoothstep(.03,.42,rgb.g-2.4*rgb.b)*sgNight;
    float neutral=.028*(1.-.93*amber)+day*(.041+.017*shade+.106*green+.074*sky);
    float clear=sgDirect*sgDay;
    float late=clear*(1.-smoothstep(.132,.557,sgSolar.y));
    float saturation=clear*(.081+.052*shade+.09*green+.08*sky)+.065*late;
    rgb=max(vec3(0.),mix(rgb,vec3(l),neutral-saturation));
    rgb*=mix(vec3(1.),mix(vec3(.99,1.,1.024),vec3(1.014,1.,.986),sun),day);
    rgb*=1.+exposure*(.47+.49*sgWet)*(.37+.63*smoothstep(.005,.09,l));
    rgb*=1.+darkStreet*blueHour*(.44+.83*sgWet)*(1.-smoothstep(.136,.66,l));
    rgb=pow(rgb,vec3(1.012+.012*day+.029*clear+.029*late));
    rgb+=vec3(.0037,.0041,.00495)*exp(-14.*l)*(.46+.54*sgDay);
    // Reserve a curved shoulder for sky, stone railings and gilding.
    // Compress by the brightest channel before losing colour to glare.
    float peak=max(max(rgb.r,rgb.g),rgb.b);
    if(peak>.67){
      float over=peak-.67;
      float mapped=.67+.33*over/(.33+over);
      rgb*=mapped/peak;
      rgb=mix(rgb,vec3(mapped),(.24*(1.-amber*.997)+late*.291)*over/(.82+over));
    }
    return rgb;
  }
`
