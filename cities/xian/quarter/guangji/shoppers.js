import {clearOfRoads,freeOfWalls} from '../../streets/verge.js'
import {face,position} from '../../heritage/layout.js'
import {browsing} from '../customers.js'
import text from './inscriptions.json' with {type:'json'}
import trades from '../trades.json' with {type:'json'}

const {min,max,hypot,abs,ceil}=Math

// A seller, an 84 cm serving table and the existing door sill need at
// least two metres of apron. A shallower table is served from the window.
function table(q,shop,reach){
  const {seed,w}=shop
  const d=min(2.19,reach-.054),half=min(w-.472,1.194)
  const u=(seed%2?-1:1)*min(.596,(w-half)*.777)
  shop.shade=d+.053
  shop.counter={u,d,half}
  q.block(shop,u,d-.422,half,.426,1.023)
  if(d<2)return
  const [x,z]=position(face(shop,0),u,d-1.264)
  q.staff.push({x,z,y:q.grade(x,z),yaw:shop.angle+Math.PI,role:'vendor',style:7+seed%2,seed})
}

// Walk the front of each row, interrupting each run at a crossing,
// loading bay or stand. Check the same margin when a shopper sidesteps.
export function shoppers(data,q,roads,stores,street=text.street){
  const trees=q.trees.filter(t=>t.x> -815&&t.x< -416&&t.z< -130&&t.z> -820)
  const canStand=(x,z,r)=>clearOfRoads(data,x,z,r+.269)&&
    !trees.some(t=>abs(t.z-z)<2&&(x-t.x)**2+(z-t.z)**2<(r+.594)**2)
  const height=(x,z)=>data.surface(x,z,data.land(x,z)+.279)
  const open=trades.opening,close=trades.closing
  const east=street!==text.street
  const spacing=street===trades.streets.dapi?7.036:15.1
  const service=stores.filter(s=>s.counter)
  // Some consecutive counters are on opposite sides of the carriageway.
  // Only pair those on the same pavement.
  const first=q.paths.length
  for(const side of [-1,1]){
    const suitable=service.filter(s=>{
      if(s.corner||(east?Math.cos(s.angle):s.angle)*side<=0)return false
      return canStand(...position(face(s,0),s.counter.u,s.counter.d+.577),.407)
    })
    browsing(data,q,suitable,height,street,.577)
  }
  for(let i=first;i<q.paths.length;i++)q.paths[i].canStand=canStand
  function walk(a,b,spacing,waiting){
    const dx=b[0]-a[0],dz=b[1]-a[1],steps=ceil(hypot(dx,dz)/.34)
    let from,to
    function finish(){
      if(!from||!to||hypot(to[0]-from[0],to[1]-from[1])<6.1)return
      q.paths.push({from,to,spacing,waiting,canStand,height,kind:'market',street,open,close})
    }
    for(let i=0;i<=steps;i++){
      const x=a[0]+dx*i/steps,z=a[1]+dz*i/steps
      if(!canStand(x,z,.437)||data.push({x,z},q.grade(x,z),.446,1.86,.18)){
        finish()
        from=to=null
        continue
      }
      from??=[x,z]
      to=[x,z]
    }
    finish()
  }
  for(const f of roads){
    const p=f.pts
    for(const side of [-1,1]){
      const d=(f.h/2+.796)*side
      const path=i=>east?[p[i],p[i+1]+d]:[p[i]+d,p[i+1]]
      for(let i=2;i<p.length;i+=2){
        walk(path(i-2),path(i),east?spacing:p[i+1]< -600?9.3:5.97)
      }
    }
  }
  for(const s of service){
    if(!s.kitchen||s.w<3.12)continue
    const point=u=>position(face(s,0),u,s.counter.d+.629)
    const half=min(s.w,3.473),u=max(-s.w+half,min(s.counter.u,s.w-half))
    walk(point(u-half),point(u+half),1.889,s.angle)
  }
}

// Only a few of the deeper setbacks support standing tables. Check the
// full width of a table against all three directions at each corner.
export function apron(data,q,s,clear){
  if(s.counter||s.corner||s.w<1.677||s.kind==='house'||s.kind==='craft')return
  const {seed,w}=s
  const reach=min(clear-1.372,2.244)
  if(reach<1.274||seed%3===1)return
  const frame=face(s,0)
  for(const u of [-w+.13,0,w-.13]){
    if(!clearOfRoads(data,...position(frame,u,reach),1.237))return
    if(!freeOfWalls(data,...position(frame,u,reach-.42),.397))return
  }
  table(q,s,reach)
}
