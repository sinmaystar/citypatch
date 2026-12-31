import {platform,deck,signs,gallery,shelterHeight} from './plan.js'
import {entrance} from './flanks.js'
import {inspection} from './passengers.js'
import {TRACKSIDE,STONE} from './finishes.js'

export {shelterHeight}

const southEdge=(s,x)=>s.id==='old'&&x< -140?100.65:s.span

export function bays(s,x){
  return s.islands.map(([mid],i)=>{
    const hi=i?(mid+s.islands[i-1][0])/2:southEdge(s,x)
    const lo=i+1<s.islands.length?(mid+s.islands[i+1][0])/2:-s.span
    return {lo,mid,hi,rise:s.id==='old'?.48:1.67}
  })
}

function shelter(s,a,b){
  const x=(a+b)*.5,d=s.span+southEdge(s,x)
  const peak=Math.max(shelterHeight(s,a),shelterHeight(s,b))
  const low=Math.min(shelterHeight(s,a),shelterHeight(s,b))-.83
  const sections=bays(s,x)
  const roof=s.block(x,d/2-s.span,b-a,d,low,peak+sections[0].rise)
  roof.roofY=(x,z)=>{
    const v=s.along(x,z)
    const {lo,mid,hi,rise}=sections.find(q=>v>=q.lo&&v<=q.hi)??sections[0]
    const t=(v-mid)/((v<mid?lo:hi)-mid)
    return s.y+shelterHeight(s,s.across(x,z))+rise*Math.min(1,t)
  }
  s.part('shed',x,0,{a,b})
}

// Example termini served from each station. Only the active platform
// and gate state follow the train. These are not working timetables.
export function boards({id,activePlatform}){
  return id==='old'?{
    arrivals:['baoji','beijing','urumqi','shanghai'],
    departures:[['beijing',activePlatform],['baoji',5],['shanghai',7],['urumqi',9]]
  }:{
    arrivals:['lanzhou','hankou','chengdu','taiyuan'],
    departures:[['hankou',activePlatform],['lanzhou',7],['chengdu',19],['taiyuan',25]]
  }
}

// The drop-off loops rise over the yard. Read the profile at each
// island, allowing six centimetres of bearing into the 63 cm slab.
function bridgePier(s,u,v,nominal,w,d){
  const [x,z]=s.world(u,v)
  const crossing=s.data.road(x,z,1,true)
  const level=crossing?.f.flags&1?crossing.y-s.y:nominal
  const top=level-.57
  const cap=s.id==='old'?.27:.61
  s.solid(u,v,w,d,platform,top,0x9a968d,STONE)
  s.block(u,v,w+cap,d+cap,top-.71,top-.24)
  s.part('bearing',u,v,{w,d,top,cap})
}

// Passenger door pairs while the two trains are stopped. The regular
// spacing is 25.65 m at North and 26.576 m in town. The locomotive on
// the east end of platform 3 leaves one unpaired door.
function waiting(s,z,width){
  const old=s.id==='old',side=old?-1:1
  const bearing=Math.atan2(s.s,s.c)
  const lane=(x,v)=>z+x*s.slope+v
  const pitch=old?26.576:25.65,first=old?-88.76:-3*pitch
  const edge=side*(width*.5-(old?1.46:1.63))
  function pair(a,b){
    s.path(a,lane(a,edge),b,lane(b,edge),platform,2.13).waiting=bearing+(old?0:Math.PI)
  }
  for(let i=0;i<7;i++){
    const u=first+i*pitch
    pair(u-(old&&i===0?3.23:4.27),u+4.27)
  }
  if(old)pair(94.26,102.61)
  const end=s.half-2
  s.path(-end,lane(-end,1.72),end,lane(end,1.72),platform,6.2)
  for(const sign of signs){
    const a=sign*(s.half+26),b=sign*163
    s.path(a,lane(a,-1.81),b,lane(b,-1.81),platform,5.3)
    // Keep companions clear of each canopy mast and road pier.
    for(const [u,v] of old?[[100,130],[146,176]]:[[114,132],[138,170]]){
      const x=sign*u,end=sign*v
      s.path(x,lane(x,-.09),end,lane(end,.24),platform,2.95,true)
    }
    const gate=sign*(s.half-5)
    for(const offset of [-1.5,1.5]){
      const v=lane(sign*s.half,offset)
      s.path(gate-sign*13,v,gate,v,deck,2.21).waiting=bearing+Math.PI*.5*sign
    }
  }
}

export function railway(s){
  const {start,end,islands,span,slope,half}=s
  const central=s.id==='old'
  const roofEdge=central?half:120
  // Western steel trusses span up to 46 m. Pair supports at the
  // foot of the stairs to keep the sight line to the transfer board.
  const columns=central?[-230.8,-184.8,-138.8,133,178,223,268]:[-211,-173,-135,135,173,211]
  for(const [a,b] of [[start,-roofEdge],[roofEdge,end]]){
    const mid=central?(a<0?-145:145):(a+b)/2
    shelter(s,a,mid)
    shelter(s,mid,b)
  }
  s.part('railbed',(start+end)/2,0,{width:end-start})
  // Short canopies link the stairs to the hall inside the drop-off loop.
  if(!central)for(const sign of signs){
    const x=sign*73
    const {reach}=gallery
    entrance(s,sign)
    for(const side of signs){
      const z=side*(span+reach)/2
      s.block(x,z,22,span-reach,13.2,13.9)
      s.part('apron',x,z,{length:span-reach})
    }
  }
  const lines=contactLines(s)
  for(const [i,[z,width]] of islands.entries()){
    const n=i*2+1
    const number=i===0?[1]:i===islands.length-1?[n-1]:[n-1,n]
    if(number.includes(s.activePlatform))waiting(s,z,width)
    for(const [a,b] of [[start,-half],[-half,half],[half,end]]){
      s.floor((a+b)/2,z,b-a,width,0,platform,TRACKSIDE,slope)
      s.part('island',(a+b)/2,z,{a,b,width,number,i})
    }
    for(const sign of signs){
      const x=sign*(half+19)
      const climb=s.stair(x,z+x*slope,-19*sign,0,4.85,platform,deck,.89)
      if(central){
        const u=sign*92.8,v=z+u*slope,offset=2.95
        for(const side of signs)s.block(u,v+offset*side,.62,.62,platform,shelterHeight(s,u)-.88)
        const next=signs.map(side=>Math.min(...lines.map(l=>(l-z)*side).filter(d=>d>0)))
        s.part('stairFrame',u,v,{offset,next,width})
      }
      const v=z+slope*half*sign
      if(!central){
        // Keep the sign edge clear of both central walking lanes.
        const u=sign*12.13
        s.block(u,z,1.84,.33,deck,deck+3.57)
        s.part('wayfinder',u,z,{sign,number})
        if(i>0&&i%2===0)s.part('hanging',sign*25.08,z,{sign,number})
      }
      inspection(s,sign*half,v,sign,number)
      s.part('gate',sign*half,v,{sign,number,width})
      s.block(sign*(half-.27),v,.52,6.11,deck+3.22,deck+4.56)
      if(central)s.block(sign*(half+.35),v,.19,2.71,deck+2.32,deck+4.77)
      for(const side of signs){
        s.block(sign*half,v+side*2.66,.46,.45,deck,deck+4.8)
      }
      if(i%2===1){
        // Follow the island bearing. A horizontal line cuts through
        // the canopy masts in town and through the road piers at North.
        const a=sign*(half+27),b=sign*201
        s.path(a,z+a*slope+1.81,b,z+b*slope+1.81,platform,9.7)
        // The transfer aisle continues on either side of the slope.
        // Stop before the first bridge pier on the island.
        const start=sign*(half+(central?42:27)),end=sign*(half-6)
        s.path(start,climb.z,end,climb.z,climb.height,central?4.57:5.41,central)
        if(central){
          const reach=sign<0?55:25
          s.path(sign*(half+reach),climb.z+sign*1.53,end,climb.z+sign*1.27,climb.height,5.66,true)
        }
      }
    }
    for(const u of columns){
      const v=z+u*slope
      s.block(u,v,1.02,1.02,platform,shelterHeight(s,u)-.49)
      s.part('mast',u,v,{i,number})
    }
    // Place each bridge support in an island, clear of the train gauge.
    if(!central){
      const outer=z<78?106.53+z*.0138:111.56-z*.051
      for(const u of [-110.6,-102,92.25+z*.004,outer]){
        bridgePier(s,u,z+u*slope,u< -110?12.225:7.04,1.55,1.68)
      }
    }else{
      const u=142+z*.0123
      bridgePier(s,u,z+u*slope,7.345,.68,.74)
    }
  }
  if(central)s.solid(143.36,100.14,.78,.82,0,6.775,0xb7ada1,STONE)
  // A suspended contact wire over every running line. Leave room for
  // the pedestrian bridge and road decks where they cross the yard.
  for(const z of lines)s.part('wire',0,z)
}

// Measured crossings of the centreline. The old yard has two
// additional running lines between the island platforms.
function contactLines(s){
  return s.id==='old'
    ?[-85.3,-78.6,-63.4,-58.2,-42.2,-37.2,-23.1,-15.5,-9.6,4.9,11.1,26.1,32.3,48.3,54,68.6,74.3,79.6]
    :[-176.6,-170.9,-154.8,-148.8,-132.7,-127.8,-111.8,-105.7,-90,-84.7,-68.2,-62.6,-46.8,-39.2,
      -22.8,-16.8,-1.5,4.6,20.2,26.7,42.2,48.5,63.3,69.9,84.4,89.5,106.4,112.6,128.1,134.4,147.9,
      155.5,171.2,177.3]
}
