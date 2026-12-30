import {roofTone,facadeTone} from '../blocks/cladding.js'
import * as T from 'three'
import {key} from '../../../src/engine/survey/data.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {haze} from './outlook.js'
import {outline,plantRoom} from './volumes.js'

const {abs,floor,sqrt,min,max,ceil,hypot}=Math
const stride=13
const walls=[0xbeb4ac,0xbcb2a9,0xaaa8a2,0xb1b5b3,0xb5b1ad,0xafa190,0xc5b69f]
const roofs=[0x979991,0xada498,0x97968f,0x868c8a,0xa8a49b,0xb2aaa0]
const rowFinish=(palette,seed)=>palette[floor(seed*palette.length)]

function material(u,world){
  return new T.ShaderMaterial({
    uniforms:{...u,xaSpread:world},
    vertexShader:`
      attribute vec4 base,axis;
      attribute vec2 details;
      varying vec2 faceData;
      attribute vec3 facade,roof;
      varying vec3 wp,norm,coat;
      varying vec2 wall,extent;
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
        bool equipment=details.x>0.;
        if(equipment){
          float close=1.-smoothstep(.46,.68,range/xaSpread);
          wp.y=base.y+height-.48+level*close*(.48+details.x);
        }
        faceData=vec2(details.y,level);
        vec2 dir=normal.x*a+normal.z*b;
        norm=normalize(vec3(dir.x,normal.y,dir.y));
        top=equipment?1.:normal.y;
        coat=pow(mix(facade,roof,top),vec3(2.2));
        bool longSide=abs(normal.z)>.5;
        float side=longSide?position.x:position.z;
        float width=longSide?length(a):length(b);
        float bays=max(1.,floor(width/3.68+.5));
        float floors=max(1.,floor(base.w/3.16+.5));
        extent=vec2(bays,floors);
        wall=vec2(side+.5,(level*(base.w+3.3)-3.3)/base.w)*extent;
        seed=axis.w;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`
      ${atmosphereFields}
      ${haze}
      varying vec3 wp,norm,coat;
      varying vec2 wall,extent;
      varying float seed,top;

      varying vec2 faceData;

      // A linear increment along a facade creates bands of lit windows
      // when its period nearly matches a bay. Hash both cell coordinates.
      vec3 household(vec2 id){
        vec3 p=fract(id.xyx*vec3(.1031,.103,.0973)+seed*vec3(.093,1.41,2.71));
        p+=dot(p,p.yzx+33.33);
        return fract((p.xxy+p.yzz)*p.zyx);
      }

      void main(){
        float span=length(cameraPosition-wp);
        float shade=.82+.38*seed;
        float lit=max(.0,dot(norm,sgLightDir));
        float beam=sgDirect*sgDay*(1.-sgDusk);
        vec3 indirect=vec3(.31,.37,.46)*sgDay*(1.-.27*beam);
        vec3 daylight=indirect+vec3(.013,.018,.031)+sgSunTint*sgDirect*lit*(1.+.39*beam);
        vec3 shell=coat*mix(.81,.88,top);

        // Fade to the mean open area once a pixel covers a full bay.
        // The evening horizon then stays steady as the camera turns.
        vec2 footprint=fwidth(wall);
        float scale=max(footprint.x,footprint.y);
        float fine=1.-smoothstep(.45,1.26,scale);
        float middle=1.-smoothstep(1.06,2.36,scale);
        vec2 width=max(vec2(.025),footprint*.39);
        vec2 frame=abs(fract(wall)-.5);
        vec2 pane=1.-smoothstep(vec2(.31,.26)-width,vec2(.31,.26)+width,frame);
        float glass=pane.x*pane.y;
        vec3 home=household(floor(wall));
        vec3 rooms=household(floor(wall*vec2(.5,.51))+vec2(.72,.24));
        float spanBays=mix(3.,5.,fract(seed*17.));
        float period=abs(fract((wall.x-.5)/spanBays+seed)-.5)*spanBays;
        float spine=1.-smoothstep(.58-width.x,.58+width.x,period);
        float border=min(min(wall.x,extent.x-wall.x),extent.y-wall.y);
        float edge=1.-smoothstep(.29-width.y,.29+width.y,border);
        float recess=1.+middle*(.084-.235*spine-.14*edge+.095*(rooms.z-.5));
        float office=faceData.x*(1.-top);
        float above=faceData.y;
        float open=mix(.32,glass,fine);
        float clear=mix(open,.64+.21*open,office)*(1.-top);
        vec3 colour=daylight*shell*shade*(1.-clear*(.55+.176*home.z*fine));
        // Cooler glazed bays, shaded lower storeys and the louvred
        // service band read from the air even after mullions disappear.
        float sky=smoothstep(.29,.92,above);
        vec3 reflected=mix(sgAir,sgZenith,.15+.49*sky);
        colour=colour*mix(.71,1.,smoothstep(.03,.62,above));
        colour+=office*reflected*(.032+.112*sky)*(.7+.6*seed);
        float crown=1.-smoothstep(.95-width.y,1.18+width.y,extent.y-wall.y);
        colour*=mix(1.,recess,1.-top)*(1.-.15*sgWet)*(1.-.27*office*crown);

        float evening=smoothstep(5.6,7.1,sgHour)*(1.-smoothstep(21.8,24.,sgHour));
        float occupied=(.073+.244*evening)*(.81+.37*fract(27.135*seed));
        float litRoom=smoothstep(1.-occupied-.041,1.-occupied+.041,home.y);
        float warm=1.-smoothstep(.59,.94,home.x);
        float average=mix(.51,.21+.66*rooms.x,middle);
        vec3 tint=mix(vec3(.194,.216,.267),vec3(.334,.178,.092),mix(average,warm,fine));
        float small=.284*occupied*mix(1.,.42+1.16*rooms.y,middle);
        float light=mix(small,glass*litRoom*(.61+1.14*home.z),fine);
        colour+=sgNight*tint*light*(1.-top);
        float coping=1.-smoothstep(.14-width.y,.19+width.y,abs(extent.y-wall.y-.22));
        colour+=sgNight*office*coping*middle*mix(vec3(.19,.14,.083),vec3(.054,.116,.19),seed);
        gl_FragColor=vec4(airColor(colour,wp,span),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}

export {outline}

function page(data,tile){
  const rows=[],parts=[]
  for(const f of tile.buildings){
    if(f.type===5||f.h<2)continue
    parts.length=0
    const mass=outline(f,parts)
    if(!mass)continue
    const [x,z,a,b,k]=mass
    const size=hypot(a,b),strength=sqrt(size*size*k)
    const seed=spotSeed(x,z)*2.3283064365386963e-10
    const score=max(f.h*1.41,strength*.54+f.h*.63)*(1+seed*.13)
    const industrial=f.type===4
    const office=data.osmUses?.[f.profile>>>25]==='office'
    const glass=(f.type===3||office)&&f.h>36
    const facade=facadeTone(f,industrial?0xaab1ae:glass?0x849da7:rowFinish(walls,seed),seed)
    const roof=roofTone(f,data.neighbourhoods?.meta.palette,industrial?0x7e94a9:rowFinish(roofs,seed))
    const y=data.base(f)
    for(const [x,z,a,b,k] of parts)rows.push([score,x,y,z,f.h,a,b,k,seed,facade,roof,0,+glass])
    const room=plantRoom(f,parts)
    if(room){
      const [x,z,a,b,k]=room
      rows.push([score,x,y,z,f.h,a,b,k,seed,0xb8b5ac,0xb7b2a7,f.blockRoof.h-f.h,0])
    }
  }
  rows.sort((a,b)=>b[0]-a[0])
  const table=new Float32Array(rows.length*stride)
  rows.forEach((row,i)=>table.set(row,stride*i))
  return table
}

function boxes(size){
  const g=new T.InstancedBufferGeometry()
  const block=new T.BoxGeometry(1,1,1)
  g.setAttribute('position',block.attributes.position)
  g.setAttribute('normal',block.attributes.normal)
  g.setIndex(Array.from(block.index.array).filter((_,i)=>i<18||i>=24))
  g.setAttribute('details',new T.InstancedBufferAttribute(new Float32Array(size*2),2).setUsage(T.DynamicDrawUsage))
  for(const name of ['base','axis'])g.setAttribute(name,
    new T.InstancedBufferAttribute(new Float32Array(size*4),4).setUsage(T.DynamicDrawUsage))
  for(const name of ['facade','roof'])g.setAttribute(name,
    new T.InstancedBufferAttribute(new Uint8Array(size*3),3,true).setUsage(T.DynamicDrawUsage))
  return g
}

function tint(field,slot,color){
  const i=slot*3
  field.array[i]=color>>>16
  field.array[i+1]=color>>>8
  field.array[i+2]=color
}

// A small visible set of actual districts forms the middle distance.
// Rebuild the instance stream only when the eye or detailed coverage
// changes. Retaining the surveyed pages also makes reversing inexpensive.
export function massing(data,uniforms,compact){
  const cache=new Map(),covered=new Set(),locations=[]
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
      const id=key(i,j)
      if(covered.has(id))continue
      const cx=i*256+128,cz=j*256+128
      if(!data.blocks.get(id)?.buildings.length&&!data.neighbourhoods?.has(cx,cz))continue
      const d=hypot(cx-eye.x,cz-eye.z)
      if(d>width)continue
      sphere.center.set(cx,data.grade(cx,cz)+55,cz)
      sphere.radius=272+d*.123
      if(!front.intersectsSphere(sphere))continue
      const threshold=compact?max(0,d*.0125-10):max(0,d*.0096-15.1)
      let rows=cache.get(id)
      if(!rows){
        rows=page(data,data.neighbourhoods?data.tile(cx,cz):data.blocks.get(id))
        cache.set(id,rows)
        if(cache.size>4096)cache.delete(cache.keys().next().value)
      }
      let stop=0
      while(stop<rows.length&&rows[stop]>=threshold)stop+=stride
      if(!stop)continue
      count+=stop/stride
      locations.push(rows,stop)
    }
    let g=mesh.geometry
    if(g.attributes.base.count<count){
      g.dispose()
      g=mesh.geometry=boxes(2**ceil(Math.log2(count)))
    }
    const {base,axis,facade,roof,details}=g.attributes
    let slot=0
    for(let i=0;i<locations.length;i+=2){
      const rows=locations[i],end=locations[i+1]
      for(let j=0;j<end;j+=stride){
        base.setXYZW(slot,rows[j+1],rows[j+2],rows[j+3],rows[j+4])
        axis.setXYZW(slot,rows[j+5],rows[j+6],rows[j+7],rows[j+8])
        tint(facade,slot,rows[j+9])
        tint(roof,slot,rows[j+10])
        details.setXY(slot,rows[j+11],rows[j+12])
        slot++
      }
    }
    g.instanceCount=count
    mesh.visible=!!count
    for(const field of [base,axis,facade,roof,details]){
      field.clearUpdateRanges()
      field.addUpdateRange(0,count*field.itemSize)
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
