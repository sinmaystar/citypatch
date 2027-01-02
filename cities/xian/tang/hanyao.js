import {court} from './terraces.js'

// The Hanyao B2 exit is on the east side of the bridge. Both carriageways
// have continuous parapets here. Keep this walk to the east of either one,
// above the two former guideway crossings and two lower roads. The
// southern approach passes under the final road after the last tread.
const x=3686.68,w=3.41
const start=6689.72,abutment=6699.846,mid=6708.698,crest=6717.39
const far=6879.88,exit=6899.11
const lower=459.28,upper=459.958
const legs=[6712.918,6732.125,6751.41,6770.33,6790.38,6809.459,6828.95,6847.273,6865.613]
const sides=[-1,1]
const {ceil,floor,min,max}=Math

function crown(data,road,z){
  const axis=3677.125-1.125*(z-6677.375)/220.25
  return data.roadY(road,axis,z)+.107
}

function flight(t,front,top,y,ground){
  const base=ground??t.data.land(x,front)+.008
  const n=ceil((y-base)/.174),rise=(y-base)/n
  const d=Math.abs(top-front),landing=ground ? .165 : front<top ? .32 : 1.141
  const step=(d-landing*2-.94)/n
  const skids=[floor(n/3),floor(n*2/3)]
  const steps=[]
  let a=-d*.5+.328
  steps.push({a:-d*.5,b:a,y:0})
  for(let i=0;i<n;i++){
    const b=i===n-1?d*.5:a+step+(skids.includes(i)?landing:0)
    steps.push({a,b,y:rise*(i+1)})
    a=b
  }
  const angle=front>top?Math.PI:0
  const p=t.add('stair',x,(front+top)*.5,{angle,w,d,y:base,steps,span:true,elevated:!!ground})
  const height=(x,z)=>{
    const v=(z-p.z)*(angle?-1:1)
    return base+(steps.find(t=>t.b>=v)?.y??y-base)
  }
  t.plot(p,w,d,height)
  t.plot(p,w+1,d+.487)
  const origin=ground?{...p,y:p.y-1.72}:p
  const body=t.block(origin,0,0,w,d,y-origin.y,ground?1.073:0)
  body.roofY=height
  body.platform=true
  for(const s of sides){
    const edge=t.block(origin,s*(w/2-.096),0,.171,d,y-origin.y+1.114,ground?1.503:0)
    edge.roofY=(x,z)=>height(x,z)+1.114
  }
}

function segment(t,a,h,b,k,i){
  const d=b-a,rise=k-h
  const p=t.add('eastwalk',x,(a+b)*.5,{d,w,y:h,rise,i,end:b===far||b===mid})
  const grade=(x,z)=>h+rise*(z-a)/d
  t.plot(p,w,d,grade)
  t.plot(p,w+1.078,d)
  const low=min(0,rise)
  // Lower the datum so both ends of a sloping plate have a positive
  // underside clearance, even on the approach next to the station.
  const base={...p,y:p.y-2.84}
  const slab=t.block(base,0,0,w,d,2.84+Math.max(0,rise),2.84+low-.617)
  slab.platform=true
  slab.roofY=grade
  for(const s of sides){
    const parapet=t.block(base,(w/2-.096)*s,0,.182,d,4.053+Math.max(0,rise),2.75+low)
    parapet.roofY=(x,z)=>grade(x,z)+1.132
  }
}

export function hanyao(t){
  const road=t.data.ways.find(f=>f.type===17&&f.pts[0]===3676&&f.pts[1]===6897.625)
  if(!road)return
  const deck=z=>crown(t.data,road,z)
  court(t,3688.607,6686.866,7.952,5.708)
  const lights=[[3687.512,6911.831],[3687.512,6929.413],[3687.512,6946.743]]
  const walk=court(t,3685.604,(exit+6948.742)*.5,2.917,6948.742-exit,lights,1.403)
  for(const z of [6911.21,6922.21,6933.21])walk([3685.604,z],[3685.604,z+11],13.65)
  flight(t,start,abutment,lower)
  flight(t,mid,crest,deck(crest),upper)
  flight(t,exit,far,deck(far))
  let k=0
  function bays(a,h,b,v){
    const n=ceil((b-a)/6.62)
    for(let j=0;j<n;j++){
      const u=j/n,m=(j+1)/n
      segment(t,a+u*(b-a),h+u*(v-h),a+m*(b-a),h+m*(v-h),k++)
    }
    if(b-a>7&&Math.abs(v-h)<.291)t.walk([x,a],[x,b],()=>(h+v)*.5,11.223,'park')
  }
  bays(abutment,lower,mid,upper)
  const sites=[crest,...legs.slice(1,-1),6856.73,6862.618,legs.at(-1),far]
  for(let i=1;i<sites.length;i++){
    const a=sites[i-1],b=sites[i]
    bays(a,deck(a),b,deck(b))
  }
  // A level pier cap must clear the lowest tread across its footprint.
  const depth=1.117
  const deckAt=z=>t.surface(x,z,Infinity,-Infinity)
  for(const z of legs){
    const y=t.data.land(x,z)-.216
    const h=min(deckAt(z-depth/2),deckAt(z+depth/2))-y-.493
    const p=t.add('eastPier',x,z,{y,h})
    t.block(p,0,0,.957,depth,h)
  }
  for(const [a,b,angle,sign] of [[3691.161,6691.575,Math.PI-.361,'southLake'],[3684.178,6898.438,-.211,'northMetro']]){
    const p=t.add('eastSign',a,b,{angle,sign,y:t.data.land(a,b)+.021})
    t.block(p,0,0,.541,.431,2.246)
    t.plot(p,1.432,.878)
  }
}
