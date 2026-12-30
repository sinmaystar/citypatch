import {closest} from '../../../src/engine/survey/data.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {face,position} from '../heritage/layout.js'
import {shopFrontage} from './guangji/rows.js'
import {passageWalls} from './west/plan.js'
import xuexi from './xuexi.json' with {type:'json'}
import shops from './dapi/rows.json' with {type:'json'}
import rows from './xiaopi/rows.json' with {type:'json'}
import names from './xiaopi/names.json' with {type:'json'}

const {sign,min,abs,hypot,atan2}=Math
const code=(x,z)=>x+65536*z
const lots=new Map([...rows,...shops,...xuexi.plots].map(row=>[code(row.west,row.north),row]))
const marketPlots=new Set(shops)
// On the north side of Dapiyuan the Shijia steamers stand in a
// shallow projection. After the setback it is only 18 cm deep.
// Keep the counter on the front of the shop proper.
const porches=new Set(shops.filter(row=>row.porch).map(row=>code(...row.porch)))

function plot(f){
  const bends=f.left>=-1216&&f.left<=-1164&&f.top>=-411&&f.top<=-304
  if(!bends&&(f.left< -800||f.left> -426||f.top< -731||f.top> -535))return
  return lots.get(code(f.left,f.top))
}

export const piyuanLot=f=>!!plot(f)||porches.has(code(f.left,f.top))
export function piyuanStreet(data,street=names.street){
  const axis=data.ways.find(f=>f.type===18&&f.name===street)
  axis.noKerb=true
  return axis
}

// Clip only the street wall. Leave room either side of each traffic
// lane for .80 m to the walking line, .44 m for shoulders and the sill.
// Two service roads turn north and one turns south at offset junctions.
function frontage(axis,f,row){
  const pts=Array.from(f.pts)
  // Xiaoxuexi changes direction six times in 40 metres. The inside
  // corners face more than one leg. Recess only the surveyed vertices
  // at those turns, without shifting the lane or closing a side alley.
  if(axis.name===xuexi.street){
    for(const [k,x,z] of row.corners??[]){
      pts[2*k]=x
      pts[2*k+1]=z
    }
    return pts
  }
  const limit=axis.name===names.street?3.344:4.902
  const direction=sign(f.z-closest(axis,f.x,f.z).z)
  for(let i=0;i<pts.length;i+=2){
    if(row.eastOfLane!=null&&pts[i]<row.eastOfLane)pts[i]=row.eastOfLane
    if(row.westOfLane!=null&&pts[i]>row.westOfLane)pts[i]=row.westOfLane
    const z=closest(axis,pts[i],pts[i+1]).z
    if((pts[i+1]-z)*direction<limit)pts[i+1]=z+direction*limit
  }
  return pts
}

// Domestic entrances vary from single doors to multi-bay terraces.
// Narrow plots still have one clear doorway, off the walking strip.
function residence(q,home,entry,edge,street){
  const {pts}=home,i=2*edge,j=(i||pts.length)-2
  const dx=pts[i]-pts[j],dz=pts[i+1]-pts[j+1]
  const length=hypot(dx,dz),angle=atan2(dz,dx)
  const n=Math.max(1,Math.round(length/6.7))
  for(let k=0;k<n;k++){
    const w=length/(2*n)-.043
    const x=pts[j]+dx*(k+.5)/n,z=pts[j+1]+dz*(k+.5)/n
    const y=q.grade(x,z),seed=spotSeed(x*8,z*8)
    const h=home.y+home.shopHeight-y
    const s={x,y,z,angle,entry:k?'grille':entry,w,h,seed,street,upper:home.floors>1}
    // Beside the high red gate, above the bars of the brick house.
    if(home.plate===edge)s.streetPlate=entry==='court'?{x:.838-w,y:2.28}:{x:-.912,y:2.846}
    q.block(s,0,.127,w,.127,h)
    q.block(s,0,.296,w,.29,h,2.276)
    if(s.entry==='court'||s.entry==='red'){
      s.recess=min(w-.134,s.entry==='court'?1.47:1.02)
      const mid=length*((k+.5)/n-.5)
      const cuts=home.openings[edge]??=[]
      cuts.push([mid-s.recess,mid+s.recess])
    }
    if(home.floors>1&&w>1.57&&(seed%5===2||s.entry==='fold'&&seed%2===1)){
      const width=min(1.451,w-.245)
      s.rail={width,y:h+2.083}
      q.block(s,0,.866,width,.178,h+2.146,h+.943)
    }
    home.stores.push(s)
  }
}

// Service cables stay close to the party wall, with a porcelain
// terminal above the doorway. Break the run at open side alleys.
function power(q,sites,bends=false){
  const along=bends?'z':'x',across=bends?'x':'z'
  const direction=bends?Math.sin:Math.cos
  for(const side of [-1,1]){
    const row=sites.filter(s=>sign(direction(s.angle))===side).sort((a,b)=>a[along]-b[along])
    let previous
    for(const s of row){
      if(bends&&abs(direction(s.angle))<.963)continue
      const u=(s.seed%2?1:-1)*(s.w-.161)
      const [x,z]=position(face(s,0),u,.739)
      const y=s.y+min(5.042,s.h+1.427)
      const next={x,z,y}
      const span=previous&&next[along]-previous[along]
      if(span>1.7&&span<13.8&&abs(next[across]-previous[across])<1.26){
        q.add('wires',{a:previous,b:next,seed:s.seed,strands:2},previous.x,previous.z)
      }
      s.insulator={u,y:y-s.y}
      previous=next
    }
  }
}

// The long legs of Xiaoxuexi have a walking strip outside the
// 3.99 m carriageway. End the paths before the crossing at each turn.
function footways(data,q,axis){
  const {pts:p,name:street}=axis
  const height=(x,z)=>data.surface(x,z,data.land(x,z)+.23)
  const canStand=(x,z,r)=>!closest(axis,x,z,(axis.h/2+r+.036)**2)
  for(const [leg,start,stop] of [[1,6.38,4.43],[5,4.18,1.67],[7,1.58,4.12],[9,4.23,1.52]]){
    const i=2*leg,x=p[i-2],z=p[i-1]
    const dx=p[i]-x,dz=p[i+1]-z,len=hypot(dx,dz)
    for(const side of [-1,1]){
      // Run the centre of the path 44 cm beyond the lane edge.
      const d=side*2.438
      const point=t=>[x+(dx*t-d*dz)/len,z+(dz*t+d*dx)/len]
      q.paths.push({from:point(start),to:point(len-stop),height,canStand,street,
        kind:'street',open:6.81,close:21.61,spacing:16.8})
    }
  }
}

export function installPiyuan(data,q,alley,market,bends){
  const homes=[]
  for(const f of data.buildings){
    const row=plot(f)
    if(!row)continue
    const axis=row.fronts?bends:marketPlots.has(row)?market:alley
    const {x,z}=f,pts=frontage(axis,f,row)
    const seed=spotSeed(x*8,z*8),shopHeight=3.5+seed%8*.045
    const y=data.land(x,z)+(axis===alley?.091:.117),h=shopHeight+(row.floors-1)*(2.79+seed%11*.045)+.39
    const shops=row.fronts??{[row.edge]:row.entry??row.shops}
    const home={...row,x,y,z,h,seed,shopHeight,pts,angle:0,stores:[],openings:{},shops}
    data.obstacle(pts,y,h)
    q.add('rows',home)
    homes.push({axis,home})
  }
  for(const {axis,home} of homes){
    passageWalls(data,axis,home)
    for(const [edge,front] of Object.entries(home.shops)){
      if(typeof front==='string')residence(q,home,front,+edge,axis.name)
      else shopFrontage(data,q,axis,home,2*edge,front,axis.name)
    }
    if(home.number)home.stores[0].number=home.number
  }
  const houses=homes.filter(h=>h.axis===bends)
  power(q,houses.flatMap(h=>h.home.stores),true)
  footways(data,q,bends)
  return [alley,market].map(road=>{
    const stores=homes.filter(h=>h.axis===road).flatMap(h=>h.home.stores)
    power(q,stores)
    return stores
  })
}
