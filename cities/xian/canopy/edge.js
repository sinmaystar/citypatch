import * as T from 'three'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {coverage,textures} from './material.js'
import {trees} from './model.js'
import {flightRadius} from './horizon.js'
import {woodland,seasonLight} from './woods.js'
import {haze} from '../terrain/outlook.js'
import {leafYear} from './year.js'

const sheets=new WeakMap()
const compactEdge=2710,nativeEdge=3780
const {min,max,floor}=Math

function groups(u){
  const sheet=coverage(new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{...u,atlas:{value:textures().crowns}},
    vertexShader:`
      ${atmosphereFields}
      ${leafYear}
      ${haze}
      ${seasonLight}
      uniform float xaHeightAGL,xaTreeLimit;
      attribute vec4 foot,stand;
      attribute vec3 survey;
      varying vec2 coord;
      varying vec3 light,scatter;
      void main(){
        vec3 eye=cameraPosition-foot.xyz;
        float d=max(1.,length(eye.xz));
        float limit=mix(xaTreeLimit,min(${flightRadius}.,xaTreeLimit),smoothstep(264.,434.,xaHeightAGL));
        float farEdge=xaTreeLimit<1200.?${compactEdge}.:${nativeEdge}.;
        float shape=smoothstep(limit*.51,limit*.85,d)*(1.-smoothstep(farEdge*.73,farEdge,d));
        shape*=1.-smoothstep(.55,1.26,abs(eye.y)/d);
        shape*=1.-smoothstep(1650.,2490.,xaHeightAGL);
        vec3 n=normalize(vec3(-stand.x,1.,-stand.y));
        float incidence=dot(n,normalize(eye));
        shape*=1.-.91*smoothstep(.062,.297,incidence);
        if(shape<.12){
          gl_Position=vec4(0.,0.,2.,1.);
          return;
        }
        vec2 shift=vec2(eye.z,-eye.x)/d*position.x*stand.z;
        float up=dot(stand.xy,shift);
        float lift=foot.w*(position.y*1.48-.34)*shape-3.*(1.-shape);
        vec3 p=foot.xyz+vec3(shift.x,up+lift,shift.y);
        vec4 mvPosition=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        // Bias the depth away from the eye. Hide the body of each
        // strip behind the slope and keep only its uneven upper edge.
        vec4 behind=projectionMatrix*(mvPosition-vec4(0.,0.,max(172.,d*.147),0.));
        gl_Position.z=behind.z*gl_Position.w/behind.w;
        scatter=airColor(vec3(0.),p,length(eye));
        float path=clearAir(p,length(eye));

        coord=vec2(stand.w+.75+.25*position.x,.5*position.y)/vec2(${trees.length}.,4.);
        light=canopyTone(survey,foot.xyz,n);
        light*=path*(1.02+.21*position.y);
      }
    `,
    fragmentShader:`
      uniform sampler2D atlas;
      varying vec2 coord;
      varying vec3 light,scatter;
      void main(){
        vec4 leaf=texture2D(atlas,coord,-.37);
        float side=abs(fract(coord.x*${trees.length}.)-.75);
        float mask=smoothstep(.25,.25+max(.06,fwidth(leaf.a)),leaf.a);
        mask*=1.-smoothstep(.103,.241,side);
        if(mask<.062)discard;
        #ifndef ALPHA_TO_COVERAGE
          mask=1.;
        #endif
        gl_FragColor=vec4(light*clamp(.54+leaf.g*6.31,.73,1.55)+scatter,mask);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }))
  sheets.set(u,sheet)
  return sheet
}

// A strip represents several trees beyond the individually planted tiles.
// Place it on the exact triangle the player sees, including on coarse slopes.
export function forestEdge(root,data,u,n,step,p){
  if(!data.region||step===64&&!data.software)return
  const left=p[0],top=p[2]
  if(left<21180&&top<13488)return
  const randomAt=random(spotSeed(left+153,top-42))
  const foot=[],stand=[],tints=[],box=new T.Box3()
  const side=18,pitch=512/side
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
    const a=pitch*(i+.08+.84*randomAt()),b=pitch*(j+.08+.84*randomAt())
    const s=randomAt(),t=randomAt()
    const x=left+a,z=top+b
    const zone=data.zone(x,z)
    if(zone!==0&&zone!==7&&zone!==5)continue
    const belt=data.region.biome(x,z)
    if(belt>3||!belt&&!zone||belt===3&&s<.21)continue
    const col=a/step,row=b/step
    const k=3*(floor(row)*n+floor(col)),across=col%1,down=row%1
    const y=p[k+1],east=p[k+4],south=p[k+3*n+1],end=p[k+3*n+4]
    const lower=across+down>1
    const dx=lower?end-south:east-y,dz=lower?end-east:south-y
    const h=lower?end+dx*(across-1)+dz*(down-1):y+dx*across+dz*down
    if(h<612||h>3100)continue
    const height=(belt===3?11.7:15.2)*(.78+.38*s)
    foot.push(x,h,z,height)
    stand.push(max(-1,min(1,dx/step)),max(-1,min(1,dz/step)),11.6+5.7*t,floor(s*trees.length))
    const color=woodland(data,x,z)||0x384e31
    tints.push(color>>>16,color>>8&255,color&255)
    box.expandByPoint({x,y:h,z})
  }
  if(!foot.length)return
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3))
  g.setIndex([0,1,2,0,2,3])
  g.setAttribute('foot',new T.InstancedBufferAttribute(new Float32Array(foot),4))
  g.setAttribute('stand',new T.InstancedBufferAttribute(new Float32Array(stand),4))
  g.setAttribute('survey',new T.InstancedBufferAttribute(new Uint8Array(tints),3,true))
  g.instanceCount=foot.length/4
  g.boundingSphere=box.expandByScalar(51).getBoundingSphere(new T.Sphere())
  const mesh=new T.Mesh(g,sheets.get(u)??groups(u))
  mesh.name='Xi’an • distant woodland edge'
  const holder=new T.LOD()
  const far=data.software?compactEdge:nativeEdge
  holder.update=camera=>{
    const a=camera.matrixWorld.elements
    const d=Math.hypot(a[12]-left-256,a[14]-top-256)
    mesh.visible=d<far+363&&u.xaHeightAGL.value<2490
  }
  holder.add(mesh)
  root.add(holder)
}
