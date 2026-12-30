import {key} from '../../../src/engine/survey/data.js'
import {courts,base} from './courts.js'
import plans from './rows.json' with {type:'json'}

const {abs,floor,min,max,cos,sin,round}=Math
export const lift=.052
const number=i=>String(i+1).padStart(3,'0')

// A different permutation of the 16-car pool per row. Keeping the stride
// odd visits every model before repeating. Selection is independent of
// the order in which the camera brings bays into range.
function modelSeed(osm,x,z){
  const seed=Math.imul(osm,195101)+Math.imul(round(x*8),8069)+round(z*8)
  const base=Math.imul(seed^(seed>>>15),0x7feb352d)>>>0
  return k=>((base+k*((base>>>17)|1))^(base>>>9))>>>0
}

function group(index,id,row){
  if(!index.has(id))index.set(id,[])
  index.get(id).push(row)
}

function covers(row,x,z,pad,approach=row.approach){
  const a=x-row.x,b=z-row.z
  const u=a*row.c+b*row.s
  if(u<-row.width/2-pad||u>row.span+row.width/2+pad)return false
  const v=b*row.c-a*row.s
  return v<=row.length/2+pad&&v>=-row.length/2-pad-approach
}

export function eachBay(row,visit){
  const {x,z,dx,dz,n}=row
  for(let i=0;i<n;i++)visit(x+i*dx,z+i*dz,i)
}

// Store one record per row. Expand only inside the player's parking
// search radius. Lines, tyres and painted boxes share these transforms.
export function parkingAreas(data,rowsByLot=plans){
  const plots=courts()
  const cells=new Map(),tiles=new Map(),rows=[]
  function add(osm,method,x,z,yaw,n,width,length,offset){
    const c=cos(yaw),s=sin(yaw)
    const span=(n-1)*width
    const endX=x+c*span,endZ=z+s*span
    const row={osm,method,x,z,yaw,c,s,dx:c*width,dz:s*width,n,width,length,offset,span,
      variant:modelSeed(osm,x,z),approach:method===2?2.94:0}
    rows.push(row)
    for(let i=floor((min(x,endX)-8)/64);i<=floor((max(x,endX)+8)/64);i++){
      for(let j=floor((min(z,endZ)-8)/64);j<=floor((max(z,endZ)+8)/64);j++)group(cells,key(i,j),row)
    }
    if(method===4)return
    const tile=data.tile((x+endX)/2,(z+endZ)/2)
    group(tiles,tile.id,row)
  }
  for(const [osm,method,...bands] of rowsByLot){
    let offset=0
    for(const [x,z,angle,count,w=2640,d=5320] of bands){
      add(osm,method,x/1000,z/1000,angle/1e6,count,w/1000,d/1000,offset)
      offset+=count
    }
  }
  // The campus forecourt was manually fitted to the entrance photo.
  // Read the paint rows themselves, including the two breaks for gates.
  let offset=0
  for(const list of data.guodu.tiles.values())for(const b of list){
    if(b.kind!=='bays')continue
    const half=(b.w-b.w/b.n)*.5
    add(1391557219,4,b.x-half*cos(b.angle),b.z-half*sin(b.angle),b.angle,b.n,b.w/b.n,b.d,offset)
    offset+=b.n
  }
  function at(x,z,pad=0){
    const cell=cells.get(key(floor(x/64),floor(z/64)))
    if(cell)for(const row of cell)if(covers(row,x,z,pad))return row
  }
  function surface(x,z){
    const row=at(x,z)
    if(row&&covers(row,x,z,0,0))return lift
    return plots.at(x,z)?base:0
  }
  function slots(x,z,radius){
    const result=[],seen=new Set()
    for(let i=floor((x-radius)/64);i<=floor((x+radius)/64);i++){
      for(let j=floor((z-radius)/64);j<=floor((z+radius)/64);j++){
        const cell=cells.get(key(i,j))
        if(!cell)continue
        for(const row of cell){
          if(seen.has(row))continue
          seen.add(row)
          const {width,length,yaw,osm,offset,method}=row
          eachBay(row,(a,b,k)=>{
            if((a-x)**2+(b-z)**2>radius*radius)return
            const index=k+offset
            const y=method===4?data.guodu.grade(a,b):data.land(a,b)+lift
            // Keep the two street cars' home bays clear when the
            // ambient fleet streams back in after a drive.
            const fixed=osm===401414290&&index===69||
              method===4&&round(a*100)===-706885&&round(b*100)===1351428
            result.push({x:a,z:b,y,width,length,yaw,fixed,variant:row.variant(k),key:osm+':'+index,label:'P'+number(index),
              lotX:row.x,lotZ:row.z,pavement:y-data.land(a,b)})
          })
        }
      }
    }
    return result
  }
  return {at,tiles,rows,slots,plots,surface}
}
