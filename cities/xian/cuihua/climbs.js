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
function flights(path,width,limit){
  const landings=path.map((a,i)=>{
    if(!i||i===path.length-1)return 1.78
    const turn=angle(a,path[i+1])-angle(path[i-1],a)
    return .094+width*.5*abs(tan(turn*.5))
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
function treads(legs,heights,total){
  let height=0
  for(const [i,p] of legs.entries()){
    p.dy=heights[i+1]-heights[i]
    const rise=abs(p.dy)
    p.climb=rise>.178&&rise>.107*p.run?rise:0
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

function climb(area,path,start,end,total=0,limit=.717,width=1.72){
  const legs=flights(path,width,limit)
  const raw=path.map(([x,z])=>shoulder(x,z,area.data.grade(x,z))+.41)
  raw[0]=start
  raw[raw.length-1]=end
  const h=profile(legs,raw)
  treads(legs,h,total)
  const line=[[...path[0],h[0]]]
  for(const [i,p] of legs.entries()){
    const {a,b,d,low,high,stops,run,dy,n}=p
    const push=(u,y,count=0)=>line.push([a[0]+(b[0]-a[0])*u/d,a[1]+(b[1]-a[1])*u/d,y,count])
    if(abs(dy)>.0001){
      push(low,h[i])
      let tread=0
      for(let j=1;j<=stops+1;j++){
        const along=j/(stops+1),at=low+run*along+(j-1)*.94
        const next=round(n*along),top=h[i]+dy*(n?next/n:along)
        push(j>stops?high:at,top,next-tread)
        if(j<=stops)push(at+.94,top)
        tread=next
      }
    }
    line.push([...b,h[i+1],0])
  }
  // Keep the flat approaches open where the next trail crosses.
  area.path(line.slice(0,2),width,'ridge')
  area.path(line.slice(1,-1),width,'ridge',2)
  area.path(line.slice(-2),width,'ridge')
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

export function climbs(area){
  const {data}=area,claimed=new Set()
  // Rejoin the split OSM steps in order. Keep the original data.ways for
  // names and inspection, but replace their plain ribbons in the street bins.
  function take(x,z){
    const bucket=data.lines.get(key(floor(x/64),floor(z/64)))
    const f=bucket.find(q=>q.type===20&&q.pts[0]===x&&q.pts[1]===z)
    claimed.add(f)
    const p=[]
    for(let i=0;i<f.pts.length;i+=2)p.push([f.pts[i],f.pts[i+1]])
    return p
  }
  const spine=take(5543.5,29853.25)
  for(const start of [[5540.75,30147.75],[5571.75,30390.5],[5505,30751.875],[5490.875,31010.625]]){
    spine.push(...take(...start).slice(1))
  }
  const peak=take(5486.5,30811.75)
  const fork=spine.findIndex(([x,z])=>x===peak[0][0]&&z===peak[0][1])
  const crest=1412.91,head=937.36,foot=1199.18
  climb(area,spine.slice(0,fork+1),head,crest,3333-7)
  climb(area,spine.slice(fork),crest,foot,1088-7,.81)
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
  for(const f of claimed){
    for(let i=floor((f.left-3)/64);i<=floor((f.right+3)/64);i++){
      for(let j=floor((f.top-3)/64);j<=floor((f.bottom+3)/64);j++){
        const id=key(i,j),list=data.lines.get(id)
        if(list?.includes(f))data.lines.set(id,list.filter(q=>!claimed.has(q)))
      }
    }
  }
}
