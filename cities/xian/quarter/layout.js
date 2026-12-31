import {contains,index,key} from '../../../src/engine/survey/data.js'
import {courtLift,mosqueLot,courts} from './courts.js'
import {teaLot,teahouse} from './teahouse.js'
import {face,position} from '../heritage/layout.js'
import {yardLot} from './dapi/yard.js'
import {dapiLot} from './dapi/court.js'
import {northLot} from './xiaopi/courts.js'
import {piyuanLot} from './piyuan.js'
import {houseLot} from './guangji/rows.js'
import {marketPlan,alleyLot} from './lanes.js'
import {claimsWest,installWest} from './west/plan.js'
import {installGuangji,forecourt} from './guangji/layout.js'
import {boulevard} from './west/boulevard.js'
import trades from './trades.json' with {type:'json'}

// The bridge across the east end of Xiyangshi bears on the two shops.
// The west side remains passable at street level under the whole span.
function gateway(q){
  const x=-379.2,z=-414
  const gate={x,z,angle:-Math.PI/2,y:q.grade(x,z),w:4.48,d:1.63,id:'hall',portal:true}
  q.add('gate',gate)
  q.block(gate,0,0,gate.w,gate.d,7.2,3.62)
  for(const side of [-1,1])q.block(gate,side*4.949,0,.526,gate.d+.12,6.65,3.132)
  q.block(gate,0,0,2.39,1.29,9.27,7.2)
}

export function claimsQuarter(f){
  return teaLot(f)||mosqueLot(f)||alleyLot(f)||claimsWest(f)||houseLot(f)||piyuanLot(f)||northLot(f)||dapiLot(f)||yardLot(f)
}

export function installQuarter(data){
  if(data.quarter)return data.quarter
  const tiles=new Map(),floors=new Map()
  function add(kind,site,x=site.x,z=site.z){
    const {id}=data.tile(x,z)
    if(!tiles.has(id))tiles.set(id,{})
    const list=tiles.get(id)[kind]??=[]
    list.push(site)
  }
  function block(site,x,z,w,d,h,bottom=0){
    const frame=face(site,0)
    const corners=[...position(frame,x-w,z-d),...position(frame,x+w,z-d),
      ...position(frame,x+w,z+d),...position(frame,x-w,z+d)]
    return data.obstacle(corners,site.y,h,bottom)
  }
  function floor(site,x,z,w,d,h){
    const slab=block(site,x,z,w,d,h)
    slab.platform=true
    slab.noLens=true
    index(floors,slab,0)
  }
  function grade(x,z){
    return data.land(x,z)+Math.max(courtLift(x,z),q.lift(x,z))
  }
  function surface(x,z,upTo,y){
    if(street&&x< -1600)return street(x,z,y,upTo)
    if(x< -1420||x> -330||z< -1130||z> -96)return y
    const h=Math.max(courtLift(x,z),q.lift(x,z))
    if(h){
      const top=data.land(x,z)+h
      if(top<=upTo)y=Math.max(y,top)
    }
    const slabs=floors.get(key(Math.floor(x/64),Math.floor(z/64)))
    if(slabs)for(const slab of slabs){
      const level=slab.baseY+slab.h
      if(level>y&&level<=upTo&&contains(slab,x,z))y=level
    }
    return y
  }
  function reserve(x,z,r=0){
    if(forecourt(x,z,r)||west(x,z,r))return true
    if(x< -1420-r||x> -330+r||z< -1130-r||z> -96+r)return false
    return !!courtLift(x,z,r+1)||!!q.lift(x,z,r+1)
  }
  const staff=[],vendorLimit=16
  function vendors(visible,p,hour){
    if(hour<trades.opening||hour>=trades.closing)return
    const close=[]
    for(const actor of staff){
      if(actor.hours&&(hour<actor.hours.opening||hour>=actor.hours.closing))continue
      const d=(p.x-actor.x)**2+(p.z-actor.z)**2+(p.y-actor.y)**2
      if(d<38**2)close.push({actor,d})
    }
    close.sort((a,b)=>a.d-b.d)
    for(let i=0;i<Math.min(close.length,vendorLimit);i++)visible.push(close[i].actor)
  }
  const q={tiles,add,block,floor,grade,surface,reserve,staff,vendors,vendorLimit,paths:[],trees:[],claims:claimsQuarter}
  courts(data,q)
  marketPlan(data,q)
  const west=installWest(data,q),street=boulevard(data,q)
  installGuangji(data,q)
  teahouse(q)
  gateway(q)
  return data.quarter=q
}
