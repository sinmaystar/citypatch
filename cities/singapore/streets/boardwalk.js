// The bank trail is a connected footpath, not one humped viaduct per
// OSM way. Share the profile at survey joins and on crossing trails.
import * as T from 'three'
import {lodgeKit} from '../places/mandai/mandai-finish.js'
import {prepareLookouts,wireBatch} from '../places/mandai/mandai-lookouts.js'
import {openMandai,installMandai,mandaiTile} from '../places/mandai/mandai.js'
import {closest,contains} from '../map/data.js'
import {CityKit,mesh,hash,rgb} from './kit.js'
import {plate} from '../../../src/models/materials/stone.js'
import {weatherUniforms} from '../render/weather.js'
import {bandstand,setupBandstand,peirceShelter} from './bandstand.js'
const {hypot,min,max,sqrt,floor,abs,ceil,round,sin,cos,PI}=Math
const type=(f)=>{
 const at=(x,z,r=1.273)=>abs(f.x-x)<r&&abs(f.z-z)<r
 if(f.type!==20||f.civic||f.flags&2)return
 if(f.name==='Rasau Walk')return 'rasau'
 if(f.name==='Dragonfly Bridge')return 'dragon'
 if(f.name==='Mandai Boardwalk')return 'mandai'
 if(f.name==='Nature Walk Trail'&&f.top< -14640&&f.left===-10152.25)return 'nature'
 if(f.name==='Bedok Reservoir Floating Platform')return 'pontoon'
 if(f.name==='Lower Pierce Reservoir Gazebo')return 'shelter'
 if(f.name==='Boat Dock 1'||f.name==='Boat Dock 2')return 'pontoon'
 if(/^(Jering|Chemperai|Prunus|Petai) Trail$/.test(f.name))return 'timber'
 if(f.name==='Boardwalk'&&at(-6380,-10694,4))return 'timber'
 if(f.name==='MacRitchie Nature Trail'&&at(-5065,-7816,3))return 'timber'
 if(f.name)return
 if(at(-5589,-7380)||at(-5592,-7374)||at(-5618,-7338)||at(-5533-7,-7391,3)||at(-5632,-7364))return 'zig'
 if(at(-6261,-10539)||at(-5723,-7524))return 'pontoon'
 if(at(-5723,-7520)||at(4588,-7159)||at(4577,-7153)||at(4678,-7147))return 'link'
 if(at(-6270,-10597)||at(-6241,-10536)||at(-6249,-10551)||at(-5446,-7451))return 'timber'
 // This short lift link is part of the OCBC skyway entrance, not a deck.
 if(at(-2030.25,-721.44,.91))return
 if(f.flags&1&&f.x> -2390&&f.x< -1540&&f.z> -1189&&f.z< -436&&(f.z> -815||abs(f.x+2130)<2))return 'garden'
}
const token=(x,z)=>round(x*8)+round(z*8)*1048576
function boardPoints(f,style){
 const a=f.pts,list=[]
 for(let j=0;j<a.length;j+=2)if(!j||a[j]!==a[j-2]||a[j+1]!==a[j-1])list.push(new T.Vector3(a[j],0,a[j+1]))
 if(style!=='rasau'||list.length<4)return list
 const curve=new T.CatmullRomCurve3(list,false,'centripetal')
 const qs=curve.getSpacedPoints(ceil(curve.getLength()/1.897))
 f.civicWalk=new Float32Array(qs.flatMap(q=>[q.x,q.z]))
 f.pts=f.civicWalk
 return qs
}
function layout(sg,f,style,joints){
 f.civic='bankwalk'
 if(style==='link'){f.civicY=(x,z)=>sg.water(x,z)+.82;return}
 const closed=style==='pontoon'||style==='shelter'
 const raw=boardPoints(f,style)
 if(raw.length<2)return
 const half=style==='nature'?1.153:style==='dragon'?2.872:style==='garden'?1.531:style==='rasau'?1.492:style==='mandai'?1.364:style==='zig'?.957:1.041
 f.h=closed?.19:half*2
 if(closed){
   const y=sg.water(f.x,f.z)+(style==='shelter'?1.149:abs(f.x+6261)<16?1.078:.834)
   f.civicY=()=>y
   f.civicWalk=new Float32Array([0,0,0,0])
   return {f,style,closed,y}
 }
 const h=style==='dragon'||style==='garden'?1.53:style==='zig'?1.124:style==='rasau'?.897:1.095
 const points=[],ends=[]
 let s=0
 for(let j=0;j<raw.length;j++){
   const a=j?raw[j-1]:raw[0],b=raw[j],c=raw[j+1]||b
   const al=hypot(a.x-b.x,a.z-b.z)||1,bl=hypot(b.x-c.x,b.z-c.z)||1
   // Miter over the measured corner. Clamp the bevel at acute junctions.
   const ax=(b.x-a.x)/al,az=(b.z-a.z)/al,bx=(c.x-b.x)/bl,bz=(c.z-b.z)/bl
   const dot=ax*bx+az*bz
   const nx=(az+bz)/max(.56,1+dot),nz=-(ax+bx)/max(.56,1+dot)
   const n=j?ceil(al/(style==='zig'?1.886:2.31)):1
   if(j)ends.push(points.length-1)
   for(let i=1;i<=n;i++){
     const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
     const rx=i===n?nx:az,rz=i===n?nz:-ax
     const stage=sg.water(x,z)
     const ground=sg.land(x,z)
     const edge=max(sg.land(x+rx*half,z+rz*half),sg.land(x-rx*half,z-rz*half))
     const floor=max(ground+.098,edge+.036)
     const y=max(floor,stage+h)
     if(j)s+=al/n
     const q={x,z,s,y,floor,stage,rx,rz,join:null}
     if(!j||i===n){
       q.inner=j!==0&&j!==raw.length-1
       const key=token(x,z),group=joints.get(key)||[]
       if(!group.length)joints.set(key,group)
       group.push(q)
       q.join=group
     }
     points.push(q)
   }
 }
 ends.push(points.length-1)
 const data={f,style,closed,half,points,ends,length:s}
 const scan={}
 f.civicY=(x,z)=>{
   if(!closest(f,x,z,Infinity,false,scan))return points[0].y
   const i=(scan.i>>1)-1,u=ends[i],v=ends[i+1],j=u+(v-u)*scan.t,k=min(v-1,floor(j))
   return points[k].y+(points[k+1].y-points[k].y)*(j-k)
 }
 return data
}
function fair(way){
 const a=way.points,s=way.style==='zig'?.133:.115
 for(let i=1;i<a.length;i++)a[i].y=max(a[i].y,a[i-1].y-s*(a[i].s-a[i-1].s))
 for(let i=a.length-2;i>=0;i--)a[i].y=max(a[i].y,a[i+1].y-s*(a[i+1].s-a[i].s))
}
function joinPaths(sg,group){
 const {x,z,y}=group[0]
 const nearby=sg.lines.get(floor(x/64)+floor(z/64)*4096)
 if(!nearby)return
 for(const adjacent of nearby){
   if(adjacent.civic||adjacent.flags&3||adjacent.type!==20)continue
   const hit=closest(adjacent,x,z,.23*.23)
   if(!hit)continue
   if(!adjacent.aprons){
     const base={...adjacent}
     adjacent.aprons=[]
     adjacent.civicY=(u,v)=>{
       let d=sg.roadY(base,u,v)
       for(const a of adjacent.aprons)d=max(d,a.y-.032-.153*max(0,hypot(u-a.x,v-a.z)-.97))
       return d
     }
   }
   adjacent.aprons.push({x,z,y})
 }
}
export function installBoardwalks(sg){
 if(sg.bankWalk)return sg.bankWalk
 openMandai(sg)
 const ways=[],joints=new Map(),closed=[],tiles=new Map(),barriers=new Map()
 for(const f of sg.ways){
   const style=type(f)
   if(!style)continue
   const road=layout(sg,f,style,joints)
   if(!road)continue
   ;(road.closed?closed:ways).push(road)
   f.bankWalk=road
 }
 // T-junctions have a survey vertex on the longer route and an
 // endpoint on the spur. Match heights but leave the spur mouth open.
 for(const group of joints.values())if(group.length>1&&group.some(q=>q.inner)){
   for(const q of group)q.fork=true
 }
 for(const group of joints.values())if(group.length===2&&!group[0].fork){
    // Two paths sharing a survey node must also share both edge points.
    // Otherwise a wedge of earth shows through at the inside of each bend.
    const [a,b]=group,dot=a.rx*b.rx+a.rz*b.rz,flip=(a.s===0)===(b.s===0)?-1:1
    const scale=max(.43,1+dot*flip)
    const x=(a.rx+b.rx*flip)/scale,z=(a.rz+b.rz*flip)/scale
    a.rx=x;a.rz=z;b.rx=x*flip;b.rz=z*flip
 }
 for(const w of ways){
   const {points,style}=w,a=points[0],b=points[points.length-1]
   for(const p of points){
     const end=min(p.s,w.length-p.s)
     if(style==='dragon'){
       const r=min(1,max(0,(p.x+2250)/114))
       p.y=max(p.y,2.068+sin(PI*r)*1.963)
     }
     if(end<8&&style!=='zig'){
       const edge=p.s<w.length*.5?a:b
       if(edge.join.length===1)p.y=max(p.floor,min(p.y,max(edge.stage+.75,sg.land(edge.x,edge.z)+.078)+end*.112))
     }
     if(end<4&&style==='timber'){
       for(const deck of closed){
          const q=deck.f
          if(abs(p.x-q.x)>41||abs(p.z-q.z)>41)continue
          if(closest(q,p.x,p.z,3.66**2,true))p.y=max(p.y,deck.y)
       }
     }
     // Leave the landing to the low platform at the foot of the shelter.
     if(style==='timber'&&abs(p.x+6258)<7&&abs(p.z+10514)<10)p.y=max(p.y,19.149)
   }
 }
 for(const w of ways){
   let score=0
   const r=w.half
   for(let i=1;i<w.points.length;i++){
     const a=w.points[i-1],b=w.points[i]
     if(w.style==='timber'){
       const v=sg.land(a.x+a.rx*2.584,a.z+a.rz*2.584)-sg.land(a.x-a.rx*2.584,a.z-a.rz*2.584)
       score+=max(-1,min(1,v))
     }
     let lift=0
     for(const t of [.25,.5,.75]){
       const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t
       const u=a.rx+(b.rx-a.rx)*t,v=a.rz+(b.rz-a.rz)*t
       for(const c of [-r,0,r])lift=max(lift,sg.land(x+u*c,z+v*c)+.079-y)
     }
     if(lift>0){a.y+=lift;b.y+=lift}
   }
   w.open=w.style==='timber'&&abs(score)>.511*w.points.length?(score>0?1:-1):0
 }
 for(const w of ways)prepareLookouts(w)
 // A grade-constrained upper envelope propagates across snapped joins.
 for(let pass=0;pass<4;pass++){
   for(const w of ways){
     fair(w)
     if(w.lookouts)for(const q of w.lookouts){
        const h=max(...q.group.map(p=>p.y))
        for(const p of q.group)p.y=h
     }
   }
   for(const group of joints.values())if(group.length>1){
      const y=max(...group.map(p=>p.y))
      for(const p of group)p.y=y
   }
 }
 for(const a of joints.values())if(a.length===1&&!a[0].inner)joinPaths(sg,a)
 // Keep the topological line index usable after widening a bridge with a
 // genuinely broad deck, including a cell on the other side of a bin edge.
 for(const w of ways)if(w.half>1.15){
    const {f,half:r}=w
    for(let j=floor((f.top-r-.51)/64);j<=floor((f.bottom+r+.51)/64);j++)
    for(let i=floor((f.left-r-.51)/64);i<=floor((f.right+r+.51)/64);i++){
      const key=i+j*4096
      const lines=sg.lines.get(key)
      if(!lines)sg.lines.set(key,[f])
      else if(!lines.includes(f))lines.push(f)
    }
 }
 for(const w of ways){
   let tile,part,last=-99
   for(let i=1;i<w.points.length;i++){
     const a=w.points[i-1],b=w.points[i],key=floor(a.x/256)+4096*floor(a.z/256)
     if(key!==last){
       if(!sg.blocks.has(key))sg.blocks.set(key,sg.tile(a.x,a.z))
       last=key
       part={...w,begin:i,end:i}
       if(!tiles.has(key))tiles.set(key,[])
       tiles.get(key).push(part)
     }
     part.end=i+1
     if(w.style==='rasau')continue
     for(const sign of [-1,1])if(!opening(w,sign,a,b)){
       const offset=sign*(w.half-.082)
       const [X,Y,Z]=point(a,offset),[U,V,W]=point(b,offset)
       const dx=U-X,dz=W-Z,ob={X,Y,Z,dx,dz,dy:V-Y,inv:1/max(.001,dx*dx+dz*dz)}
       for(let j=floor((min(W,Z)-2.5)/16);j<=floor((max(W,Z)+2.5)/16);j++){
         for(let k=floor((min(X,U)-2.5)/16);k<=floor((max(X,U)+2.5)/16);k++){
           const id=k+j*8192
           let list=barriers.get(id)
           if(!list)barriers.set(id,list=[])
           list.push(ob)
         }
       }
     }
   }
 }
 const stand=setupBandstand(sg)
 const old=sg.plazaY
 const corridors=new Map()
 for(const w of ways){
   for(let i=1;i<w.points.length;i++){
     const a=w.points[i-1],b=w.points[i],r=w.half+.064,dx=b.x-a.x,dz=b.z-a.z
     const box={a,b,r,dx,dz,inv:1/max(.0001,dx*dx+dz*dz)}
     for(let x=floor((min(a.x,b.x)-r)/16);x<=floor((max(a.x,b.x)+r)/16);x++)
     for(let z=floor((min(a.z,b.z)-r)/16);z<=floor((max(a.z,b.z)+r)/16);z++){
        const key=x+z*8192
        if(!corridors.has(key))corridors.set(key,[])
        corridors.get(key).push(box)
     }
   }
 }
 function deckY(x,z,upTo=Infinity){
   const scan=corridors.get(floor(x/16)+floor(z/16)*8192)
   if(!scan)return
   let best=Infinity,result
   for(const edge of scan){
     const {a,b,dx,dz,inv,r}=edge
     const t=max(0,min(1,((x-a.x)*dx+(z-a.z)*dz)*inv))
     const d=(x-a.x-dx*t)**2+(z-a.z-dz*t)**2
     if(d>r*r||d>=best)continue
     const y=a.y+t*(b.y-a.y)
     if(y>upTo)continue
     best=d;result=y
   }
   return result
 }
 const ramps=connectDocks(sg,closed,deckY)
 sg.plazaY=(x,z,upTo=Infinity)=>{
   if(abs(x+5588)<12&&abs(z+7363)<12&&stand.inside(x,z)&&upTo>=stand.y)return stand.y
   if(x> -17400&&x<4700&&z> -14900&&z< -460&&
      (x> -2430&&x< -1350&&z> -1230||z< -5900)){
     const top=deckY(x,z,upTo)
     if(top!=null)return top
   }
   if(z< -14070&&z> -14433&&x< -9458&&x> -9967){
     for(const ramp of ramps){const q=ramp.y(x,z);if(q!=null&&q<=upTo)return q}
   }
   if(z< -6970&&(x>4150||x< -5490)&&z> -14900){
     for(const a of closed){
       const f=a.f
       if(x<f.left||x>f.right||z<f.top||z>f.bottom||upTo<a.y)continue
       if(contains(f,x,z)&&a.y>=sg.land(x,z)+.016)return a.y
     }
   }
   return old?.(x,z,upTo)
 }
 sg.bankWalk={ways,closed,stand,tiles,ramps,push:bankContact(barriers)}
 installMandai(sg,ways.flatMap(w=>w.lookouts||[]),deckY)
 return sg.bankWalk
}

function bankContact(barriers){
 return (p,y,r,h,step)=>{
   const pieces=barriers.get(floor(p.x/16)+8192*floor(p.z/16))
   if(!pieces)return false
   let hit=false
   for(const a of pieces){
      const t=min(1,max(0,((p.x-a.X)*a.dx+(p.z-a.Z)*a.dz)*a.inv))
      const top=a.Y+t*a.dy
      if(y+h<top-.117||y+step>top+.942)continue
      const u=p.x-a.X-t*a.dx,v=p.z-a.Z-t*a.dz,d2=u*u+v*v
      if(d2>=(r+.049)**2||d2<.0000001)continue
      const k=(r+.05)/sqrt(d2)-1
      p.x+=u*k;p.z+=v*k;hit=true
   }
   return hit
 }
}
function opening(w,sign,a,b){
 if(w.style==='nature'||w.open===sign||a.fork||b.fork)return true
 if(a.omit===sign||b.omit===sign||a.omit===2||b.omit===2)return true
 if(w.style==='mandai'){
   const s=(a.s+b.s)*.5
   if(abs(a.x+9957)<8&&abs(s-276.31)<1.66)return true
   if(abs(a.x+9507)<8&&abs(s-5.19)<2.17)return true
 }
 if(w.style==='zig'&&w.length<9&&abs(w.f.x+5592)<2&&b.s>w.length-.14)return true
 if(w.style==='zig'&&abs((a.x+b.x)*.5+5593.067)<1.087&&abs((a.z+b.z)*.5+7377.75)<1&&sign===1)return true
 return false
}
const stains={nature:0x897358,zig:0x9d7960,timber:0x82644a,rasau:0xad4b3e,dragon:0x99745b,mandai:0x96755d,garden:0x9f8265,pontoon:0xa78f73,shelter:0x906954}
let deck
function timber(sg){
 if(deck)return deck
 deck=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
 deck.customProgramCacheKey=()=> 'sg-boardwalk-timber'
 deck.onBeforeCompile=s=>{
   s.uniforms.timber={value:plate('wood')}
   Object.assign(s.uniforms,weatherUniforms(sg))
   s.vertexShader='attribute vec3 boards;varying vec3 planks;varying vec3 edgePt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    edgePt=position;
    planks=boards;`)
   s.fragmentShader='varying vec3 planks;varying vec3 edgePt;uniform sampler2D timber;uniform float sgWet;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float near=length(cameraPosition-edgePt);
    float id=floor(planks.y*6.787);
    float unit=fract(planks.y*6.787);
    float edge=abs(planks.x);
    float da=max(.0001,fwidth(planks.y)*6.787);
    float rand=fract(sin(id*.1051+1.232)*142.858);
    vec2 grainUV=vec2(planks.x*.422,planks.y*.93);
    vec3 grain=texture2D(timber,grainUV).rgb;
    vec3 pores=texture2D(timber,grainUV*vec2(1.883,3.65)).rgb;
    float variation=1.-smoothstep(.23,.97,da);
    float valley=(1.-smoothstep(.007,.021+da*.69,min(unit,1.-unit)))*min(1.,.065/da);
    float facet=(1.-smoothstep(.0,.031+da*.91,abs(unit-.041)))*min(1.,.071/da);
    float rut=(1.-smoothstep(.0,.031+da*1.12,abs(fract(unit*4.+.5)-.5)))*min(1.,.039/da)*variation;
    float screwDist=length(vec2((unit-.5)*.14734,(planks.z-edge)-.163));
    float screw=1.-smoothstep(.004,.011+da*.071,screwDist);
    float hue=(rand-.5)*variation;
    vec3 board=diffuseColor.rgb*vec3(1.+.271*hue,1.+.342*hue,1.+.444*hue);
    board*=1.+.83*(grain.b-.5)+.354*(pores.b-.5);
    board*=1.+.142*facet-.856*valley-.192*rut;
    board*=.602+.398*smoothstep(.0,.265,planks.z-edge);
    board=mix(board,vec3(.041,.039,.035),screw*variation);
    board*=1.-.237*sgWet;
    diffuseColor.rgb=board;`)
 }
 return deck
}
function deckBatch(){
 const p=[],attr=[],c=[],ix=[]
 return {
  triangle(points,tone,axis,anchor){
    const k=p.length/3,r=rgb(tone)
    for(const q of points){
       p.push(...q)
       const x=q[0]-anchor.x,z=q[2]-anchor.z
       attr.push(x*axis.z-z*axis.x,x*axis.x+z*axis.z,196)
       c.push(r.r,r.g,r.b)
    }
    ix.push(k,k+1,k+2)
  },
  quad(a,b,d,e,w,s,t,tone){
    const k=p.length/3
    const r=rgb(tone)
    p.push(...a,...b,...d,...e)
    attr.push(-w,s,w,w,s,w,w,t,w,-w,t,w)
    for(let i=0;i<4;i++)c.push(r.r,r.g,r.b)
    ix.push(k,k+1,k+2,k,k+2,k+3)
  },
  put(root,sg){
   if(!p.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('boards',new T.Float32BufferAttribute(attr,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3))
   g.setIndex(ix)
   g.computeVertexNormals()
   mesh(root,'Waterfront • balau decking',g,timber(sg),true,true)
  }
 }
}
function occupiedLanding(sg,x,z){
 for(const w of sg.bankWalk.ways){
   const f=w.f
   if(x<f.left-2.4||z<f.top-2.4||x>f.right+2.4||z>f.bottom+2.4)continue
   if(closest(f,x,z,(w.half+.385)**2))return true
 }
 for(const r of sg.bankWalk.ramps)if(r.y(x,z)!=null)return true
 return false
}
function solidDeck(sg,w,k,d,level){
 const {f,y,style}=w,a=f.pts
 const pts=[]
 for(let i=0;i<a.length-2;i+=2)pts.push(new T.Vector2(a[i],a[i+1]))
 const faces=T.ShapeUtils.triangulateShape(pts,[])
 const point=(p,h)=>[p.x,y+h,p.y]
 let axis={x:1,z:0},longest=.001
 for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],n=a.distanceTo(b)
    if(n>longest){axis={x:(b.x-a.x)/n,z:(b.y-a.y)/n};longest=n}
 }
 for(const [i,j,l] of faces)d.triangle([point(pts[l],0),point(pts[j],0),point(pts[i],0)],stains[style],axis,f)
 for(let i=0;i<pts.length;i++){
   const p=pts[i],q=pts[(i+1)%pts.length]
   k.face(0x4e4a42,point(p,0),point(q,0),point(q,-.228),point(p,-.228))
   k.face(0x393d39,point(p,-.228),point(q,-.228),point(q,-.842),point(p,-.842))
   if(level&&p.distanceTo(q)>1.18){
     k.rod(0x8e9086,point(p,-.038),point(q,-.038),.061,.061,5)
     if(i%3===0&&!occupiedLanding(sg,p.x,p.y))k.rod(0x43382b,point(p,-1.18),point(p,.41),.099)
   }
 }
 if(style==='shelter')peirceShelter(k,f,y,level)
}
const point=(a,v,h=0)=>[a.x+v*a.rx,a.y+h,a.z+v*a.rz]
function strip(k,tone,a,b,dx,y,w,h){
 const l=dx-w*.5,r=dx+w*.5,t=y+h*.5,u=y-h*.5
 const A=point(a,l,t),B=point(a,r,t),C=point(b,r,t),D=point(b,l,t)
 const P=point(a,l,u),Q=point(a,r,u),R=point(b,r,u),S=point(b,l,u)
 k.face(tone,A,B,C,D)
 k.face(tone,P,A,D,S,.764);k.face(tone,B,Q,R,C,.849)
 k.face(tone,P,S,R,Q,.524)
 k.face(tone,P,Q,B,A,.711);k.face(tone,D,C,R,S,.719)
}
function build(sg,k,d,w,level){
 const near=level===2,mid=level>0
 const {points,style,half,length}=w
 const gallery=style==='dragon'||style==='garden',zig=style==='zig',red=style==='rasau'
 const top=red?0xb74939:zig?0x26736a:gallery?0x674270:0x60432e
 const post=red?0xb84835:zig?0xe2e3df:gallery?0x61646b:0x593f2b
 const toe=red?0x9d4035:zig?0xcfcebf:0x574432
 const bottom=zig?-.328:red?-.243:-.274
 const pitch=red?2.04:zig?2.4:gallery?2.016:2.49
 let shadow=-99,pile=-99
 for(let i=w.begin;i<w.end;i++){
   const a=points[i-1]
   let b=points[i]
   // Cut the last timber strip into the circular nest. With an untrimmed
   // overlap the bolts and end grain show through the viewing platform.
   if(style==='mandai'&&b.omit===2){
     const end=length-4.902
     if(a.s>=end)continue
     if(b.s>end){
        const u=(end-a.s)/(b.s-a.s)
        b={...b,s:end,x:a.x+u*(b.x-a.x),z:a.z+u*(b.z-a.z),y:a.y+u*(b.y-a.y)}
     }
   }
   const L=point(a,-half),R=point(a,half),U=point(b,-half),V=point(b,half)
   d.quad(L,R,V,U,half,a.s,b.s,stains[style])
   for(const dir of [-1,1]){
     const edge=dir*half
     k.face(toe,point(a,edge),point(b,edge),point(b,edge,bottom),point(a,edge,bottom))
   }
   if(!mid){continue}
   k.face(0x40382f,point(a,-half,bottom),point(b,-half,bottom),point(b,half,bottom),point(a,half,bottom))
   const heavy=a.s-pile>=(gallery?5.925:3.59)||!i
   if(heavy)pile=a.s
   const bearing=Math.atan2(b.x-a.x,a.z-b.z)
   const vertical=red?.523:zig?.936:1.075
   if(heavy&&near)k.box(0x514f48,a.x,a.y+bottom-.078,a.z,half*2.012,.155,.153,bearing)
   for(const sign of [-1,1]){
     const e=sign*(half-.082)
     // Along sections embedded in the forest, leave the inland edge open
     // and keep a continuous toe rail above the stilts.
     const open=opening(w,sign,a,b)
     const brace=sign*(half*.817)
     if(heavy){
       const [x,y,z]=point(a,brace)
       const ground=sg.land(x,z),foot=max(ground-.41,a.stage-1.731)
       if(foot<y+bottom){
         if(zig)k.rod(0xb8b3a5,[x,foot,z],[x,y+bottom,z],.148,.148,7)
         else k.box(gallery?0x626566:0x44382b,x,(y+bottom+foot)*.5,z,.184,y+bottom-foot,.193,bearing)
         if(near&&y-foot>1.077){
           k.rod(0x373930,point(a,brace,-.966),point(a,-brace*.122,-.317),.073)
           k.box(0x777367,x,y+bottom-.082,z,.242,.156,.253,bearing)
         }
       }
     }
     if(!open){
       if(near&&gallery)strip(k,0x383c46,a,b,e,.101,.095,.178)
       else if(near)strip(k,toe,a,b,e,.073,.086,.126)
       if(near)strip(k,top,a,b,e,vertical,red?.226:.117,red?.067:.081)
       else k.rod(top,point(a,e,vertical),point(b,e,vertical),.047,.047,near?8:4)
       if(zig){
         for(const h of near?[.253,.491,.722]:[.493])k.rod(post,point(a,e,h),point(b,e,h),.019,.019,near?6:3)
       }else if(red){
         k.face(0xb84231,point(a,e,.032),point(a,e,.495),point(b,e,.495),point(b,e,.032))
         if(near)for(let j=1;j<4;j++)k.rod(0x7b372f,point(a,e-sign*.009,.116*j),point(b,e-sign*.009,.116*j),.006,.006,4)
       }else if(gallery){
         for(const h of near?[.237,.418,.604,.79,.922]:[.282,.764])k.rod(0x786485,point(a,e,h),point(b,e,h),.016,.016,4)
         if(near){
           const s1=point(a,e,.179),s2=point(b,e,.179),t1=point(a,e,1.056),t2=point(b,e,1.056)
           for(let j=1;j<=5;j++){
             const low=s1.map((v,k)=>v+(s2[k]-v)*j/6),high=t1.map((v,k)=>v+(t2[k]-v)*j/6)
             k.rod(0x6e6772,low,high,.009,.009,3)
           }
         }
       }else if(style==='mandai'){
         for(const h of [.181,.974])k.rod(0x575b54,point(a,e,h),point(b,e,h),.017,.017,4)
         const l=point(a,e,.181),u=point(a,e,.974),r=point(b,e,.181),v=point(b,e,.974)
         d.wire.panel(l,r,v,u,a.s,b.s,.793)
       }else{
         for(const h of near?[.34,.526,.727,.899]:[.533])k.rod(0x736351,point(a,e,h),point(b,e,h),near?.011:.023,undefined,3)
       }
       if(a.s-shadow>pitch*.39||i===1){
         if(zig)k.rod(post,point(a,e,-.14),point(a,e,vertical),.033,.032,6)
         else k.box(post,...point(a,e,(vertical-.19)*.5),.092,vertical+.19,.12,bearing)
         if(near){
           k.box(zig?0x8a8a80:0x4f504c,...point(a,e,.088),.128,.171,.17,bearing)
           if(!red)k.rod(0xaba597,point(a,e-sign*.043,vertical-.092),point(a,e-sign*.059,vertical-.092),.018,.018,5)
         }
       }
     }else if(near&&w.style!=='zig'&&w.style!=='mandai'&&w.style!=='nature')strip(k,toe,a,b,e,.05,.127,.096)
     if(i===points.length-1&&!open&&b.join?.length===1)
       k.box(post,...point(b,e,(vertical-.093)*.5),.092,vertical+.093,.125,bearing)
   }
   if(a.s-shadow>pitch*.39)shadow=a.s
 }
}
export function boardwalkTile(root,sg,tile,level){
 if(!sg.bankWalk)return
 const {stand,tiles}=sg.bankWalk
 const k=lodgeKit(sg,tile),d=deckBatch()
 d.wire=wireBatch()
 for(const f of tile.ways){
   const w=f.bankWalk
   if(w?.closed)solidDeck(sg,w,k,d,level)
   if(f.gangway)drawRamp(f.gangway,k,d,level)
 }
 for(const w of tiles.get(tile.id)||[])build(sg,k,d,w,level)
 if(stand)bandstand(root,k,tile,level)
 mandaiTile(root,sg,tile,k,d,level)
 d.wire.put(root)
 d.put(root,sg)
 k.put(root,'Lakeside • timberwork and balustrades',level===2)
}


function connectDocks(sg,closed,deckY){
 const result=[]
 for(const [P,Q,B,n] of [
    [[-9957.02,-14390.39],[-9953.162,-14394.143],[-9953.75,-14428.25],1],
    [[-9506.816,-14102.785],[-9497.169,-14100.407],[-9462.375,-14091.625],2]
 ]){
   const deck=closed.find(w=>w.f.name==='Boat Dock '+n)
   if(!deck)continue
   const f=sg.ways.find(f=>f.type===20&&f.pts[0]===B[0]&&f.pts[1]===B[1])
   if(!f)continue
   const [x,z]=P,y=deckY(x,z)
   if(y==null)continue
   const length=hypot(Q[0]-x,Q[1]-z),fx=(Q[0]-x)/length,fz=(Q[1]-z)/length
   const left=1.224,end=length,r=.872
   const profile=t=>y+.008+(deck.y-y)*min(1,max(0,(t-left)/(end-left)))
   const ramp=f.gangway={left,end,r,profile,fx,fz,x,z,y(u,v){
     const s=(u-x)*fx+(v-z)*fz,d=(u-x)*fz-(v-z)*fx
     if(s>-.38&&s<=end+.23&&abs(d)<=r+.043)return profile(s)
   }}
   result.push(ramp)
   for(const side of [-1,1]){
      const edge=[]
      for(const [s,v] of [[left,side*r-.03],[left,side*r+.03],[end,side*r+.03],[end,side*r-.03]]){
         edge.push(x+s*fx+fz*v,z+s*fz-fx*v)
      }
      sg.obstacle(edge,deck.y,profile(left)-deck.y+1.054)
   }
   const raw=f.pts
   f.civicWalk=raw
   f.pts=Float32Array.from([...P,...raw.slice(n===1?8:2)])
   f.civicY=(u,v)=>ramp.y(u,v)??deckY(u,v)??max(contains(deck.f,u,v)?deck.y:0,sg.land(u,v)+.061)
 }
 return result
}
function drawRamp(q,k,d,level){
 const {x,z,fx,fz,r,profile,left,end}=q
 const p=(u,v,h)=>[x+fx*u+fz*v,profile(u)+h,z+fz*u-fx*v]
 d.quad(p(left,-r,0),p(left,r,0),p(end,r,0),p(end,-r,0),r,0,end-left,0x988066)
 for(const side of [-1,1]){
    const v=r*side
    k.face(0x544537,p(left,v,0),p(end,v,0),p(end,v,-.189),p(left,v,-.189))
    if(!level)continue
    const count=ceil((end-left)/1.493)
    for(let i=0;i<=count;i++){
       const t=left+(end-left)*i/count
       k.rod(0x81888a,p(t,v,-.095),p(t,v,1.02),.038)
    }
    k.rod(0x626c72,p(left,v,.086),p(end,v,.086),.057)
    for(const h of [.377,.71,1.038])k.rod(0x878e90,p(left,v,h),p(end,v,h),h>1?.036:.009)
 }
}
