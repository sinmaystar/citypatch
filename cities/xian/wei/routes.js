import labels from './labels.json' with {type:'json'}
import {closest,index} from '../../../src/engine/survey/data.js'
import {clearOfRoads} from '../streets/verge.js'
import {walkway} from '../chanba/boardwalk.js'
import {trail} from '../chanba/parks.js'
import {visitors,landing} from './visitors.js'
import {track} from './track.js'

const {atan2,ceil,hypot,min,max}=Math
const length=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
function normal(a,b){
  const d=length(a,b)
  return [(a[1]-b[1])/d,(b[0]-a[0])/d]
}

export const verge=2.24
const merge=20

// The adjacent survey paths are 2.1 and 2.6 m wide. Bring the painted lanes
// back to those widths and merge the shoulder into their outer edge.
export function bikeOffset(v,r,along,distance){
  const t=min(1,max(0,min(along,distance-along)/merge))
  const narrow=along<merge?1.05:1.3
  return min(v,r)*(narrow/r*(1-t)+t)+max(0,v-r)*t
}

function approach(height,base,d,r,dx,dz){
  return (x,z)=>{
    const a=x-base.x,b=z-base.z
    const s=a*dz-b*dx+base.l,v=a*dx+b*dz
    return v>=bikeOffset(-r,r,s,d)-.04&&v<=bikeOffset(r+verge,r,s,d)+.04?height(x,z):0
  }
}

// The street and rail support planners consult the line index before
// choosing a pier. Include the footway where a viaduct crosses the levee.
function crossing(park,a,b,r,height){
  const x=a.x+r*a.dx,z=a.z+r*a.dz,u=b.x+r*b.dx,v=b.z+r*b.dz
  const path={type:20,flags:0,h:verge,bot:0,pts:Float32Array.of(x,z,u,v),
    left:min(x,u),right:max(x,u),top:min(z,v),bottom:max(z,v),
    x:(x+u)*.5,z:(z+v)*.5,crossingHeight:height}
  index(park.data.lines,path,verge*.5+2.12)
  park.paved.add(path)
}

// A common station across both tiles keeps the two kerbs, bike markings and
// lamp row aligned even where the original survey splits one straight run.
function ribbon(park,kind,line,width,height){
  visitors(park,kind,line,height,merge)
  const margin=kind==='cycle'?verge:0
  const ends=line.map(([x,z],i)=>{
    const [a,b]=i?normal(line[i-1],line[i]):normal(line[0],line[1])
    const [c,d]=i+1<line.length?normal(line[i],line[i+1]):[a,b]
    const k=1/(1+a*c+b*d)
    return {x,z,dx:(a+c)*k,dz:(b+d)*k}
  })
  const points=[]
  let distance=0
  const total=line.slice(1).reduce((d,b,i)=>d+length(line[i],b),0)
  for(let i=1;i<line.length;i++){
    const a=ends[i-1],b=ends[i],d=length(line[i-1],line[i]),n=ceil(d/2.8)
    const angle=atan2(b.z-a.z,b.x-a.x)
    const [dx,dz]=normal(line[i-1],line[i])
    const base={x:(a.x+b.x+dx*margin)*.5,z:(a.z+b.z+dz*margin)*.5,angle}
    const end=margin&&(i===1||i===line.length-1)
    const surface=end?approach(height,a,total,width*.5,dx,dz):height
    park.plot(base,d+.14,width+margin+.09,surface)
    park.plot(base,d+4,width+margin+2.4,null)
    let bridge=false
    for(let j=0;j<n;j++){
      const t=j/n
      const p=j?{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx,dz}:a
      p.l=distance+t*d
      const {data}=park
      if(margin&&!clearOfRoads(data,p.x,p.z,3.12,park.overpasses)){
        bridge=true
        p.shade=clearOfRoads(data,p.x,p.z,.12,park.overpasses)?.894:.674
      }
      points.push(p)
    }
    if(bridge)crossing(park,a,b,(width+margin)*.5,height)
    distance+=d
  }
  const end=ends.at(-1)
  end.l=distance
  points.push(end)
  for(let i=0;i<points.length-1;i+=12){
    const rows=points.slice(i,i+13),{x,z}=rows[rows.length>>1]
    park.add(kind,x,z,{rows,height,width,distance})
  }
  return points
}

function vertices(f){
  return Array.from({length:f.pts.length/2},(_,i)=>[f.pts[i*2],f.pts[i*2+1]])
}

// The core and regional surveys leave a gap under the S1. Restore the
// two bends of OSM way 1101670781 up to the regional boundary.
function underpass(data){
  const pts=Float32Array.of(-2948.5,-16384,-3275.625,-16321.5,-3307.375,-16316.5,-3332.5,-16314.375)
  const f={name:labels.greenway[0],pts,type:20,flags:8,h:2.6,bot:0,x:-3140.5,z:-16349,
    left:pts[6],right:pts[0],top:pts[1],bottom:pts[7]}
  index(data.lines,f,2.6)
  return f
}

function joined(pieces){
  const route=[]
  for(const f of pieces.sort((a,b)=>b.pts[0]-a.pts[0])){
    const nodes=vertices(f)
    if(route.length){
      if(length(route.at(-1),nodes[0])>.01)throw Error('Break in the Wei River path at '+nodes[0])
      nodes.shift()
    }
    route.push(...nodes)
  }
  return route
}

function boardwalk(park,f){
  const {data}=park
  const line=vertices(f)
  const levels=line.map(([x,z])=>data.grade(x,z)+.18)
  f.crossingHeight=(x,z)=>{
    const {i,t}=closest(f,x,z),j=i/2
    return levels[j-1]+t*(levels[j]-levels[j-1])
  }
  // End the balustrades short of the running track. The last four
  // metres of timber form an open junction wide enough to pass both ways.
  const end=line.pop()
  line.push([-4011.725,-16102.35])
  walkway(park,line,3.38)
  visitors(park,'wood',line,f.crossingHeight)
  ribbon(park,'planks',[line.at(-1),end],3.38,f.crossingHeight)
}

export function routes(park){
  const {data,paved}=park
  const ride=[underpass(data)],wood=[]
  const timber=(x,z)=>data.grade(x,z)+.133
  park.sharedFootway=new Set()
  // Railway columns are placed after districts. Include elevated rail here
  // before the global bridge index gains Line 14 during support placement.
  park.overpasses=new Map()
  for(const f of data.ways){
    // A second generated pavement along Binwei Road would overlap
    // the painted lanes. The river-side shoulder serves both paths.
    if(f.type===17&&f.left>=-5462&&f.right<=-2222&&f.top>=-16530&&f.bottom<=-15696&&
      f.name===labels.road[0])park.sharedFootway.add(f)
    if(f.type!==20&&f.flags&1&&f.left<-2240&&f.right>-5510&&f.top<-15596&&f.bottom>-16536){
      index(park.overpasses,f,f.h*.5+12)
    }
    if(f.type!==20||f.left< -5488||f.right> -2261||f.top< -16516||f.bottom> -15616)continue
    if(f.name===labels.greenway[0]){
      ride.push(f)
    }else if(f.flags===1&&f.left>=-4986&&f.right<=-4011&&f.top>=-16107){
      paved.add(f)
      if(f.pts[0]===-4087)boardwalk(park,f)
      else{
        f.crossingHeight=timber
        if(f.pts[0]===-4659.375){
          const spur=vertices(f)
          ribbon(park,'planks',spur.slice(0,-1),2.45,timber)
          walkway(park,spur.slice(-2),2.45,{cap:true})
        }else wood.push(f)
      }
    }
  }
  const levee=joined(ride).reverse()
  const green=(x,z)=>{
    const delta=p=>hypot(p[0]-x,p[1]-z)
    const ramp=min(merge,delta(levee[0]),delta(levee.at(-1)))
    return data.land(x,z)+.065+.052*ramp/merge
  }
  for(const f of ride){
    f.crossingHeight=green
    paved.add(f)
  }
  const path=joined(wood)
  walkway(park,[path[1],path[0]],3.19,{cap:true})
  ribbon(park,'planks',path.slice(1),3.19,timber)
  const points=ribbon(park,'cycle',levee,4.36,green)
  const running=(x,z)=>data.land(x,z)+.086
  ribbon(park,'run',track,2.96,running)
  // Short links lead from the levee and the end of the raised walk to
  // the paths through the floodplain. The original roads remain open.
  for(const path of [
    [[-4980.625,-15977.125],[-4993,-15916],track[4]],
    [[-4481,-16113],[-4471,-16074],track[26],[-4410.875,-15999.75]],
    [track[30],[-4223,-16007],[-4239.5,-16004.375]],
    [track.at(-1),[-3861,-16213],[-3876,-16261.65]],
    [[-4087,-15979.125],[-4093,-15962],[-4113,-15947],[-4137,-15914]]
  ])trail(park,path,3.14,'stone',{offset:.101})
  const jetty=[[-4137,-15914],[-4131,-15903],[-4126,-15894]]
  walkway(park,jetty,4.78,{cap:true})
  landing(park,jetty)
  return points
}
