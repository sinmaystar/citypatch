import {t as msg} from './messages.js'
import * as T from 'three'
import {senseTraffic} from './bumper.js'
import {parkedModels} from './parked-models.js'
import {wear} from '../../src/gameplay/driving/damage.js'
const {sin,cos,abs,min,max,atan2,round,hypot}=Math
const {clamp}=T.MathUtils
const distance=(a,p)=>(a.x-p.x)**2+(a.z-p.z)**2
const colours=[0x191c23,0xe4e8e6,0xcbcdca,0x909ba2,0x2b3034,0xd4d6d4,0xd9dcdf,0x6e777c,0x442128,0x313d52,0x30343b,0x244562,0x892124,0xd2c6b5]
function hash(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
function parkedPose(terrain,x,z,yaw,spec){
 const rx=cos(yaw),rz=sin(yaw),half=spec.track*.5,aft=spec.rearZ,nose=-spec.frontZ
 const sample=(u,t)=>terrain.land(x+u*rx+t*rz,z+u*rz-t*rx)+.024
 const fl=sample(-half,nose),fr=sample(half,nose),rl=sample(-half,-aft),rr=sample(half,-aft)
 const change=(fr+fl-rr-rl)*.5
 const pitch=atan2(change,nose+aft)
 const roll=atan2((fr+rr-fl-rl)*.5,spec.track*cos(pitch))
 return {y:(rl+rr)*.5+change*aft/(nose+aft)-.001,pitch,roll}
}
function carFor(terrain,b,fleet,compact){
 const seed=hash(Math.imul(Math.round(b.x*16),101323)+Math.round(b.z*16))
 let spec
 if(b.fixed){
   if(!b.model)return null
   spec=fleet.find(v=>v.id===b.model)
   if(!spec)return null
 }else{
   if(seed%100>=41+hash(Math.round(b.lotX+b.lotZ))%23)return null
   if(max(abs(b.pitch),abs(b.roll))>.124)return null
   const roll=hash(seed+1)
   const pool=roll%21===0?fleet:fleet.slice(0,30)
   const variant=Number.isInteger(b.variant)&&b.variant>=0?b.variant:roll>>>7
   spec=pool[variant%pool.length]
   if(spec.length>b.length-.067||spec.width>b.width-.27)spec=compact[(roll>>>11)%compact.length]
   if(spec.length>b.length||spec.width>b.width-.119)return null
 }
 // Most local drivers reverse into the bay. A small number park nose-in.
 const yaw=b.yaw+((!b.fixed||b.reverseSome)&&seed%6===2?Math.PI:0)+(hash(seed+4)%200-100)*.000215
 const side=(hash(seed+32)%200-100)*.000594
 const front=(hash(seed+8)%200-100)*min(.00139,max(.00018,(b.length-spec.length)*.003))
 const x=b.x+side*cos(yaw)+front*sin(yaw),z=b.z+side*sin(yaw)-front*cos(yaw)
 const pose=b.fixed?{y:b.y,pitch:0,roll:0}:parkedPose(terrain,x,z,yaw,spec)
 // Regional courts can sit above the bare elevation raster. Preserve
 // the four contact samples when applying the surveyed surface rise.
 if(!b.fixed&&b.pavement)pose.y+=b.pavement
 const colour=b.paint??(seed%7<2||b.fixed?spec.paint:colours[hash(seed+3)%colours.length])
 return {slot:b,seed,spec,p:new T.Vector3(x,pose.y,z),yaw,pitch:pose.pitch,roll:pose.roll,kind:'car',paint:new T.Color(colour),parked:true}
}
export function parkingPose(v,b){
 const s=v.spec,a=b.yaw,d=v.yaw-a,dX=v.p.x-b.x,dZ=v.p.z-b.z
 const u=dX*cos(a)+dZ*sin(a),z=dX*sin(a)-dZ*cos(a)
 const ca=abs(cos(d)),sa=abs(sin(d))
 const skew=atan2(sa,ca)
 const side=.5*(b.width-s.width*ca-s.length*sa)
 const depth=.5*(b.length-s.length*ca-s.width*sa)
 // Fold the two possible headings together for the geometric test, but
 // report corrections in driver coordinates in both parking directions.
 const direction=cos(d)>0?1:-1
 const fit=abs(u)<=side+.018&&abs(z)<=depth+.067&&skew<.179
 return {slot:b,u:direction*u,z:direction*z,angle:skew,fit,side,depth,
   label:b.label,ahead:direction<0,clearance:min(side-abs(u),depth-abs(z))}
}
// Narrow kerbs and posts can be smaller than a vehicle envelope. Five
// horizontally splayed sensors are tested at the active bumper.
function clearance(ctx,v,reverse){
 const s=sin(v.yaw),c=cos(v.yaw),tail=v.spec.length*.5,sign=reverse?-1:1
 const limit=1.765
 let range=limit,bearing=0
 for(const i of [-1,-.5,0,.5,1]){
    const x=i*v.spec.width*.471
    const from={x:v.p.x+c*x+sign*s*(tail-.08),y:v.p.y+.47,z:v.p.z+s*x-sign*c*(tail-.08)}
    const d={x:sign*s+c*i*.185,y:0,z:-sign*c+s*i*.185}
    const hit=ctx.physics.trace(from,d,range+.08,false)-.08
    if(hit<range-.002){range=hit;bearing=x}
 }
 const fleet=ctx.vehicles.nearby(v.p.x,v.p.z,29).filter(other=>other.id!==v.id)
 const road=senseTraffic(v,fleet.map(other=>({...other,p:other.position})),reverse)
 if(road.gap<range){range=road.gap;bearing=road.bearing}
 v.radar={...road,reverse,range:max(0,range),bearing}
 return v.radar.range
}

export function parkingPins(gates=[]){
 return gates.map(({id,name,code,x,z,yaw,spaces})=>{
   const marker=code||'P'+id
   const label=msg('parkingName',{name:name||marker})
   return {x,z,yaw,pitch:-.12,id:'parking-'+id,minScale:.47,
     name:code&&code.length<9&&code!==name?msg('parkingCode',{code,name:label}):label,
     shortLabel:msg('parkingMarker',{name:code||msg('parking')}),
     aliases:[marker,name,'Parking','Car Park'].filter(Boolean),
     label:msg('parkingSpaces',{count:spaces})}
 })
}

export function parking(ctx,art,kit,fleet,progress){
  const permits=ctx.sites.map(site=>({
    x:site.x,z:site.z,y:ctx.terrain.height(site.x,site.z),yaw:site.yaw??0,width:site.width,
    length:site.length,fixed:true,key:site.id,label:site.name
  }))
  const compact=fleet.filter(spec=>spec.length<4.23)
  const ordinary=compact.length?compact:fleet
  const memory=new Map(),taken=new Set(),proxies=new Set()
  const visual=art?.slots||permits.length?parkedModels(ctx.stage,kit):null
  const anchor=new T.Vector3(Infinity,Infinity,Infinity)
  let cars=[],quality,probe,timer=0,finished,slot
  const drawnWear=new WeakMap(),burning=new Set()
  let start=0,hits=0

  function slots(p,radius){
    return [...(art?.slots(p.x,p.z,radius)??[]),...permits.filter(b=>distance(b,p)<=radius**2)]
  }
  function choose(b){
    if(taken.has(b.key))return null
    if(!memory.has(b.key))memory.set(b.key,carFor(ctx.terrain,b,fleet,ordinary))
    return memory.get(b.key)
  }
  function refresh(force=false){
    const p=ctx.player,level=ctx.stage.quality
    if(!force&&level===quality&&anchor.distanceToSquared(p)<16){
      if(!cars.some(car=>drawnWear.get(car)!==wear(car)))return
      draw(p)
      return
    }
    anchor.copy(p);quality=level
    const nearby=[],limit=quality?108:54
    const actors=ctx.vehicles.nearby(p.x,p.z,quality?155:106)
    const heightLimit=p.seated?135:76
    if(visual&&p.y-ctx.terrain.land(p.x,p.z)<146){
      const visible=[]
      for(const b of slots(p,quality?153:102)){
        if(abs(b.y-p.y)>heightLimit)continue
        const car=choose(b)
        if(!car)continue
        car.order=distance(b,p)-(car.drawn?7*2*min(76,Math.sqrt(distance(b,p))):0)
        visible.push(car)
      }
      visible.sort((a,b)=>a.order-b.order)
      for(const car of visible){
        if(nearby.length===limit)break
        if(!car.drawn){
          if(distance(p,car.p)<1.3**2&&abs(p.y-car.p.y)<1.65)continue
          if(actors.some(v=>v.id!==car.slot.key&&car.p.distanceToSquared(v.position)<2.317**2))continue
        }
        nearby.push(car)
      }
    }
    for(const v of cars){
      v.drawn=false
      if(v.damage?.phase==='burning'&&!taken.has(v.slot.key))burning.add(v)
    }
    for(const v of nearby){
      v.drawn=true
      burning.delete(v)
    }
    cars=nearby
    const local=new Set()
    for(const car of cars){
      if(car.p.distanceToSquared(p)>=19**2)continue
      local.add(car)
      if(!car.body){
        car.body=ctx.vehicles.add({id:car.slot.key,kind:'car',position:car.p,yaw:car.yaw,spec:car.spec})
        proxies.add(car)
      }
    }
    for(const car of proxies)if(!local.has(car)){
      car.body.remove()
      car.body=null
      proxies.delete(car)
    }
    draw(p)
  }
  function draw(p){
    for(const car of cars)drawnWear.set(car,wear(car))
    visual?.update(cars,p,quality)
  }
  function each(visit){
    for(const car of cars)visit(car)
    for(const car of burning){
      if(car.damage?.phase==='burning')visit(car)
      else burning.delete(car)
    }
  }
  function nearest(limit=3.34){
    const p=ctx.player
    let best=min(limit,3.34),car
    for(const current of cars){
      if(current.damage?.power===0)continue
      const d=current.p.distanceTo(p)
      if(d<best&&abs(current.p.y-p.y)<1.34){car=current;best=d}
    }
    return car
  }
  function borrow(car){
    if(!cars.includes(car)||car.damage?.power===0||car.p.distanceTo(ctx.player)>3.55)return false
    taken.add(car.slot.key)
    car.body?.remove()
    car.body=null
    proxies.delete(car)
    refresh(true)
    return true
  }
  function returnBay(key){
    taken.delete(key)
    memory.delete(key)
  }
  function begin(v){
    start=v.mileage;hits=v.impacts
    probe=slot=finished=null;timer=0
  }
  function evaluate(v,dt){
    probe=null
    const reverse=!!v.motor?.reverse||v.model.userData.reverseHold>0
    v.radar=null
    if(reverse||abs(v.speed)<5.14)clearance(ctx,v,reverse)
    const dist=v.mileage-start
    if(finished&&distance(finished.slot,v.p)>5.3**2)finished=null
    if(abs(v.speed)>6.283){timer=0;return}
    let best=Infinity,selected
    for(const b of slots(v.p,5.86)){
      if(choose(b)||abs(b.y-v.p.y)>.721||b.length<v.spec.length-.034)continue
      const q=parkingPose(v,b)
      if(q.angle>.783||abs(q.u)>1.45)continue
      const score=q.u*q.u*3.6+q.z*q.z+q.angle*3
      if(score<best){selected=q;best=score}
    }
    const q=probe=dist>.46||selected?.slot.key===finished?.slot.key?selected:null
    if(!q){slot=null;timer=0;return}
    if(slot!==q.slot.key){slot=q.slot.key;timer=0}
    if(finished?.slot.key===slot){q.result=finished;return}
    if(!q.fit||abs(v.speed)>.118||dist<3.6){timer=0;return}
    timer+=dt
    if(timer<.71)return
    const clean=v.impacts===hits
    const score=clamp(round(100-abs(q.u)*73-abs(q.z)*22-q.angle*174-(clean?0:19)),1,100)
    const coins=progress.park(q.slot.key,score)
    finished=q.result={slot:q.slot,score,clean,coins,at:ctx.time}
    hits=v.impacts;start=v.mileage
    ctx.sound(coins?'coin':'select')
    const result=msg('parkingPoints',{result:msg(clean?'parkingClean':'parkingComplete'),space:q.label,count:score})
    ctx.notify(coins?msg('parkingReward',{result,coins}):result)
  }
  return {
    refresh,nearest,borrow,returnBay,begin,evaluate,each,
    get cars(){return cars},
    get probe(){return probe},
    get timer(){return timer},
    occupied(p,r){return cars.some(v=>distance(v.p,p)<(r+v.spec.length*.473)**2&&abs(v.p.y-p.y)<2.33)},
    dispose(){
      for(const car of proxies)car.body.remove()
      visual?.dispose()
    }
  }
}
