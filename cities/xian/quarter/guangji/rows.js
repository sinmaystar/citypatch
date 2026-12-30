import {contains,closest} from '../../../../src/engine/survey/data.js'
import {spotSeed} from '../../../../src/engine/sampling.js'
import {face,position} from '../../heritage/layout.js'
import {passageWalls} from '../west/plan.js'
import {apron} from './shoppers.js'
import rows from './rows.json' with {type:'json'}
import text from './inscriptions.json' with {type:'json'}
import trades from './trades.json' with {type:'json'}
import market from '../trades.json' with {type:'json'}

const {min,max,hypot,atan2,abs}=Math
const code=(x,z)=>x+65536*z
const plots=new Map(rows.map(row=>[code(row.west,row.north),row]))
const dishes=new Map(market.dishes.map(([name],i)=>[name,i]))
for(const [name,[,,dish]] of Object.entries(trades.shops)){
  dishes.set(name,dish?dishes.get(dish):dishes.get(trades.grocer))
}

// Each plot is indexed by its original west and north bounds in the
// survey. Corner shops also face the intersecting alleys.
function plot(f){
  if(f.left< -846||f.left> -780||f.top< -820||f.top> -140)return
  return plots.get(code(f.left,f.top))
}
export const houseLot=f=>!!plot(f)

// Way 40541065 is laid in stone and has no painted lane markings.
// Its two parts meet at Xiyangshi. The paved asphalt portal road
// beginning south of the shops is a different way, 259323729.
export function oldStreet(data){
  const roads=[]
  for(const f of data.ways){
    if(f.name!==text.street||f.type!==18||f.pts[1]>=-135)continue
    f.noKerb=true
    roads.push(f)
  }
  return roads
}

// Project along the surveyed lot lines. Allow .8 m outside the lane to
// a walker's centre, .43 m for shoulders and .35 m for the shop sill,
// plus .12 m at bends. Leave the original rear walls and alleys alone.
function street(axis,z){
  const p=axis.pts
  for(let i=2;i<p.length;i+=2){
    if(p[i+1]<z&&i+2<p.length)continue
    return p[i-2]+(p[i]-p[i-2])*(z-p[i-1])/(p[i+1]-p[i-1])
  }
}

function frontage(f,axis){
  const pts=Array.from(f.pts)
  const side=Math.sign(f.x-street(axis,f.z))
  for(let i=0;i<pts.length;i+=2){
    const x=street(axis,pts[i+1])
    if(side*(pts[i]-x)<axis.h/2+1.7)pts[i]=x+side*(axis.h/2+1.7)
  }
  // Three doglegs are wholly within the setback. Delete both vertices
  // of the return so the clipped wall has a single continuous face.
  if(f.left===-803&&f.top===-447.375||f.left===-812.125&&f.top===-682.75)pts.splice(4,4)
  if(f.left===-810.875&&f.top===-503.25)pts.splice(10,4)
  // On the hardware shop's return, leave room to turn east on foot.
  if(f.left===-798.125&&f.top===-703.5){
    pts[1]=-696.73
    pts[3]=-696.55
  }
  return pts
}

// At a narrow front the serving cabinet straddles the sill. Cut
// precisely that width from the room wall, leaving a permanent barrier
// below the opening. Staff work behind it, off the public pavement.
function serving(q,home,edge,offset,s){
  const half=min(1.28,s.w-.69),d=.273
  const u=(s.seed%2?1:-1)*min(.84,(s.w-half)*.685)
  const aperture=home.openings[edge]??=[]
  s.seats=s.w>3.1&&['steam','soup','noodle'].includes(s.kind)&&
    contains(home,...position(face(s,0),-Math.sign(u)*s.w,-2.712))
  const left=s.seats&&u>0?-s.w:u-half
  const right=s.seats&&u<0?s.w:u+half
  aperture.push([offset+left,offset+right])
  s.counter={u,d,half}
  s.kitchen=true
  const [x,z]=position(face(s,0),u,d-1.264)
  q.staff.push({x,z,y:s.y,yaw:s.angle+Math.PI,role:'vendor',style:7+s.seed%2,seed:s.seed})
}

export function shopFrontage(data,q,axis,home,i,names,road=text.street){
  const {pts}=home
  const j=(i||pts.length)-2
  const dx=pts[i]-pts[j],dz=pts[i+1]-pts[j+1],angle=atan2(dz,dx)
  const span=hypot(dx,dz)/names.length,w=span/2-.047
  const transverse=road!==text.street
  const depth=k=>transverse?Math.sqrt(closest(axis,pts[k],pts[k+1]).d2):abs(pts[k]-street(axis,pts[k+1]))
  const clear=min(depth(i),depth(j))-axis.h/2
  const corner=transverse?abs(dx)<abs(dz):abs(dx)>abs(dz)
  for(const [index,name] of names.entries()){
    const t=(index+.5)/names.length,x=pts[j]+dx*t,z=pts[j+1]+dz*t
    const y=q.grade(x-Math.sin(angle)*.31,z+Math.cos(angle)*.31)
    const seed=spotSeed(x*8,z*8),h=home.y+home.shopHeight-y
    const dish=dishes.get(name)
    if(name===trades.entrance){
      const door={x,z,y,angle,w,seed:seed-seed%4+1}
      home.returns.push(door)
      q.block(door,0,.105,w,.105,2.6)
      continue
    }
    const [,,,kind,,work]=market.dishes[dish]
    const lintel=max(2.689,h-min(.978,max(.749,w*.46)))
    const dealer=trades.shops[name]&&!trades.shops[name][2]
    const serves=Array.isArray(home.serve)?home.serve.includes(name):home.serve===name
    const window=serves?undefined:trades.windows[name]
    const shade=corner?.644:dealer||seed%11===4?.311:min(clear-.316,.816+.139*(seed%9))
    const s={x,y,z,angle,w,h,seed,kind,dish,work,name,title:dish,shade,lintel,
      id:'guangji',street:road,upper:home.floors>1,corner,window,service:name===trades.repair}
    if(serves)serving(q,home,i/2,(t-.5)*span*names.length,s)
    else apron(data,q,s,clear)
    q.block(s,0,.174,w,.174,lintel)
    if(s.shade>.32)q.block(s,0,s.shade/2,w,s.shade/2,lintel+.04,lintel-.613)
    q.block(s,0,.236,w,.249,h+.08,lintel)
    home.stores.push(s)
    q.add('shops',s)
  }
}

export function installRows(data,q,roads){
  const homes=[]
  for(const f of data.buildings){
    const row=plot(f)
    if(!row)continue
    const {x,z}=f,axis=roads.find(a=>a.top<z&&a.bottom>z)
    const pts=frontage(f,axis)
    const seed=spotSeed(x*8,z*8),shopHeight=3.508+seed%8*.057
    const h=shopHeight+(row.floors-1)*(2.821+seed%9*.038)+.42
    const y=data.land(x,z)+.082
    const home={...row,x,z,y,angle:0,pts,h,seed,shopHeight,stores:[],openings:{}}
    data.obstacle(pts,y,h)
    q.add('rows',home)
    homes.push({axis,home})
  }
  // Survey the side elevations only after all the party walls exist.
  for(const {axis,home} of homes){
    passageWalls(data,axis,home)
    for(const [edge,names] of Object.entries(home.shops))shopFrontage(data,q,axis,home,2*edge,names)
  }
  return homes.flatMap(({home})=>home.stores)
}
