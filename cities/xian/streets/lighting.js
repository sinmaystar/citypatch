import * as T from 'three'
import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'
import {CityKit} from '../../../src/models/structures/kit.js'

const {cos,sin,PI,max}=Math
const programs=new WeakMap()

function materials(u){
  if(programs.has(u))return programs.get(u)
  const heads=new T.ShaderMaterial({
    polygonOffset:true,polygonOffsetFactor:-.26,polygonOffsetUnits:-1,
    side:T.DoubleSide,vertexColors:true,uniforms:{sgTime:u.sgTime,sgNight:u.sgNight},
    vertexShader:`
      attribute vec2 phase;
      uniform float sgTime,sgNight;
      varying vec3 colour;
      void main(){
        float cycle=mod(phase.x+36.+sgTime,36.);
        float state=cycle<14.?2.:cycle<17.?1.:0.;
        float energy=abs(state-phase.y)<.5?4.4:0.048;
        colour=color*energy+vec3(.0024)*(1.-sgNight);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 colour;
      void main(){
        gl_FragColor=vec4(colour,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const throwLight=new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-.97,polygonOffsetUnits:-1.8,
    uniforms:{sgNight:u.sgNight,sgWet:u.sgWet},
    vertexShader:`
      varying vec3 tint;
      varying vec2 walk;
      void main(){
        #include <begin_vertex>
        tint=color;walk=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
      }`,
    fragmentShader:`
      uniform float sgNight,sgWet;
      varying vec3 tint;
      varying vec2 walk;
      void main(){
        float r=dot(walk,walk);
        #include <alphatest_fragment>
        float power=sgNight*(1.-smoothstep(.03,1.,r))/(1.+r*6.);
        gl_FragColor=vec4(tint,power*(.139+sgWet*.053));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const mist=new T.ShaderMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{sgNight:u.sgNight,sgRain:u.sgRain,sgHaze:u.sgHaze},
    vertexShader:`
      uniform float sgNight,sgRain,sgHaze;
      attribute float radius;
      varying vec3 tint;
      varying vec2 walk;
      varying float amount;
      void main(){
        vec4 pos=modelViewMatrix*vec4(position,1.);
        walk=uv;tint=color;
        float d=length(pos.xyz);
        pos.xyz-=normalize(pos.xyz)*min(.66,d*.015);
        pos.xy+=walk*radius*min(1.9,1.+.002*d);
        amount=sgNight*(.43+.32*sgRain)*exp(-sgHaze*d*1.86);
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying vec2 walk;
      varying float amount;
      void main(){
        float r=dot(walk,walk);
        float glow=.022/(.021+r)+.17*exp(-6.*r);
        gl_FragColor=vec4(tint,amount*glow*(1.-smoothstep(.6,1.,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const m={heads,throwLight,mist}
  programs.set(u,m)
  return m
}

function attribute(mesh,name,values,fields){
  if(mesh)mesh.geometry.setAttribute(name,new T.Float32BufferAttribute(values,fields))
}

export class StreetLights{
  signals=new CityKit()
  phases=[]
  light=new CityKit()
  floor=[]
  glow=new CityKit()
  local=[]
  size=[]

  bulb(frame,x,h,z,phase,slot){
    const p=frame(x,h,z),r=.161
    const hue=[0xff170b,0xff9e12,0x13fa78][slot]
    const rim=a=>frame(x+cos(a)*r,h+sin(a)*r,z)
    for(let j=0;j<12;j++){
      this.signals.face(hue,p,rim(j*PI/6),rim((j+1)*PI/6))
      this.phases.push(phase,slot,phase,slot,phase,slot)
    }
  }
  halo(color,p,radius){
    this.glow.face(color,p,p,p,p)
    this.local.push(-1,-1,1,-1,1,1,-1,1)
    this.size.push(radius,radius,radius,radius)
  }
  pool(data,x,z,y,r,colour){
    this.data=data
    const n=4
    const rows=[]
    for(let i=0;i<=n;i++){
      const a=2*i/n-1,rx=x+a*r
      const col=[]
      for(let j=0;j<=n;j++){
        const b=2*j/n-1,rz=z+b*r
        const h=data.surface(rx,rz,y+.85)
        const floor=data.land(rx,rz)
        col.push([rx,max(h+.043,floor+.09),rz])
        if(!i||!j)continue
        const d=2/n
        this.light.face(colour,rows[i-1][j-1],rows[i-1][j],col[j],col[j-1])
        this.floor.push(a-d,b-d,a-d,b,a,b,a,b-d)
      }
      rows.push(col)
    }
  }
  draw(root,u){
    const {heads,throwLight,mist}=materials(u)
    const signals=this.signals.put(root,'Red, amber and green lenses',false,heads)
    attribute(signals,'phase',this.phases,2)
    const ground=this.light.put(root,'Lamplight on sidewalks and lanes',false,throwLight)
    if(ground){
      // Keep the live night and weather channels when cloning the custom shader.
      ground.material=asphaltMaterial(throwLight,this.data,'terrain')
      Object.assign(ground.material.uniforms,throwLight.uniforms)
      attribute(ground,'uv',this.floor,2)
    }
    const halo=this.glow.put(root,'Lantern glow',false,mist)
    attribute(halo,'uv',this.local,2)
    attribute(halo,'radius',this.size,1)
  }
}
