import {BufferGeometry,DoubleSide,Float32BufferAttribute,Mesh,ShaderMaterial,Vector2} from 'three'
import {surveyBounds} from '../../../src/models/structures/buffer.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {haze} from '../terrain/outlook.js'

const programs=new WeakMap()
const shared=`
 varying vec2 section;
 varying vec3 railPoint;
`

function material(u){
  if(programs.has(u))return programs.get(u)
  const mat=new ShaderMaterial({
    transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,
    uniforms:{...u,trackViewport:{value:new Vector2()}},
    vertexShader:shared+`
      attribute vec3 other;
      attribute float radius;
      uniform vec2 trackViewport;
      void main(){
        vec3 a=(modelViewMatrix*vec4(position,1.)).xyz;
        vec3 b=(modelViewMatrix*vec4(other,1.)).xyz;
        if(a.z>-.095&&b.z>-.095){gl_Position=vec4(2.,2.,2.,1.);return;}
        float t=a.z>-.095?(-.095-a.z)/(b.z-a.z):0.;
        railPoint=mix(position,other,t);
        a=mix(a,b,t);
        if(b.z>-.095)b=mix(b,a,(-.095-b.z)/(a.z-b.z));
        vec4 p=projectionMatrix*vec4(a,1.);
        vec4 q=projectionMatrix*vec4(b,1.);
        vec2 d=(q.xy*p.w-p.xy*q.w)*trackViewport;
        vec2 edge=vec2(-d.y,d.x)/max(length(d),.001);
        float halfSpan=abs(radius)*projectionMatrix[1][1]*trackViewport.y*.5/p.w;
        float offset=(halfSpan+.741)*sign(radius);
        p.xy+=edge*(2.*offset*p.w)/trackViewport;
        section=vec2(halfSpan,offset*uv.x)*p.w;
        gl_Position=p;
      }`,
    fragmentShader:atmosphereFields+haze+shared+`
      void main(){
        vec2 width=section*gl_FragCoord.w;
        float coverage=clamp(width.x+.515-abs(width.y),0.,min(width.x*2.,1.));
        float d=distance(cameraPosition,railPoint);
        vec3 shade=vec3(.071,.063,.056)*(.24+.76*sgDay);
        gl_FragColor=vec4(airColor(shade,railPoint,d),coverage*(1.-smoothstep(270.,511.,d)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  programs.set(u,mat)
  return mat
}

// A 32 mm wire quickly becomes thinner than one display pixel. Submit
// screen-space strips with fractional coverage and no opaque shadow.
export class Wires{
  points=[]
  others=[]
  widths=[]
  ends=[]
  faces=[]
  constructor({x,z,c,s,y}){
    this.point=([u,h,v])=>[x+u*c-v*s,h+y,z+u*s+v*c]
  }
  span(start,end,width){
    const a=this.point(start),b=this.point(end),r=width*.5
    const i=this.widths.length
    this.points.push(...a,...a,...b,...b)
    this.others.push(...b,...b,...a,...a)
    this.widths.push(-r,r,-r,r)
    this.ends.push(1,0,1,0,-1,0,-1,0)
    this.faces.push(i,i+1,i+2,i,i+2,i+3)
  }
  put(root,u){
    if(!this.faces.length)return
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.points,3))
    g.setAttribute('other',new Float32BufferAttribute(this.others,3))
    g.setAttribute('radius',new Float32BufferAttribute(this.widths,1))
    g.setAttribute('uv',new Float32BufferAttribute(this.ends,2))
    g.setIndex(this.faces)
    surveyBounds(g)
    const mat=material(u)
    const mesh=new Mesh(g,mat)
    mesh.name='Xi’an contact wires'
    mesh.onBeforeRender=renderer=>{
      const size=mat.uniforms.trackViewport.value
      const active=renderer.getRenderTarget()
      if(active)size.set(active.width,active.height)
      else renderer.getDrawingBufferSize(size)
    }
    root.add(mesh)
  }
}
