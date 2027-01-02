import {point} from '../blocks/mesh.js'
import {edgeOf} from '../blocks/bays.js'
import {classify} from '../blocks/layout.js'
import {deck,housingColors,roofTone,facadeTone} from '../blocks/cladding.js'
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

// Rounding an interpolated bay count can move a stairwell to the next
// column for individual pixels, especially on an odd number of bays.
const faceFields=`
  varying vec3 wp;
  varying vec2 wall;
  varying float above;
  flat varying vec3 norm,coat;
  flat varying vec2 extent;
  flat varying float seed,top,role;
`

function material(u,world){
  return new T.ShaderMaterial({
    uniforms:{...u,xaSpread:world},
    vertexShader:`
      attribute vec4 base,axis;
      // Roof pieces have x > 0. Negative y lifts the bottom of a beam
      // or pier off the roof by that many metres.
      // Wall x is zero except for split towers, where [-4, 0] is the
      // signed bay offset. Wall y is 0 for masonry, 1 for office glass
      // or [2, 3) for flats, with the estate colour in its fraction.
      attribute vec2 details;
      attribute vec3 facade,roof;
      ${faceFields}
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
          float foot=details.y<0.?.48-details.y:0.;
          wp.y=base.y+height-.48+close*mix(foot,.48+details.x,level);
        }
        vec2 dir=normal.x*a+normal.z*b;
        norm=normalize(vec3(dir.x,normal.y,dir.y));
        top=equipment?1.:normal.y;
        coat=pow(mix(facade,roof,top),vec3(2.2));
        bool longSide=abs(normal.z)>.5;
        float side=longSide?position.x:position.z;
        float width=longSide?length(a):length(b);
        // Roles 0 and 1 are ordinary walls and office glass. Housing
        // uses 2, 3 and 4 for the sunny, service and end walls. The
        // fraction keeps the estate palette and balcony spacing.
        role=max(details.y,0.);
        bool home=role>1.5;
        if(home){
          float depth=longSide?length(b):length(a);
          bool gable=width*1.53<depth;
          bool sunny=abs(norm.z)>.36?norm.z>0.:norm.x<0.;
          role=(gable?4.:sunny?2.:3.)+fract(role);
          side*=longSide?normal.z:-normal.x;
        }
        above=level;
        bool low=base.w<=31.;
        float pitch=home?(low?3.38:3.53):3.68;
        float stepY=home?(low?3.13:3.05):3.16;
        float bays=max(1.,floor(width/pitch+.5));
        float floors=max(1.,floor(base.w/stepY+.5));
        extent=vec2(bays,floors);
        wall=vec2(side+.5,(level*(base.w+3.3)-3.3)/base.w)*extent;
        if(longSide&&home&&role<3.)wall.x-=details.x;
        seed=axis.w;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:`
      ${atmosphereFields}
      ${haze}
      ${faceFields}

      // A linear increment along a facade creates bands of lit windows
      // when its period nearly matches a bay. Hash both cell coordinates.
      vec3 household(vec2 id){
        vec3 p=fract(id.xyx*vec3(.1031,.103,.0973)+seed*vec3(.093,1.41,2.71));
        p+=dot(p,p.yzx+33.33);
        return fract((p.xxy+p.yzz)*p.zyx);
      }

      // Limit each strip to its coverage when a jamb is subpixel.
      float stripe(float d,float halfSize,float radius){
        return clamp((halfSize+radius-d)/(2.*radius),0.,min(1.,halfSize/radius));
      }

      void main(){
        float span=length(cameraPosition-wp);
        float shade=.82+.38*seed;
        float lit=max(.0,dot(norm,sgLightDir));
        float beam=sgDirect*sgDay*(1.-sgDusk);
        vec3 indirect=vec3(.31,.37,.46)*sgDay*(1.-.27*beam);
        float noon=highSunOnPlain(cameraPosition.y)*smoothstep(246.,683.,span);
        indirect*=mix(vec3(1.),vec3(.663,.795,1.207),noon);
        vec3 daylight=indirect+vec3(.013,.018,.031)+sgSunTint*sgDirect*lit*(1.+.39*beam+.384*noon);
        vec3 shell=coat*mix(.81,.88,top);

        // Fade to the mean open area once a pixel covers a full bay.
        // The evening horizon then stays steady as the camera turns.
        vec2 footprint=fwidth(wall);
        float scale=max(footprint.x,footprint.y);
        float fine=1.-smoothstep(.45,1.26,scale);
        float middle=1.-smoothstep(1.06,2.36,scale);
        vec2 width=max(vec2(.025),footprint*.39);
        vec2 frame=abs(fract(wall)-.5);
        vec3 home=household(floor(wall));
        vec3 rooms=household(floor(wall*vec2(.5,.51))+vec2(.72,.24));
        float glass=0.,recess=1.;
        bool housing=role>1.5;
        float office=housing?0.:role*(1.-top);
        float averageOpen=.32;
        if(housing&&top<.5){
          float group=fract(role);
          bool end=role>=4.;
          bool sunny=role<3.;
          averageOpen=end?.095:.37;
          bool low=extent.y<=10.;
          shell*=low?.83:end?.95:.875;
          if(middle>0.){
            float cadence=(low?seed>.29:group>.42)?3.:4.;
            vec2 pixel=max(vec2(.017),footprint*.74);
            float balcony=abs(fract((wall.x-1.5)/cadence+.5)-.5)*cadence;
            float wings=clamp(floor(extent.x*(low?.169:.114)+.5),1.,5.);
            float unit=extent.x/wings;
            float centre=(floor(wall.x/unit)+.5)*unit;
            float core=abs(wall.x-floor(centre)-.5);
            if(end)core=abs(wall.x-floor((extent.x-1.)*.5)-.5);
            float d=sunny?balcony:core;
            float stack=stripe(d,.54,pixel.x);
            float opening=end?stack:1.;
            vec2 size=vec2(.34,.324)+stack*(sunny?vec2(.112,.037):vec2(-.093,-.021));
            vec2 inset=1.-smoothstep(size-pixel,size+pixel,frame);
            glass=inset.x*inset.y*opening;
            float recessShade=stripe(d,.39,pixel.x);
            float post=stripe(abs(d-.53),.069,pixel.x);
            float lintel=stripe(abs(fract(wall.y)-.834),.072,pixel.y);
            float rail=stripe(abs(fract(wall.y)-.305),.031,pixel.y);
            float mullion=stripe(frame.x,.027,pixel.x);
            if(end){
              float corner=min(wall.x,extent.x-wall.x);
              float belt=stripe(abs(fract(wall.y)-.948),.035,pixel.y);
              float pilaster=stripe(corner,.23,pixel.x);
              shell*=1.-fine*(.16*belt+.13*pilaster);
            }
            float cap=1.-smoothstep(.31-width.y,.31+width.y,extent.y-wall.y);
            float podium=low?0.:1.-smoothstep(1.95-width.y,1.95+width.y,wall.y);
            vec3 wash=mix(vec3(.84,.87,.89),vec3(1.13,.975,.81),.8*group+.2*seed);
            shell*=mix(vec3(1.),wash,stack*middle);
            shell*=mix(vec3(1.),vec3(.68,.55,.47),podium*middle);
            float edgeShade=stack*(sunny?.31:.48)+recessShade*.136;
            recess=1.+middle*(.052-edgeShade+.22*post-.31*cap)
              +fine*opening*(.121*rail-.21*lintel+.084*(rooms.z-.5));
            recess=max(.24,recess);
            glass*=1.-.39*mullion*fine;
            glass*=1.-.62*cap*middle;
          }
        }else{
          vec2 pane=1.-smoothstep(vec2(.31,.26)-width,vec2(.31,.26)+width,frame);
          glass=pane.x*pane.y;
          float spanBays=mix(3.,5.,fract(seed*17.));
          float period=abs(fract((wall.x-.5)/spanBays+seed)-.5)*spanBays;
          float spine=1.-smoothstep(.58-width.x,.58+width.x,period);
          float border=min(min(wall.x,extent.x-wall.x),extent.y-wall.y);
          float edge=1.-smoothstep(.29-width.y,.29+width.y,border);
          recess=1.+middle*(.084-.235*spine-.14*edge+.095*(rooms.z-.5));
        }
        float open=mix(averageOpen,glass,fine);
        float clear=mix(open,.64+.21*open,office)*(1.-top);
        vec3 colour=daylight*shell*shade*(1.-clear*(.55+.176*home.z*fine));
        if(housing)colour*=mix(vec3(1.),vec3(.86,1.01,1.16),clear);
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

// A bent apartment slab can become several boxes. Align the sunward
// bays to the original wall that covers most of this box's frontage.
function balconyPhase(f,m,x,z,a,b,k){
  const span=hypot(a,b)
  if(k>1||span<10)return 0
  const dir=(abs(a)>span*.36?a:b)>0?1:-1
  const c=dir*a/span,s=dir*b/span
  const half=span*.5
  const bays=Math.round(span/3.53)
  let best=0,total=0,offset=0
  const p=f.pts
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const edge=edgeOf(p,m.reverse,j,i)
    if(!edge||edge.w<7)continue
    const along=c*edge.c+s*edge.s
    if(along<.96)continue
    const left=(edge.x-x)*c+(edge.z-z)*s
    const width=edge.w*along
    const lo=max(-half,left),hi=min(half,left+width)
    if(lo>=hi)continue
    const u=(lo+hi)*.5
    const t=(u-left)/width
    const d=(edge.z+t*edge.w*edge.s-z)*c-(edge.x+t*edge.w*edge.c-x)*s
    const score=(hi-lo)/(1+abs(half*k-d))
    total+=score
    if(score>best){
      best=score
      offset=t*Math.round(edge.w/3.53)-(u/span+.5)*bays
    }
  }
  if(best<total*.5)return 0
  const repeat=m.group>.42?3:4
  return offset-repeat*floor(offset/repeat)
}

function page(data,tile){
  const rows=[],parts=[]
  for(const f of tile.buildings){
    if(data.destruction?.structures.hides(f))continue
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
    // Only classify candidates for the brick, slab and tower styles.
    const m=f.type===2&&f.h>=13.5&&f.h<=114?classify(data,f):null
    const palette=m&&housingColors[m.style]
    const group=palette?m.group:seed
    const tone=industrial?0xaab1ae:glass?0x849da7:rowFinish(palette||walls,group)
    const facade=facadeTone(f,tone,group)
    const surface=palette?rowFinish(deck,m.r):industrial?0x7e94a9:rowFinish(roofs,seed)
    const roof=roofTone(f,data.neighbourhoods?.meta.palette,surface)
    const y=data.base(f)
    const role=palette?2+min(group,.9999):+glass
    for(const [x,z,a,b,k] of parts){
      const phase=parts.length>1&&m?.style==='tower'?balconyPhase(f,m,x,z,a,b,k):0
      rows.push([score,x,y,z,f.h,a,b,k,seed,facade,roof,-phase,role])
    }
    const room=plantRoom(f,parts)
    if(room){
      const [x,z,a,b,k]=room
      rows.push([score,x,y,z,f.h,a,b,k,seed,0xb8b5ac,0xb7b2a7,f.blockRoof.h-f.h,0])
    }
    if(f.roofScreen)for(const {left,right,top,bottom,bot,h} of f.roofScreen){
      const width=right-left,k=(bottom-top)/width
      rows.push([score,(left+right)*.5,y,(top+bottom)*.5,f.h,width,0,k,seed,
        0xb9b6ae,0xaaa79f,h-f.h,f.h-bot])
    }
    if(f.shijia){
      const {front,stair,cores}=f.shijia
      const {span,face,rear,rise,cap,hood}=stair
      const a=2*span*front.c,b=2*span*front.s
      for(const u of cores){
        const box=(lo,hi,top,tint)=>{
          const [x,,z]=point(front,u,0,(lo+hi)*.5)
          rows.push([score,x,y,z,f.h,a,b,(hi-lo)/(2*span),seed,tint,tint,top,0])
        }
        box(rear,face,rise,0x89675c)
        box(hood,rear,cap,0xc8c4bc)
      }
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
  function invalidate(id){
    if(cache.delete(id))changed=true
  }
  return {node,cover,invalidate}
}
