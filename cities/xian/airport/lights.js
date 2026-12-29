import * as T from 'three'
import {hash,rgb} from '../../../src/models/structures/kit.js'
import {strips,nearby,frame} from './layout.js'

const {abs,hypot,round}=Math
const white=0xffe6ba,blue=0x2a77ff,yellow=0xffb342,red=0xff291c,green=0x2bffbb

// Airfield lamps remain visible beyond the road tile budget. Draw the
// recessed centre studs, elevated edges and approach bars in one pass.
export function lamps(data,socket){
  const points=[],light=[],direction=[]
  function bulb(x,z,h,c,strength,dx=0,dz=0){
    const tint=rgb(c)
    const y=data.grade(x,z)+h
    const k=strength*(.88+.24*hash(x,z))
    points.push(x,y,z)
    light.push(tint.r*k,tint.g*k,tint.b*k)
    direction.push(dx,dz)
    if(h<2)socket?.(x,z,y,h>1?'approach':h>.35?c===blue?'taxi':'edge':'stud')
  }
  for(const f of strips){
    const {length,width,point}=f
    const n=round(length/60)
    for(let i=0;i<n;i++){
      const u=(i+.5)*length/n
      for(const s of [-1,1])bulb(...point(u,s*(width/2+1.6)),.54,u<570||u>length-570?yellow:white,1.236)
    }
    for(let u=22;u<length-16;u+=15)bulb(...point(u,0),.167,white,.48)
    for(const end of [-1,1]){
      const start=end<0?0:length
      const spot=(u,v)=>point(start+end*u,v)
      for(let v=-width/2;v<=width/2;v+=3){
        bulb(...spot(0,v),.193,green,1.72,end*f.dx,end*f.dz)
      }
      for(let k=1;k<=17;k++){
        const wide=k===5||k===10
        const arm=wide?5:1
        for(let j=-arm;j<=arm;j++)bulb(...spot(30*k,(wide?3.2:1.25)*j),1.4,white,wide?.926:.83)
        if(k<8)for(const s of [-1,1])bulb(...spot(30*k,s*10),1.25,red,.982)
      }
      for(let i=0;i<4;i++)bulb(...spot(-344,-end*(width/2+17+7*i)),1.33,i<2?white:red,2.3)
    }
  }
  const used=new Set()
  for(const f of data.ways){
    if(f.type!==21||f.h>35||!nearby(f.x,f.z))continue
    let next=0
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],a=p[i]-x,b=p[i+1]-z
      const d=hypot(a,b)
      if(d<.1)continue
      const dx=a/d,dz=b/d
      for(;next<d;next+=33){
        const u=x+dx*next,v=z+dz*next
        if(strips.some(g=>abs(g.across(u,v))<g.width/2+18&&g.along(u,v)>-25&&g.along(u,v)<g.length+25))continue
        for(const s of [-1,1]){
          const l=f.h*.5+.83
          const a=u-dz*s*l,b=v+dx*s*l
          const id=round(a/8)*8192+round(b/8)
          if(used.has(id))continue
          used.add(id)
          bulb(a,b,.44,blue,.601)
        }
      }
      next-=d
    }
  }
  if(data.airport){
    for(const dock of data.airport.docks){
      for(const s of [-1,1])bulb(...dock.at(9.59,5.59+s*1.08),20.45,0xffefd6,1.84)
    }
    for(const hall of data.airport.halls){
      for(const v of hall.doors)for(let i=-2;i<=2;i++)bulb(...frame.point(hall.r+7.04,v+i*2.82),4.49,0xffddab,1.08)
    }
    for(const tile of data.airport.tiles.values())for(const {props} of tile.walks){
      for(const [x,z] of props)bulb(...frame.point(x,z),4.66,0xffeacc,.94)
    }
  }
  return {points,light,direction}
}

function beacons(data,u){
  data.airfield.dots.clear()
  const {points,light,direction}=lamps(data,data.airfield.socket)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('lamp',new T.Float32BufferAttribute(light,3))
  geometry.setAttribute('approach',new T.Float32BufferAttribute(direction,2))
  const material=new T.ShaderMaterial({
    uniforms:{...u},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      attribute vec3 lamp;
      attribute vec2 approach;
      uniform float sgNight,sgHaze,sgOvercast;
      varying vec3 tint;
      varying float core;
      void main(){
        vec3 eye=cameraPosition-position;
        float dist=length(eye);
        vec3 glow=dot(eye.xz,approach)<0.?vec3(1.4,.021,.006):lamp;
        float k=exp(-dist*(.000245+.46*sgHaze));
        float night=smoothstep(.0,.99,sgNight+sgOvercast*.25);
        float taxi=step(glow.r*4.,glow.b);
        tint=glow*k*(.055+1.12*night)*(1.-.54*taxi);
        core=smoothstep(38.,512.,dist);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(2.21+projectionMatrix[1][1]*115./max(1.,dist)+night*.82-taxi*.29,2.,37.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      varying float core;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        float d=dot(q,q);
        float l=exp(-d*mix(65.,7.,core))+.29*exp(-d*4.61);
        gl_FragColor=vec4(tint*l,1.);
        #include <colorspace_fragment>
      }`
  })
  const obj=new T.Points(geometry,material)
  obj.name='Runway edges, thresholds, approach bars and taxi lights'
  return obj
}

export function landingLights(scene,data,u){
  const [x,z]=frame.point(1700,1530)
  let bank
  return p=>{
    const near=hypot(p.x-x,p.z-z)<16384
    if(!bank&&near){
      bank=beacons(data,u)
      scene.add(bank)
    }
    if(bank)bank.visible=near
  }
}
