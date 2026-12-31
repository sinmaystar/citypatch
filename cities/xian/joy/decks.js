import {contains} from '../../../src/engine/survey/data.js'
import {block,solid} from '../mall/shape.js'
import {slope} from '../mall/layout.js'
import {segment} from './footprint.js'

const {PI,max,min,sin,cos,ceil,abs}=Math

export const levels=[422.06,427.22,432.48,437.38,442.24,446.62]
export const [basement,street,,,terrace,roof]=levels
export const lawn=[1340,4659.875,1406.75,4734]
export const lobby=[1356,4675,1392,4699]
export const lift={x:1387.75,z:4682.18,w:4.34,d:4.16}
export const canopy=[1263,4771.085,1386,4781.165]

export const rectangle=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]]
export const inside=([l,t,r,b],x,z)=>x>=l&&x<=r&&z>=t&&z<=b

function rounded(l,t,r,b,radius){
  const ring=[]
  const centres=rectangle(l+radius,t+radius,r-radius,b-radius)
  for(const [i,[x,z]] of centres.entries()){
    for(let j=0;j<=6;j++){
      const a=(i-2+j/6)*PI/2
      ring.push([x+radius*cos(a),z+radius*sin(a)])
    }
  }
  return ring
}

export function rim(ring){
  return ring.map((a,i)=>segment(a,ring[(i+1)%ring.length]))
}

function opening(ring){
  const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
  return {left:min(...xs),right:max(...xs),top:min(...zs),bottom:max(...zs),pts:Float32Array.from(ring.flat())}
}

function platform(data,ring,holes,y){
  const slab=data.obstacle(ring.flat(),0,y,y-.48)
  if(holes.length)slab.innerRings=holes.map(opening)
  return {ring,holes,y,slab}
}

function service(data,site){
  const [l,t,r,b]=[1252,4727,1370,4799]
  const ring=rectangle(l,t,r,b)
  for(const wall of rim(ring))solid(data,wall,0,0,wall.span+.11,.27,basement-.3,street)
  site.lower=ring
  site.floors.push(platform(data,ring,[],basement))
}

// Preserve the footprint of the original sunken court beside the canopy.
// The two transverse bridges split one visual well into three openings.
function upper(data,site){
  const {ring,floors,well}=site
  const {left,top,right,bottom}=opening(well)
  const atrium=rounded(left+.75,top+.75,right-.75,bottom-.75,5.5)
  const sky=[
    rounded(1260,4770.75,1299,4781.5,4.35),
    rounded(1304,4770.75,1340,4781.5,4.16),
    rounded(1345,4770.75,1389,4781.5,4.35)
  ]
  const down=rectangle(1347,4773.25,1362,4779)
  const up=rectangle(1364,4684.75,1379,4690.5)
  floors.push(platform(data,ring,[atrium,down],street))
  for(const y of levels.slice(2,5))floors.push(platform(data,ring,[atrium,up,...sky],y))
  const apron=ring.filter(([x,z])=>x<=lawn[0]||z>=lawn[3])
  apron.splice(apron.findIndex(([x,z])=>x===lawn[0]&&z===lawn[1]),0,[lawn[0],lawn[3]])
  site.top=platform(data,apron,[atrium],roof)
  site.garden=platform(data,rectangle(...lobby),[],roof)
  site.dome=platform(data,atrium,[],roof+.45)
  Object.assign(site,{atrium,sky,up,down})
}

function conveyor(data,site,hole,z,w,a,b,speed,stairs=false){
  const l=hole[0][0],r=hole[1][0]
  const length=stairs?10.46:abs(a-b)*Math.sqrt(3)
  const start=(l+r-length)/2,end=start+length
  const count=ceil(abs(b-a)/(stairs?.156:.181))
  const run={hole,l,r,z,w,a,b,start,end,stairs,count,speed:speed*1.51*length/count}
  site.runs.push(run)
  const n=ceil(length/.96)
  for(let i=-1;i<=n;i++){
    const x=i<0?l:start+length*i/n,u=i===n?r:start+length*(i+1)/n
    const y=slope(run,x),v=slope(run,u)
    const span=(x+u)/2
    block(data,span,z,u-x,w,min(y,v)-.56,max(y,v)).roofY=x=>slope(run,x)
    for(const s of [-1,1]){
      block(data,span,z+s*(w/2-.062),u-x,.148,min(y,v)-.07,max(y,v)+1.16).roofY=x=>slope(run,x)+1.16
    }
  }
}

function stairs(data,site){
  const {down,up,atrium}=site
  const x=atrium[0][0]
  conveyor(data,site,rectangle(x,4747.625,x+12.56,4760.125),4753.875,12.5,street,basement,0,true)
  for(let i=0;i<4;i++){
    const hole=i?up:down
    const a=levels[i],b=levels[i+1]
    for(const s of [-1,1]){
      const z=hole[0][1]+2.875+s*1.4375
      conveyor(data,site,hole,z,2.875,a,b,s)
    }
  }
}

function guards(data,site){
  function rail(a,b,y){
    const wall=segment(a,b)
    solid(data,wall,0,0,wall.span,.107,y-.025,y+1.17)
    site.rails.push({...wall,y})
  }
  for(const {y,holes} of site.floors)for(const hole of holes){
    for(const [i,a] of hole.entries()){
      const b=hole[(i+1)%hole.length]
      if(hole===site.up||hole===site.down){
        if(a[0]===b[0])continue
      }
      if(hole===site.atrium&&y===street&&a[0]<1265.38&&b[0]<1265.38){
        rail(a,[a[0],4760.125],y)
        rail([a[0],4747.625],b,y)
      }else rail(a,b,y)
    }
  }
}

export function circulation(data,site){
  service(data,site)
  upper(data,site)
  stairs(data,site)
  guards(data,site)
  block(data,lift.x,lift.z,lift.w,lift.d,street,roof)
}

export function runAt(site,{x,y,z}){
  if(x<1265||x>1379||z<4684||z>4780)return
  return site.runs.find(f=>x>=f.l&&x<=f.r&&abs(z-f.z)<f.w/2&&abs(slope(f,x)-y)<.443)
}

export function deck(site,x,z,upTo,y){
  if(x<1239||x>1409||z<4656||z>4871)return y
  for(const {slab} of site.decks){
    if(slab.h>upTo||slab.h<=y||!contains(slab,x,z))continue
    y=slab.h
  }
  for(const f of site.runs){
    if(x<f.l||x>f.r||abs(z-f.z)>f.w/2)continue
    const h=slope(f,x)
    if(h<=upTo)y=max(y,h)
  }
  return y
}
