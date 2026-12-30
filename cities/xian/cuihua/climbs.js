import {key} from '../../../src/engine/survey/data.js'
import {blend} from '../geo/grade.js'

const {abs,atan2,ceil,floor,hypot,max,min,round,tan}=Math
const length=([x,z],[u,v])=>hypot(u-x,v-z)
const angle=([x,z],[u,v])=>atan2(v-z,u-x)
const distance=(x,z)=>hypot(x-5490.375,z-30817.625)

export function shoulder(x,z,y){
  const r=distance(x,z)
  return r<95?blend(min(y,1412.7-max(0,r-17)*.06),y,(r-24)/71):y
}

// Leave the turns level. A run starts beyond both mitred sides, even
// at the tight hairpins where the inside landing nearly disappears.
function flights(path,width,limit,approach,junctions){
  const landings=path.map((a,i)=>{
    if(!i||i===path.length-1)return approach
    const turn=angle(a,path[i+1])-angle(path[i-1],a)
    return max(junctions.includes(a)?1.28:0,.094+width*.5*abs(tan(turn*.5)))
  })
  return path.slice(1).map((b,i)=>{
    const a=path[i],d=length(a,b)
    const low=landings[i],high=d-landings[i+1]
    const stops=max(0,ceil((high-low)/13.6)-1)
    const run=high-low-stops*.94
    const cap=run<.37?0:limit*run
    return {a,b,d,low,high,stops,run,cap}
  })
}

// Fit the smoothed DEM to two envelopes, one that can only rise and
// one that can only fall. Their mean preserves a bounded stair pitch.
function profile(legs,h){
  const n=legs.length
  for(let j=0;j<4;j++){
    const next=h.slice()
    for(let i=1;i<n;i++){
      const a=legs[i-1].d,b=legs[i].d
      next[i]=h[i]*.52+.48*(h[i-1]*b+h[i+1]*a)/(a+b)
    }
    h=next
  }
  const low=h.slice(),high=h.slice()
  for(const dir of [1,-1]){
    for(let i=dir>0?1:n-1;i>=0&&i<=n;i+=dir){
      const limit=legs[min(i,i-dir)].cap
      low[i]=min(low[i],low[i-dir]+limit)
      high[i]=max(high[i],high[i-dir]-limit)
    }
  }
  return h.map((_,i)=>(low[i]+high[i])*.5)
}

// The summit boards give totals, not individual riser positions.
// Apportion treads by vertical gain while keeping the flat passages.
function treads(legs,heights,total,threshold){
  let height=0
  for(const [i,p] of legs.entries()){
    p.dy=heights[i+1]-heights[i]
    const rise=abs(p.dy)
    p.climb=rise>.178&&rise>threshold*p.run?rise:0
    height+=p.climb
  }
  const wanted=total||round(height/.167)
  let left=wanted
  for(const p of legs){
    p.n=p.climb?max(ceil(p.climb/.226),round(wanted*p.climb/height)):0
    left-=p.n
  }
  while(left){
    let best,score=-Infinity
    for(const p of legs){
      if(!p.n||left<0&&p.n<=ceil(p.climb/.226))continue
      const weight=left>0?p.climb/p.n:-p.climb/(p.n-1)
      if(weight>score){best=p;score=weight}
    }
    if(!best)break
    const delta=left>0?1:-1
    best.n+=delta
    left-=delta
  }
}

function climb(area,path,start,end,options={}){
  const {total=0,limit=.717,width=1.57,rails=false,junctions=[]}=options
  const legs=flights(path,width,limit,rails?1.78:.36,junctions)
  const raw=path.map(([x,z])=>shoulder(x,z,area.data.grade(x,z))+.41)
  raw[0]=start??raw[0]
  raw[raw.length-1]=end??raw.at(-1)
  const h=profile(legs,raw)
  // A new branch meets the previous route at its *fitted* elevation.
  // Preserve that joint even if the DEM curves through the landing.
  for(const dir of [1,-1]){
    const k=dir===1?0:legs.length
    h[k]=raw[k]
    for(let i=k+dir;i>=0&&i<=legs.length;i+=dir){
      const cap=legs[min(i,i-dir)].cap
      h[i]=min(h[i-dir]+cap,max(h[i-dir]-cap,h[i]))
    }
  }
  treads(legs,h,total,rails?.107:.205)
  const line=[[...path[0],h[0]]]
  for(const [i,p] of legs.entries()){
    const {a,b,d,low,high,stops,run,dy,n}=p
    const entry=i===0||junctions.includes(a),exit=i===legs.length-1||junctions.includes(b)
    const push=(u,y,count=0,open=false)=>line.push([a[0]+(b[0]-a[0])*u/d,a[1]+(b[1]-a[1])*u/d,y,count,open?0:undefined])
    if(abs(dy)>.0001){
      push(low,h[i],0,entry)
      let tread=0
      for(let j=1;j<=stops+1;j++){
        const along=j/(stops+1),at=low+run*along+(j-1)*.94
        const next=round(n*along),top=h[i]+dy*(n?next/n:along)
        push(j>stops?high:at,top,next-tread)
        if(j<=stops)push(at+.94,top)
        tread=next
      }
    }
    line.push([...b,h[i+1],0,exit||entry&&abs(dy)<=.0001?0:undefined])
  }
  area.path(line,width,rails?'ridge':'track',rails?2:0)
  return h
}

function summit(area){
  const y=1414
  for(const [x,z,w,angle] of [[5492.64,30817.625,4.09,Math.PI/2],
    [5488.11,30817.625,4.09,-Math.PI/2],[5490.375,30819.67,4.53,0],[5491.73,30815.58,1.82,Math.PI]]){
    const site=area.add('ribbons',x,z,{w,y,angle})
    area.block(site,0,0,w,.14,1.08)
  }
  const sign=area.add('marker',5492.44,30816.32,{y,angle:Math.PI/2})
  area.block(sign,.07,.03,1.04,.143,2.81)
}

// A mapped path ends on the road centreline. Stop the paving at the
// kerb, at the actual local elevation there, and leave the lane clear.
function kerb(area,path,i){
  const [x,z]=path[i],[a,b]=path[i===0?1:i-1]
  const {data}=area
  let lo=0,hi=1
  for(let n=0;n<14;n++){
    const t=(lo+hi)*.5
    const road=data.road(x+t*(a-x),z+t*(b-z),8)
    if(road&&road.d<road.f.h*.5+.12)lo=t
    else hi=t
  }
  const u=x+(a-x)*lo,v=z+(b-z)*lo
  path[i]=[u,v]
  return data.roadY(data.road(u,v,8).f,u,v)+.062
}

function junction(path,[x,z]){
  return path.findIndex(([a,b])=>a===x&&b===z)
}

function branches(area,take,foot,head,damToe){
  const route=(...parts)=>parts.flatMap((p,i)=>take(...p).slice(i?1:0))
  // The loop at the foot of the eastern descent (408666177) reaches
  // the service road via 835713683. The longer trail (835720712)
  // returns around the landslide deposits to the northern hairpin.
  const loop=take(5774.875,30964.875),east=take(5833.25,30971.75)
  const h=climb(area,loop,foot,foot)
  const ridge=route([5910.75,30975.75],[5923.875,30647.875],[5717,30666.25])
  const k=junction(east,ridge[0])
  const spur=climb(area,east,h[junction(loop,east[0])],kerb(area,east,east.length-1),{width:2.06})
  climb(area,ridge,spur[k],kerb(area,ridge,ridge.length-1))

  // Eighteen Coils (408666158) and the path through the gully
  // (835713676) join twice with the paths below Bishan Dam.
  const coils=route([6091,30252.5],[5910.125,30216],[5831.625,30005])
  const gully=route([5828.125,30558],[5804.125,30251.875])
  const lower=take(5571.25,29812.875),toe=take(5550.75,29787.625)
  const bottom=junction(coils,lower[0]),turn=junction(coils,gully.at(-1))
  const level=climb(area,coils,kerb(area,coils,0),undefined,{width:1.93})
  climb(area,gully,kerb(area,gully,0),level[turn])
  const valley=climb(area,lower,level[bottom],kerb(area,lower,lower.length-1),{width:2.12})
  climb(area,toe,valley[junction(lower,toe[0])],damToe,{width:1.9})
  const court=take(5455.375,29712.25)
  const inlet=valley[junction(lower,court[0])]
  const height=area.data.grade(...court[1])+.44
  const bend=area.data.grade(...court[4])+.36
  climb(area,court.slice(1,5),height,bend)
  climb(area,court.slice(4),bend,height)
  area.path([[...court[0],inlet],[...court[1],height,0]],2.04,'track')
  // The lower bypass (408666166) passes under the face of the dam.
  const direct=take(5482.625,29792.5,2)
  climb(area,direct,damToe,head,{width:1.92})
  const pool=area.data.shore.level(5400,29855)
  const outlet=take(5482.625,29792.5,5)
  const [a,b,c,d,e]=outlet
  area.path([[...a,damToe],[...b,pool-.31,26],[...c,pool+.22,0],
    [...d,pool+1.94,0]],2.15,'track')
  area.path([[...d,pool+1.94],[...e,pool+1.94]],2.47,'plank',2)
  area.path([[...e,pool+1.94],[5399.34,29794.58,pool+1.94]],4.51,'stone',2)
  return loop
}

export function climbs(area){
  const {data}=area,claimed=new Set()
  // Rejoin the split OSM steps in order. Keep the original data.ways for
  // names and inspection, but replace their plain ribbons in the street bins.
  function take(x,z,length){
    const bucket=data.lines.get(key(floor(x/64),floor(z/64)))
    const f=bucket.find(q=>q.type===20&&q.pts[0]===x&&q.pts[1]===z&&(!length||q.pts.length===length*2))
    claimed.add(f)
    const p=[]
    for(let i=0;i<f.pts.length;i+=2)p.push([f.pts[i],f.pts[i+1]])
    return p
  }
  // The Tianchi shore walk and both access stairs are already built
  // from 408666180. The generic path shows through beneath the planks.
  take(6073,30649.125)
  const spine=take(5543.5,29853.25)
  for(const start of [[5540.75,30147.75],[5571.75,30390.5],[5505,30751.875],[5490.875,31010.625]]){
    spine.push(...take(...start).slice(1))
  }
  const peak=take(5486.5,30811.75),fork=junction(spine,peak[0])
  const crest=1412.91,head=937.36,foot=1199.18
  const lookout=take(5644.5,30296.5),ledge=take(5495.25,30802.5)
  const i=junction(spine,lookout[0]),j=junction(spine,ledge[0])
  const main={rails:true,width:1.72}
  const climbY=climb(area,spine.slice(0,fork+1),head,crest,
    {...main,total:3333-7,junctions:[spine[i],spine[j]]})
  climb(area,spine.slice(fork),crest,foot,{...main,total:1088-7,limit:.81})
  const side=climb(area,lookout,climbY[i])
  climb(area,take(5661.75,30277.625),undefined,side[3])
  climb(area,ledge,climbY[j],climbY[j])
  const dam=area.data.shore.level(5400,29855)+1.43
  area.path([[5535.09,29862.36,dam],[5541.78,29854.91,head]],2.24,'ridge',2)
  area.path([[5541.3,29853.25,head],[5545.2,29853.25,head]],3.36,'ridge')
  area.path([[5484.93,30811.75,crest],[5488.05,30811.75,crest]],3.28,'stone')
  area.path([[5486.5,30811.75,crest],[5488.9,30813.17,crest]],1.94,'ridge')
  area.path([[5488.9,30813.17,crest],[5489.69,30815.47,1414,7]],1.94,'ridge',2)
  area.path([[5487.99,30817.625,1414],[5492.76,30817.625,1414]],4.31,'stone')
  // The panorama runs across the east face of the rock, uninterrupted
  // by high canopy between the platform and the fall of the ridge.
  area.plot({x:5503,z:30815,angle:-.14},58,46)
  summit(area)
  const loop=branches(area,take,foot,head,data.shore.height(5482.625,29792.5)+.94)
  for(const f of claimed){
    for(let i=floor((f.left-3)/64);i<=floor((f.right+3)/64);i++){
      for(let j=floor((f.top-3)/64);j<=floor((f.bottom+3)/64);j++){
        const id=key(i,j),list=data.lines.get(id)
        if(list?.includes(f))data.lines.set(id,list.filter(q=>!claimed.has(q)))
      }
    }
  }
  return loop
}
