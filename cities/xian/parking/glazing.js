import {bindScenery} from '../../../src/models/stage-material.js'
import {weatherUniforms,atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {obstructions} from '../render/roofs.js'

const fragment=atmosphereFields+obstructions+`
  varying vec3 worldBlock;
  varying float facadeShade;
  uniform sampler2D xiSky;

  // Sample the roof and tree atlas along the reflected ray. Keep the
  // screen-space height of the opposite windows continuous as the car
  // moves between the discrete samples.
  vec3 reflectedGlazing(vec3 ray,vec3 p,float distanceToEye,float gloss){
    float day=sgDay,night=sgNight;
    float sky=smoothstep(.003,.566,ray.y);
    vec3 skyColour=mix(sgAir,sgZenith,sky);
    vec2 skyUV=vec2(atan(ray.x,-ray.z)*.159155+1.034+sgTime*.000047,
      asin(clamp(ray.y,0.,1.))*.63662);
    vec3 cloud=textureLod(xiSky,skyUV,1.15+2.*gloss).rgb;
    skyColour=mix(skyColour,cloud,.644*day*(1.-sgOvercast)*sky);
    vec3 horizon=vec3(.113,.121,.122)*day+vec3(.046,.031,.025)*night;
    vec3 env=mix(horizon,skyColour,smoothstep(-.013,.134,ray.y));
    float visible=(1.-smoothstep(52.,103.,distanceToEye))*(1.-smoothstep(.57,.94,abs(ray.y)));
    if(visible<=0.)return env;
    float cover=0.,trees=0.;
    for(int i=0;i<5;i++){
      float d=5.1+3.35*float(i)+2.31*float(i*i);
      vec3 at=p+ray*d;
      vec4 block=textureLod(xaRoof,xaRoofUV(at),max(0.,.021*d-.27));
      float weight=(1.-cover)*xaBlock(block,at.y+.32,1.22+.042*d);
      cover+=weight;
      trees+=weight*(1.-smoothstep(.55,.84,block.a));
    }
    vec3 hit=p+ray*23.;
    vec2 spot=vec2(hit.x*.78-.626*hit.z,hit.y)/vec2(2.71,3.13);
    vec2 edge=abs(fract(spot)-.5);
    float wall=smoothstep(.297,.388,max(edge.x,edge.y));
    float on=fract(sin(dot(floor(spot),vec2(11.46,13.91)))*291.316);
    vec3 face=vec3(.162,.152,.123)*(.334+.84*wall)*day;
    face+=vec3(.519,.363,.201)*(1.-wall)*night*smoothstep(.725,.855,on);
    vec3 leaf=vec3(.048,.069,.027)*day+vec3(.009,.012,.011)*night;
    return mix(env,mix(face,leaf,trees),visible*cover);
  }

  vec3 deckReflection(vec3 env,vec3 p,vec3 ray,float roughness,out float indoor){
    vec4 shade=textureLod(xaRoof,xaRoofUV(p),.28);
    indoor=xaBlock(shade,p.y+1.2,1.7)*smoothstep(.55,.93,shade.a);
    vec3 ceiling=vec3(.066,.059,.051)*(.41+.59*sgDay);
    return mix(env,ceiling,indoor*.814);
  }
`

export function lighting(map){
  return Object.freeze({
    fragment,
    bind:shader=>bindScenery(shader,program=>{
      const u=weatherUniforms(map)
      Object.assign(program.uniforms,u,{xiSky:{value:plate('sky')}})
    })
  })
}
