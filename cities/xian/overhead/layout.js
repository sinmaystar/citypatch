import {approachRoads,local,position,surveyOverhead} from './survey.js'
import {connect,coveredPaths,reserveAccess} from './access.js'
import {forecourts} from './forecourt.js'
import {tollPlan,railPlan} from './plan.js'
import {bents,islands,slab} from './foundations.js'

const {abs,max,min,cos,PI}=Math

export function reserveOverhead(data,claimed){
  const sites=surveyOverhead(data)
  // On Zhangba 4th Rd the survey tags an entire office compound as
  // a building, including the four individual blocks and the guideway.
  const mobile=data.buildings[133418]
  if(mobile.pts[0]!==-7545.625||mobile.pts[1]!==7785||mobile.pts.length!==16)throw Error('Misregistered Zhangba site')
  claimed.add(mobile)
  data.buildings[133419].name=mobile.name
  // A second narrow polygon follows the median north of Shuangzhai,
  // on top of the running lines. It is absent in the regional survey.
  const strip=data.buildings[155200]
  if(strip.pts[0]!==8608.75||strip.pts[1]!==-12767)throw Error('Shuangzhai median')
  claimed.add(strip)
  for(const q of sites)claimed.add(q.f)
  reserveAccess(data,sites,claimed)
  data.overhead={sites,tiles:new Map(),gates:new Map(),arrivals:[],
    onPlaza:forecourts(data,sites),covered:coveredPaths(data,sites)}
}

export function crown(q,v){
  const t=min(1,abs(v)/(q.d*.5+.96))
  if(q.line===5)return q.eave+q.rise*(1-t*.897+.2*max(0,t-.83))
  if(q.line===14)return q.eave+q.rise*(1-t*t)
  if(q.line===0)return q.eave+q.rise*(1-t*t*t)
  return q.eave+q.rise*(.523+.477*cos(t*PI*.967))
}

function station(data,q,roads){
  railPlan(q)
  // Hold the beams above the approach road at the low end of a sloping site.
  for(const k of [-1,1])for(const s of [-1,1]){
    const [x,z]=position(q,k*q.w*.48,s*q.d*.41)
    q.underside=max(q.underside,min(q.track-1.2,data.grade(x,z)-q.y+5.92))
  }
  if(q.gallery){
    // At this ground-level stop the access bridges meet the concourse
    // above the tracks. Only the bridges need free-standing piers.
    q.posts=[]
    q.beams=[]
    const upper={...q,underside:q.gallery}
    connect(data,upper,roads)
    q.links=upper.links
    slab(data,q,0,0,q.w,q.d,q.gallery,q.gallery+.52)
  }else{
    bents(data,q,roads)
    connect(data,q,roads)
  }
  slab(data,q,0,0,q.w,q.d,q.underside,q.track-.12)
  for(const p of q.platforms)slab(data,q,p.u,p.v,p.w,p.d,q.track-.12,q.platform)
  for(const s of [-1,1]){
    slab(data,q,0,s*(q.d*.5-.154),q.w,.31,q.track-.18,q.eave)
  }
  const roof=slab(data,q,0,0,q.w+2.68,q.d+1.92,q.eave-.34,q.eave+q.rise)
  roof.roofY=(x,z)=>q.y+crown(q,local(q,x,z)[1])
}

export function installOverhead(data){
  const {sites,tiles}=data.overhead
  for(const q of sites){
    q.y=data.grade(q.x,q.z)
    const roads=approachRoads(data,q.f)
    if(q.line<0){
      tollPlan(data,q,roads)
      islands(data,q,roads)
      slab(data,q,0,0,q.w,q.d,q.underside,q.eave+.36)
    }else station(data,q,roads)
    const tile=data.tile(q.f.x,q.f.z)
    if(!tiles.has(tile.id))tiles.set(tile.id,[])
    tiles.get(tile.id).push(q)
  }
}
