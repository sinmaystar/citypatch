import {closest} from '../../../src/engine/survey/data.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {face,position} from '../heritage/layout.js'
import {shopFrontage} from './guangji/rows.js'
import {passageWalls} from './west/plan.js'
import shops from './dapi/rows.json' with {type:'json'}
import rows from './xiaopi/rows.json' with {type:'json'}
import names from './xiaopi/names.json' with {type:'json'}

const {sign,min,abs,hypot,atan2}=Math
const code=(x,z)=>x+65536*z
const lots=new Map([...rows,...shops].map(row=>[code(row.west,row.north),row]))
const marketPlots=new Set(shops)
// On the north side of Dapiyuan the Shijia steamers stand in a
// shallow projection. After the setback it is only 18 cm deep.
// Keep the counter on the front of the shop proper.
const porches=new Set(shops.filter(row=>row.porch).map(row=>code(...row.porch)))

function plot(f){
  if(f.left< -800||f.left> -426||f.top< -731||f.top> -535)return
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
  const limit=axis.name===names.street?3.344:4.902
  const pts=Array.from(f.pts)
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
    const s={x,y,z,angle,entry:k?'grille':entry,w,h,seed,street}
    q.block(s,0,.127,w,.127,h)
    q.block(s,0,.296,w,.29,h,2.276)
    if(s.entry==='court'||s.entry==='red'){
      s.recess=min(w-.134,s.entry==='court'?1.47:1.02)
      const mid=length*((k+.5)/n-.5)
      const cuts=home.openings[edge]??=[]
      cuts.push([mid-s.recess,mid+s.recess])
    }
    if(w>1.57&&(seed%5===2||s.entry==='fold'&&seed%2===1)){
      const width=min(1.451,w-.245)
      s.rail={width,y:h+2.083}
      q.block(s,0,.866,width,.178,h+2.146,h+.943)
    }
    home.stores.push(s)
  }
}

// Service cables stay close to the party wall, with a porcelain
// terminal above the doorway. Break the run at open side alleys.
function power(q,sites){
  for(const side of [-1,1]){
    const row=sites.filter(s=>sign(Math.cos(s.angle))===side).sort((a,b)=>a.x-b.x)
    let previous
    for(const s of row){
      const u=(s.seed%2?1:-1)*(s.w-.161)
      const [x,z]=position(face(s,0),u,.739)
      const y=s.y+min(5.042,s.h+1.427)
      const next={x,z,y}
      if(previous&&x-previous.x>1.7&&x-previous.x<13.8&&abs(z-previous.z)<1.26){
        q.add('wires',{a:previous,b:next,seed:s.seed,strands:2},previous.x,previous.z)
      }
      s.insulator={u,y:y-s.y}
      previous=next
    }
  }
}

export function installPiyuan(data,q,alley,market){
  const homes=[]
  for(const f of data.buildings){
    const row=plot(f)
    if(!row)continue
    const axis=marketPlots.has(row)?market:alley
    const {x,z}=f,pts=frontage(axis,f,row)
    const seed=spotSeed(x*8,z*8),shopHeight=3.5+seed%8*.045
    const y=data.land(x,z)+(axis===alley?.091:.117),h=shopHeight+(row.floors-1)*(2.79+seed%11*.045)+.39
    const shops={[row.edge]:row.shops??[]}
    const home={...row,x,y,z,h,seed,shopHeight,pts,angle:0,stores:[],openings:{},shops}
    data.obstacle(pts,y,h)
    q.add('rows',home)
    homes.push({axis,home})
  }
  for(const {axis,home} of homes){
    passageWalls(data,axis,home)
    if(home.entry)residence(q,home,home.entry,home.edge,axis.name)
    else shopFrontage(data,q,axis,home,2*home.edge,home.shops[home.edge],axis.name)
    if(home.number)home.stores[0].number=home.number
  }
  return [alley,market].map(road=>{
    const stores=homes.filter(h=>h.axis===road).flatMap(h=>h.home.stores)
    power(q,stores)
    return stores
  })
}
