import {key,closest,contains} from '../../../src/engine/survey/data.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {freeOfWalls,clearOfRoads} from '../streets/verge.js'
import {position,face} from '../heritage/layout.js'
import titles from './trades.json' with {type:'json'}
import {hoursFor} from './hours.js'
import {board} from './patterns.js'
import {loading} from './guangji/errands.js'
import {distribution} from './guangji/utility.js'
import {residentialYard} from './dapi/yard.js'
import {dapiCourt} from './dapi/court.js'
import {northCourt} from './xiaopi/courts.js'
import xuexi from './xuexi.json' with {type:'json'}
import {installPiyuan,piyuanStreet} from './piyuan.js'
import {shoppers} from './guangji/shoppers.js'
import {oldStreet,installRows} from './guangji/rows.js'
import {browsing} from './customers.js'

const {abs,atan2,ceil,cos,floor,hypot,min,max,round,sin}=Math
const {streets}=titles

// Street axis, widths to the kerb and shop doors in metres. Keep the two
// surveyed traffic lanes on Dapiyuan and the open alleys into the quarter.
const cut={pts:[-379,-260,-419.125,-261.125,-446.25,-256.625,-454.75,-254.625,-473.5,-254.25]}
const routes=[
  ['beiyuan',3.23,9,[-381.375,-117,-377.5,-207.5,-375,-260,-370.25,-369.75,-368,-414,-362.125,-471.75]],
  ['yang',3.2,6.5,[-371,-414,-383.25,-414,-444,-413.25,-474.25,-412,-500.375,-411.75,-593.5,-411.625,-773.875,-413.125,-790.875,-413.75,-861,-416]],
  ['sajin',2.85,7.3,[-1376.65,-1104,-1377.875,-952.25,-1378.25,-805.75,-1381.625,-715,-1388.25,-563.375,-1393,-492.625,-1391.8,-421]],
  ['huajue',2.29,4.6,[-477,-284,-556.5,-287.25,-791,-299.25]],
  ['lane',1.26,2.65,[-474.25,-408.5,-473,-391.75,-474.25,-284,-474.875,-254.25,-471,-164,-404,-127.25,-393.125,-127,-393.375,-113]],
  ['lane',1,2.1,cut.pts]
]

const bin=(x,z)=>key(floor(x/64),floor(z/64))
const entrances=[
  [-377,-203,4.5],[-382,-203,3.6],[-360,-346,5],[-363,-346,3.1],
  [-368,-414,9],[-375,-260,2.5],[-373.25,-302.25,3.7],[-370.25,-369.75,3.7],
  [-1381,-740,4.5],[-1378,-936,4.4],[-1387.25,-581.75,4.1],[-1379,-547.625,5],
  [-474.25,-412,3],[-500.375,-411.75,2.4],[-557.125,-411.75,2.7]
]
const approach=(x,z,r)=>entrances.some(([a,b,d])=>(x-a)**2+(z-b)**2<(r+d)**2)
const crossings={beiyuan:[203,207,216,260,302,346,369,414,433,465],sajin:[409,538,582,715,740,805,936,953]}
const lift={beiyuan:.105,yang:.122,sajin:.101,dapi:.113,huajue:.092,lane:.083,guangji:.101,xiaopi:.087,xuexi:.087,northCourt:.103,yard:.083}

// Use the same mitres and lowered kerbs for the mesh and walking surface.
// Each kiosk spans a 2.5 m frontage. Carry the apron up to its wheels.
function pavement(lane,previous){
  const {length,id,z,s}=lane
  lane.enter=lane.exit=0
  if(previous){
    lane.enter=(previous.c*s-previous.s*lane.c)/(1+previous.c*lane.c+previous.s*s)
    previous.exit=-lane.enter
  }
  const count=ceil(length/2.8)
  lane.cuts=Array.from({length:count+1},(_,i)=>length*i/count)
  const cuts=crossings[id]
  lane.kerb=()=>0
  if(!cuts)return
  const high=id==='beiyuan'?.063:.056
  for(const a of cuts)for(const dz of [-4.73,-3.5,3.5,4.73]){
    const t=(dz-a-z)/s
    if(t>0&&t<length)lane.cuts.push(t)
  }
  if(id==='beiyuan'&&z> -346&&z+s*length< -346){
    lane.apron=t=>3.98*min(1,max(0,(19-abs(z+s*t+346))/11))
    for(const dz of [-19,-8,8,19])lane.cuts.push((dz-346-z)/s)
  }
  lane.cuts.sort((a,b)=>a-b)
  lane.kerb=t=>{
    const b=z+s*t
    let f=1
    for(const a of cuts)f=min(f,(abs(b+a)-3.5)/1.23)
    return high*max(0,f)
  }
}

function tracks(data,q,axis){
  const bins=new Map(),all=[]
  const assigned=new Set(axis.map(([id])=>id))
  for(const [id,inner,outer,p] of routes.concat(axis)){
    let offset=0,previous
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],a=p[i],b=p[i+1]
      const length=hypot(a-x,b-z),c=(a-x)/length,s=(b-z)/length
      const lane={id,x,z,c,s,length,inner,outer,offset,base:lift[id],assigned:assigned.has(id)}
      lane.at=(t,v)=>[x+c*t-s*v,z+s*t+c*v]
      pavement(lane,previous)
      previous=lane
      if(!lane.assigned||id==='dapi')all.push(lane)
      q.add('lanes',lane,(x+a)/2,(z+b)/2)
      for(let j=floor((min(x,a)-18)/64);j<=floor((max(x,a)+18)/64);j++){
        for(let k=floor((min(z,b)-18)/64);k<=floor((max(z,b)+18)/64);k++){
          const n=key(j,k)
          if(!bins.has(n))bins.set(n,[])
          bins.get(n).push(lane)
        }
      }
      offset+=length
      if(!['yang','sajin','beiyuan'].includes(id))continue
      const parts=ceil(length/26)
      for(let j=0;j<parts;j++){
        const u=length*j/parts,v=length*(j+1)/parts
        const narrow=id==='sajin'&&z+s*u<=-603&&z+s*v>=-692
        const sides=id==='beiyuan'?[-1.76,.85]:id==='sajin'?[-1.47,narrow?.464:1.27]:[-1.04,1.41]
        for(const side of sides){
          const from=lane.at(u,side),to=lane.at(v,side)
          q.paths.push({from,to,y:data.land(...lane.at((u+v)/2,side))+lane.base,
            kind:'market',street:streets[id],open:6.25,close:23.5,spacing:id==='sajin'?6.4:3.28})
        }
      }
    }
  }
  function height(x,z,pad=0){
    let h=0
    const near=bins.get(bin(x,z))
    if(!near)return h
    for(const lane of near){
      const {x:a,z:b,c,s,length,inner,outer}=lane
      const t=(x-a)*c+(z-b)*s,v=(z-b)*c-(x-a)*s
      if(t<lane.enter*v-pad-.001||t>length+lane.exit*v+pad+.001||abs(v)>outer+pad+(v>0&&lane.apron?lane.apron(t):0))continue
      h=max(h,lane.base+(abs(v)>inner?lane.kerb(t):0))
    }
    return h
  }
  // Hide only the kerbstones that would protrude through the setts.
  for(const way of data.ways){
    if(way.name===streets.yang)way.noKerb=true
  }
  return {all,bins,height}
}

function neighbourhood(f){
  return f.x> -1430&&f.x< -320&&f.z> -1120&&f.z< -90
}

// A few simplified wall rings touch across the cut to Huajue Alley
// or reach into the two surveyed lanes of Xiyangshi.
// Adjust the frontage only. Keep the original rings in the survey.
const streetside=[
  {pts:routes[1][3],clear:5.42,west:-474,east:-375,north:-448,south:-378},
  {pts:cut.pts,clear:1.46,west:-475,east:-380,north:-275,south:-236},
  {pts:routes[1][3],clear:3.39,west:-858,east:-383,north:-448,south:-378},
  {pts:routes[3][3],clear:2.58,west:-794,east:-477,north:-345,south:-284}
]

function inset(f){
  if(f.x< -864||f.x> -379||f.z> -236||f.z< -610||f.bot||f.type>4)return
  for(const road of streetside){
    const {west,east,north,south,clear}=road
    if(f.left<west||f.right>east||f.top<north||f.bottom>south)continue
    for(let k=0;k<f.pts.length;k+=2){
      if(closest(road,f.pts[k],f.pts[k+1],clear**2))return road
    }
  }
}

export const alleyLot=f=>!!inset(f)

function alley(data,q){
  const walls=[]
  for(const f of data.buildings){
    const road=inset(f)
    if(!road)continue
    const sign=Math.sign(f.z-closest(road,f.x,f.z).z)
    const pts=f.pts.slice()
    const limit=sign>0?f.bottom-1.26:f.top+1.26
    for(let k=0;k<pts.length;k+=2){
      const z=closest(road,pts[k],pts[k+1]).z
      const depth=min(road.clear,sign*(limit-z))
      if(sign*(pts[k+1]-z)<depth)pts[k+1]=z+sign*depth
    }
    const base=data.land(f.x,f.z)
    const g=data.obstacle(pts,base,f.h)
    Object.assign(g,{x:f.x,z:f.z,name:f.name,flags:f.flags,type:f.type})
    walls.push(g)
    q.add('houses',g)
  }
  return walls
}

// Match visible street edges in the same winding as the surveyed walls.
// Corner lots can have two fronts. A rear wall behind a narrow infill
// should never get another shop across the one in front of it.
function shops(data,q,bins,houses){
  const fronts=new Map(),shops=[],owners=new Map()
  const sample=(x,z,c,s)=>{
    let best,dist=Infinity
    for(const road of bins.get(bin(x,z))??[]){
      if(road.assigned)continue
      const t=(x-road.x)*road.c+(z-road.z)*road.s
      if(t< -1||t>road.length+1||abs(c*road.c+s*road.s)<.89)continue
      const v=((x-road.x)*road.s-(z-road.z)*road.c)/(c*road.c+s*road.s)
      if(v<1.33||v>road.outer+2.6+(road.apron?.(t)??0)||v>=dist)continue
      let clear=true
      for(let d=.46;d<v-.9;d+=.97)if(data.inside(x-d*s,z+d*c)){clear=false;break}
      if(clear){best=road;dist=v}
    }
    return best&&{id:best.id,depth:dist,half:best.inner}
  }
  for(const f of data.buildings.filter(f=>neighbourhood(f)&&!q.claims(f)).concat(houses)){
    if(f.bot||f.h<2.76||!f.type||f.type>4||!bins.has(bin(f.x,f.z)))continue
    const p=f.pts
    let signed=0
    for(let j=0,i=p.length-2;j<p.length;i=j,j+=2)signed+=p[i]*p[j+1]-p[j]*p[i+1]
    for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
      const a=signed>0?j:i,b=signed>0?i:j
      const dx=p[b]-p[a],dz=p[b+1]-p[a+1],length=hypot(dx,dz)
      if(length<2.15)continue
      const c=dx/length,s=dz/length,n=max(1,round(length/5.65)),width=length/n
      for(let k=0;k<n;k++){
        const x=p[a]+c*width*(k+.5),z=p[a+1]+s*width*(k+.5)
        const hit=sample(x,z,c,s)
        if(!hit)continue
        if(!fronts.has(f))fronts.set(f,[])
        fronts.get(f).push(j)
        const y=q.grade(x-s*.31,z+c*.31)
        // With a front facing north the Beiyuanmen end is on the left.
        const portalEnd=hit.id==='yang'&&abs(x+379.2)<2.75?Math.sign(c):0
        const roof=data.base(f)+f.h-y
        const h=min(roof-.07,portalEnd?2.91:4.28)
        const {id,depth}=hit
        const room=id==='sajin'?2.14:id==='beiyuan'?2.48:id==='lane'?1.32:hit.half
        const free=depth-room-abs(c*s)*.15
        const seed=spotSeed(x*64,z*64)
        const shop={x,y,z,angle:atan2(s,c),w:width/2-.038,h,id,seed,depth,free,portalEnd,
          upper:portalEnd?0:roof,house:spotSeed(p[a]*8,p[a+1]*8)}
        shops.push(shop)
        owners.set(shop,f)
      }
    }
  }
  q.front=(f,end)=>fronts.get(f)?.includes(end)
  trade(shops,owners)
  return shops
}

function trade(shops,owners){
  const {dishes}=titles
  for(const [i,[x,z,,dish]] of titles.nearby.entries()){
    // Several pins mark a dining room, not a door. Project onto a
    // visible shop bay on that same building before trying the pavement.
    let best,dist=Infinity
    for(const s of shops){
      if(s.dish!=null)continue
      const dx=x-s.x,dz=z-s.z,d=hypot(dx,dz)
      if(d>=dist)continue
      if(d>=6.6&&(!contains(owners.get(s),x,z)||
        abs(dx*cos(s.angle)+dz*sin(s.angle))>s.w))continue
      best=s
      dist=d
    }
    if(best){best.dish=dish;best.title=dishes.length+i}
  }
  // The east entrance has a grill on the south and a juice stand on the
  // north. Reserve the products before assigning the other unnamed bays.
  for(const s of shops)if(s.portalEnd&&s.dish==null)s.dish=s.title=s.portalEnd<0?7:11
  const used=new Map(),sight=44
  function reserve(shop){
    const {x,z}=shop
    for(let j=floor((z-sight)/64);j<=floor((z+sight)/64);j++){
      for(let i=floor((x-sight)/64);i<=floor((x+sight)/64);i++){
        const id=key(i,j)
        const row=used.get(id)
        if(row)row.push(shop)
        else used.set(id,[shop])
      }
    }
  }
  for(const shop of shops)if(shop.dish!=null)reserve(shop)
  const crafts=dishes.flatMap((d,i)=>d[3]==='craft'?[i]:[])
  const lane=[...crafts,23,27,29,32]
  for(const s of shops){
    const {seed,id}=s
    if(s.dish==null){
      const passage=id==='lane'&&s.x> -475&&s.z< -247&&s.z> -267
      const range=passage?[0,lane.length]:id==='lane'||id==='huajue'?[24,9]:id==='beiyuan'||id==='yang'?[0,28]:[0,36]
      // A projecting sign remains legible well beyond the shop next
      // door. Include both sides of the street in the sight line.
      const reach=id==='beiyuan'||id==='yang'||id==='sajin'?sight:14
      const spacing=new Map()
      for(const a of used.get(bin(s.x,s.z))??[]){
        const dx=abs(s.x-a.x),dz=abs(s.z-a.z)
        if(dx>=reach||dz>=reach||a.id!==id&&max(dx,dz)>=14)continue
        const d=dx*dx+dz*dz
        const prev=spacing.get(a.dish)
        if(prev==null||prev>d)spacing.set(a.dish,d)
      }
      let best=-1
      for(let i=0;i<range[1];i++){
        const n=range[0]+(seed+i)%range[1]
        const dish=passage?lane[n]:n
        const clear=spacing.get(dish)??Infinity
        if(clear>best){
          best=clear
          s.dish=s.title=dish
          if(clear===Infinity)break
        }
      }
      reserve(s)
    }
    s.kind=dishes[s.dish][3]
    s.work=dishes[s.dish][5]
    s.hours=hoursFor(s)
  }
}

function fixtures(data,q,lanes,sites){
  const keep=(x,z,r)=>approach(x,z,r)||!freeOfWalls(data,x,z,r)||
    q.trees.some(p=>(p.x-x)**2+(p.z-z)**2<(r+.78)**2)
  for(const lane of lanes){
    const {length,offset,id,inner}=lane
    if(id==='lane'||id==='huajue')continue
    const dense=id==='beiyuan',step=dense?11.82:id==='sajin'?17.8:26.5
    for(const side of [-1,1]){
      const phase=side<0?7.4:1.32
      for(let t=ceil((offset-phase)/step)*step+phase-offset;t<length;t+=step){
        const [x,z]=lane.at(t,side*(inner+(dense?.16:id==='yang'?.49:id==='dapi'?2.23:1.14)))
        if(abs(x+379.2)<2.95&&abs(z+414)<6.72)continue
        if(keep(x,z,.98)||data.road(x,z,.6))continue
        const seed=spotSeed(x*16,z*16)
        const tree={x,z,y:q.grade(x,z),h:(dense?13.7:9.1)+(seed%50)*.074,kind:seed%3?'scholar':'plane'}
        q.trees.push(tree)
        q.add('pits',{...tree,angle:atan2(lane.s,lane.c),seed})
      }
    }
  }
  for(const site of sites){
    const {w,free,seed,id,kind,portalEnd}=site
    const frame=face(site,0)
    // Continuous service bays under the arch leave a staff entrance
    // at the Beiyuanmen end and both traffic lanes clear.
    const half=portalEnd?w-.7:min(w-.25,1.37)
    const u=portalEnd?-portalEnd*.45:(seed&1?1:-1)*max(.04,w-1.55)
    const broad=id==='beiyuan'||id==='sajin'
    const d=min(portalEnd?2.12:1.92,free-.1)
    const [x,z]=position(frame,u,d-.45)
    if(d>1.02&&w>1.25&&(seed%9!==0||id==='yang')&&kind!=='house'&&!keep(x,z,.4)&&
        [-half,0,half].every(a=>!keep(...position(frame,u+a,d-.41),.43))){
      site.counter={u,d,half}
      q.block(site,u,d-.42,half,.42,1.03)
      if(d>1.79&&(portalEnd||seed%4!==2||kind==='steam'||kind==='grill')&&kind!=='craft'){
        const [x,z]=position(frame,u,d-1.21)
        q.staff.push({x,y:q.grade(x,z),z,yaw:site.angle+Math.PI,role:'vendor',style:7+(seed>>>6)%2,seed,hours:site.hours})
        q.block(site,u,.62,half,.46,.93)
      }
    }
    const v=min(free-.12,broad?site.depth-3.25:1.28)
    if(broad&&v>.58&&seed%6!==2){
      const a=-w+.19
      const [x,z]=position(frame,a,v)
      if(!keep(x,z,.51)){
        const h=5.57+1.24*(seed%100/100)
        site.post={x,z,y:site.y+h-.15,a,v}
        q.block(site,a,v,.075,.075,h)
      }
    }
    site.shade=min(id==='lane'?.54:1.94,.31+Math.max(0,free*.87),site.counter?1.73:.63+seed%11*.11)
    if(portalEnd&&site.counter)site.shade=d
    if(abs(site.x+360)<4.87&&abs(site.z+346)<3.46)site.shade=min(site.shade,.61)
    site.lintel=max(2.64,min(site.h+.177,3.8+seed%7*.063)-min(1.08,max(.59,w*.315)))
    if(id==='lane')q.block(site,0,.153,w,.153,site.lintel)
    if(site.shade>.32)q.block(site,0,site.shade*.5,w,site.shade*.5,site.lintel+.05,max(2.02,site.lintel-.65))
    q.add('shops',site)
  }
}

export function marketPlan(data,q){
  const roads=oldStreet(data)
  // Carry the paving across the forecourts. The clinic's threshold
  // lies 9.2 metres from the axis.
  const axis=roads.map(f=>['guangji',f.h/2,9.44,f.pts])
  const alleyRoad=piyuanStreet(data)
  const dapi=piyuanStreet(data,streets.dapi)
  const bends=data.ways.find(f=>f.type===18&&f.name===xuexi.street)
  // Begin the apron on the south side of Miaohou Street and keep the
  // two dog-legs. The road survey continues well beyond the last bend.
  const p=bends.pts.slice(0,20)
  p[0]=-1175.445
  p[1]=-412.661
  axis.push(['xuexi',bends.h/2,3.74,p])
  axis.push(['dapi',dapi.h/2,10.22,dapi.pts])
  axis.push(['xiaopi',alleyRoad.h/2,4.01,alleyRoad.pts])
  axis.push(['northCourt',2.88,18.51,[-625.866,-666.63,-513.31,-666.63]])
  axis.push(['northCourt',2.88,18.121,[-783.354,-534.994,-710.579,-534.994]])
  axis.push(['yard',23.983,24.346,[-570.916,-531.809,-488.791,-531.809]])
  const {all,bins,height}=tracks(data,q,axis)
  q.lift=height
  const stores=installRows(data,q,roads)
  northCourt(data,q)
  dapiCourt(data,q)
  residentialYard(data,q)
  const [local,market]=installPiyuan(data,q,alleyRoad,dapi,bends)
  const sites=shops(data,q,bins,alley(data,q))
  fixtures(data,q,all,sites)
  cloths(data,q,all)
  streetlamps(data,q,all)
  curbside(data,q,all)
  wires(q,sites)
  projectingSigns(q,sites)
  const pitches=[...q.tiles.values()].flatMap(tile=>tile.pitches??[])
  browsing(data,q,sites.concat(pitches))
  distribution(data,q,stores)
  loading(q)
  shoppers(data,q,roads,stores)
  shoppers(data,q,[alleyRoad],local,alleyRoad.name)
  shoppers(data,q,[dapi],market,dapi.name)
}

function projectingSigns(q,sites){
  for(const site of sites){
    const {id,w,h,seed,post}=site
    if(!post&&(!['beiyuan','yang','sajin'].includes(id)||seed%3===1||h<=3.35))continue
    const r=(seed>>>9)%100/100
    const kind=board(site.title)
    const broad=kind===0||kind===6||kind===10
    const long=kind===1||kind===3||kind===11
    const x=post?.a??(seed%2?1:-1)*(w-.16)
    const y=post?2.78+.68*r:2.59+.39*r
    const height=long?2.47:broad?2.09:1.77
    const width=long?.93:broad?1.17:1.02
    const l=post?min(post.y-site.y-y-.26,height+.642*r):min(1.65,h-y+.86)
    const a=post?post.v:.21,b=a+(post?width+.295*r:.59+.202*r)
    site.flag={x,y,l,a,b}
    q.block(site,x,(a+b)/2+.08,.075,(b-a)/2+.015,y+l+(kind===1||kind===2||kind===9?.38:.2),y)
  }
}

function wires(q,sites){
  for(const id of ['beiyuan','yang','sajin','huajue']){
    const axis=id==='sajin'||id==='beiyuan'?'z':'x'
    const row=sites.filter(s=>s.id===id).sort((a,b)=>a[axis]-b[axis])
    const end=s=>s.post??{x:s.x,y:s.y+Math.min(s.h+.177,3.8+s.seed%7*.063)+.085,z:s.z}
    const near=(a,b)=>hypot(a.x-b.x,a.z-b.z)
    const previous=[]
    for(const s of row){
      const side=+(s.angle>0&&axis==='z'||abs(s.angle)>1.58&&axis==='x')
      const a=end(s),b=previous[side],opposite=previous[1-side]
      if(b&&near(a,b)<17&&near(a,b)>1)q.add('wires',{a,b,seed:s.seed},a.x,a.z)
      if(opposite&&s.seed%9===0&&near(a,opposite)<17&&min(a.y,opposite.y)-s.y>4.18){
        q.add('wires',{a,b:opposite,seed:s.seed},s.x,s.z)
      }
      previous[side]=a
    }
  }
}

// Temporary food and produce pitches occupy the wider setbacks at
// northern Sajinqiao. Keep service streets and the station end clear.
function curbside(data,q,lanes){
  const clear=(x,z,r)=>!approach(x,z,r)&&freeOfWalls(data,x,z,r)&&clearOfRoads(data,x,z,r)&&
    !q.trees.some(p=>(p.x-x)**2+(p.z-z)**2<(r+.43)**2)
  const goods=[28,18,17,31,9,8,27,2,3,13,35,16,5,14,10,11,1,28,3]
  for(const lane of lanes){
    const {id,length,offset,c,s}=lane
    const market=id==='sajin'&&lane.z< -815
    if(!market&&id!=='beiyuan'&&id!=='yang')continue
    const step=market?4.23:6.7
    for(const side of [-1,1]){
      const phase=side<0?2.48:.64
      for(let i=ceil((offset-phase)/step),t=i*step+phase-offset;t<length;i++,t+=step){
        const seed=spotSeed(i*79,side*27+lane.x)
        const [x,z]=lane.at(t,side*(market?5.88:lane.inner+1.051))
        if(market&&z< -1085||!clear(x,z,1.446))continue
        if(market&&seed%7!==0){
          const [a,b]=lane.at(t,side*6.84)
          const dish=goods[(i+(side>0?9:0))%goods.length]
          const site={id,x:a,z:b,y:q.grade(x,z),angle:atan2(s,c)+(side>0?-Math.PI:0),seed,dish,title:dish,
            kind:titles.dishes[dish][3],w:1.599,counter:{d:2.09,u:0,half:1.257}}
          site.hours=hoursFor(site)
          q.add('pitches',site)
          q.block(site,0,.989,1.252,1.063,.98)
          if(dish===10||!offset&&[5,14,16].includes(dish)){
            const frame=face(site,0)
            site.casters=[]
            for(const u of [-1.128,1.128])for(const v of [1.366,1.972]){
              site.casters.push([u,v,q.grade(...position(frame,u,v))-site.y])
            }
            q.block(site,0,1.034,1.414,1.225,3.087,2.653)
            q.block(site,0,2.044,1.216,.115,2.653,2.241)
          }else q.block(site,0,1.029,1.56,1.27,3.56,2.241)
          q.staff.push({x,y:site.y,z,yaw:site.angle+Math.PI,role:'vendor',style:7+seed%2,seed,hours:site.hours})
        }else if(market||seed%3===2){
          const cab=seed%5<2||id==='beiyuan'&&side>0&&seed%2===0
          const cart={x,z,y:q.grade(x,z),angle:atan2(s,c)+(side>0?0:Math.PI),seed,cab}
          const frame=face(cart,0)
          const contact=(u,v)=>q.grade(...position(frame,u,v))-cart.y
          cart.grade=[contact(-.537,-.452),contact(-.537,.452),contact(1.027,0)]
          q.block(cart,0,0,1.316,.517,1.018)
          q.block(cart,.628,0,.495,cab?.535:.37,cab?1.794:1.389,1.018)
          q.add('carts',cart)
        }
      }
    }
  }
}

function streetlamps(data,q,lanes){
  const labelled=new Set()
  for(const lane of lanes){
    const {id,c,s,inner,length,offset}=lane
    if(id==='lane')continue
    const busy=id==='beiyuan'
    const step=busy?18.77:27.47
    const phase=busy?13.34:7.5
    const first=ceil((offset-phase)/step)
    for(let i=first,t=i*step+phase-offset;t<length;i++,t+=step){
      const side=i%2?1:-1,seed=spotSeed(i*73,lane.z)
      const angle=atan2(s,c)+(side>0?Math.PI:0)
      if(i%3===1){
        const [x,z]=lane.at(t,side*(inner-.697))
        q.add('drains',{x,z,y:q.grade(x,z),angle})
      }
      const [x,z]=lane.at(t,side*(inner+(busy?.312:id==='dapi'?1.83:.97)))
      if(approach(x,z,.51)||!freeOfWalls(data,x,z,.59)||!clearOfRoads(data,x,z,.38))continue
      if(q.trees.some(p=>(x-p.x)**2+(z-p.z)**2<2.66**2))continue
      const label=!labelled.has(id)||seed%6===3
      labelled.add(id)
      const lamp={x,z,y:q.grade(x,z),angle,seed,plate:label?Object.keys(streets).indexOf(id):-1}
      q.add('lamps',lamp)
      q.block(lamp,0,0,.126,.132,5.581)
      q.block(lamp,0,0,.84,.204,5.281,4.379)
    }
  }
}

// Tie cloth over the narrow craft lane only where four masonry fixings
// exist. A gap in the row of houses leaves that stretch open to the sky.
function cloths(data,q,lanes){
  for(const lane of lanes){
    if(lane.id!=='lane'||lane.c>-.91)continue
    const step=6.78
    for(let t=3.72;t<lane.length-1.91;t+=step){
      const [x,z]=lane.at(t,0)
      const seed=spotSeed(x*32,z*32),w=min(2.81,lane.length-t-.16,1.98+.081*(seed%11))
      const y=q.grade(x,z),ties=[]
      for(const u of [-w,w])for(const side of [-1,1]){
        for(let v=1.365;v<2.156;v+=.082){
          const f=data.inside(...lane.at(t+u,v*side))
          if(!f?.type||data.base(f)+f.h<y+3.01)continue
          ties.push(v)
          break
        }
      }
      if(ties.length!==4)continue
      const s={x,y,z,seed,w,ties,angle:atan2(lane.s,lane.c)}
      q.add('cloths',s)
      q.block(s,0,0,w,max(...ties),3.134,2.661)
    }
  }
}
