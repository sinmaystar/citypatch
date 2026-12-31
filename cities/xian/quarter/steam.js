import * as T from 'three'
import {face,position} from '../heritage/layout.js'
import trades from './trades.json' with {type:'json'}

const materials=new WeakMap()
const corners=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]
function vapour(u){
  if(materials.has(u))return materials.get(u)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:u.sgTime,hour:u.sgHour,night:u.sgNight,noiseMap:u.airMass,humid:u.sgWet},
    vertexShader:`
      uniform float time,hour;
      attribute vec4 wisp;
      attribute vec2 shift;
      varying vec2 uvFlow;
      varying vec3 cloud;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float d=length(p.xyz);
        if(d>39.||hour<shift.x*.25||hour>=shift.y*.25){
          gl_Position=vec4(0.,0.,2.,1.);
          return;
        }
        float phase=wisp.z;
        float smoke=wisp.w;
        float t=fract(phase+time*(.59-.123*smoke));
        float age=t*t;
        float r=.076+t*.196;
        vec2 breeze=vec2(.093,.044)*age+vec2(.041,-.038)*t*sin(phase*73.+time*1.96);
        float rise=.051+.68*t-.079*age;
        p.xyz+=mat3(viewMatrix)*vec3(breeze.x,rise,breeze.y);
        p.xy+=vec2(r*1.067,r*1.243)*wisp.xy;
        gl_Position=projectionMatrix*p;
        uvFlow=wisp.xy;
        float fade=smoothstep(.0,.146,t)*(1.-smoothstep(.29,1.,t));
        cloud=vec3(fade*(1.-smoothstep(15.,39.,d)),smoke,phase);
      }`,
    fragmentShader:`
      uniform float time,night,humid;
      uniform sampler2D noiseMap;
      varying vec2 uvFlow;
      varying vec3 cloud;
      void main(){
        vec2 p=uvFlow*vec2(.079,.052)+vec2(cloud.z,-.084*time);
        float shift=texture2D(noiseMap,p*1.54).r;
        float curl=texture2D(noiseMap,p+vec2(.133*shift,.039*shift)).r;
        float density=smoothstep(.343,.666,.653*curl+.347*shift);
        float w=max(0.,1.-dot(uvFlow,uvFlow));
        float scatter=cloud.x*density*w*w*(.232+.069*humid)*(1.-.35*night);
        vec3 warm=mix(vec3(.78,.756,.713),vec3(.536,.397,.272),night);
        vec3 shade=mix(warm,vec3(.31,.268,.233),cloud.y*.74);
        gl_FragColor=vec4(shade,scatter);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  materials.set(u,material)
  return material
}

// Sources sit over the uncovered steamer, broth or brazier. Only
// near-field tiles carry the geometry. All phases use the world clock.
export function cooking(root,sites,u){
  const points=[],wisps=[],times=[]
  function add(site){
    const {kind,counter,seed,hours=trades}=site
    const grill=kind==='grill',steam=kind==='steam'
    if(!counter||!(grill||steam||kind==='noodle'||kind==='soup'))return
    const frame=face(site,0)
    const y=site.y+(grill?1.239:steam?1.228:1.274)
    for(let i=0;i<10;i++){
      const a=i*2.4+seed
      const [x,z]=position(frame,counter.u+(grill?0:steam?-.297:-.366)+Math.cos(a)*(grill?.39:.077),
        counter.d-.416+.07*Math.sin(a))
      const t=(seed%487)/487+i/10
      for(const [l,r] of corners){
        points.push(x,y,z)
        wisps.push(l,r,t,+grill)
        times.push(hours.opening*4,hours.closing*4)
      }
    }
  }
  sites.shops?.forEach(add)
  sites.pitches?.forEach(add)
  if(!points.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('wisp',new T.Float32BufferAttribute(wisps,4))
  g.setAttribute('shift',new T.Uint8BufferAttribute(times,2))
  g.computeBoundingSphere()
  g.boundingSphere.radius+=1.2
  const mesh=new T.Mesh(g,vapour(u))
  mesh.name='Steamer baskets and grills'
  root.add(mesh)
}
