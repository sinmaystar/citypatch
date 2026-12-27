import * as T from 'three'
import {nozzles} from '../../art/sg-durians/halls.js'

// A bead always remembers pressure at the time it left its nozzle. Pulsing
// a pump does not scale water already in flight. Wings of mist and a warmer
// submerged LED appear only at the impact end of each stream.
export function forecourtWater(site,sg){
 const head=[],state=[],base=[]
 let seed=78241
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(const [x,z,angle,height,rank] of nozzles){
   const count=rank===0?235:rank===1?97:70
   for(let j=0;j<count;j++){
     const t=(j+.7*rand())/count
     const id=j%7===0?1:j%4===0?2:0
     base.push(x,0,z)
     state.push(t,rand(),rand(),rand())
     head.push(angle,height,rank,id)
   }
   for(let j=0;j<23;j++){
     base.push(x,0,z)
     state.push((j+rand())/23,rand(),rand(),rand())
     head.push(angle,height,rank,3)
   }
   // Wide low-intensity halo around a point in the shallow return.
   base.push(x,0,z)
   state.push(0,0,0,0)
   head.push(angle,height,rank,4)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(base,3))
 g.setAttribute('source',new T.Float32BufferAttribute(head,4))
 g.setAttribute('spray',new T.Float32BufferAttribute(state,4))
 g.boundingSphere=new T.Sphere(new T.Vector3(0,.61,-1.09),4.239)
 const uniforms={clock:{value:0},night:{value:0},halfHeight:{value:400}}
 const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,fog:false,uniforms,
   vertexShader:`
    attribute vec4 source,spray;
    uniform float clock,night,halfHeight;
    varying vec3 col;
    varying vec2 tangent;
    varying float opacity,elongation;
    void main(){
      float H=source.y;
      bool rising=source.z>.5;
      bool halo=source.w>3.5;
      bool kiss=source.w>2.5&&!halo;
      float life=2.*sqrt(.203874*H);
      float t=fract(clock/life+spray.x)*life;
      float launch=clock-t;
      float a=source.x;
      float phase=1.65*launch+a*2.;
      float pressure=.749+.151*cos(phase)+.097*cos(launch*2.721-a*3.);
      float v=sqrt(19.62*H*pressure);
      float frac=t*4.905/v;
      float noise=cos(launch*41.+a)*.009;
      vec2 radial=vec2(cos(a),sin(a));
      vec2 polar=vec2(cos(spray.y*6.283),sin(spray.y*6.283));
      vec2 drift=(spray.z-.52)*polar;
      float width=.022+.008*spray.w;
      float h=(v-4.905*t)*t;
      float radius=rising?.028+.119*spray.y:.715+.093*sin(a*7.);
      vec2 delta=(rising?1.:-1.)*radius*radial;
      vec2 coord=position.xz+delta*frac;
      float wash=source.w>.5?.019+.059*frac:.004+.015*frac*frac;
      coord+=drift*wash*(rising?1.69:1.)+vec2(noise*t,.009*sin(29.*launch)*t);
      vec2 speedXZ=delta*4.905/v;
      float speedY=v-9.81*t;
      if(kiss){
        float u=fract(clock*3.249+spray.x);
        float rip=.019+.118*spray.z;
        h=4.*u*(1.-u)*rip;
        coord=position.xz+delta+polar*(.074+.138*spray.w)*u;
        speedXZ=polar*.7;speedY=.889*(1.-2.*u);width=.014;
      }
      if(halo){h=.047;coord=position.xz;width=.487;}
      vec4 p=modelViewMatrix*vec4(coord.x,h+.031,coord.y,1.);
      float d=-p.z;
      float pixels=halfHeight*projectionMatrix[1][1]/max(.69,d);
      float sharp=source.w<.5?.648:.327;
      float sprayWidth=width*(rising?1.:.837);
      float size=max(.987,sprayWidth*pixels);
      gl_Position=projectionMatrix*p;
      gl_PointSize=min(halo?124.:28.,size*(halo?1.:1.831));
      if(h<0.||d<.183)gl_Position=vec4(2.);
      vec2 motion=(modelViewMatrix*vec4(speedXZ.x,speedY,speedXZ.y,0.)).xy;
      tangent=normalize(vec2(motion.x,-motion.y)+.0001);
      elongation=halo?1.:min(2.62,1.+.523*length(motion));
      float sheen=.578+.418*spray.y;
      float energy=exp(-h*3.549);
      col=mix(vec3(.771,.887,.961),vec3(.483,.919,.859),night*energy);
      col*=sheen*(.734+night*(.471+1.354*energy));
      opacity=halo?.19*night:sharp*(kiss?.644:1.)*(1.-smoothstep(57.,101.,d));
      opacity*=min(1.,.231+width*pixels);
      if(halo)col=vec3(.39,.931,.852);
   }`,
   fragmentShader:`
    varying vec3 col;
    varying vec2 tangent;
    varying float opacity,elongation;
    void main(){
       vec2 p=gl_PointCoord-.5;
       vec2 q=vec2(dot(p,tangent),dot(p,vec2(-tangent.y,tangent.x))*elongation);
       float r=dot(q,q);
       if(r>.249)discard;
       float alpha=opacity*exp(-14.*r);
       gl_FragColor=vec4(col,alpha);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 })
 const jets=new T.Points(g,m),size=new T.Vector2()
 jets.position.set(-97.216,.169,-51.419)
 jets.rotation.y=-2.036
 jets.name='Forecourt / recirculating water'
 jets.renderOrder=3
 jets.onBeforeRender=renderer=>{uniforms.halfHeight.value=.5*renderer.getDrawingBufferSize(size).y}
 site.add(jets)
 return (t,eye)=>{
    jets.visible=jets.position.distanceToSquared(eye)<104*104
    uniforms.clock.value=t
    uniforms.night.value=sg.weather?.night??0
 }
}
