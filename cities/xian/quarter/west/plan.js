import {spotSeed} from '../../../../src/engine/sampling.js'
import {contains,closest} from '../../../../src/engine/survey/data.js'
import {face,position} from '../../heritage/layout.js'
import {freeOfWalls} from '../../streets/verge.js'
import {errands} from './errands.js'
import trades from '../trades.json' with {type:'json'}
import lots from './lots.json' with {type:'json'}
import signs from './signs.json' with {type:'json'}

const {min,max,hypot,atan2}=Math
// Rings are indexed by their north and west bounds in the survey's
// 1/8 m units. The two apartment ranges face north across West Street.
const code=(x,z)=>x+65536*z
const plans=new Map(lots.map(lot=>[code(lot.west,lot.north),lot]))
plans.set(code(-1755.125,33.75),{row:'east',h:33.38})
plans.set(code(-1932.625,42),{row:'west',h:29.7})

const inBounds=f=>f.left>=-1933&&f.left<=-1377&&f.top<=43&&f.top>=-407
function plan(f){
  if(!inBounds(f))return
  return plans.get(code(f.left,f.top))
}
// Regional supplement over Qiaozikou metro. None of these six unnamed
// outlines stands above the carriageways in the 2023 street photo. Leave
// both road vectors and the separately surveyed station entrances intact.
const roadSites=new Set([
  code(-1719.25,-5.75),code(-1697.75,-9.375),code(-1705.375,-4.875),
  code(-1705.125,10.375),code(-1640.125,9.75),code(-1695,9.875)
])
export function claimsWest(f){
  if(!inBounds(f))return false
  const id=code(f.left,f.top)
  return plans.has(id)||!f.name&&roadSites.has(id)
}

const menus=new Map(trades.dishes.map(([name],i)=>[name,i]))
for(const [name,dish] of Object.entries(signs.counters))menus.set(name,menus.get(dish))

// From the road centre allow 4.27 m to a walker's centre, .45 m
// shoulder clearance and .334 m of threshold, plus a margin on bends.
const setback=5.08
function marketRing(road,f){
  // Narrow parcels sometimes encroach on the two traffic lanes. Inset
  // just the exposed edge. Keep the rear walls and passages in place.
  const pts=Array.from(f.pts)
  // At the noodle shop a 1.375 m return runs entirely into the
  // setback. End the frontage at its inside corner before clipping to
  // avoid a zero-length edge followed by a doubled-back wall.
  if(f.left===-1397.75&&f.top===-325.25)pts.splice(5,5,pts[9])
  for(let i=0;i<pts.length;i+=2){
    const p=closest(road,pts[i],pts[i+1],setback**2)
    if(!p)continue
    const dir=Math.sign(pts[i]-p.x)
    pts[i]=p.x+dir*setback
  }
  return pts
}

// A party wall has no openings. Stop following a visible side elevation
// once it recedes behind the next row of houses.
export function passageWalls(data,road,home){
  const p=home.pts
  const faces=home.returns=[]
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if(home.shops[i/2])continue
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1]
    const length=hypot(dx,dz)
    if(Math.abs(dx)<2.42||Math.abs(dx)<length*.73)continue
    const n=max(1,Math.round(length/3.8))
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,x=p[j]+dx*t,z=p[j+1]+dz*t
      if(!closest(road,x,z,14.4**2))continue
      if(!freeOfWalls(data,x-dz/length,z+dx/length,.64))continue
      const y=data.land(x,z)+.063,angle=atan2(dz,dx)
      const site={x,z,y,angle,w:length/(2*n),seed:spotSeed(x*8,z*8)}
      faces.push(site)
    }
  }
}

function frontage(data,q,road,home,edge,names){
  const {pts}=home
  const b=edge*2,a=(b||pts.length)-2
  const dx=pts[b]-pts[a],dz=pts[b+1]-pts[a+1]
  const angle=atan2(dz,dx),length=hypot(dx,dz)
  const span=length/names.length
  const depth=home.bay?.depth??0,w=(home.bay?.width??span)*.5-.044
  const gap=home.bay?span-home.bay.width:0
  const endClear=i=>Math.sqrt(closest(road,pts[i],pts[i+1]).d2)
  const clear=min(endClear(a),endClear(b))
  // Keep a .53 m ordering distance in front of the 4.27 m footpath.
  const reach=min(2.13,clear-depth-4.81)
  for(const [j,name] of names.entries()){
    const t=(j+.5)/names.length
    const x=pts[a]+t*dx-(dx*gap*.5+dz*depth)/length
    const z=pts[a+1]+t*dz+(dx*depth-dz*gap*.5)/length
    const seed=spotSeed(x*8,z*8),dish=menus.get(name)
    const kind=trades.dishes[dish][3],work=trades.dishes[dish][5]
    const y=data.grade(x,z)+.091
    const h=home.y+home.shopHeight-y
    const lintel=max(2.716,h-min(.97,max(.773,w*.47)))
    const extension=home.marquee?(j===0?1.75:1.098):.89+.136*(seed%9)
    const shade=min(clear-depth-3.82,extension)
    const s={x,y,z,w,h,angle,seed,name,dish,kind,work,title:dish,lintel,shade,id:'damai'}
    if(home.bay){
      s.bay={depth,gap}
      q.block(s,0,-depth*.5,w,depth*.5,home.y+home.h-y)
      q.block(s,w+gap*.5,.081-depth,gap*.5,.096,h)
    }
    if(j===home.pole)s.terminal=true
    if(signs.service.includes(name))s.service=true
    const frame=face(s,0)
    q.block(s,0,.167,w,.167,lintel)
    const food=kind!=='house'&&kind!=='craft'
    // A shallow display case can sit directly at the threshold. Only
    // the deeper serving tables leave a working aisle for a vendor.
    if(food&&reach>=1.23&&w>1.29&&(s.z< -258||seed%3!==1)){
      const half=min(w-.38,1.21),d=reach
      // The cake stall and the juice stall share a narrow party wall.
      // Centre the former so both counter corners clear one another.
      const u=s.terminal?0:(w-half-.09)*(seed%2?.86:-.86)
      const free=a=>freeOfWalls(data,...position(frame,u+a,d-.43),.415)
      if(free(-half)&&free(0)&&free(half)){
        s.counter={u,d,half}
        q.block(s,u,d-.42,half,.42,1.01)
        if(home.marquee){
          s.marquee=true
          s.juice=kind==='juice'
          s.blindTop=h+(s.juice?.694:.204)
          if(s.juice)s.shade=d+.123
          q.block(s,u,d-.264,half,.178,lintel-.421,lintel-1.182)
        }
        if(d>1.85){
          const [x,z]=position(frame,u,d-1.241)
          q.staff.push({x,z,y,yaw:angle+Math.PI,role:'vendor',seed,style:7+seed%2})
        }
      }
    }
    q.add('shops',s)
    home.stores.push(s)
  }
}

// References show four offset residential ranges set back from a
// continuous podium. Return the shops into both corners at the lane.
function podium(data,q,home){
  const east=home.row==='east'
  const l=east?-1755.125:-1932.625,r=east?-1642.75:-1777.45
  const z=east?24.77:33.21,run=east?1.45:-2.25
  const h=east?17.93:13.37
  const pts=[r,z+run,l,z,l,z+21,r,z+21+run]
  data.obstacle(pts,home.y,h)
  const line={x:(l+r)/2,z:z+run/2,y:home.y,angle:atan2(-run,l-r)}
  const length=hypot(r-l,run)
  q.block(line,0,.243,length*.5,.255,4.21,-1)
  const names=signs[home.row]
  const bases=names.map((name,i)=>{
    const t=(i+.5)/names.length
    if(name===signs.hotel)q.block(line,(t-.5)*length,.922,length/(2*names.length),.941,4.48,3.64)
    return data.grade(r+(l-r)*t,z+run*(1-t))+.08-home.y
  })
  home.podium={pts,h,names,bases}

  // The two shorter projecting corners of the western block carry
  // a cream penthouse with overhanging eaves on all four sides.
  if(east)return
  home.corners=[]
  const p=home.pts
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1]
    if(dx>=-10||dx< -24||p[i+1]>45)continue
    const depth=16.8/hypot(dx,dz)
    const pts=[p[j],p[j+1],p[i],p[i+1],p[i]+dz*depth,p[i+1]-dx*depth,
      p[j]+dz*depth,p[j+1]-dx*depth]
    const h=home.h+2.82
    data.obstacle(pts,home.y,h,home.h)
    home.corners.push({pts,h})
  }
}

// A glass screen on a jointed stone plinth is visible on the north
// pavement. Its position and the louvres inside are estimates.
function enclosure(data,q){
  const x=-1694.1,z=-23.319
  const site={x,z,y:data.land(x,z),w:4.71,d:1.376,angle:-.021}
  q.block(site,0,0,site.w,site.d,2.634,-.215)
  q.add('enclosure',site)
  for(const [x,z] of [[-1676.5,-24.257],[-1726.38,-20.35]]){
    q.add('drains',{x,z,y:data.land(x,z),angle:site.angle,paved:true})
  }
}

function poles(data,q,homes,road){
  const posts=[]
  for(const side of [-1,1]){
    let previous
    const stores=homes.flatMap(h=>h.stores).filter(s=>s.angle*side>0).sort((a,b)=>a.z-b.z)
    for(const s of stores){
      if(!s.terminal&&previous&&s.z-previous.z<19)continue
      const edge=s.counter?.u<0?1:-1
      const u=edge*(s.w-(s.terminal?.814:.145))
      // Keep the streetlamp behind the serving table when the counter
      // moves back. Its 84 cm depth and the pole foot both need room.
      const v=s.terminal&&s.counter?s.counter.d-1.045:s.shade-.2
      if(v<.79)continue
      const [x,z]=position(face(s,0),u,v)
      if(closest(road,x,z,4.82**2)||!freeOfWalls(data,x,z,.185))continue
      const y=s.y+7.94+s.seed%5*.1
      const post=s.post={x,y,z,u,v,angle:s.angle}
      q.block(s,u,v,.145,.145,y-s.y)
      if(previous&&z-previous.z<42)post.previous=previous
      posts.push(post)
      previous=post
    }
  }
  for(const a of posts){
    if(a.angle<0)continue
    const b=posts.find(b=>b.angle<0&&b.z>a.z+12&&b.z<a.z+31)
    if(b)a.across=b
  }
}

export function installWest(data,q){
  const road=data.ways.find(f=>f.name===signs.street)
  const homes=[]
  for(const f of data.buildings){
    const lot=plan(f)
    if(!lot)continue
    const {x,z}=f,seed=spotSeed(x*8,z*8)
    const pts=lot.row?f.pts:marketRing(road,f)
    const shopHeight=3.48+seed%7*.061
    const h=lot.h??shopHeight+(lot.floors-1)*(2.846+seed%8*.041)+.42
    const y=data.land(x,z)+.082
    const home={...lot,x,z,y,angle:0,pts,h,seed,shopHeight,stores:[]}
    data.obstacle(pts,y,h)
    if(lot.row)podium(data,q,home)
    homes.push(home)
    q.add('west',home)
  }
  for(const home of homes){
    if(home.row)continue
    passageWalls(data,road,home)
    for(const [edge,names] of Object.entries(home.shops))frontage(data,q,road,home,+edge,names)
  }
  enclosure(data,q)
  poles(data,q,homes,road)
  errands(data,q,road,homes.flatMap(h=>h.stores))
  for(const home of homes)for(const s of home.stores){
    const top=s.blindTop??s.h+.028
    q.block(s,0,s.shade*.5,s.w,s.shade*.5,top,s.lintel-(s.counter?.695:.58))
  }
  return (x,z,r=0)=>{
    if(x< -1940-r||x> -1356+r||z< -412-r||z>85+r)return false
    if(x> -1702-r&&x< -1685+r&&z> -29-r&&z< -18+r)return true
    if(x> -1838-r&&x< -1783+r&&z> -11-r&&z<9+r)return true
    if(x> -1742-r&&x< -1638+r&&z> -22-r&&z<18+r)return true
    if(z<0)return !!closest(road,x,z,(r+12)**2)
    for(const home of homes){
      const p=home.podium
      if(p&&(contains(p,x,z)||closest(p,x,z,(r+1.86)**2,true)))return true
    }
    return false
  }
}
