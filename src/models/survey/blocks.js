import * as T from 'three'
import earcut from 'three/src/extras/lib/earcut.js'
import {CityKit,hash} from '../structures/kit.js'

// The footprint, setback, number of floors and facade rhythm are fixed
// across LODs. Window coverage is filtered before a bay becomes subpixel.
const walls=[0xd6cdba,0xb9bdb9,0xc0b4a3,0xa6b2b1,0xddc1a7,0xb8ae9f,0xe3dbcd]
const towers=[0x94b4bd,0x618694,0x819ba8,0x738b92,0x7da6af]
const faceCode=`
  varying vec4 wall;
  varying vec3 facadePoint;
  float glassNoise(vec2 id){
    vec3 p=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
`
function material(){
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec4 bay; varying vec4 wall; varying vec3 facadePoint;\n'+shader.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nwall=bay;facadePoint=position;')
    shader.fragmentShader=faceCode+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     if(wall.w>0.){
       vec2 uv=wall.xy;
       vec2 unit=abs(fract(uv)-.5);
       vec2 footprint=max(fwidth(uv)*.58,vec2(.0035));
       float clear=1.-smoothstep(.27,.82,max(footprint.x,footprint.y));
       float curtain=step(1.5,wall.w);
       float glass=glassNoise(floor(uv)+wall.z*37.);
       float stripe=glassNoise(vec2(floor(uv.x),wall.z*375.));
       float reveal=glassNoise(vec2(floor(uv.y),wall.z*71.));
       vec2 rim=mix(vec2(.305,.276),vec2(.481,.423),curtain);
       vec2 windowMask=1.-smoothstep(rim-footprint,rim+footprint,unit);
       float pane=mix(rim.x*rim.y*4.,windowMask.x*windowMask.y,clear);
       float sill=1.-smoothstep(.012,.026+footprint.y,abs(unit.y-rim.y-.026));
       float bar=1.-smoothstep(.008,.017+footprint.x,unit.x);
       vec3 ray=normalize(facadePoint-cameraPosition);
       float haze=smoothstep(-.09,.83,ray.y+stripe*.054);
       float band=.5+.5*sin(22.*atan(ray.x,ray.z)+.68*sin(ray.y*10.)+wall.z*80.);
       vec3 tint=mix(vec3(.081,.132,.165),vec3(.26,.405,.514),haze);
       float lit=clear*(glass-.5)*.44+(stripe-.5)*.3+(reveal-.5)*.14;
       tint*=.76+lit+.25*band;
       tint=mix(tint,vec3(.42,.385,.31),step(.89,glass)*clear*.35*(1.-curtain));
       vec3 coat=diffuseColor.rgb;
       coat*=.93+.068*stripe+.038*reveal;
       coat*=.995-.36*sill*clear;
       float divider=bar*clear*(1.-curtain*.93);
       diffuseColor.rgb=mix(coat,tint,pane*(1.-divider*.93))*mix(.62,1.,smoothstep(-.6,1.2,uv.y));
     }
    `)
  }
  return m
}
const facade=material()

export function blocks(root,data,features,level,sky){
  const skin=new CityKit(),trim=new CityKit(),bay=[]
  for(const f of features){
    if(level===-2&&f.h<(sky?24:48))continue
    const seed=hash(f.x,f.z,83),p=f.pts
    const campus=f.type===4||f.type===5
    const curtain=!campus&&(f.h>120||f.type===3&&f.h>32)
    const palette=curtain?towers:walls,color=palette[Math.floor(seed*palette.length)]
    const base=data.base(f),top=base+f.h
    const low=f.posts?top-.23:f.bot?base+f.bot:Math.min(data.land(f.x,f.z)-1.7,base-8)
    const floor=Math.max(1,Math.round((f.h-f.bot)/(curtain?3.83:3.12)))
    const h=(f.h-f.bot)/floor
    const roof=earcut(p,undefined,2)
    for(let j=0;j<roof.length;j+=3){
      const vertex=k=>[p[k*2],top,p[k*2+1]]
      skin.face(0xa7aaa5,vertex(roof[j]),vertex(roof[j+2]),vertex(roof[j+1]))
      bay.push(0,0,0,0,0,0,0,0,0,0,0,0)
    }
    if(f.posts&&level>=0)for(const {x,z,base:ground} of f.posts){
      trim.box(0xbfc4bf,x,(low+ground)*.5,z,.21,low-ground,.21)
      if(level===2){
        trim.box(0x646e6b,x,ground+.48,z,.32,.94,.32)
        trim.box(0x838b84,x,low-.16,z,.52,.32,.52)
      }
    }
    for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
      const x=p[k],z=p[k+1],u=p[j],v=p[j+1],w=Math.hypot(u-x,v-z)
      if(w<.005)continue
      const n=Math.max(1,Math.round(w/(curtain?1.68:2.96)))
      const windows=w<1.46||campus||f.h-f.bot<2.6?0:curtain?2:1
      const a=(low-(base+f.bot))/h
      skin.face(color,[x,low,z],[u,low,v],[u,top,v],[x,top,z])
      bay.push(0,a,seed,windows,n,a,seed,windows,n,floor,seed,windows,0,floor,seed,windows)
      if(level<1||w<1.95)continue
      const midX=(x+u)*.5,midZ=(v+z)*.5,yaw=Math.atan2(v-z,u-x)
      trim.box(0x979b95,midX,top-.04,midZ,w+.16,.24,.42,yaw)
      if(f.bot||f.h<6||campus)continue
      trim.box(0x9b958c,midX,base+3.14,midZ,w+.16,.21,.67,yaw)
      if(level<2||w<3.7)continue
      for(let i=0;i<n;i++){
        const q=(i+.5)/n,cx=x+(u-x)*q,cz=z+(v-z)*q
        trim.box(0x384851,cx,base+1.57,cz,w/n-.175,2.78,.16,yaw)
        trim.box(0x989890,cx,base+1.5,cz,.076,3,.218,yaw)
        if(i%2===1&&!curtain){
          trim.box(seed>.57?0x3c625f:0x96624b,cx,base+2.81,cz,w/n-.05,.3,.86,yaw)
        }
      }
    }
  }
  const block=skin.put(root,'Street walls and roofs',level>=0,facade)
  block?.geometry.setAttribute('bay',new T.Float32BufferAttribute(bay,4))
  trim.put(root,'Roof copings and shop entrances',level>0)
}
