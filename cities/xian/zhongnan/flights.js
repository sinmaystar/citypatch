import {key} from '../../../src/engine/survey/data.js'

const {abs,atan2,ceil,floor,hypot,max,min,round,tan}=Math
const bearing=([x,z],[a,b])=>atan2(b-z,a-x)
const within=(y,centre,range)=>max(centre-range,min(centre+range,y))

// Keep every surveyed bend. Level mitres absorb the full width of a
// turn before the first step. Longer climbs have intermediate landings.
function runs(line,width){
  const ends=line.map((a,i)=>{
    if(!i||i===line.length-1)return a[3]??1.54
    const turn=bearing(a,line[i+1])-bearing(line[i-1],a)
    return .21+width*.5*abs(tan(turn*.5))
  })
  return line.slice(1).map((b,i)=>{
    const a=line[i],length=hypot(b[0]-a[0],b[1]-a[1])
    const start=ends[i],stop=length-ends[i+1]
    const flights=max(1,ceil((stop-start)/10.2))
    const available=stop-start-(flights-1)*1.12
    if(available<=0)throw Error('Overlapping stair turns at '+a[0]+','+a[1])
    return {a,b,length,start,flights,available}
  })
}

// Clamp each approach to what its steps can reach in both directions.
// The end levels are the fixed surfaces of the next stair or courtyard.
export function climb(area,line,width=2.14,guard=2){
  const legs=runs(line,width)
  const heights=line.map(([x,z,h])=>h??area.terrain(x,z)+.42)
  const limit=guard?.692:1.08
  for(let i=legs.length-1;i>0;i--){
    heights[i]=within(heights[i],heights[i+1],limit*legs[i].available)
  }
  const stairs=[[...line[0].slice(0,2),heights[0]]]
  for(const [i,leg] of legs.entries()){
    const {a,b,start,flights,available,length}=leg
    const y=heights[i]
    if(i+1<legs.length)heights[i+1]=within(heights[i+1],y,limit*available)
    const rise=heights[i+1]-y
    const n=abs(rise)>.18&&abs(rise)>available*.124?round(abs(rise)/.174):0
    function at(t,h,count=0,open=false){
      stairs.push([a[0]+(b[0]-a[0])*t/length,a[1]+(b[1]-a[1])*t/length,h,count,open?0:undefined])
    }
    at(start,y,0,i===0)
    for(let j=1;j<=flights;j++){
      const t=start+available*j/flights+1.12*(j-1)
      const step=round(n*j/flights)
      const h=y+rise*(n?step/n:j/flights)
      at(t,h,step-round(n*(j-1)/flights))
      if(j<flights)at(t+1.12,h)
    }
    at(length,heights[i+1],0,i===legs.length-1)
  }
  area.path(stairs,width,guard?'ridge':'track',guard)
}

// Survey imports split a single way at tile boundaries. Retain the source
// line in data.ways, replacing only its draped surface and road query.
export function trail(data,from,to,firstExit){
  const line=[]
  let [x,z]=from
  while(x!==to[0]||z!==to[1]){
    const list=data.lines.get(key(floor(x/64),floor(z/64)))
    const way=list?.find(f=>f.type===20&&f.pts[0]===x&&f.pts[1]===z&&
      (line.length||firstExit==null||f.pts.at(-2)===firstExit))
    if(!way)throw Error('Lost mountain trail at '+x+','+z)
    const p=way.pts
    for(let i=line.length?2:0;i<p.length;i+=2)line.push([p[i],p[i+1]])
    unindexWay(data,way)
    x=p.at(-2)
    z=p.at(-1)
  }
  return line
}

export function unindexWay(data,f){
  for(let i=floor((f.left-4)/64);i<=floor((f.right+4)/64);i++){
    for(let j=floor((f.top-4)/64);j<=floor((f.bottom+4)/64);j++){
      const id=key(i,j),bin=data.lines.get(id)
      if(bin?.includes(f))data.lines.set(id,bin.filter(piece=>piece!==f))
    }
  }
}
