import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {plate} from '../../../src/models/materials/stone.js'
import {box,point} from './stairs.js'

const finishes=new WeakMap()
const aluminium=0xc7c7be,rail=0x636865,rubber=0x373e3f

function acrylic(u){
  if(finishes.has(u))return finishes.get(u)
  const m=new T.MeshPhongMaterial({transparent:true,side:T.DoubleSide,vertexColors:true,
    shininess:62,specular:0x595850,opacity:.388,depthWrite:false,forceSinglePass:true})
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{skyMap:{value:plate('sky')},dirt:{value:plate('rock')},sgNight:u.sgNight,sgAir:u.sgAir})
    s.fragmentShader=`
      uniform sampler2D skyMap,dirt;
      uniform float sgNight;
      uniform vec3 sgAir;
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 world=inverseTransformDirection(normal,viewMatrix);
      vec3 v=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec3 r=reflect(-v,world);
      vec2 st=vec2(atan(r.x,-r.z)*.159155+.033,asin(clamp(r.y,.0,1.))*.63662);
      vec3 sky=textureLod(skyMap,st,4.13).rgb;
      vec3 p=cameraPosition-(length(vViewPosition)*v);
      float stain=texture2D(dirt,(p.xz+p.y*vec2(.42,.67))*.293).b-.5;
      float grazing=pow(1.-abs(dot(v,world)),2.);
      float weight=(.35+.56*grazing)*smoothstep(-.058,.28,r.y);
      vec3 reflection=mix(sky,sgAir,.37)*(1.-sgNight*.82);
      outgoingLight=mix(outgoingLight,reflection,weight)*(.92+.49*stain);
      diffuseColor.a=.245+.437*grazing+stain*.17;
      #include <opaque_fragment>
    `)
  }
  finishes.set(u,m)
  return m
}

function glazing(k,skin,f,detail,signs){
  const {sections,span,ribs,camber}=f.shelter
  const pane=(p,c,h=0)=>point(f,p.t,c,p.y+camber(c)+h)
  const foot=(p,c)=>point(f,p.t,c,f.level(p.t,c)+1.027)
  const beam=(p,c)=>point(f,p.t,c,p.y+camber(c)-.041)
  const steel=k.metal
  for(const {a,b,i} of sections){
    for(const s of [-1,1]){
      const c=span*s
      skin.face(0xb9c6c1,pane(a,0),pane(b,0),pane(b,c),pane(a,c))
      skin.face(0xa5b5b5,pane(a,c),pane(b,c),foot(b,c),foot(a,c))
      steel.rod(aluminium,pane(a,c),pane(b,c),.052,.052,6)
      if(!detail)continue
      steel.rod(rail,beam(a,c*.52),beam(b,c*.52),.036,.036,5)
      steel.rod(rubber,pane(a,c*.52,.006),pane(b,c*.52,.006),.013,.013,4)
      if(i%2===0){
        const strong=i%4===2||i===ribs.length-1
        const radius=strong?.047:.024
        steel.rod(aluminium,foot(b,c),pane(b,c),radius,radius,6)
        steel.rod(rail,beam(b,0),beam(b,c),radius,radius,6)
        steel.rod(aluminium,pane(b,0),pane(b,c),.018,.018,5)
      }
    }
    if(detail){
      steel.rod(rail,beam(a,0),beam(b,0),.04,.04,6)
      if(i>7){
        for(const s of [-1,1]){
          const c=span*.895*s
          k.light.rod(0xffedce,pane(a,c,-.087),pane(b,c,-.087),.021,.021,4)
        }
      }
    }
  }
  const end=ribs.at(-1)
  const w=span*2
  box(steel,rail,f,f.len,0,end.y-.115,w+.122,.286,.175)
  if(!detail)return
  box(steel,rubber,f,f.len,0,end.y-.381,w-.14,.698,.165)
  const panel=Math.min(3.59,w-.18)
  signs?.sign(f,f.len+.095,end.y-.381,panel,'entry',2,-1)
  signs?.sign(f,f.len-.095,end.y-.381,panel,f.id,0,1)
  box(k.light,0xffecd2,f,f.len,0,end.y-.735,w-.19,.024,.186)
}

export function drawShelters(root,u,stairs,k,level,signs){
  if(level<0)return
  const skin=new CityKit()
  for(const f of stairs)if(f.shelter)glazing(k,skin,f,level>0,signs)
  skin.put(root,'South Street covered entrances',false,acrylic(u))
}
