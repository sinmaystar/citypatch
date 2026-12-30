import {lane} from './plan.js'
import {arcadeStart,arcadeEnd,arcadeWidth,bay} from './market.js'

// Slotted iron covers and the two gutters follow the drip line of the
// actual arch. Keep the contact patches under the carts on this surface.
export const runoff=/* glsl */`
  if(k==14.){
    float u=m.x-${arcadeStart};
    float span=${(arcadeEnd-arcadeStart).toFixed(4)};
    float v=abs(m.y-(${lane}));
    float kerb=v-${arcadeWidth*.5+.167};
    float t=fract(u/${bay}+.5)-.5;
    float du=t*${bay};
    float activeLane=smoothstep(-3.544,-2.836,min(u,span-u));
    float channel=activeLane*(1.-smoothstep(.119,.151,abs(kerb)+.033*leak));
    float edge=activeLane*(1.-smoothstep(.007,.019,abs(abs(kerb)-.134)));
    float centre=activeLane*(1.-smoothstep(.014,.047,abs(kerb)+.014*grain.x));
    vec2 cover=vec2(du,kerb);
    float border=rect(cover,vec2(.463,.247))*activeLane;
    float surround=rect(cover,vec2(.406,.195))*activeLane;
    vec2 ribs=bars(cover*vec2(12.37,6.13),vec2(.217,.061));
    float metal=max(ribs.x,ribs.y);
    float grit=texture2D(villageStone,m*vec2(.341,.128)).b-.5;
    float tread=activeLane*(1.-smoothstep(.626,1.74,abs(kerb)-grit));
    dye*=clamp(1.-tread*(.119+.49*grit)-.162*channel-.216*edge-.172*centre,.298,1.186);
    dye=mix(dye,vec3(.091,.084,.071)*(1.+.643*stain),border);
    dye=mix(dye,vec3(.021,.018,.015)*(1.+metal*2.21)+vec3(.044)*metal,surround);
    relief-=.007*channel+.004*border+.021*surround*(1.-metal)+.009*centre;
    shine=mix(shine,.529*metal+.034,surround);
    float under=activeLane*(1.-smoothstep(-.531,.19,kerb+.057*grain.x));
    wet*=1.-under*.77;
    film+=.563*under;
    float horizontal=1.-smoothstep(2.94,5.94,v);
    float shop=1.-smoothstep(.19,3.441,abs(v-5.37));
    if(sgHour>=5.5&&sgHour<23.5){
      float fixture=(1.-smoothstep(.023,2.54,${bay*.5}-abs(du)))*under;
      spill+=sgNight*activeLane*(horizontal*.032+fixture*.072+shop*.119)*vec3(1.,.71,.37);
    }
  }
`
