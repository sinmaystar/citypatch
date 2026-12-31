import {incenseStand,visitors} from './axis.js'
import {crossings} from './crossings.js'
import {pools} from './water.js'
import {plantCourts} from './groves.js'
import {surfaces,walls,reliefWall,inCourt,inPool} from '../geo/precinct.js'

const {atan2,max,hypot,ceil}=Math

function wall(data,put,x,z,u,v,h,carved){
  const len=hypot(u-x,v-z)
  if(len<.08)return
  const n=carved&&len>100?17:ceil(len/6.5)
  for(let j=0;j<n;j++){
    const l=x+(u-x)*j/n,r=x+(u-x)*(j+1)/n
    const a=z+(v-z)*j/n,b=z+(v-z)*(j+1)/n
    const sx=(l+r)/2,sz=(a+b)/2
    const y=data.land(sx,sz)
    const dx=(v-z)/len*.24,dz=(x-u)/len*.24
    const edge=data.obstacle([l+dx,a+dz,r+dx,b+dz,r-dx,b-dz,l-dx,a-dz],y,h)
    edge.roofY=(x,z)=>data.land(x,z)+h
    const panel=carved?n>1?n-1-j:(x>1512?17:18):null
    put(sx,sz,'enclosure',{x:sx,z:sz,angle:atan2(v-z,u-x),panel,w:len/n*.5,d:.24,h,y,
      a:data.land(l,a)-y,b:data.land(r,b)-y,west:j===0,east:j+1===n})
  }
}

function walks(data,top){
  const paved=new Set()
  for(const f of data.ways){
    if(f.type<18||f.type>20||f.flags&3)continue
    if(f.left<1430||f.right>1599||f.top<4448||f.bottom>4886)continue
    if(!inCourt(f.pts[0],f.pts[1])||!inCourt(f.pts.at(-2),f.pts.at(-1)))continue
    paved.add(f)
    // A survey centreline has a default 75 cm clearance over water.
    // These footways already have a measured deck polygon.
    if(f.type===20)f.civicY=top
  }
  return paved
}

// The regional water grid is four metres across. A path across the
// narrow south basin requires the original OSM polygons between samples.
export function precinct(data){
  const tiles=new Map()
  const put=(x,z,kind,item)=>{
    const id=data.tile(x,z).id
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push({kind,item})
  }
  for(const f of surfaces)put((f.left+f.right)/2,(f.top+f.bottom)/2,'plot',f)
  for(const line of walls){
    const carved=line===reliefWall
    const height=carved?3.6:line[1]<4449?3.31:line[1]>4759&&line.length<=6?2.77:3.04
    for(let i=2;i<line.length;i+=2)wall(data,put,line[i-2],line[i-1],line[i],line[i+1],height,carved)
  }
  plantCourts(data)
  const top=(x,z)=>data.grade(x,z)+.079
  for(const f of surfaces)if(f.kind==='flowerbed'){
    const bed=data.obstacle(f.pts,top(f.left,f.top),.091)
    bed.platform=true
    bed.roofY=(x,z)=>top(x,z)+.091
  }
  const censer=incenseStand(data,top)
  put(censer.x,censer.z,'censer',censer)
  crossings(data,put,top)
  const pool=pools(data,top)
  return {tiles,top,paths:visitors(top,censer),...pool,paved:walks(data,top),reserve:inCourt,
    surface(x,z,maxY,y){
      if(!inCourt(x,z))return y
      if(inPool(x,z))return data.land(x,z)
      const deck=top(x,z)
      return pool.coping(x,z,maxY,deck<=maxY?max(y,deck):y)
    }
  }
}
