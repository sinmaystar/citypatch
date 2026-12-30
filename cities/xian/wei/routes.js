import {closest,index} from '../../../src/engine/survey/data.js'
import {walkway} from '../chanba/boardwalk.js'
import {trail} from '../chanba/parks.js'
import {track} from './track.js'

const {atan2,ceil,hypot,min,max}=Math
const length=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
function normal(a,b){
  const d=length(a,b)
  return [(a[1]-b[1])/d,(b[0]-a[0])/d]
}

// A common station across both tiles keeps the two kerbs, bike markings and
// lamp row aligned even where the original survey splits one straight run.
function ribbon(park,kind,line,width,height){
  const ends=line.map(([x,z],i)=>{
    const [a,b]=i?normal(line[i-1],line[i]):normal(line[0],line[1])
    const [c,d]=i+1<line.length?normal(line[i],line[i+1]):[a,b]
    const k=1/(1+a*c+b*d)
    return {x,z,dx:(a+c)*k,dz:(b+d)*k}
  })
  const points=[]
  let distance=0
  for(let i=1;i<line.length;i++){
    const a=ends[i-1],b=ends[i],d=length(line[i-1],line[i]),n=ceil(d/2.8)
    const angle=atan2(b.z-a.z,b.x-a.x)
    const base={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,angle}
    park.plot(base,d+.14,width+.09,height)
    park.plot(base,d+4,width+2.4,null)
    const [dx,dz]=normal(line[i-1],line[i])
    for(let j=0;j<n;j++){
      const t=j/n
      const p=j?{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,dx,dz}:a
      p.l=distance+t*d
      points.push(p)
    }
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
  const f={name:'渭河绿道',pts,type:20,flags:8,h:2.6,bot:0,x:-3140.5,z:-16349,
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
  walkway(park,line,3.38)
}

export function routes(park){
  const {data,paved}=park
  const ride=[underpass(data)],wood=[]
  const green=(x,z)=>data.land(x,z)+.117
  const timber=(x,z)=>data.grade(x,z)+.133
  for(const f of data.ways){
    if(f.type!==20||f.left< -5488||f.right> -2261||f.top< -16516||f.bottom> -15616)continue
    if(f.name==='渭河绿道'){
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
  for(const f of ride){
    f.crossingHeight=green
    paved.add(f)
  }
  const path=joined(wood)
  walkway(park,[path[1],path[0]],3.19,{cap:true})
  ribbon(park,'planks',path.slice(1),3.19,timber)
  const points=ribbon(park,'cycle',joined(ride).reverse(),4.36,green)
  const running=(x,z)=>data.land(x,z)+.086
  ribbon(park,'run',track,2.96,running)
  for(let j=1;j<track.length;j++)park.walk(track[j-1],track[j],running,14,'park')
  // Short links lead from the levee and the end of the raised walk to
  // the paths through the floodplain. The original roads remain open.
  for(const path of [
    [[-4980.625,-15977.125],[-4993,-15916],track[4]],
    [[-4481,-16113],[-4471,-16074],track[26],[-4410.875,-15999.75]],
    [track[30],[-4223,-16007],[-4239.5,-16004.375]],
    [track.at(-1),[-3861,-16213],[-3876,-16261.65]],
    [[-4087,-15979.125],[-4093,-15962],[-4113,-15947],[-4137,-15914]]
  ])trail(park,path,3.14,'stone',{offset:.101})
  walkway(park,[[-4137,-15914],[-4131,-15903],[-4126,-15894]],4.78,{cap:true})
  return points
}

export function taper({l},distance){
  return min(1,max(0,min(l,distance-l)*.05))
}
