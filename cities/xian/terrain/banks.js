import {besideCuihua,cuihuaReflection} from '../cuihua/reflection.js'
import {moatLight} from './moat-light.js'
import {openWater,moatWater} from '../render/water.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {mesh} from '../../../src/models/structures/kit.js'
import {surveyBounds} from '../../../src/models/structures/buffer.js'
import {besideTheatre,theatreReflection} from '../modern/reflection.js'
import {besideChanba,chanbaReflection} from '../chanba/reflection.js'
import {besideTang,tangReflection} from '../tang/reflection.js'
import {atlas,haze,bearing} from './outlook.js'

const materials=new WeakMap(),reflections=new WeakMap(),moats=new WeakMap()

const mountainLakes=[null,new WeakMap(),new WeakMap()]
const chanbaLakes=[null,new WeakMap(),new WeakMap()]
const tangLakes=[null,new WeakMap(),new WeakMap()]

function liquid(data,u,nearTheatre,id,bank,hill,hasMoat=false){
  const cache=hasMoat?moats:nearTheatre?reflections:mountainLakes[hill]??chanbaLakes[bank]??tangLakes[id]??materials
  if(cache.has(u))return cache.get(u)
  const lake=nearTheatre?theatreReflection(data.modern.lake):hill?cuihuaReflection(data.cuihua,hill):bank?chanbaReflection(data.chanba,bank):id?tangReflection(data.tang,id):null
  const material=new T.ShaderMaterial({
    uniforms:{...u,...atlas(data),...lake?.uniforms,xaCurrent:{value:plate('rock')}},
    vertexShader:`
      attribute float depthToBed;
      ${hasMoat?'attribute float inMoat;varying float moat;':''}
      varying float bed;
      varying vec3 wp;
      void main(){
        wp=position;
        ${hasMoat?'moat=inMoat;':''}
        bed=depthToBed;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    fragmentShader:`
      ${atmosphereFields}
      ${haze}
      ${bearing}
      varying float bed;
      varying vec3 wp;
      uniform sampler2D xaCurrent;
      ${hasMoat?'varying float moat;'+moatLight:''}
      ${lake?.code??''}

      vec2 flow(vec2 p){
        mat2 skew=mat2(.7961,.6052,-.6052,.7961);
        vec2 drift=vec2(.013,-.009)*sgTime;
        vec2 a=texture2D(xaCurrent,p*.043+drift).rg-.5;
        vec2 b=texture2D(xaCurrent,skew*p*.109-drift*1.07+a*.126).rg-.5;
        vec2 c=texture2D(xaCurrent,p*.48+drift*3.83+b*.18).rg-.5;
        return a*.43+b*skew*.52+c*(.24+.4*sgRain);
      }

      void main(){
        vec3 ray=cameraPosition-wp;
        float d=length(ray);
        if(d>1420.)discard;
        vec3 eye=normalize(ray);
        vec2 motion=flow(wp.xz);
        vec3 normal=normalize(vec3(motion.x,.674,motion.y));
        float dotNE=clamp(dot(normal,eye),.0,1.);
        vec3 reflected=reflect(-eye,normal);
        float edge=1.-smoothstep(.05,.86,bed);
        float fresnel=.052+.78*pow(1.-dotNE,4.8);
        float high=clamp(reflected.y*1.46,0.,1.);
        vec3 sky=mix(sgAir,sgZenith,high);
        float facing=pow(max(dot(reflected,sgSolar),0.),14.);
        sky+=vec3(.88,.296,.083)*sgDusk*facing;
        vec3 fill=mix(vec3(.0011,.005,.009),vec3(.042,.088,.066),sgDay);
        float humus=texture2D(xaCurrent,wp.xz*.022).b;
        fill=mix(fill,vec3(.098,.125,.076)*(.045+.93*sgDay),edge*humus);
        vec4 bar=channelAt(wp.xz);
        if(bar.r>.001){
          vec3 river=streamColour(bar,wp.xz,humus-.5);
          float light=.031+.691*sgDay+.299*sgDirect+.223*sgOvercast*sgDay;
          fill=mix(fill,river*light,smoothstep(.0,.42,bar.r));
        }
        float sun=max(0.,dot(normal,normalize(eye+sgLightDir)));
        float ripple=pow(sun,264.)+1.6*pow(sun,1373.);
        float band=1.-smoothstep(95.,420.,d);
        vec3 color=mix(fill*(.79+humus*.33),sky*.43,fresnel);
        if(bar.r>.0){
          float gloss=smoothstep(.17,.74,bar.r)*(1.-smoothstep(.147,.923,dotNE));
          color=mix(color,sky*(.844+.384*motion.x),gloss*(.537+.076*humus));
        }
        color+=sgSunTint*sgDirect*ripple*(.078+.96*band);
        color+=sgAir*edge*.027*(1.+motion.x);
        ${lake?'color=lakeReflection(color,wp,eye,motion);':''}
        ${hasMoat?'color=moatSurface(color,eye,motion,sky,edge,humus,d);':''}
        vec3 farTint=topography(wp,vec3(0.,1.,0.),motion,bar);
        color=airColor(mix(color,farTint,smoothstep(651.,1390.,d)),wp,d);
        gl_FragColor=vec4(color,1.);
        #ifndef TONE_MAPPING
          gl_FragColor.a=${hasMoat?'moat>.5?'+moatWater+':':''}${openWater};
        #endif
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  })
  cache.set(u,material)
  return material
}

export function pondMaterial(data,u){
  return liquid(data,u,false,0,0,0)
}

// Both sides of a shoreline use matching triangle diagonals. The dry
// portion of each mixed triangle recedes just below the riverbank.
export function river(root,data,n,coords,shore,u){
  const positions=[],bed=[],indices=[],map=new Uint32Array(n*n)
  let mask
  const hill=data.cuihua&&besideCuihua(coords)
  function add(i){
    if(map[i]){
      indices.push(map[i]-1)
      return
    }
    const x=coords[3*i],y=coords[3*i+1],z=coords[3*i+2]
    const level=data.shore.level(x,z)
    const top=shore[i]>0?Math.min(y-.018,hill?level:Math.max(y-1.48,level)):level
    if(data.shore.moat?.(x,z)){
      mask??=new Uint8Array(n*n)
      mask[bed.length]=1
    }
    indices.push(bed.length)
    positions.push(x,top,z)
    map[i]=bed.push(top-y)
  }
  for(let j=0,i=0;j<n-1;j++,i++)for(let k=0;k<n-1;k++,i++){
    const a=shore[i],b=shore[i+1],c=shore[i+n],d=shore[i+n+1]
    if(a<0||b<0||c<0){add(i);add(i+n);add(i+1)}
    if(b<0||c<0||d<0){add(i+1);add(i+n);add(i+n+1)}
  }
  if(!indices.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('depthToBed',new T.Float32BufferAttribute(bed,1))
  if(mask)g.setAttribute('inMoat',new T.Uint8BufferAttribute(mask.subarray(0,bed.length),1))
  g.setIndex(indices)
  surveyBounds(g)
  const nearTheatre=data.modern?.lake&&besideTheatre(coords)
  const material=liquid(data,u,nearTheatre,data.tang&&besideTang(coords),data.chanba&&besideChanba(coords),hill,!!mask)
  mesh(root,'Pool and river surface',g,material,false,false)
}
