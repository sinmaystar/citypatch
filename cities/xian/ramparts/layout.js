import {streetPlate} from './street-plate.js'
import {section as walkSection,openBastion,crestFixtures,nearReturn,faceOffset} from './crest.js'
import {zhuque,shoulders,innerFace,zhuqueFace,slope as gateSlope,apron as gateApron} from './zhuque.js'
import {placeWestFixtures} from './west-standards.js'
// The survey stores one exterior ring around the old city. A filled polygon
// would close every road and cover the Bell Tower.
import {esplanade,onAxis} from './esplanade.js'
import {banks,checkPoint} from './moat.js'
import {checkpoint} from './entry.js'
import {placeSentry} from './sentry.js'
import {yongningPassage} from './city-gate.js'
import {yongning} from './arrow.js'
import {moonCourt} from './moon.js'
import {southwest,stairHead,citySteps} from './southwest.js'
import {screen} from './drum.js'
import {approach} from './bridge.js'
import {vehicleBridges} from './crossings.js'
import {standards} from './columns.js'
import {gardenBeds} from './parterres.js'
import {cornerPark,onPromenade} from './park.js'
import {approachFixtures} from './hall-approach.js'
import {placeHall} from './hall-plan.js'
import {claimsJade,placeJade} from './jade.js'
import {gatePark} from './groves.js'
import {key,index,contains} from '../../../src/engine/survey/data.js'

import plaques from './inscriptions.json' with {type:'json'}

const {min,max,abs,hypot,floor,ceil}=Math
const width=14, height=12
const ringName=plaques.wall
const lerp=(a,b,t)=>a+(b-a)*t
// Survey bounds come from the incoming coordinates but point tests read a
// Float32Array. Round once before both so abutting ramps have no gaps.
const footprint=points=>points.flatMap(([x,,z])=>[Math.fround(x),Math.fround(z)])
const between=(a,b,t=.5)=>a.map((v,i)=>lerp(v,b[i],t))

export function claimsRamparts(f){
 if(f.name===ringName||claimsJade(f))return true
 // The visitor court in front of the stone drum is paved. One small
 // unlabelled polygon here would otherwise become a shop and a dwelling.
 if(f.left===-58.75&&f.top===924.625&&f.right===-51.625&&f.bottom===933.25)return true
 // The east lawn shows this rectangle at ground level. Its unlabelled
 // footprint would otherwise add a seven-metre house to the park.
 if(f.left===-26.625&&f.top===1036.375&&f.right===-19.75&&f.bottom===1043.875)return true
 // An unlabelled block built against the west wing interrupts the
 // planted verge visible between the wall and the road.
 if(f.left===-127.125&&f.top===925.5&&f.right===-119.25&&f.bottom===957)return true
 // The matching eastern polygon overlaps 225 of its 243 square
 // metres with the side wall. Its western edge cuts into the court.
 if(f.left===-16.625&&f.top===927&&f.right===-7.625&&f.bottom===957.875)return true
 // This footprint straddles the rear face of the gate. A second
 // building here would protrude through the masonry into the yard.
 if(f.left===-55.5&&f.top===953.125&&f.right===-47.875&&f.bottom===961.125)return true
 // OSM building parts on the rampart include unnamed guard houses.
 if(!(f.flags&2))return false
 return f.x>=-2132&&f.x<=2252&&f.z>=-1910&&f.z<=976&&
   (f.x<-2028||f.x>2140||f.z<-1790||f.z>795)
}

// Cross streets meet the wall at the short tunnel links in the survey.
// Each entry gives its centre along the wall, clear span and optional plaque.
// Rail tunnels do not break the brickwork. Names read right to left.
const sides=[
 {side:'S',from:42,to:207,gate:[-61,plaques.S],openings:[
  [-1483.6,3.4],[-1477.3,6],[-1469.3,7.4],[-1357,6.5],[-1350,5.2],[-1345,3.2],
  [-1068.8,9,plaques.wumu],...zhuque,
  [-147.6,5.2],[-137.5,10.5],[-126.8,6],[8,10.5],[18.7,6],[27.3,5.2],
  [568.9,6],[579.2,8.6,plaques.wenchang],[589.4,8.4],[599.9,6],
  [1420.5,6],[1430.4,10.4,plaques.heping],[1442.5,8],[1451.6,7.6],[1774.6,9.6,plaques.jianguo]
 ]},
 {side:'E',from:322,to:211,gate:[13,plaques.E],openings:[
  [-1194,7],[-1181.2,10.8,plaques.chaoyang],[-1167.5,10.8],[-1155,7],[-556.4,9.8,plaques.zhongshan],[-511.3,9],
  [-73,5],[-62.9,10.7],[-51.2,6.5],[71.6,6.5],[82.8,10.7],[94,6.5]
 ]},
 {side:'N',from:453,to:326,gate:[-39,plaques.N],openings:[
  [-1361.3,6],[-1351.9,6.7,plaques.shangwu],[-1343,7.8],[-1333,6],
  [-119,6.2],[-107.8,10.3],[-96.5,6.5],[21.8,10],[32,6.4],
  [1169.3,5.6],[1185.3,8.6,plaques.shangde],[1333,8.7],[1391,9.6,plaques.jiefang],[1453.3,8.7],
  [1617.5,9,plaques.shangjian],[1771.5,7.8,plaques.shangqin]
 ]},
 {side:'W',from:457,to:30,gate:[2,plaques.W],openings:[
  [-1159.1,5.7],[-1151.8,5.8],[-1140.3,7.6,plaques.yuxiang],[-1131.4,7.5],[-1118.4,7.6],[-1109.3,6],
  [-84,6],[-72.5,11],[-60.6,7],[63,7],[73.5,10.8],[85,6]
 ]}
]

// u increases east on the north and south runs, south on the other two.
// v is always positive outwards. The two flanks of each projection turn
// nearly perpendicular to the main face, including the four outer courts.
function surveySide(points,config){
 const {side,from,to}=config
 const horizontal=side==='S'||side==='N',sign=side==='S'||side==='E'?1:-1
 const vertex=i=>{
  const [x,z]=points[i]
  return horizontal?[x,z*sign]:[z,x*sign]
 }
 const pos=(u,v,y)=>horizontal?[u,y,sign*v]:[sign*v,y,u]
 const line=[],spurs=[],step=side==='N'||side==='E'?-1:1
 for(let i=from;;){
  const [u,v]=vertex(i)
  line.push([u,v])
  if(i===to)break
  const next=k=>(k+step+points.length)%points.length
  let j=next(i)
  const [a,b]=vertex(j)
  if(abs(a-u)<2&&b-v>6){
   const out=b
   while(j!==to){
    const [c,d]=vertex(j),k=next(j),[e,f]=vertex(k)
    j=k
    if(abs(e-c)<2&&d-f>6)break
   }
   spurs.push({lo:u,hi:vertex(j)[0],out})
  }
  i=j
 }
 const court=spurs.find(s=>s.out-line[0][1]>45&&s.hi-s.lo>65)
 const nearest=u=>{
  for(let j=1;j<line.length;j++){
   const [b,w]=line[j],[a,v]=line[j-1]
   if(u<=b)return b===a?v:lerp(v,w,(u-a)/(b-a))
  }
  return line.at(-1)[1]
 }
 // Flatten the court in plan and section so both covered galleries meet
 // the main wall on the same plane. Blend into the measured approach.
 const mid=(court.lo+court.hi)/2,front=nearest(mid)
 const face=u=>lerp(front,nearest(u),min(1,max(0,court.lo-u,u-court.hi)/28))
 return {...config,horizontal,sign,pos,line,spurs,court,face}
}

function masonry(data){
 const tiles=new Map(),floors=new Map(),courts=[]
 function place(center,piece){
  if(piece.kind==='yard'){
   const [a,,b]=piece.points
   courts.push({left:min(a[0],b[0]),right:max(a[0],b[0]),top:min(a[2],b[2]),bottom:max(a[2],b[2])})
  }
  const id=key(floor(center[0]/256),floor(center[2]/256))
  if(!tiles.has(id))tiles.set(id,[])
  tiles.get(id).push(piece)
 }
 // Slabs descend along a single axis. Keep the same height function for
 // walking, the collision lid and the mesh even at a tile or mitre seam.
 function slab(points,kind='wall',arch=null){
  const [a,b,c,d]=points
  // On the covered side passages the walk slopes along the vault,
  // perpendicular to its span. Keep the bend in the lid and soffit
  // at the same station where the gallery becomes level.
  const lengthwise=d&&a[1]===b[1]&&a[1]!==d[1]
  const end=lengthwise?d:b
  const axis=abs(end[0]-a[0])>abs(end[2]-a[2])?0:2
  const slope=(end[1]-a[1])/(end[axis]-a[axis])
  const roofY=(x,z)=>a[1]+slope*((axis===0?x:z)-a[axis])
  const bot=arch?5.2:kind==='bridge'?height-1.1:0
  const profile=arch?.profile
  if(profile?.rake)gateApron(data,floors,place,arch)
  if(arch?.transom){
   const span=hypot(c[0]-b[0],c[2]-b[2])
   const front=t=>between(d,a,t/span)
   const back=t=>between(c,b,t/span)
   // Only the wooden lintel limits headroom here. The passage behind
   // it follows the curve of the brick barrel vault.
   const {offset,depth,bar}=arch.transom
   data.obstacle(footprint([front(offset),back(offset),back(offset+depth),front(offset+depth)]),
    a[1]-height,height,height+bar)
  }
  // Subdivide the cross section for the vault, then along the
  // slope for the camera. Survey.trace uses each prism's high end.
  function part(points,l,r){
   if(l===0&&r===1)return points
   const [a,b,c,d]=points
   return [between(a,b,l),between(a,b,r),between(d,c,r),between(d,c,l)]
  }
  const ribs=profile?24:1,n=ceil(abs(a[1]-end[1])/.32)||1
  // Concentrate samples at the steep ends of the Zhuque ellipses.
  const station=t=>profile?.rake ? .5-.5*Math.cos(Math.PI*t) : t
  for(let j=0;j<ribs;j++){
   const l=station(j/ribs),r=station((j+1)/ribs)
   const row=part(points,l,r)
   const lid=lengthwise?[row[0],row[3],row[2],row[1]]:row
   const edge=2*max(abs(l-.5),abs(r-.5))
   const clear=profile?height+profile.sill+profile.rise*Math.sqrt(1-edge*edge):bot
   if(profile?.rake){
    gateSlope(data,floors,row[0],row[1],-1,height-clear)
    gateSlope(data,floors,row[3],row[2],1,height-clear)
   }
   for(let i=0;i<n;i++){
    const section=part(lid,i/n,(i+1)/n)
    const h=section[0][1],k=section[1][1]
    const base=(lengthwise?min(h,k):min(a[1],b[1]))-height
    const f=data.obstacle(footprint(section),base,max(h,k)-base,clear)
    f.roofY=roofY
    index(floors,f,0)
   }
  }
  place(between(a,c),{kind,points,arch})
 }
 function edge(a,b,style,side=1,opening=false,batter,arrows=0){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz)
  if(len<.05)return
  const nx=-side*dz/len,nz=side*dx/len
  const outer=style==='outer'||style==='parade'
  const crest=walkSection(a,b,style,len)
  const wide=crest?.wide??(outer?.68:style==='rail'?.28:.46)
  const high=crest?.high??(outer?1.34:style==='screen'?.76:1.04)
  const offset=p=>[p[0]-wide*nx,p[1],p[2]-wide*nz]
  const front=p=>crest?[p[0]+nx*faceOffset,p[1],p[2]+nz*faceOffset]:p
  const edgeRing=(l,r)=>footprint([front(l),front(r),offset(r),offset(l)])
  // Lens traces see the high end of each prism. A long sloping
  // sill must leave the sightline open just above each crenel.
  const n=ceil(abs(a[1]-b[1])/(crest?.024:.32))||1
  const roofY=(x,z)=>high+a[1]+(b[1]-a[1])*((x-a[0])*dx+(z-a[2])*dz)/(len*len)
  for(let i=0;i<n;i++){
   const l=between(a,b,i/n),r=between(a,b,(i+1)/n)
   const low=min(l[1],r[1])
   const f=data.obstacle(edgeRing(l,r),low-1,1+high+abs(r[1]-l[1]),1)
   f.roofY=roofY
  }
  if(crest?.merlons)for(const {l,r} of crest.merlons){
   const start=between(a,b,l/len),end=between(a,b,r/len)
   const ring=edgeRing(start,end)
   const f=data.obstacle(ring,min(start[1],end[1])+high-1,1+crest.rise+abs(start[1]-end[1]),1)
   f.roofY=(x,z)=>roofY(x,z)+crest.rise
  }
  // A gate cheek flares along X. At the round platform both
  // ends of a chord move radially. In both cases the outward
  // component gives the drop per metre along the ground normal.
  if(batter){
   const [ax,bx,az=0,bz=0]=batter
   const spread=ax*nx+az*nz
   // Neighbouring returns only extend along their own face.
   if(spread>0){
    const foot=([x,y,z],dx,dz,h)=>[x+h*dx,y-h,z+h*dz]
    // The two gate cheeks are inclined along their length. Subtract
    // the flare before projecting the contact back onto that line.
    const roof=(x,z)=>{
     const h=((x-a[0])*nx+(z-a[2])*nz)/spread
     const t=((x-a[0]-h*ax)*dx+(z-a[2]-h*az)*dz)/(len*len)
     return lerp(a[1],b[1],t)-h
    }
    // The lens sees the bounding prisms. Limit overshoot to about
    // 25 cm across the face and 32 cm up the slope.
    for(let h=0;h<16;h+=2)for(let i=0;i<n;i++){
     const point=(j,drop)=>between(foot(a,ax,az,drop),foot(b,bx,bz,drop),j/n)
     const l=point(i,h),r=point(i+1,h)
     const ring=[l,r,point(i+1,h+2),point(i,h+2)]
     const f=data.obstacle(footprint(ring),min(l[1],r[1])-2,2+abs(l[1]-r[1]))
     f.roofY=roof
     index(floors,f,0)
    }
   }
  }
  const flare=zhuqueFace(data,floors,place,a,b,side,opening)
  place(between(a,b),{kind:'edge',a,b,style,nx,nz,len,wide,opening,batter,arrows,crest,...flare})
 }
 function tower(center,side,role,w,d,h){
  const [x,y,z]=center,horizontal=side==='N'||side==='S'
  if(role==='gatehouse'&&side==='S'){
   approachFixtures(data,place,y)
   placeWestFixtures(data,place,surface)
   return placeHall(data,floors,place,center)
  }
  if(role==='sentry'&&side==='S'&&x>-493&&x<-204)return placeSentry(data,floors,place,center)
  const dx=(horizontal?w:d)/2,dz=(horizontal?d:w)/2
  const shape=r=>[x-dx-r,z-dz-r,x+dx+r,z-dz-r,x+dx+r,z+dz+r,x-dx-r,z+dz+r]
  data.obstacle(shape(0),y-1,h+1,1)
  data.obstacle(shape(1.65),y,h-1.6,h*.59)
  place(center,{kind:'tower',center,side,role,w,d,h})
 }
 function surface(x,z,limit=Infinity,y=data.land(x,z)){
  const list=floors.get(key(floor(x/64),floor(z/64)))
  if(list)for(const f of list)if(contains(f,x,z)){
   const top=f.roofY(x,z)
   if(top<=limit)y=max(y,top)
  }
  return y
 }
 function lantern(x,y,z,dir){
  place([x,y,z],{kind:'lantern',x,y,z,dir})
  data.obstacle([x-.25,z-.25,x+.25,z-.25,x+.25,z+.25,x-.25,z+.25],y,5.21)
 }
 function standard(x,y,z,dir){
  place([x,y,z],{kind:'standard',x,y,z,dir})
  data.obstacle([x-.15,z-.15,x+.15,z-.15,x+.15,z+.15,x-.15,z+.15],y,4.64)
  const u=x+dir*.49,v=x+dir*1.726
  data.obstacle([u,z-.244,v,z-.244,v,z+.244,u,z+.244],y,.927)
 }
 function square(x0,x1,z,w,pairs){
  const roofY=(x,z)=>data.land(x,z)+.108
  const left=min(x0,x1),right=max(x0,x1),top=z-w,bottom=z+w
  const pts=[left,top,right,top,right,bottom,left,bottom]
  index(floors,{left,right,top,bottom,pts,roofY},0)
  const blocks=[]
  for(const t of pairs)for(const side of [-1,1]){
   const x=x0+Math.sign(x1-x0)*t,v=z+side*6.55
   const y=roofY(x,v)
   blocks.push([x,y,v])
   data.obstacle([x-.17,v-.17,x+.17,v-.17,x+.17,v+.17,x-.17,v+.17],y,.61)
  }
  place([(x0+x1)*.5,0,z],{kind:'forecourt',x0,x1,z,w,blocks,roofY})
 }
 function southEntrance(grade){
  banks(data,floors,place,grade)
  esplanade(data,floors,place,grade)
  standards(data,place,grade)
  gardenBeds(data,floors,place,grade)
  checkpoint(data,surface,place,checkPoint)
  return vehicleBridges(data,floors,place)
 }
 function guide(x,y,z,face,arrow){
  place([x,y,z],{kind:'guide',x,y,z,face,arrow})
  data.obstacle([x-1.29,z-.27,x+1.29,z-.27,x+1.29,z+.27,x-1.29,z+.27],y,2.11)
 }
 function promenade(grade){
  return data.shore?cornerPark(data,grade,floors,place):{trees:[],walks:[]}
 }
 function reserve(x,z){
  if(onPromenade(x,z)||nearReturn(x,z))return true
  // Keep trees out of the four vaults and their splayed landings.
  if(x>=-808&&x<=-759&&z>=830&&z<=855)return true
  // East of the openings the photograph shows an uninterrupted
  // strip of old wall behind the narrow shoulder of Shuncheng Road.
  if(x>=-752.25&&x<=-630&&z>831.35&&z<832.4)return true
  // The northwest approach in the street photograph is clear up
  // to the junction, where the procedural avenue row would continue.
  if(x> -818&&x< -797&&z>817&&z<820)return true
  // Paved corner at the west road portals and the shop forecourt
  // across South Street. The avenue trees resume beyond the crossing.
  if(z>812&&z<820&&x>-168&&x<-97||z>826&&z<832&&x>-179&&x<-128)return true
  if(x>=-150&&x<=23&&z>=953&&z<=1019)return true
  if(onAxis(x,z)||x>=-132&&x<=0&&z>=961&&z<=1133)return true
  for(const p of courts)if(x>=p.left&&x<=p.right&&z>=p.top&&z<=p.bottom)return true
  return false
 }
 return {tiles,slab,edge,tower,place,surface,screen:(x,z,y)=>screen(data,place,x,z,y),guide,lantern,standard,square,southEntrance,promenade,reserve}
}

// OSM 447563464, the raised cycling and walking circuit, is split
// into ordinary footway ribbons in the survey. Only the crest needs
// to draw it. Follow the directed links from the bend west of Yongning.
// At a branch the circuit continues straight past a side gallery.
function crestPath(data){
 const paved=new Set()
 let x=-100,z=840,dx=0,dz=0
 do{
  const ways=data.lines.get(key(floor(x/64),floor(z/64)))??[]
  let next=ways.filter(f=>f.type===20&&f.pts[0]===x&&f.pts[1]===z)
  if(next.length>1)next=next.filter(({pts})=>{
   const u=pts[2]-x,v=pts[3]-z
   return dx*u+dz*v>.9*hypot(dx,dz)*hypot(u,v)
  })
  if(next.length!==1||paved.has(next[0]))return new Set()
  const f=next[0]
  paved.add(f)
  dx=f.pts.at(-2)-x
  dz=f.pts.at(-1)-z
  x=f.pts.at(-2)
  z=f.pts.at(-1)
 }while(x!==-100||z!==840)
 return paved
}

export function installRamparts(data){
 const ring=data.buildings.find(f=>f.name===ringName)
 if(ring?.pts.length!==1042)throw Error('Xi’an ramparts require the surveyed 521-point outer ring')
 const points=Array.from({length:521},(_,i)=>[ring.pts[i*2],ring.pts[i*2+1]])
 const kit=masonry(data)
 const grade=(x,z)=>data.grade?.(x,z)??data.land(x,z)
 const [south,east,north,west]=sides.map(c=>surveySide(points,c))
 for(const across of [south,north])for(const along of [east,west]){
  const x=points[across===south?along.to:along.from][0]
  const z=points[along===west?across.from:across.to][1]
  const y=grade(x,z)+height
  across[along===west?'start':'end']={u:x,v:z*across.sign,y}
  along[across===north?'start':'end']={u:z,v:x*along.sign,y}
  corner(kit,x,y,z,along.sign,across.sign,across.side)
 }
 const claimed=data.buildings.filter(claimsRamparts)
 const houses=claimed.filter(f=>f.right-f.left<22&&f.bottom-f.top<22)
 for(const side of [south,east,north,west])curtain(kit,side,grade,houses)
 streetPlate(data,kit.place)
 crestFixtures(data,kit,south)
 approach(data,kit,grade)
 const bridgeWays=kit.southEntrance(grade)
 const promenade=kit.promenade(grade)
 const trees=[...gatePark(data,grade,kit.place),...promenade.trees]
 const block=claimed.find(claimsJade)
 if(block)placeJade(data,kit.place,block,trees)
 return data.ramparts={bridgeWays,paved:crestPath(data),trees,walks:promenade.walks,tiles:kit.tiles,surface:kit.surface,reserve:kit.reserve}
}

function corner(kit,x,y,z,sx,sz,side){
 const p=(u,v)=>[x+u*sx,y,z+v*sz],s=sx*sz
 const edge=(a,b)=>kit.edge(a,b,'outer',s)
 if(sx<0&&sz>0)return southwest(kit,x,y,z,width)
 const r=10.6
 kit.slab([p(-width,-width),p(0,-width),p(0,0),p(-width,0)])
 kit.slab([p(-width,0),p(0,0),p(0,r),p(-width,r)])
 kit.slab([p(0,-width),p(r,-width),p(r,0),p(0,0)])
 edge(p(-width,0),p(-width,r))
 edge(p(-width,r),p(0,r))
 edge(p(r,0),p(r,-width))
 edge(p(r,-width),p(0,-width))
 kit.slab([p(0,0),p(r,0),p(r,r),p(0,r)])
 edge(p(0,r),p(r,r));edge(p(r,r),p(r,0))
 kit.tower(p(1.8,1.8),side,'corner',9.48,9.48,14.92)
}

function curtain(kit,run,grade,houses){
 const {start,end,court,spurs,sign,pos,face,side,horizontal,openings,gate}=run
 const s=horizontal?sign:-sign,lo=start.u+width,hi=end.u-width
 const outer=u=>u===lo?start.v:u===hi?end.v:face(u)
 const level=u=>{
  const [x,,z]=pos(u,outer(u)-width/2,0)
  return grade(x,z)+height
 }
 // Sample along the curtain and blend to level platforms. Neither raw DEM
 // steps nor the ends of an arch should make a lip on the cycle route.
 const head=stairHead(side)
 const begin=side==='S'?head.top:lo,finish=side==='W'?head.top:hi
 const flat=[{lo,hi:begin,y:start.y},{lo:court.lo,hi:court.hi,y:level(gate[0])},{lo:finish,hi,y:end.y}]
 for(let u=lo+70;u<hi-40;u+=70){
  if(u>court.lo-55&&u<court.hi+55)continue
  flat.push({lo:u,hi:u,y:(level(u-30)+2*level(u)+level(u+30))/4})
 }
 flat.sort((a,b)=>a.lo-b.lo)
 function top(u){
  const i=flat.findIndex(q=>q.hi>=u),b=flat[i]
  if(u>=b.lo)return b.y
  const a=flat[i-1]
  return lerp(a.y,b.y,(u-a.hi)/(b.lo-a.hi))
 }
 const p=(u,v=0)=>pos(u,outer(u)+v,top(u))
 const inner=u=>{
  const a=p(u,-width)
  if(side==='S')a[2]=innerFace(u,a[2])
  return a
 }
 const portals=openings.map(([u,w,name,profile])=>({lo:u-w/2,hi:u+w/2,name,profile}))
 // Adjacent arch rings share a pier. Bound their facing stones
 // without moving the surveyed edges of the openings.
 for(const [i,p] of portals.entries()){
  const left=portals[i-1]?.hi??lo,right=portals[i+1]?.lo??hi
  p.halfPier=.5*min(p.lo-left,right-p.hi)
 }
 const stops=[lo,hi,begin,...flat.map(q=>q.lo)]
 if(side==='S')stops.push(...shoulders)
 if(head)citySteps(kit,grade,head,side==='W',u=>p(u,-width),side==='W'?hi:lo)
 for(const spur of spurs)stops.push(spur.lo,spur.hi)
 for(const [u] of run.line)if(u>=lo&&u<=hi)stops.push(u)
 const cuts=new Set(stops.filter(u=>!portals.some(a=>a.lo<u&&a.hi>u)))
 for(const a of portals){cuts.add(a.lo);cuts.add(a.hi)}
 const sorted=[...cuts].sort((a,b)=>a-b)
 for(let i=1;i<sorted.length;i++){
  const a=sorted[i-1],b=sorted[i],m=(a+b)/2
  if(m>=court.lo&&m<=court.hi)continue
  const arch=portals.find(o=>m>o.lo&&m<o.hi)
  const spur=spurs.find(q=>m>=q.lo&&m<=q.hi)
  const extension=spur&&spur.hi-spur.lo>100
  const front=u=>extension?pos(u,spur.out,top(u)):p(u)
  const points=[inner(a),inner(b),front(b),front(a)]
  kit.slab(points,'wall',arch)
  if(m>=begin&&m<=finish)kit.edge(points[0],points[1],'inner',-s,!!arch)
  if(!spur||extension)kit.edge(points[3],points[2],'outer',s,!!arch)
 }
 for(const spur of spurs)if(spur!==court){
  const {lo:a,hi:b,out}=spur
  const l=p(a),r=p(b),A=pos(a,out,top(a)),B=pos(b,out,top(b))
  kit.edge(l,A,'outer',s);kit.edge(B,r,'outer',s)
  if(b-a>100)continue
  kit.slab([l,r,B,A])
  kit.edge(A,B,'outer',s)
  const mid=(a+b)/2
  const [x,,z]=pos(mid,(out+outer(mid))/2,0)
  const house=houses.find(f=>hypot(f.x-x,f.z-z)<10)
  if(!house&&openBastion(side,mid))continue
  if(house||side==='S'||Math.round(mid/20)%3!==0){
   const dx=house?house.right-house.left:horizontal?12:8
   const dz=house?house.bottom-house.top:horizontal?8:12
   const w=min(14.5,b-a-3,max(9,horizontal?dx:dz))
   const depth=min(9,out-outer(mid)-.3,max(6.6,horizontal?dz:dx))
   kit.tower(pos(mid,out-1.9-depth/2,top(mid)),side,'sentry',w,depth,10.1)
  }
 }
 gateCourt(kit,run,top(gate[0]),grade)
}

// A ramp and a stair descend into each barbican. The through route passes
// along the apron of the inner gatehouse, above the pedestrian tunnel.
function gateCourt(kit,run,y,grade){
 const {side,gate,court,face,pos,sign,horizontal}=run
 const [c,name]=gate,{lo:a,hi:b}=court,front=face(c),s=horizontal?sign:-sign
 const south=side==='S',north=side==='N',axis=south?yongning.axis:c
 const end=court.out-front,arrow=south?yongning.arrow:end-9
 // The rear rail is visible against the tower from both the court
 // and the gate walk. It stands just past the surveyed paving edge.
 const stop=arrow-(south?11.48:9)
 const outer=arrow+yongning.apron,inner=16
 // The south wall and the central arrow tower both stand twelve
 // metres above their local grade. Follow the fall of the site
 // between the two flat platforms over the covered side passages.
 const landing=south?grade(axis,front+outer)+height:y
 const level=v=>v<=inner?y:v>=stop?landing:lerp(y,landing,(v-inner)/(stop-inner))
 const p=(u,v,h=level(v))=>pos(u,front+v,h)
 const edge=(a,b,style='inner')=>kit.edge(a,b,style,s)
 function over(left,right,v,u,style='inner',radius=3){
  const half=left<right?radius:-radius
  const l=p(u-half,v),r=p(u+half,v)
  edge(p(left,v),l,style)
  kit.edge(l,r,style,s,true)
  edge(r,p(right,v),style)
 }
 const slab=(a,b,v,w,arch)=>kit.slab([p(a,v),p(b,v),p(b,w),p(a,w)],'wall',arch)
 const ramp=[a+16.5,a+24.5],stair=[b-24.5,b-16.5]
 const portal=(a,b,c,v,w,name)=>{
  const radius=3
  const profile=north&&v>0?{sill:-6.13,rise:3.32}:null
  slab(a,c-radius,v,w)
  slab(c-radius,c+radius,v,w,{name,court:true,profile})
  slab(c+radius,b,v,w)
 }
 if(south)yongningPassage(kit,{grade,c,y,front,name,a,b,width,left:ramp[1],right:stair[0]})
 else{
  portal(a,b,c,-width,10,name)
  over(b,a,-width,c)
 }
 edge(p(a,0),p(a,10),'outer');edge(p(b,10),p(b,0),'outer')
 if(north){
  // The north gatehouse was lost in 1911. The surviving sightline from
  // the wall runs across the open court to the rear of the archers' tower.
  over(a+11,b-11,10,c,'flags')
  for(const dir of [-1,1]){
   const foot=c+dir*11.7,flank=dir<0?a+11:b-11
   const [x,,z]=p(foot,stop-3)
   const low=grade(x,z)+.103
   const v=stop-5.62,w=stop-.31
   const l=p(foot,v,low),r=p(foot,w,low)
   kit.slab([l,p(flank,v),p(flank,w),r],'stairs')
   kit.edge(l,p(flank,v),'cheek',dir)
   kit.edge(r,p(flank,w),'cheek',-dir)
   const [u,,t]=p(foot+dir*4.17,v-.73)
   kit.guide(u,grade(u,t)+.091,t,1,-dir)
   const [m,,n]=p(foot+dir*.43,v-1.15)
   kit.standard(m,grade(m,n)+.091,n,dir)
  }
 }else{
  edge(p(a+11,10),p(ramp[0],10))
  if(!south)over(ramp[1],stair[0],10,c,'flags')
  edge(p(stair[1],10),p(b-11,10))
  kit.tower(p(c,-6.8),side,'gatehouse',south?40:38,12,22)
  for(const [left,right,kind,v] of [[...ramp,'ramp',stop-5],[...stair,'stairs',37.5]]){
   const [x,,z]=p((left+right)/2,v)
   const low=grade(x,z)+.1
   const l=p(left,v,low),r=p(right,v,low)
   kit.slab([l,p(left,10),p(right,10),r],kind)
   edge(p(left,10),l,'cheek');edge(r,p(right,10),'cheek')
  }
 }
 function yard(v,w){
  const points=[p(a+11,v),p(b-11,v),p(b-11,w),p(a+11,w)]
  kit.place(between(points[0],points[2]),{kind:'yard',points,axis:north?axis:null})
 }
 yard(10,stop)
 if(!south){
  slab(a,a+11,10,stop);slab(b-11,b,10,stop)
  edge(p(a,10),p(a,end),'outer');edge(p(b,end),p(b,10),'outer')
  const returnEnd=north?stop-5.62:stop
  edge(p(a+11,returnEnd),p(a+11,10));edge(p(b-11,10),p(b-11,returnEnd))
  portal(a,b,axis,stop,end)
  over(b-11,a+11,stop,axis,north?'flags':'inner')
  over(a,b,end,axis,'outer')
  kit.tower(p(axis,arrow+.5),side,'archers',north?52.9:51,13.5,north?19.2:20.4)
  if(side==='E')kit.tower(p(51,arrow+.5),side,'lookout',9.6,8.6,7.24)
  if(side==='W'){
   const inside=p(c,-width)[0],outside=p(c,end)[0]
   kit.square(inside-.18,-1984.5,c,27.8,[28.6,50.9])
   kit.square(outside+.18,-2157.5,c,14.2,[21.2])
   kit.tower(p(-32,arrow+.5),side,'lookout',11.3,7.8,7.24)
   kit.tower(p(41,arrow+.5),side,'lookout',9.2,7.8,7.24)
   for(const dir of [-1,1]){
    const [x,,z]=p(c+dir*11.52,-width-1.82)
    kit.tower([x,grade(x,z),z],side,'booth',11.26,3.64,5.3)
    for(const v of [7.5,20.6]){
     const [u,,w]=p(c+dir*6.73,-width-v)
     kit.lantern(u,grade(u,w),w,dir)
    }
   }
  }
  return
 }
 // At Yongningmen the pedestrian lines turn at the screen wall and
 // go through passageways under each wing (not under the arrow tower).
 // The moon court photograph shows the crenels barely above the
 // screening wall. Set back the coping but keep the foot, platform
 // height and the positions of the bronze stands and stone drum.
 const setback=1.11,crest=outer-setback
 const turn=outer+7
 const wing=(left,right,open,dir)=>{
  const profile={sill:-8.16,rise:(right-left)*.39}
  slab(left,right,inner,stop,{court:true,joinsEnd:true,profile})
  slab(left,right,stop,crest,{court:true,joinsStart:true,profile})
  const elbow=(v,w,back)=>{
   const points=[p(left,v),p(right,v),p(right,w),p(left,w)]
   kit.slab(points,'elbow',{back,dir})
   kit.edge(p(open,dir<0?w:v),p(open,dir<0?v:w),'inner',s,true)
  }
  elbow(10,inner,true)
  elbow(crest,turn,false)
 }
 wing(a+4,a+11,a+11,-1)
 wing(b-11,b-4,b-11,1)
 for(const [v,w] of [[10,inner],[inner,stop],[stop,turn]]){
  slab(a,a+4,v,w)
  slab(b-4,b,v,w)
 }
 for(const [v,w] of [[10,inner],[inner,stop],[stop,turn]]){
  edge(p(a,v),p(a,w),'outer')
  edge(p(b,w),p(b,v),'outer')
 }
 edge(p(a+11,stop),p(a+11,inner));edge(p(b-11,inner),p(b-11,stop))
 slab(a+11,b-11,stop,crest)
 edge(p(b-11,stop),p(a+11,stop),'gallery')
 const faceSlope=setback/height
 const across=(l,r,style)=>kit.edge(p(l,crest),p(r,crest),style,s,false,[0,0,faceSlope,faceSlope])
 const shoulder=yongning.width*.5+.395
 across(a+11,axis-shoulder,'wing')
 across(axis-shoulder,axis+shoulder,'screen')
 across(axis+shoulder,b-11,'wing')
 kit.tower(p(axis,arrow+.5),side,'archers',yongning.width,yongning.depth,yongning.height)
 const rear=moonCourt(kit,grade,{axis,a,b,end,turn,p})
 yard(outer,rear)
 const z=front+outer+1.5
 kit.screen(axis,z,grade(axis,z)+.073)
 for(const dir of [-1,1]){
  const x=axis+dir*14.1
  kit.guide(x,grade(x,z),z,1,dir)
 }
 kit.guide(-104,grade(-104,899),899,-1,-1)
 kit.guide(-17,grade(-17,894),894,-1,1)
}
