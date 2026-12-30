import {DoubleSide,ShaderMaterial,Vector2,Vector3} from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields,skyCurve} from '../../../src/models/atmosphere/weather.js'
import {stillWater} from '../render/water.js'
import {haze} from '../terrain/outlook.js'
import {axis,first,interval,lampOffset,firstLamp} from './dayan.js'
import {pressure,programme} from './programme.js'

const fields=`
  ${atmosphereFields}
  ${skyCurve}
  ${haze}
  varying vec3 wp;
  uniform float pump;
  uniform sampler2D rock,skyPlate;
  uniform vec3 tower,tier[7];
  uniform vec2 crown[ROOF_SECTIONS];
  const float axis=${axis};
  const float pitch=${interval};

  // The film pass resolves nearby rails, moving visitors and tree lights.
  // Keep a reflection for sky and distant masonry outside the view frustum.
  vec3 pagoda(vec3 p,vec3 r,vec3 sky){
    if(r.z<.27)return sky;
    vec3 hit=p+r*((tower.z-p.z-8.)/r.z)-tower;
    if(abs(hit.x)>16.||hit.y<10.||hit.y>crown[ROOF_SECTIONS-1].x)return sky;
    vec3 storey=tier[0];
    for(int i=1;i<7;i++)if(hit.y>tier[i].x)storey=tier[i];
    float h=hit.y-storey.x;
    float ridge=smoothstep(storey.z,storey.z+1.73,h);
    float halfWidth=storey.y+.96*ridge;
    if(hit.y>crown[0].x){
      vec2 lower=crown[0];
      for(int i=1;i<ROOF_SECTIONS;i++){
        vec2 upper=crown[i];
        if(hit.y<=upper.x){
          halfWidth=mix(lower.y,upper.y,(hit.y-lower.x)/(upper.x-lower.x));
          break;
        }
        lower=upper;
      }
    }
    float port=(1.-smoothstep(.59,1.08,abs(hit.x)))*(1.-smoothstep(1.2,2.01,abs(h-1.9)));
    float band=.776+.282*smoothstep(.27,1.6,h)-.43*ridge;
    vec3 stone=vec3(.473,.289,.157)*band*sgDay;
    float wash=.772+.228*smoothstep(11.,37.,hit.y);
    vec3 light=vec3(1.132,.486,.064)*(.784*band*wash+.571*port)*sgNight;
    return mix(stone+light,sky,smoothstep(halfWidth-.47,halfWidth+.27,abs(hit.x)));
  }

  vec3 grove(vec3 p,vec3 r,vec3 image){
    float x=p.x-axis;
    if(abs(r.x)<.004||abs(x)>26.34)return image;
    float t=(32.03*sign(r.x)-x)/r.x;
    vec3 q=p+r*t;
    if(q.z<4131.||q.z>4390.)return image;
    float level=p.y+(q.z-p.z)*.01031;
    float h=q.y-level;
    vec2 uv=vec2(q.z,h);
    vec3 shade=textureLod(rock,uv*.082,1.4).rgb-.5;
    vec3 leaf=textureLod(rock,uv*.356,2.1).rgb-.5;
    float mask=1.-smoothstep(7.3,9.8,h+shade.b*16.+leaf.g*6.);
    vec3 dark=vec3(.021,.037,.011)*(.33+.86*sgDay+shade.r);
    vec2 berry=fract(uv*vec2(.331,.513)+shade.rb*.381)-.5;
    float spark=(1.-smoothstep(.039,.136,length(berry)))*smoothstep(2.4,3.2,h);
    dark+=vec3(1.13,.077,.026)*spark*sgNight;
    dark+=vec3(.218,.117,.019)*exp(-1.116*abs(h-1.71))*sgNight;
    image=mix(image,dark,mask);
    float k=(${lampOffset}*sign(r.x)-x)/r.x;
    vec3 a=p+r*k;
    float line=(a.z-${firstLamp})/pitch;
    if(line<-.041||line>8.041)return image;
    float d=abs(fract(line+.5)-.5)*pitch;
    float y=a.y-p.y-(a.z-p.z)*.01031;
    float post=(1.-smoothstep(.07,.184,d))*(1.-smoothstep(5.91,6.3,y));
    float lamp=length(vec2(d,abs(y-5.55)*.437));
    float light=1.-smoothstep(.211,.473,lamp)+.326*exp(-2.6*lamp);
    return mix(image,vec3(.017,.012,.009),post)+vec3(2.159,1.013,.154)*sgNight*light;
  }
`

const fragmentShader=`
  ${fields}
  ${programme}
  void main(){
    vec3 ray=wp-cameraPosition;
    vec3 eye=normalize(ray);
    vec2 p=wp.xz;
    vec2 flow=sgTime*vec2(-.031,.047);
    vec2 slope=texture2D(rock,p*.074+flow).rb-.5;
    slope+=.61*(texture2D(rock,p.yx*.161-flow*.741).rg-.5);
    vec3 n=normalize(vec3(slope.x,0.,slope.y)*(.016+.094*sgRain+.178*pump)+vec3(0.,1.,0.));
    vec3 r=reflect(eye,n);
    vec2 uv=vec2(atan(r.x,-r.z)*.15915494+1.033+sgTime*.000047,asin(clamp(r.y,0.,1.))*.63662);
    vec3 sky=seasonalSky(r,textureLod(skyPlate,uv,2.9).rgb);
    // Low cloud over the lit square picks up some amber light.
    float edge=1.-smoothstep(.013,.352,r.y);
    float warm=edge*sgNight*(.74+.26*sgOvercast);
    vec3 ambient=vec3(.067,.031,.006);
    sky=sky*mix(vec3(1.),vec3(.816,.711,.421),warm)+warm*ambient;
    vec3 bank=grove(wp,r,pagoda(wp,r,sky));
    vec2 bed=p*vec2(.862,1.44);
    vec2 gap=abs(fract(bed+.5)-.5);
    float seam=1.-smoothstep(.008,.023,min(gap.x,gap.y));
    float rough=texture2D(rock,p*.324).b-.5;
    vec3 slate=vec3(.079,.104,.091)*(.97-.574*seam+.593*rough)*(.12+.88*sgDay);
    // Drainage grilles around the paired fan nozzles.
    vec2 channel=vec2(abs(p.x-axis),abs(fract((p.y-${first-1.26})/pitch)-.5)*pitch);
    float flank=1.-smoothstep(2.033,2.067,channel.x);
    float cover=flank*(1.-smoothstep(.324,.381,abs(channel.y-7.154)));
    float slit=abs(fract(channel.x*15.32+.5)-.5);
    float fin=mix(.427,1.421,smoothstep(.175,.327,slit));
    slate*=mix(1.,mix(fin,.764,smoothstep(.227,.612,fwidth(channel.x)*15.32)),cover);
    float grazing=clamp(1.+dot(n,eye),0.,1.);
    vec3 water=mix(slate,bank,.086+.799*pow(grazing,3.47));
    float fire=pow(max(0.,dot(r,sgLightDir)),397.);
    water+=sgSunTint*sgDirect*fire*.531;
    float path=length(ray);
    if(pump>.001){
      vec2 q=vec2((p.x-axis)/5.267,(p.y-${first+interval/2-1.26})/pitch);
      vec2 drop=(fract(q+.5)-.5)*vec2(5.267,pitch);
      float radial=length(drop+slope*1.453);
      float wave=.48+.31*cos(24.*radial-6.3*sgTime+13.*slope.x);
      vec3 tint=electric(stages(sgTime),q.x/5.,q.y/9.);
      water+=pump*exp(-1.79*radial)*(.061+.251*wave)*mix(vec3(.293,.356,.377),tint,sgNight);
    }
    gl_FragColor=vec4(airColor(water,wp,path),1.);
    #ifndef TONE_MAPPING
    gl_FragColor.a=${stillWater};
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const cache=new WeakMap()
function water(data,u){
  if(cache.has(u))return cache.get(u)
  const p=data.heritage.find(s=>s.id==='great')
  const crown=p.crown.concat(p.finial.slice(1)).map(r=>new Vector2(...r))
  const mat=new ShaderMaterial({
    defines:{ROOF_SECTIONS:crown.length},
    side:DoubleSide,
    uniforms:{...u,rock:{value:plate('rock')},skyPlate:{value:plate('sky')},
      tower:{value:new Vector3(p.x,p.y,p.z)},crown:{value:crown},
      tier:{value:p.tiers.map(t=>new Vector3(...t))},pump:{value:0}},
    vertexShader:`
      varying vec3 wp;
      void main(){
        wp=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader
  })
  cache.set(u,mat)
  return mat
}

export function reflections(root,batch,u){
  const mat=water(batch.data,u)
  const mesh=batch.pool.mesh(mat)
  mesh.name='Dayan terrace water'
  mesh.castShadow=mesh.receiveShadow=false
  mesh.onBeforeRender=()=>{mat.uniforms.pump.value=pressure(u.sgHour.value,u.sgRain.value)}
  root.add(mesh)
}
