import * as T from 'three'
import {key} from '../../../src/engine/survey/data.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {haze} from './outlook.js'

const {abs,floor,sqrt,min,max,ceil,hypot}=Math

function material(u,world){
  return new T.ShaderMaterial({
    uniforms:{...u,xaSpread:world},
    vertexShader:`
      attribute vec4 base,axis;
      varying vec3 wp,norm;
      varying vec2 wall;
      varying float seed,top;
      uniform float xaSpread;
      void main(){
        vec2 a=axis.xy;
        vec2 b=vec2(-a.y,a.x)*axis.z;
        vec2 point=base.xz+position.x*a+position.z*b;
        float range=length(cameraPosition.xz-base.xz);
        float scale=1.-smoothstep(xaSpread*.70,xaSpread,range);
        float level=position.y+.5;
        float height=base.w*scale;
        wp=vec3(point.x,base.y-3.3+level*(3.3+height),point.y);
        vec2 dir=normal.x*a+normal.z*b;
        norm=normalize(vec3(dir.x,normal.y,dir.y));
        top=normal.y;
        float side=abs(normal.z)>.5?position.x*length(a):position.z*length(b);
        wall=vec2(side,level*(base.w+3.3));
        seed=axis.w;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`
      ${atmosphereFields}
      ${haze}
      varying vec3 wp,norm;
      varying vec2 wall;
      varying float seed,top;

      void main(){
        float span=length(cameraPosition-wp);
        float shade=.82+.38*seed;
        float lit=max(.0,dot(norm,sgLightDir));
        vec3 daylight=vec3(.31,.37,.46)*sgDay+vec3(.013,.018,.031)+sgSunTint*sgDirect*lit;
        vec3 stone=mix(vec3(.327,.293,.253),vec3(.237,.274,.301),fract(8.61*seed));
        vec3 shell=mix(stone,vec3(.283,.273,.254),top);
        float lamp=fract(27.135*seed);
        vec2 cell=floor(wall/vec2(4.3,3.2));
        float row=fract(52.982*fract(dot(cell,vec2(.09391,.04857))+.43*seed));
        float glass=step(.69,row);
        float fine=1.-smoothstep(910.,3460.,span);
        float pane=mix(.31,glass,fine)*(1.-top);
        vec3 colour=daylight*shell*shade*(1.-pane*.4)*(1.-.15*sgWet);
        colour+=sgNight*mix(vec3(.28,.169,.074),vec3(.182,.21,.227),lamp)*pane*lamp*.89;
        gl_FragColor=vec4(airColor(colour,wp,span),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

// Use the longest wall as a local axis and preserve the footprint area
// for L-shaped blocks. The streaming foreground owns the precise outline.
export function outline(f){
  const p=f.pts
  let length=0,c=0,s=0,area=0
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const x=p[i]-p[j],z=p[i+1]-p[j+1],d=x*x+z*z
    area+=p[i]*p[j+1]-p[i+1]*p[j]
    if(d>length){c=x;s=z;length=d}
  }
  area=abs(area)*.5
  if(area<12||!length)return
  length=sqrt(length)
  c/=length;s/=length
  let l=Infinity,t=Infinity,b=-Infinity,r=-Infinity
  for(let i=0;i<p.length;i+=2){
    const u=p[i]*c+p[i+1]*s,v=p[i+1]*c-p[i]*s
    l=min(l,u);r=max(r,u);t=min(t,v);b=max(b,v)
  }
  const w=r-l,h=b-t
  if(w<.15||h<.15)return
  const span=sqrt(area/(w*h))*w
  const x=((r+l)*c-(b+t)*s)*.5,z=((r+l)*s+(b+t)*c)*.5
  return [x,z,c*span,s*span,h/w]
}

function page(data,tile){
  const rows=[]
  for(const f of tile.buildings){
    if(f.type===5||f.h<2)continue
    const mass=outline(f)
    if(!mass)continue
    const [x,z,a,b,k]=mass
    const size=hypot(a,b),strength=sqrt(size*size*k)
    const seed=spotSeed(x,z)*2.3283064365386963e-10
    const score=max(f.h*1.41,strength*.54+f.h*.63)*(1+seed*.13)
    rows.push([score,x,data.base(f),z,f.h,a,b,k,seed])
  }
  rows.sort((a,b)=>b[0]-a[0])
  const table=new Float32Array(rows.length*9)
  rows.forEach((row,i)=>table.set(row,9*i))
  return table
}

function boxes(size){
  const g=new T.InstancedBufferGeometry()
  const block=new T.BoxGeometry(1,1,1)
  g.setAttribute('position',block.attributes.position)
  g.setAttribute('normal',block.attributes.normal)
  g.setIndex(Array.from(block.index.array).filter((_,i)=>i<18||i>=24))
  for(const name of ['base','axis'])g.setAttribute(name,
    new T.InstancedBufferAttribute(new Float32Array(size*4),4).setUsage(T.DynamicDrawUsage))
  return g
}

// A small visible set of actual districts forms the middle distance.
// Rebuild the instance stream only when the eye or detailed coverage
// changes. Retaining the surveyed pages also makes reversing inexpensive.
export function massing(data,uniforms,compact){
  const cache=new WeakMap(),covered=new Set(),locations=[]
  const world={value:0},shade=material(uniforms,world)
  const node=new T.LOD(),mesh=new T.Mesh(boxes(8192),shade)
  mesh.name='Neighbourhood skyline'
  mesh.frustumCulled=false
  node.add(mesh)
  const position=new T.Vector3(1e6,0,1e6),direction=new T.Quaternion()
  const front=new T.Frustum(),lens=new T.Matrix4(),view=new T.Matrix4()
  const eye=new T.Vector3(),face=new T.Quaternion(),sphere=new T.Sphere()
  let changed=true
  function collect(){
    const x=floor(eye.x/256),z=floor(eye.z/256)
    const level=max(0,eye.y-data.land(eye.x,eye.z))
    const width=world.value=(compact?5310:8300)+min(1,level/1460)*(compact?4400:7420)
    const n=ceil(width/256)+1
    let count=0
    locations.length=0
    for(let j=z-n;j<=z+n;j++)for(let i=x-n;i<=x+n;i++){
      const id=key(i,j),tile=data.blocks.get(id)
      if(!tile?.buildings.length||covered.has(id))continue
      const cx=tile.x+128,cz=tile.z+128
      const d=hypot(cx-eye.x,cz-eye.z)
      if(d>width)continue
      sphere.center.set(cx,data.grade(cx,cz)+55,cz)
      sphere.radius=272+d*.123
      if(!front.intersectsSphere(sphere))continue
      const threshold=compact?max(0,d*.0125-10):max(0,d*.0096-15.1)
      let rows=cache.get(tile)
      if(!rows){rows=page(data,tile);cache.set(tile,rows)}
      let stop=0
      while(stop<rows.length&&rows[stop]>=threshold)stop+=9
      if(!stop)continue
      count+=stop/9
      locations.push(rows,stop)
    }
    let g=mesh.geometry
    if(g.attributes.base.count<count){
      g.dispose()
      g=mesh.geometry=boxes(2**ceil(Math.log2(count)))
    }
    const {base,axis}=g.attributes
    let slot=0
    for(let i=0;i<locations.length;i+=2){
      const rows=locations[i],end=locations[i+1]
      for(let j=0;j<end;j+=9){
        base.setXYZW(slot,rows[j+1],rows[j+2],rows[j+3],rows[j+4])
        axis.setXYZW(slot,rows[j+5],rows[j+6],rows[j+7],rows[j+8])
        slot++
      }
    }
    g.instanceCount=count
    mesh.visible=!!count
    for(const field of [base,axis]){
      field.clearUpdateRanges()
      field.addUpdateRange(0,count*4)
      field.needsUpdate=true
    }
  }
  node.update=camera=>{
    eye.setFromMatrixPosition(camera.matrixWorld)
    face.setFromRotationMatrix(camera.matrixWorld)
    if(!changed&&eye.distanceToSquared(position)<21*21&&abs(face.dot(direction))>.9986&&lens.equals(camera.projectionMatrix))return
    direction.copy(face);position.copy(eye);lens.copy(camera.projectionMatrix)
    front.setFromProjectionMatrix(view.multiplyMatrices(lens,camera.matrixWorldInverse))
    collect()
    changed=false
  }
  function cover(id,state){
    if(state)covered.add(id);else covered.delete(id)
    changed=true
  }
  return {node,cover}
}
