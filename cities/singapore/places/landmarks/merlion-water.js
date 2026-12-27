import * as T from 'three'
import {plate} from '../../../../src/models/materials/stone.js'
import {weatherUniforms} from '../../render/weather.js'
import {wave} from '../../render/waves.js'
import {noise} from './model.js'

const nozzle=1.22,reach=16.96,height=5.859,climb=3.11,fall=11.086
const jetPath=`
  uniform float surfaceLift;
  vec3 center(float u){
    return vec3(${nozzle}+${reach}*u,${height}+${climb}*u-${fall}*u*u+surfaceLift*u*u*u*u,0.);
  }
  vec3 tangent(float u){
    return vec3(${reach},${climb}-${2*fall}*u+4.*surfaceLift*u*u*u,0.);
  }
`

const contacts=new WeakMap()
export function merlionContact(sg){
  if(!contacts.has(sg))contacts.set(sg,{value:new T.Vector4()})
  return contacts.get(sg)
}

const coreVertex=`
  ${jetPath}
  uniform float waterTime;
  varying vec2 ring;
  varying float phase,along,depth;
  varying vec3 radial,point;
  void main(){
    float u=uv.y,a=uv.x*6.2831853;
    float flow=u-.663*waterTime;
    vec3 tangentDir=normalize(tangent(u));
    vec3 outward=cos(a)*vec3(-tangentDir.y,tangentDir.x,0.)+vec3(0.,0.,sin(a));
    float turn=sin(97.*flow+3.*a)+.51*cos(179.*flow-4.*a)+.29*sin(269.*flow+7.*a);
    float opening=smoothstep(.12,1.,u);
    float radius=.146+.098*opening+(.005+.049*opening)*turn;
    vec3 local=center(u)+radius*outward;
    vec4 view=modelViewMatrix*vec4(local,1.);
    point=(modelMatrix*vec4(local,1.)).xyz;
    radial=mat3(modelMatrix)*outward;
    ring=vec2(cos(a),sin(a));
    phase=flow;
    along=u;
    depth=-view.z;
    gl_Position=projectionMatrix*view;
  }
`

const coreFragment=`
  uniform sampler2D grain;
  uniform float sgNight,sgDirect,shellVisibility;
  uniform vec3 sgLightDir,sgSunTint;
  varying vec2 ring;
  varying float phase,along,depth;
  varying vec3 radial,point;
  void main(){
    vec2 drift=vec2(phase*4.21+ring.x*.213,ring.y*.284+ring.x*.178);
    float swells=texture2D(grain,drift).b;
    vec2 pattern=vec2(phase*23.1+ring.y*.507,ring.x*.618+ring.y*.420);
    float grains=texture2D(grain,pattern).g;
    float fine=1.-smoothstep(35.,140.,depth);
    float swell=sin(89.*phase+2.3*ring.x+1.8*ring.y)*.5+.5;
    float pockets=cos(169.*phase-3.7*ring.y+1.9*ring.x)*.5+.5;
    float air=clamp(.27+3.3*(swells-.46)+2.1*(grains-.50)*fine+.27*swell,.025,1.);
    vec3 direction=normalize(cameraPosition-point);
    vec3 n=normalize(radial);
    float rim=1.-clamp(dot(n,direction),0.,1.);
    float light=.77+.23*max(0.,dot(n,sgLightDir))*sgDirect;
    float breakup=smoothstep(.39,1.,along);
    float pores=smoothstep(.27,.68,.69*air+.21*swell+.19*pockets-.12*rim);
    float density=mix(.95,mix(.042,.89,pores),breakup)*(.81+.19*air);
    vec3 water=mix(vec3(.29,.48,.53),vec3(.94,.98,.96),.41+.59*air);
    water*=light*(1.-sgNight*(.45+.34*along));
    water+=sgSunTint*(.19*rim*rim*air*sgDirect*(1.-sgNight));
    // At the passing lens the spray remains visible as the coherent sheet softens.
    float visibility=smoothstep(.79,2.67,depth)*(1.-smoothstep(310.,480.,depth));
    gl_FragColor=vec4(water,density*visibility*shellVisibility);
    #include <colorspace_fragment>
  }
`

const sprayVertex=`
  ${jetPath}
  uniform float waterTime,pixels;
  attribute vec2 seed;
  varying float alpha,aspect,bright;
  varying vec2 axis;
  void main(){
    float a=position.y*6.2831853;
    float r=position.z;
    float u=pow(fract(position.x+waterTime*(.652+.027*r)),.83);
    float separation=smoothstep(.15,1.,u);
    vec3 v=tangent(u);
    vec3 radial=cos(a)*normalize(vec3(-v.y,v.x,0.))+vec3(0.,0.,sin(a));
    float radius=.118+separation*(.104+.40*r*r);
    vec3 p=center(u)+radius*(.66+.52*seed.y)*radial;
    float diameter=(.028+.062*r)*(.58+.87*separation);
    alpha=(.34+.53*seed.y)*mix(.22,1.,separation)*(1.-smoothstep(.979,1.,u));
    aspect=.36+.27*r;
    bright=.69+.24*seed.y;

    if(seed.x>.5){
      float mist=step(1.5,seed.x);
      float life=mix(.27+.32*r,.59+.38*r,mist);
      float age=fract(position.x+waterTime/life);
      float t=age*life;
      vec2 fan=vec2(cos(a),sin(a));
      vec2 drift=fan*(.48+1.24*r)+vec2(1.15+.82*seed.y,0.);
      vec3 start=center(1.);
      start.xz+=(.07+.24*r)*fan;
      start.y+=.065;
      p=start+vec3(drift.x*t,4.*age*(1.-age)*(.075+.39*r),drift.y*t);
      v=vec3(drift.x,(1.-2.*age)*(.30+1.56*r)/life,drift.y);
      diameter=mix(.032+.072*seed.y,.20+.27*age,mist);
      alpha=mix(.56+.24*r,.06+.043*r,mist)
            *smoothstep(0.,.075,age)*(1.-smoothstep(.32,1.,age));
      aspect=mix(.48+.32*seed.y,.84,mist);
    }

    vec4 view=modelViewMatrix*vec4(p,1.);
    vec2 speed=(modelViewMatrix*vec4(v,0.)).xy;
    axis=normalize(vec2(speed.x,-speed.y)+vec2(.0001));
    gl_Position=projectionMatrix*view;
    float width=diameter*pixels*.5*projectionMatrix[1][1]/max(.25,-view.z);
    gl_PointSize=clamp(width,1.25,28.);
    float atLens=smoothstep(.31,1.39,-view.z);
    alpha*=atLens*min(1.,width*width*.64)*(1.-smoothstep(76.,163.,-view.z));
  }
`

const sprayFragment=`
  uniform float sgNight;
  varying float alpha,aspect,bright;
  varying vec2 axis;
  void main(){
    vec2 p=2.*gl_PointCoord-1.;
    float radius=length(vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x))/aspect));
    float coverage=1.-smoothstep(.15,.97,radius);
    gl_FragColor=vec4(vec3(.90,.95,.94)*bright*(1.-sgNight*.67),alpha*coverage);
    #include <colorspace_fragment>
  }
`

export function merlionWater(root,sg){
  const impact=root.localToWorld(new T.Vector3(nozzle+reach,-2.117,0))
  const forward=new T.Vector3(1,0,0).transformDirection(root.matrixWorld)
  merlionContact(sg).value.set(impact.x,impact.z,forward.x,forward.z)

  const waterTime={value:0},surfaceLift={value:0},pixels={value:720},shellVisibility={value:1}
  const uniforms={...weatherUniforms(sg),waterTime,surfaceLift,pixels,shellVisibility,grain:{value:plate('sand')}}
  const path=new T.PlaneGeometry(1,1,20,120)
  path.deleteAttribute('normal')
  const bounds=new T.Sphere(new T.Vector3(9,3,0),13)
  path.boundingSphere=bounds
  const material=(vertexShader,fragmentShader)=>new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false
  })
  const core=new T.Mesh(path,material(coreVertex,coreFragment))
  core.name='Merlion • continuous aerated jet'
  core.renderOrder=3
  const eye=new T.Vector3()
  core.onBeforeRender=(_renderer,_scene,camera)=>{
    root.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
    const u=T.MathUtils.clamp((eye.x-nozzle)/reach,0,1)
    const center=height+climb*u-fall*u*u+surfaceLift.value*u**4
    const gap=Math.hypot(eye.x-nozzle-reach*u,eye.y-center,eye.z)
    shellVisibility.value=T.MathUtils.smoothstep(gap,1.65,3.75)
  }
  root.add(core)

  const stream=4200,splash=660,mist=310,count=stream+splash+mist
  const geometry=new T.BufferGeometry()
  const points=new Float32Array(count*3),seeds=new Float32Array(count*2)
  for(let i=0;i<count;i++){
    points[i*3]=noise(i+1463)
    points[i*3+1]=noise(i+479)
    points[i*3+2]=noise(i+937)
    seeds[i*2]=i<stream?0:i<stream+splash?1:2
    seeds[i*2+1]=noise(i+4091)
  }
  geometry.setAttribute('position',new T.BufferAttribute(points,3))
  geometry.setAttribute('seed',new T.BufferAttribute(seeds,2))
  geometry.boundingSphere=bounds
  const spray=new T.Points(geometry,material(sprayVertex,sprayFragment))
  spray.name='Merlion • fine droplets and rebounding spray'
  spray.renderOrder=4
  const viewport=new T.Vector4()
  spray.onBeforeRender=renderer=>{pixels.value=renderer.getCurrentViewport(viewport).w}
  root.add(spray)

  return (distance,time)=>{
    waterTime.value=time
    surfaceLift.value=wave(impact.x,impact.z,time)
    core.visible=distance<480
    spray.visible=distance<168
  }
}
