import * as T from 'three'
import field from '../geo/airside.json' with {type:'json'}
import {frame,strips,aprons,nearby} from './layout.js'

const cache=new WeakMap()

function surface(width,height){
  const c=document.createElement('canvas')
  c.width=width
  c.height=height
  const tex=new T.CanvasTexture(c)
  tex.flipY=false
  tex.anisotropy=4
  return [tex,c.getContext('2d',{alpha:false})]
}

// One projected field mask is shared by the near and distant ground.
// Red is the airport boundary, green the apron, blue the taxiway.
function airside(data){
  const [tex,c]=surface(4096,2048)
  const pixel=1/1.875
  c.setTransform(frame.dx*pixel,-frame.dz*pixel,frame.dz*pixel,frame.dx*pixel,
    (2048+frame.along(0,0))*pixel,(384+frame.across(0,0))*pixel)
  function fill(ring,colour){
    c.beginPath()
    c.moveTo(...ring[0])
    for(let i=1;i<ring.length;i++)c.lineTo(...ring[i])
    c.closePath()
    c.fillStyle=colour
    c.fill()
  }
  fill(field.boundary,'#f00')
  for(const ring of aprons)fill(ring,'#ff0')
  // The extract has taxi lines but no T5 apron polygon. Keep the
  // estimated pavement west of the forecourt and inside the loops.
  fill([[3008,680],[4270,680],[4270,1163],[3936,1163],[3936,1918],[4200,1918],
    [4200,2345],[3045,2345],[3045,1535],[3008,1350]].map(p=>frame.point(...p)),'#ff0')
  for(const ring of [
    [[979,1117],[1454,1117],[1454,1396],[1497,1444],[1497,1690],
      [1374,1690],[1374,1816],[1145,1881],[980,1847],[947,1624],[968,1358]],
    [[3899,1264],[4303,1264],[4366,1362],[4366,1623],
      [4222,1623],[4178,1829],[3931,1829],[3899,1747]]
  ])fill(ring.map(p=>frame.point(...p)),'#ff0')
  for(const dock of data.airport.docks){
    const at=dock.at
    fill([at(-8,-23),at(83,-23),at(83,23),at(-8,23)],'#ff0')
  }
  const taxiways=new Map()
  for(const f of data.ways){
    if(f.type!==21||f.h>35||!nearby(f.x,f.z))continue
    if(!taxiways.has(f.h))taxiways.set(f.h,new Path2D())
    const path=taxiways.get(f.h),p=f.pts
    path.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)path.lineTo(p[i],p[i+1])
  }
  c.lineCap='round'
  c.lineJoin='round'
  c.strokeStyle='#fff'
  for(const [w,path] of taxiways){
    c.lineWidth=w
    c.stroke(path)
  }
  // Use the upper half of the boundary channel for light falloff over
  // concrete. Store each pool once, including at the flight scale.
  function pool(x,z,r){
    const g=c.createRadialGradient(x,z,0,x,z,r)
    g.addColorStop(0,'#87ff00')
    g.addColorStop(.45,'#b6ff00c8')
    g.addColorStop(1,'#ffff0000')
    c.fillStyle=g
    c.fillRect(x-r,z-r,r*2,r*2)
  }
  for(const d of data.airport.docks)pool(...d.at(35,4.6),62)
  for(const h of data.airport.halls){
    for(let z=h.t+6;z<h.b;z+=21)pool(...frame.point(h.r+4,z),42)
    for(const v of h.doors)pool(...frame.point(h.r+19,v),45)
  }
  for(const tile of data.airport.tiles.values())for(const {l,r,v} of tile.walks){
    for(let x=l;x<r;x+=17)pool(...frame.point(x,v),33)
  }
  return tex
}

const glyph={
  0:[[1,0],[6,0],[7,1],[7,14],[6,15],[1,15],[0,14],[0,1],[1,0]],
  2:[[0,4],[0,1],[1,0],[6,0],[7,1],[7,5],[0,12],[0,15],[7,15]],
  3:[[0,2.5],[0,1],[1,0],[6,0],[7,1],[7,5],[6,7],[2,7],[6,7],[7,9],[7,14],[6,15],[1,15],[0,14],[0,12]],
  4:[[6,15],[6,0],[5,0],[0,9],[0,10],[8,10]],
  5:[[7,0],[0,0],[0,7],[1,6],[6,6],[7,7],[7,14],[6,15],[1,15],[0,14],[0,12]],
  6:[[7,3],[7,1],[6,0],[1,0],[0,1],[0,14],[1,15],[6,15],[7,14],[7,8],[6,7],[1,7],[0,8]],
  L:[[0,0],[0,15],[7,15]],R:[[0,15],[0,0],[6,0],[7,1],[7,6],[6,7],[0,7],[3,7],[7,15]]
}

function designators(){
  const [tex,c]=surface(2048,512)
  c.strokeStyle='#fff'
  c.lineJoin='bevel'
  for(const [i,f] of strips.entries())for(const [j,label] of f.name.split('/').entries()){
    const origin=(2*i+j)*256+128
    for(let k=0;k<3;k++){
      const side=k===2
      const x=origin+(side?0:k===0?-53:53)
      c.beginPath()
      for(const [u,v] of glyph[label[k]])c.lineTo(x+(u-3.5)*10,(side?20:212)+v*(side?9.2:18))
      c.lineWidth=side?15:18
      c.stroke()
    }
  }
  return tex
}

export function airportInk(data){
  if(cache.has(data))return cache.get(data)
  const result={airfieldMap:{value:airside(data)},fieldNumbers:{value:designators()}}
  cache.set(data,result)
  return result
}

const num=n=>n.toFixed(6)
const rows=strips.map((s,i)=>{
  const u=frame.along(s.x,s.z),v=frame.across(s.x,s.z)
  const c=s.dx*frame.dx+s.dz*frame.dz,a=s.dz*frame.dx-s.dx*frame.dz
  return `
    if(abs(uv.y-${num(v)})<${num(s.width/2+21)}){
      vec2 lane=mat2(${num(c)},${num(-a)},${num(a)},${num(c)})*(uv-vec2(${num(u)},${num(v)}));
      xaStrip(lane,${num(s.length)},${num(s.width/2)},${num(i*2)},aa,noise,bed,paved);
    }`
}).join('')

export const apronInk=`
  uniform sampler2D airfieldMap,fieldNumbers;
  float stamp(float d,float radius,float aa){
    return (1.-smoothstep(radius-aa,radius+aa,abs(d)))*min(1.,radius/aa);
  }
  void xaStrip(vec2 lane,float extent,float halfWidth,float label,float aa,vec3 noise,
               inout vec3 bed,inout float built){
    float d=min(lane.x,extent-lane.x);
    float t=lane.x<=extent*.5?lane.y:-lane.y;
    float r=abs(t);
    float edge=max(r-halfWidth,-d);
    if(edge>max(aa,8.))return;
    float shoulder=1.-smoothstep(6.5-aa,6.5+aa,edge);
    bed=mix(bed,vec3(.19,.18,.149)*(.82+noise.y),shoulder);
    float width=max(.023,aa);
    float rim=stamp(r-halfWidth+.65,.455,width);
    float mid=stamp(t,.454,width)*stamp(mod(d-125.,60.)-17.,17.,aa)*smoothstep(120.-aa,120.+aa,d);
    float threshold=stamp(d-25.,15.,aa)*step(r,halfWidth-2.)*step(2.,r)
      *stamp(mod(r-2.,3.17)-.94,.94,width);
    float point=stamp(d-390.,25.,aa)*stamp(r-12.,3.03,width);
    float count=d<225.?3.:d<575.?2.:1.;
    float marks=stamp(mod(d+75.,150.)-75.,11.4,aa)*step(131.,d)*step(d,935.)
      *stamp(mod(r-10.,2.59)-.735,.735,width)*step(10.,r)*step(r-10.,count*2.59);
    float stripe=max(max(mid,rim),max(max(point,threshold),marks));
    if(d>45.&&d<108.&&r<15.){
      vec2 local=vec2(t/30.+.5,(108.-d)/63.);
      float id=label+step(extent*.5,lane.x);
      stripe=max(stripe,texture2D(fieldNumbers,vec2((id+local.x)/8.,local.y)).r);
    }
    vec2 concrete=lane*vec2(.176,.201);
    vec2 joint=abs(fract(concrete)-.5);
    float seam=smoothstep(.481,.499,max(joint.x,joint.y))*(1.-smoothstep(.06,.41,aa));
    float tile=fract(52.982*fract(dot(floor(concrete),vec2(.0671106,.0058372))));
    float mark=exp(-abs(r-4.12)*.451)+.3*exp(-abs(r-8.26)*.91);
    float touch=smoothstep(104.,321.,d)*(1.-smoothstep(384.,1150.,d));
    float tracks=clamp(.76+noise.x+noise.z*.86+sin(t*31.)*.12,.05,1.53)*touch*mark;
    float stone=1.+1.1*noise.x+.87*noise.y+.24*noise.z-.27*seam+.092*(tile-.5);
    vec3 colour=label<.5?vec3(.069,.073,.079):vec3(.176,.168,.15);
    colour=mix(colour,vec3(.78,.76,.675),stripe*clamp(.91+.52*noise.x,.61,1.));
    colour*=clamp(stone,.54,1.57)*(1.-.71*tracks);
    bed=mix(bed,colour,1.-smoothstep(-aa,aa,edge));
    built=max(built,shoulder);
  }
  float xaField(vec2 world,vec3 noise,inout vec3 tint,inout float built,out vec3 light){
    vec2 delta=world-vec2(${num(frame.x)},${num(frame.z)});
    vec2 uv=mat2(${num(frame.dx)},${num(-frame.dz)},${num(frame.dz)},${num(frame.dx)})*delta;
    vec3 mask=texture2D(airfieldMap,(uv+vec2(2048.,384.))/vec2(7680.,3840.)).rgb;
    float aa=max(.013,.55*length(fwidth(uv)));
    float low=clamp(aa*.55,.056,.46);
    float paved=smoothstep(.5-low,.5+low,mask.g);
    float concrete=smoothstep(.5-low,.5+low,mask.b);
    float season=.5+.5*cos(uv.y*.63);
    vec3 verge=mix(vec3(.103,.131,.049),vec3(.185,.174,.081),.53+season*.134+noise.y);
    vec3 bed=mix(vec3(.245,.231,.204),vec3(.143,.142,.133),concrete);
    vec2 grid=abs(fract(uv*vec2(.174,.183))-.5);
    float seam=smoothstep(.481,.497,max(grid.x,grid.y))*(1.-smoothstep(.066,.43,aa));
    bed=mix(verge*(1.+1.32*noise.x+noise.y),bed*(1.+noise.x+.67*noise.y-.22*seam),paved);
    ${rows}
    float coverage=smoothstep(.04,.51,mask.r);
    float pool=max(0.,1.-mask.r)*smoothstep(.68,.98,mask.g);
    light=bed*vec3(.92,.757,.622)*(pool*1.62+.034*paved);
    tint=mix(tint,bed,coverage);
    built=mix(built,paved,coverage);
    return coverage;
  }
`
