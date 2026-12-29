import {ShaderMaterial,Vector4,Sphere,Vector3} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {C,palaceFinish,vertexAt} from './pigments.js'
import {roof} from './roofs.js'
import {tablet} from './woodwork.js'

const sides=[-1,1]

export function mast(batch,p){
  const g=batch.facade(p),h=p.height
  g.box(0,-h-4.75,0,3.41,5.63,3.04,C.brick)
  g.box(0,-h+.73,0,3.62,.27,3.27,C.stone)
  g.rod([0,-h+.99,0],[0,.493,0],.815,C.iron,8,.51)
  g.box(0,.096,0,7.34,.48,.76,C.grey)
  for(const j of sides){
    g.rod([0,-2.951,0],[j*2.64,.136,0],.167,C.iron,5)
    g.box(j*2.672,.23,0,.194,.183,4.61,C.iron)
    if(g.level<1)continue
    for(let i=-3;i<=3;i++){
      const a=j*2.76,z=i*.673
      g.rod([a-.104,.213,z],[a+.116,.213,z],.209,C.ash,8)
    }
  }
}

export function terminal(batch,p){
  const g=batch.facade(p)
  g.box(0,-19,0,p.w,15.068,p.d,C.brick)
  g.box(0,-4.016,0,p.w+.112,.173,p.d+.126,C.rail)
  g.box(0,1.026,0,p.w,1.223,p.d,C.red)
  for(const side of [0,2]){
    const f=batch.facade(p,side)
    for(const j of sides){
      f.box(j*6.36,-3.883,10.39,1.161,5.359,.789,C.rail)
      f.box(j*2.79,.076,7.61,.449,.51,5.44,C.grey)
    }
    f.box(0,-3.872,10.31,1.093,5.292,.712,C.red)
    tablet(f,'cable',0,.759,10.869,4.6,1.141)
  }
  for(const i of [1,3]){
    const f=batch.facade(p,i)
    f.wall(-10.8,-3.91,10.8,1.26,6.94,C.plaster)
    f.wall(-10.54,-2.53,10.54,1.01,6.98,C.shade,[0,0,21,4])
    for(let j=-4;j<=4;j++)f.box(2.58*j,-3.91,6.99,.227,5.712,.364,C.red)
  }
  roof(batch,{...p,w:p.d,d:p.w,angle:p.angle+Math.PI/2,eave:2.411,ridge:5.291,hip:true})
}

export function span(batch,p){
  const g=batch.facade(p)
  const n=g.level<1?6:14
  for(const j of sides){
    const pt=t=>[j*2.76,p.climb*t-p.sag*4*t*(1-t),p.d*(t-.5)]
    const x=-Math.sin(p.angle)
    const slope=t=>(p.climb-p.sag*4*(1-2*t))/p.d
    for(let i=0;i<n;i++){
      const a=i/n,b=(i+1)/n
      g.quad(C.cable,pt(a),pt(a),pt(b),pt(b),[-x,slope(a),x,slope(a),x,slope(b),-x,slope(b)])
    }
  }
}

function cabin(batch,p,colour){
  const g=batch.facade(p)
  g.rod([0,.064,0],[.24,-.241,0],.067,C.iron,5,.064,false)
  g.rod([.24,-.241,0],[.497,-.844,0],.064,C.iron,5,.056,false)
  g.rod([.497,-.844,0],[0,-1.137,0],.063,C.iron,5,.072,false)
  const coarse=batch.level<1
  if(!coarse)g.box(0,-.067,0,.246,.137,.487,C.grey)
  // The glass slopes inwards under the roof. Each face includes the
  // chamfer around to the next door, so the four rings close exactly.
  const profile=coarse?
    [[-2.91,.642],[-2.17,.81,colour],[-1.27,.701,C.cabin],[-1.084,.568,colour]]:
    [[-2.91,.642],[-2.786,.724,C.dark],[-2.177,.811,colour],[-2.096,.812,C.rail],
      [-2.078,.775,C.iron],[-1.311,.727,C.cabin],[-1.251,.777,colour],
      [-1.168,.733,colour],[-1.084,.482,C.rail]]
  const inset=.723
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    for(let j=1;j<profile.length;j++){
      const [y,r]=profile[j-1],[h,t,m]=profile[j]
      f.quad(m,[-r*inset,y,r],[r*inset,y,r],[t*inset,h,t],[-t*inset,h,t])
      f.quad(m,[r*inset,y,r],[r,y,r*inset],[t,h,t*inset],[t*inset,h,t])
    }
    for(const [y,r] of [profile[0],profile.at(-1)]){
      f.quad(C.iron,[0,y,0],[-r*inset,y,r],[r*inset,y,r],[r,y,r*inset])
    }
    if(coarse)continue
    for(const x of [-.524,0,.524]){
      f.quad(x?colour:C.iron,[x-.023,-2.091,.781],[x+.023,-2.091,.781],
        [x+.023,-1.286,.733],[x-.023,-1.286,.733])
    }
  }
}

// Move each cabin in real time between the surveyed sheds. The same
// sampled supports and sag determine both wheel position and cable.
// Reverse lanes inside the end buildings rather than at a visible mast.
const motion=`
  uniform vec4 points[8];
  uniform vec2 lane;
  uniform float sgTime;
  vec3 cable(){
    float t=fract(uv.x+sgTime/376.);
    float a=7.*(1.-abs(2.*t-1.));
    int i=min(6,int(a));
    float f=a-float(i);
    vec3 p=mix(points[i].xyz,points[i+1].xyz,f);
    p.y-=points[i].w*f*(1.-f)*4.;
    p.xz+=lane*(t<.5?2.76:-2.76);
    return p;
  }
`

const materials=new WeakMap()
export function cars(root,data,p,level,u){
  if(level<0)return
  if(!materials.has(u)){
    const base=palaceFinish(data.lintong.spring,u)
    const points=p.curve.map(q=>new Vector4(q.x,q.y,q.z,q.sag||0))
    const lane=[Math.cos(p.angle),Math.sin(p.angle)]
    const vertexShader=vertexAt(motion,'position+cable()','vec2(.235,.54)')
    const material=new ShaderMaterial({
      uniforms:{...base.uniforms,points:{value:points},lane:{value:lane}},
      vertexShader,fragmentShader:base.fragmentShader,side:base.side
    })
    material.onBeforeCompile=base.onBeforeCompile
    materials.set(u,material)
  }
  const b=new Masonry(level)
  const colour=[C.peach,C.blue,C.coral,C.railRed,C.sea]
  for(let i=0;i<23;i++){
    const start=b.used
    cabin(b,{x:0,z:0,y:0,w:1.58,d:1.52,angle:p.angle},colour[i%colour.length])
    for(let j=start;j<b.used;j++)b.attrs[j*5+3]=i/23
  }
  const mesh=b.mesh(materials.get(u))
  mesh.geometry.boundingSphere=new Sphere(new Vector3(p.x,p.y,p.z),398)
  mesh.castShadow=false
  mesh.name='Mount Li cable cars'
  root.add(mesh)
}
