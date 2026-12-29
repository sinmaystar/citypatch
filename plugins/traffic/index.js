import {t as msg} from './messages.js'
import * as T from 'three'
import * as fleet from '../../src/models/vehicles/fleet/cars.js'
import {inflate} from '../../src/engine/archive.js'
import {random} from '../../src/models/structures/kit.js'
import {crossingCall} from './crossing.js'
import {atTaxiTerminus,planTaxiStop,taxiLanding,terminalTaxiLanding} from './taxi-stop.js'
import {roadClearance} from './clearance.js'
import {openMouth} from './mouths.js'
import {pedestrianRadius,playerContact,previousCar} from './contact.js'
import {protectedCars,driverIntrusion,driverYield,bodyGap} from './yield.js'
import {seatedDriver,passingCrew} from './cabins.js'
import {platformAt,timetable,enteringService,launchBus,waitLabel,platformExit} from './bus.js'
import {dispatchGap,guidePassenger} from './priority.js'
import {shuttleAt,terminalControl,transferStop,airportWait} from './shuttle.js'
import {busRoutes,beginService,routeLabel,stationOf,stopName} from './routes.js'
import {trafficModels} from './models.js'
import {fleetDamage} from '../../src/gameplay/driving/damage.js'
import {beginLane,extendLane,locate,controlIndex,drivingControls,signalSpeed,localStreets,diff,clamp,taxiRoute,taxiGap,inJunction,reservedLane} from './path.js'

const {sin,cos,abs,floor,max,min,hypot,sqrt,exp}=Math
const stream=514013
const speedLimit=[21.7,13.5,9.97,6.6]
const speedFor=(road,f)=>min(road.postedSpeed(f)||Infinity,f.type===16&&!road.expressway(f)?14.67:speedLimit[f.type-16])
const passengerCars={taxi:fleet.garage.filter(q=>q.taxi),estate:fleet.garage.filter(q=>q.kind==='estate'),saloon:fleet.garage.filter(q=>q.kind==='saloon')}
const transport=v=>v.kind==='bus'||v.kind==='taxi'
const stalled=v=>v.damage?.power===0
function stopMotor(v){
   v.speed=v.accel=v.backing=v.reverseSpeed=0
   v.brake=true;v.signal=0
}
const name=v=>v.kind==='bus'?routeLabel(v):msg('taxi')
const dist2=(p,q)=>(q.x-p.x)**2+(q.z-p.z)**2

function doorDirection(player,vehicle){
 const x=vehicle.x-player.x,z=vehicle.z-player.z
 const forward=x*sin(player.yaw)-z*cos(player.yaw)
 const right=x*cos(player.yaw)+z*sin(player.yaw)
 if(abs(forward)>=abs(right))return msg(forward>=0?'doorAhead':'doorBehind')
 return msg(right>=0?'doorRight':'doorLeft')
}

function car(buses,goods,id,kind,seed,rank,selected){
 const rand=random(seed)
 const pool=kind==='bus'?buses:kind==='goods'?goods:passengerCars[kind]
 const model=selected??pool[((seed>>>10)^seed>>>5)%pool.length]
 const {length,width}=model,height=model.height+(kind==='taxi'?.167:0)
 if(kind!=='taxi')kind=model.kind
 return {id,seed,rand,kind,model,length,width,height,rank,p:new T.Vector3(),speed:0,accel:0,hold:0,served:null,age:0,
    scale:.82+.26*rand(),fx:0,fz:-1,rx:1,rz:0,spin:0,yaw:0,steer:0,pitch:0,roll:0,wait:0,
    brake:false,doors:0,signal:0,halt:null,obstacle:Infinity,control:Infinity}
}
function vacancy(v,vehicles,player,pedestrians,nearby,reset){
 const p=v.p
 if(v.blocked||inJunction(v)||p.y<.1||v.inside(p.x,p.z))return false
 if(v.road.laneBlocked?.(v.f,{x:p.x,y:p.y,z:p.z,fx:v.fx,fz:v.fz},v.width,v.length,v.height))return false
 const dd=dist2(p,player)
 if(dd<(reset?6.9:56)**2||dd>410**2)return false
 if(!reset&&dd<136**2&&(p.x-player.x)*sin(player.yaw)-(p.z-player.z)*cos(player.yaw)>-4)return false
 for(const b of vehicles){
   const x=b.p.x-p.x,z=b.p.z-p.z
   if(abs(x)>48||abs(z)>48||abs(b.p.y-p.y)>2.4)continue
   const side=x*v.rx+z*v.rz,long=x*v.fx+z*v.fz
   if(intersects(v,b))return false
   const along=v.fx*b.fx+v.fz*b.fz
   // Initial spacing should leave a full passenger vehicle's length,
   // braking distance and room to merge. Avoid populating every small
   // roundabout segment as though it were a separate street.
   if(abs(side)<(b.width+v.width)*.5+.68&&abs(long)<(b.length+v.length)*.5+(along>.32?31.5:15.8))return false
   if(x*x+z*z<(along>-.62?9.26**2:3.75**2))return false
 }
 for(const w of pedestrians){
   if(abs(p.y-w.y)>1.86)continue
   const x=w.x-p.x,z=w.z-p.z
   if(abs(x*v.fx+z*v.fz)<v.length*.5+1.29&&abs(x*v.rx+z*v.rz)<v.width*.5+.686)return false
 }
 for(const b of nearby)if(!b.waterborne&&abs(p.y-b.position.y)<max(2.316,v.height)&&dist2(p,b.position)<((v.length+b.length)*.5+2.7)**2)return false
 return true
}

// Separating-axis test on both oriented footprints. The last safe pose is
// retained for unusual cases where multiple incoming lanes abruptly merge.
function intersects(a,b){
 const x=b.p.x-a.p.x,z=b.p.z-a.p.z
 if(abs(x)>13.2||abs(z)>13.2||abs(a.p.y-b.p.y)>2.36)return false
 const c=abs(a.fx*b.fx+a.fz*b.fz),s=abs(a.rx*b.fx+a.rz*b.fz)
 return abs(x*a.rx+z*a.rz)*2<a.width+b.width*c+b.length*s+.096
     && abs(x*a.fx+z*a.fz)*2<a.length+b.length*c+b.width*s+.096
     && abs(x*b.rx+z*b.rz)*2<b.width+a.width*c+a.length*s+.096
     && abs(x*b.fx+z*b.fz)*2<b.length+a.length*c+a.width*s+.096
}
function remember(v){
 const old=v.prev??={p:new T.Vector3(),width:v.width,length:v.length}
 old.p.copy(v.p);old.height=v.height
 old.fx=v.fx;old.fz=v.fz;old.rx=v.rx;old.rz=v.rz
 old.arc=v.arc;old.spin=v.spin;old.steer=v.steer
 old.yaw=v.yaw;old.pitch=v.pitch;old.roll=v.roll
}
function restore(v){
 if(v.arc===v.prev.arc&&v.yaw===v.prev.yaw)return false
 v.arc=v.prev.arc;v.spin=v.prev.spin;v.accel=v.speed=0;v.brake=true
 locate(v.road,v,0);v.steer=v.prev.steer
 const a=v.prev
 v.p.copy(a.p);v.yaw=a.yaw;v.fx=a.fx;v.fz=a.fz;v.rx=a.rx;v.rz=a.rz
 v.pitch=a.pitch;v.roll=a.roll
 v.hold=max(v.hold,.239);v.gridlock=(v.gridlock||0)+1
 // A tightly offset corner can leave the outside wing touching a waiting
 // vehicle. Give that driver a short, deliberate reverse correction.
 // A correction already meeting another bumper must be cancelled.
 // Repeating that reverse move can leave an entire queue wedged, even
 // when the lane in front has been clear for minutes.
 if(v.backing>0){v.backing=0;v.gridlock=0;return true}
 if(v.gridlock>=5&&!v.halt&&v.wait>1.1&&v.arc-v.path[0].s>3.5&&!v.queued){
   v.backing=1.431+v.rand()*.733
   v.gridlock=0
 }
 return true
}
function impact(damage,a,b){
 // Closing speed along the contact line excludes two bodies travelling
 // together through a merge and reversing out of an existing overlap.
 const dx=b.p.x-a.p.x,dz=b.p.z-a.p.z,d=hypot(dx,dz)
 if(d<.001)return
 const speed=((a.speed*a.fx-b.speed*b.fx)*dx+(a.speed*a.fz-b.speed*b.fz)*dz)/d
 if(speed<=0)return
 const inner=a.length/(a.length+b.length)
 const point={x:a.p.x+dx*inner,y:max(a.p.y,b.p.y)+min(a.height,b.height)*.52,z:a.p.z+dz*inner}
 damage.crash(a,speed,point)
 damage.crash(b,speed,point)
}
function reserve(vehicles,damage){
 for(let pass=0;pass<5;pass++){
   let change=false
   for(let i=0;i<vehicles.length;i++){
     const a=vehicles[i]
     for(let j=i+1;j<vehicles.length;j++){
       const b=vehicles[j]
       if(!intersects(a,b))continue
       if(!intersects(a.prev,b.prev))impact(damage,a,b)
       if(!intersects(a.prev,b)){change=restore(a)||change;continue}
       if(!intersects(a,b.prev)){change=restore(b)||change;continue}
       change=restore(a)||change;change=restore(b)||change
     }
   }
   if(!change)return
 }
}
function approach(v,p,halfLength,halfWidth,ux,uz,speed,id){
 const x=p.x-v.p.x,z=p.z-v.p.z
 if(abs(x)>49||abs(z)>49||abs(v.p.y-p.y)>2.46)return
 const lateral=x*v.rx+z*v.rz,d=x*v.fx+z*v.fz
 const same=ux*v.fx+uz*v.fz,cross=ux*v.rx+uz*v.rz
 const extent=abs(same)*halfLength+abs(cross)*halfWidth
 const gap=d-extent-v.length*.5
 if(d<-.1||gap>41)return
 if(id&&same>.806&&gap<8.6&&gap>-.97&&abs(lateral)<halfWidth+v.width*.5+.024)v.queued=true
 if(id&&abs(cross)>.386&&speed>.46){
   const other=-lateral/cross,own=d+other*same
   if(other>=-halfLength&&own>0){
     const space=(halfWidth+v.width*.5*abs(same))/abs(cross)
     const us=(own-v.length*.5-space)/max(1,v.speed)
     const them=(other-halfLength-(v.width*.5+halfWidth*abs(same))/abs(cross))/max(1,speed)
     const wait=us>them+.25||abs(us-them)<=.25&&v.id>id
     if(wait&&us<4.6&&them<4.4&&us-them<1.4+(halfLength+space)/speed){
       const remain=max(0,own-v.length*.5-space-.92)
       v.obstacle=min(v.obstacle,sqrt(6.24*remain),remain*1.6)
       return
     }
   }
 }
 const clearance=abs(cross)*halfLength+abs(same)*halfWidth+v.width*.5+.207
 if(abs(lateral)>clearance){
   if(!id||abs(cross)<.74||lateral*cross>0||speed<.8||v.speed<.8||v.id<id)return
   const arrival=-lateral/(speed*cross)
   if(arrival>2.35||abs(arrival-d/v.speed)>1.25)return
 }else if(id&&abs(cross)>.42&&same<.74){
   // Give precedence to the first vehicle already in the junction.
   const relative=-(x*ux+z*uz)
   if(relative>0&&(relative>d+.6||abs(relative-d)<.6&&id>v.id))return
 }
 if(same<-.67&&id&&abs(lateral)>clearance*.68)return
 const cruise=clamp(speed*same,0,40)
 const stop=gap-(id?1.65:1.17)
 const limit=min(sqrt(max(0,cruise*cruise+7.2*stop)),cruise+max(0,stop)*.83)
 v.obstacle=min(v.obstacle,limit)
}

function observe(v,vehicles,controls,player,pedestrians,now,guide,protectedUsers){
 v.obstacle=Infinity
 if(!v.horizon)for(const b of vehicles)if(b!==v)approach(v,b.p,b.length*.5,b.width*.5,b.fx,b.fz,b.speed,b.id)
 // Human-controlled traffic has no fixed route or lane priority.
 // Forecast relative movement, including the protected loading side.
 v.driverLimit=driverYield(v,protectedUsers)
 if(dist2(v.p,player)<137**2){
   for(const w of pedestrians)approach(v,w,.268,.258,v.fx,v.fz,0,0)
 }
 const control=drivingControls(v,controls,now)
 v.keepClear=openMouth(v,vehicles)
 v.control=min(v.keepClear,control)
 if(v.airport)v.control=min(v.control,terminalControl(v))
 else if(guide)v.control=min(v.control,dispatchGap(v,guide))
}

function step(v,road,dt,now){
 v.age+=dt;v.hold=max(0,v.hold-dt)
 if(stalled(v)){stopMotor(v);v.wait+=dt;return}
 const {power=1,grip=1}=v.damage??{}
 if(v.retreatFor&&!v.backing){
   if(v.retreatFor.arc<v.rejoinAt&&v.rejoinBy>now)v.hold=max(v.hold,.146)
   else v.retreatFor=null
 }
 if(v.end===0&&v.path.at(-1).s-v.arc<64)extendLane(v)
 const bus=v.kind==='bus'
 const top=min(bus?15:24,road.postedSpeed(v.f)||Infinity,(speedFor(road,v.f)||9)*v.scale)
 const corner=1/(1+abs(v.curve)**1.46*(bus?2.148:1.839))
 const stop=v.halt
 let gap=min(v.control,v.junction??Infinity,v.roadGap??Infinity,v.end?v.end-v.arc-v.length*.5-.7:Infinity)
 if(stop)gap=min(gap,stop.s-v.arc)
 const desired=v.hold>0?0:min(v.driverLimit??Infinity,v.queueSpeed??Infinity,v.curveSpeed??Infinity,signalSpeed(bus,min(v.lightGap,v.keepClear??Infinity)),top*(.214+.786*corner)*min(power,.52+.48*grip),v.obstacle,sqrt(max(0,gap)*(bus?4.35:6.47)),max(0,gap)*1.97)
 const accel=clamp((desired-v.speed)*3.73,(bus?-5.94:-8.51)*max(.36,grip),(bus?1.786:2.993)*power)
 const rate=dt*(desired<1.4&&v.speed>2?44:13.57)
 v.accel+=clamp(accel-v.accel,-rate,rate)
 const speed=max(0,v.speed+v.accel*dt)
 v.speed=desired<.115&&speed<.217?0:speed
 let d=v.speed*dt
 if(v.backing>0&&!v.hold){
    v.reverseSpeed=min(1.093*power,sqrt(3.63*v.backing),(v.reverseSpeed??0)+dt*1.695*power)
    d=-min(v.backing,dt*v.reverseSpeed)
    v.backing+=d;v.speed=0;v.accel=0
    if(v.backing<=0){v.hold=.768;v.backing=v.reverseSpeed=0}
 }else if(v.speed>3.7)v.gridlock=0
 const line=min(v.lightGap??Infinity,v.keepClear??Infinity,v.roadGap??Infinity)
 if(d>max(0,line)){
   d=max(0,line);v.speed=v.accel=0
 }
 v.arc+=d
 if(v.redLight)v.lightGap-=d
 if(isFinite(v.keepClear))v.keepClear-=d
 if(isFinite(v.control))v.control-=d
 if(isFinite(v.junction))v.junction-=d
 if(isFinite(v.roadGap))v.roadGap-=d
 v.brake=v.speed<.53||v.accel<-.684
 v.wait=v.speed<.235?v.wait+dt:0
 v.doors+=clamp((bus&&(v.atStop&&v.hold>.535||v.halt&&v.halt.s-v.arc<.707)&&v.speed<.15?1:0)-v.doors,-dt*1.993,dt*1.616)
 if(v.atStop&&!v.hold)v.atStop=null
 v.signal=abs(v.curve)>.342?Math.sign(v.curve):v.atStop&&v.hold<1.14?1:(stop?.side??(stop||v.atStop?-1:0))
 locate(road,v,dt)
}

export async function prepare({assets}){
 return fleet.readCars(await inflate(assets.fleet))
}

export function create(ctx,meshAssets){
 const road=ctx.layers['street-network']
 const {config}=ctx,title=config.title??msg('district')
 const routes=busRoutes(road,ctx.city?.name)
 const shuttles=config.shuttle?{config:config.shuttle,blocked:new Map()}:null
 if(shuttles&&shuttles.config.routes.length!==shuttles.config.bays.length)throw Error('Shuttle routes and bays must have equal counts')
 const {models}=road.assets
 const buses=models.filter(model=>model.kind==='bus'),goods=models.filter(model=>model.kind!=='bus')
 if(routes.all.length&&!buses.length)throw Error('Street services need at least one bus model')
 const preferredCoach=code=>buses.find(model=>model.id===config.preferredCoaches?.[code])
 const shuttleCoach=shuttles&&buses.find(model=>model.id===shuttles.config.coach)
 if(shuttles&&!shuttleCoach)throw Error('Unknown shuttle coach '+shuttles.config.coach)
 const vehicles=[],protectedUsers=[],acceptedPoses=new Map()
 const damage=fleetDamage(ctx,visit=>vehicles.forEach(visit),
   spec=>spec.category?meshAssets?.roadCar(spec,1):road.assets.geometry?.(spec,1))
 const crossing=crossingCall(ctx,road.crossingIndicator)
 const capacity=69
 const render=meshAssets?trafficModels(ctx,road,meshAssets,capacity,title):null
 const rand=random(stream)
 const saved=ctx.save.read()
 const trips={bus:saved.bus||0,taxi:saved.taxi||0,metres:saved.metres||0}
 const inside=(x,z)=>ctx.terrain.inside(x,z)
 const hour=()=>ctx.weather().hour
 const guest=road.assets.cast
 const mark=()=>ctx.navigation.waypoint
 let waiting=null,serial=1,anchor,controls,origin,refill=0,viewer=null,requested=null,nextTick=0
 let collisionTime=-100,turn=0,tripMetres=0,graph,viewerPitch=-.078,viewerYaw=0
 let player,pedestrians=[],nearby=[]
 const localVacancy=(v,reset)=>vacancy(v,vehicles,player,pedestrians,nearby,reset)
 const observeLocal=(v,guide)=>observe(v,vehicles,controls,player,pedestrians,ctx.time,guide||shuttles?.lead,protectedUsers)
 function vehicle(kind,rank,selected){
   const v=car(buses,goods,serial++,kind,(rand()*0xffffffff)>>>0,rank,selected)
   Object.assign(v,{road,graph,inside,hour})
   return v
 }
 function createVehicle(edge,arc,kind,rank){
   const v=vehicle(kind,rank)
   if(kind==='bus')beginService(routes,road,graph,edge,v)
   beginLane(v,edge,arc)
   locate(road,v,0)
   v.speed=min(kind==='bus'?11:21,speedFor(road,edge.f)*v.scale*(.66+.28*rand()))
   return v
 }
 function regularBus(stop,options,reset){
   const v=launchBus(road,graph,stop,options,()=>{
     const code=Number(stop.pt.bus.code)||0,variant=(Math.imul(code,2654435761)>>>8)%5
     return vehicle('bus',0,preferredCoach(stop.pt.bus.code)??buses[variant%buses.length])
   },coach=>localVacancy(coach,reset))
   if(!v)return
   observeLocal(v,viewer)
   v.speed=min(v.speed,v.obstacle,sqrt(max(0,v.control)*4.35))
   guidePassenger(v)
   vehicles.push(v)
   return v
 }
 function populate(reset){
   if(!viewer&&shuttles?.called!=null&&vehicles.length>=capacity){
     const i=vehicles.findIndex(v=>dist2(v.p,player)>228**2&&v!==requested)
     if(i>=0)vehicles.splice(i,1)
   }
   if(vehicles.length<capacity&&!viewer){
     const shuttle=shuttleAt(shuttles,vehicles,road,graph,ctx.time,player,()=>vehicle('bus',0,shuttleCoach))
     if(shuttle){
       if(!vehicles.some(a=>intersects(shuttle,a))){
         vehicles.push(shuttle);shuttles.called=null;shuttles.lead=shuttle
       }else shuttles.blocked.delete(shuttle.airport.index)
     }
   }
   // When loading a scene at a marked stop, seed the service before
   // filling out the surrounding roads. Otherwise every gap in the
   // feeder might be occupied by a different startup queue.
   let regular
   if(reset&&ctx.available&&!viewer){
     const stop=platformAt(road,controls.all,player)
     if(stop){
        const options=timetable(routes,road,graph,stop,mark())
        if(options.length)regular=regularBus(stop,options,true)
     }
   }
   const guide=viewer||waiting?.v||shuttles?.lead||regular
   const population=viewer||waiting?48:!ctx.stage.quality?44:capacity-1
   if(vehicles.length>=population)return
   const candidate=localStreets(road,graph,player,365)
   const births=[]
   const sx=sin(player.yaw),sz=-cos(player.yaw)
   let bus=0,taxi=0
   for(const v of vehicles)if(v.kind==='bus')bus++;else if(v.kind==='taxi')taxi++
   for(const {edge,score} of candidate){
     const f=edge.f,n=road.directionCount(f,edge.step>0)
     const spacing=f.type===18?82:64
     const phase=rand()
     for(let u=0;u<n;u++){
       const count=max(1,Math.round(edge.length/spacing))
       if(edge.length<17&&rand()>.23)continue
       // A short mapped fragment is not an extra lane. Pick one
       // representative rank and avoid concentrating every feeder on
       // the kerb where buses need room to rejoin traffic.
       if(edge.length<35&&u!==floor(phase*n)&&rand()>.25)continue
       for(let i=0;i<count;i++){
         const t=(i+.096+.792*((phase+u*.627+i*.43)%1))/count
         const x=edge.start.x*(1-t)+edge.end.x*t-player.x,z=edge.start.z*(1-t)+edge.end.z*t-player.z
         const d=hypot(x,z)
         if(d>408||!reset&&d<56)continue
         const front=sx*x+sz*z>0
         if(!reset&&d<145&&front)continue
         const priority=d*(front?.76:1.12)+score*.13+rand()*151+(f.type===18?41:0)
         births.push({edge,arc:edge.length*t,rank:u,priority})
       }
     }
   }
   births.sort((a,b)=>a.priority-b.priority)
   for(const b of births){
     if(vehicles.length>=population)break
     const {edge,rank,arc}=b,f=edge.f
     if(guide&&(!guide.airport||viewer)&&rank===guide.rank&&(guide.path.some(p=>p.e===edge)||guide.plan?.slice(0,6).includes(edge)))continue
     const permit=rank===0&&f.h>5.7&&f.type<=18&&edge.length>21&&f.name&&!road.expressway(f)&&routes.roads.has(f)
     const roll=rand()
     const freight=config.freightZones?.some(zone=>edge.start.x<zone.westOf||edge.start.z<zone.northOf)
     const kind=buses.length&&permit&&bus<5&&(bus<1||roll<.19)?'bus':(taxi<1&&rank===0||roll<.197&&taxi<15)?'taxi':goods.length&&roll>(freight?.657:.861)&&f.h>5.54?'goods':roll<.475?'estate':'saloon'
     if(rank===0&&kind!=='bus'&&reservedLane(road,edge,hour()))continue
     const v=createVehicle(edge,arc,kind,rank)
     if(kind==='bus'&&!v.service||v.end&&v.end-v.arc<9||!localVacancy(v,reset))continue
     if(guide&&dispatchGap(v,guide,true)<(guide.airport?max(12,v.speed*v.speed/5.6+5):103))continue
     observeLocal(v,guide)
     // A freshly sampled vehicle has no amber commitment. Set its initial
     // berth behind the stop bar. Check every corner at the corrected pose
     // before this vehicle ever appears in the street or enters simulation.
     if(v.redLight&&v.lightGap<0){
       v.arc+=v.lightGap-.14
       if(v.arc<=v.path[0].s)continue
       locate(road,v,0)
       if(!localVacancy(v,reset))continue
       observeLocal(v,guide)
       if(v.lightGap<0)continue
       v.speed=0
     }
     v.speed=min(v.speed,v.obstacle,sqrt(max(0,v.control)*5.72))
     if(v.kind==='bus')bus++;else if(v.kind==='taxi')taxi++
     vehicles.push(v)
   }
 }
 function passengerOrder(stop,options,here){
   if(viewer||waiting||!options.length)return
   const approaching=here||enteringService(vehicles,stop,options,250)
   const room=vehicles.length<capacity?-1:vehicles.findIndex(v=>!v.airport&&dist2(v.p,ctx.player)>200**2)
   if(!approaching&&room<0&&vehicles.length>=capacity){
      ctx.notify(msg('laneBusy'))
      return
   }
   const found=approaching||regularBus(stop,options,false)
   if(!found){ctx.notify(msg('laneAheadBusy'));return}
   if(!approaching&&room>=0)vehicles.splice(room,1)
   waiting={v:found,stop,ready:false,at:ctx.time}
   if(requested)requested.halt=null
   requested=null
   ctx.sound('select')
   ctx.notify(msg('hailed',{vehicle:name(found)}))
 }
 function stopAction(){
   if(!controls)return
   if(waiting){
      const {v,stop}=waiting
      const arrival=v.atStop===stop.pt
      return {text:waitLabel(v,stop),fn:()=>{
        if(arrival){
          if(v.doors>.56)ctx.focus.start(v.id)
          return
        }
        waiting=null
        ctx.notify(msg('waitingCancelled'))
      }}
   }
   const stop=platformAt(road,controls.all,ctx.player)
   if(!stop)return
   const options=timetable(routes,road,graph,stop,mark())
   if(!options.length)return
   const v=enteringService(vehicles,stop,options,290)
   if(v?.atStop===stop.pt&&v.hold>.53&&v.doors>.56)return {text:msg('board',{vehicle:name(v)}),fn:()=>ctx.focus.start(v.id)}
   const line=options[0].line
   const title=v?name(v):line.ref+' · '+line.display
   return {text:msg('waitAtStop',{vehicle:title,stop:stop.pt.bus.code}),fn:()=>passengerOrder(stop,options,v)}
 }
 function enter(id){
   const v=vehicles.find(candidate=>candidate.id===id)
   if(!v||viewer||stalled(v)||v.speed>=.316||!transport(v))return false
   if(v.airport&&!v.airport.route.stops[v.airport.index].boarding)return false
   if(v.airport)shuttles.lead=v
   if(waiting?.v===v)v.hold=min(v.hold,2.49)
   if(requested)requested.halt=null
   viewer=v;requested=null;waiting=null;v.dropoff=null
   v.upper=false;v.ring=false;v.halt=null;v.hold=max(1.18,v.hold);v.speed=v.accel=0
   tripMetres=0;turn=viewerYaw=v.yaw;lastPitch=viewerPitch=-.078
   ctx.avatar.settle()
   ctx.avatar.pose({position:v.p,face:v.yaw,yaw:v.yaw,pitch:viewerPitch,visible:false,shake:0})
   ctx.camera.cut()
   const waypoint=mark()
   const planned=v.kind==='taxi'&&waypoint&&taxiRoute(v,graph,waypoint)
   v.pickup=waypoint
   ctx.sound('select')
   ctx.notify(v.model.double?msg(ctx.touch?'doubleDeckTouch':'doubleDeckBoarded'):planned?msg('taxiDestination',{place:waypoint.name||msg('mapPin')}):msg('boarded',{vehicle:name(v)}))
   redraw()
 }
 function landing(v){
   const disabled=stalled(v)
   const offset=v.kind==='bus'?-v.model.doors?.[1]||.25:0
   const clear=(x,y,z)=>!inside(x,z)&&!road.treesNear(x,z,.45)&&(!disabled||
     !ctx.terrain.flooded?.(x,z,y)&&!ctx.physics.move?.({x,y,z},0,0,.35,1.76,.18))&&!vehicles.some(a=>
     a!==v&&abs(y-a.p.y)<2.3&&abs((x-a.p.x)*a.fx+(z-a.p.z)*a.fz)<a.length*.5+.67&&
     abs((x-a.p.x)*a.rx+(z-a.p.z)*a.rz)<a.width*.5+.67)
   if(v.kind==='taxi'){
     const taxiClear=q=>clear(q.x,q.y,q.z)&&!pedestrians.some(p=>abs(p.y-q.y)<1.7&&dist2(p,q)<.66**2)
     const kerb=taxiLanding(v,ctx)
     if(kerb&&taxiClear(kerb))return kerb
     const terminal=terminalTaxiLanding(v,ctx,q=>taxiClear(q)&&!vehicles.some(b=>{
       if(b===v||b.speed<.23||abs(q.y-b.p.y)>1.7)return false
       const x=q.x-b.p.x,z=q.z-b.p.z,along=x*b.fx+z*b.fz
       return abs(x*b.rx+z*b.rz)<b.width*.5+.64&&along>=-b.length*.5-.64&&along<b.length*.5+b.speed+.64
     }))
     if(terminal||!disabled)return terminal
   }
   const transfer=v.airport?transferStop(v):platformExit(road,v,inside)
   if(transfer&&clear(transfer.x,transfer.y,transfer.z))return transfer
   for(const side of [-1,1])
   for(const d of [v.width*.5+1.08,v.width*.5+1.67,v.width*.5+2.6,3.92]){
     const x=v.p.x+v.fx*offset+v.rx*d*side,z=v.p.z+v.fz*offset+v.rz*d*side
     const y=ctx.terrain.surface(x,z,v.p.y+1.46)
     if(y>=.14&&abs(y-v.p.y)<=1.36&&clear(x,y,z))return {x,y,z}
   }
   const x=v.p.x-v.fx*(v.length*.5+1.11),z=v.p.z-v.fz*(v.length*.5+1.11)
   const y=ctx.terrain.surface(x,z,v.p.y+1.46)
   if(y>=.14&&abs(y-v.p.y)<=1.36&&clear(x,y,z))return {x,y,z}
 }
 function exit(reason){
   const v=viewer
   if(!v)return
   if(reason==='leave'&&!stalled(v)&&(v.speed>=.32||v.horizon?.entered||v.airport&&!v.atStop)){
     if(!v.halt?.leave)brake(v,true)
     return false
   }
   const normal=reason==='leave'||reason==='alight'
   if(normal){
     const position=landing(v)
     if(!position){
        v.halt=null;v.ring=false
        if(v.dropoff){v.dropoff.target=v.arc+8;v.dropoff.retry=ctx.time+.6}
        ctx.notify(msg('unsafeExit'))
        return false
     }
     ctx.avatar.pose({position,yaw:v.yaw,face:v.yaw,pitch:-.102,visible:true,invulnerableFor:stalled(v)?.48:0})
     if(tripMetres>1){
       trips[v.kind]++;trips.metres+=tripMetres
       ctx.save.write(trips)
       ctx.events.emit('travel.ride',{mode:v.kind,metres:tripMetres,station:v.atStop?.bus?.code})
     }
   }
   viewer=null
   v.upper=false;v.ring=false;v.hold=max(v.kind==='taxi'&&atTaxiTerminus(v)?3:1.77,v.hold);v.halt=null;v.goal=null;v.dropoff=null
   redraw()
 }
 function brake(v,leave=false,planned=null){
   if(stalled(v)){
     if(leave&&ctx.focus.end('alight'))ctx.notify(msg('exited',{place:v.f.name||title}))
     return
   }
   if(!leave&&requested&&requested!==v)requested.halt=null
   if(leave&&v.airport&&!v.atStop){
     v.ring=true
     ctx.sound('select');ctx.notify(msg('exitAt',{stop:stopName(v.service.next)}))
     return
   }
   if(leave&&v.kind==='taxi'){
     if(!v.dropoff){
       v.dropoff={target:planned==null?null:v.arc+planned,retry:0}
       v.goal=null
       ctx.notify(msg('seekingKerb'))
       ctx.sound('select')
     }
     return
   }
   if(leave&&v.speed<.51&&(planned==null||planned<.35)&&!v.horizon?.entered){if(ctx.focus.end('alight'))ctx.notify(msg('exited',{place:v.f.name||title}));return}
   requested=leave?null:v
   const toward=(ctx.player.x-v.p.x)*v.fx+(ctx.player.z-v.p.z)*v.fz
   const pickup=!leave&&v.kind==='taxi'
   const stop=v.speed**2*(pickup?.078:.109)+v.speed*.15
   let d=planned==null?max(leave?0:toward-(v.kind==='bus'?2.42:0),stop):planned+.028
   // A late hail may require firm braking or a short walk to the next
   // clear kerb. Neither pick-up nor drop-off may block the crossing.
   const q=v.crossingGate
   if(q&&q.at-v.arc<d+.9&&d<q.exit-v.arc+1.7)
     d=q.at-v.arc>=stop+.9?q.at-v.arc-.9:q.exit-v.arc+1.7
   v.halt={s:v.arc+d,leave,planned:planned!=null,until:ctx.time+(pickup?35:19)}
   v.goal=null
   ctx.sound('select')
   ctx.notify(leave?msg('slowing'):msg('approachDoor',{vehicle:name(v)}))
 }
 function seekDropoff(v){
   const request=v.dropoff
   if(ctx.time<request.retry)return
   if(atTaxiTerminus(v)||v.speed<.32&&(request.target==null||v.arc>=request.target-8)&&!v.horizon?.entered&&taxiLanding(v,ctx)){
     if(ctx.focus.end('alight'))ctx.notify(msg('exited',{place:v.f.name||title}))
     return
   }
   const braking=v.speed**2*.109+v.speed*.15
   let distance=max(braking,request.target==null?0:request.target-v.arc-13)
   const gate=v.crossingGate
   if(gate&&gate.at-v.arc>=braking+4&&distance>=gate.at-v.arc-3&&distance<gate.exit-v.arc+4)
     distance=gate.at-v.arc-3.5
   const berth=planTaxiStop(v,ctx,distance)
   request.retry=ctx.time+1.25
   if(!berth)return
   v.halt={s:berth.arc,side:berth.side,leave:true,planned:true,until:ctx.time+30}
   ctx.notify(msg('slowing'))
 }
 function near(){
   if(viewer&&stalled(viewer))
     return {text:msg('exitVehicle',{vehicle:name(viewer)}),fn:()=>brake(viewer,true)}
   if(viewer?.airport&&!viewer.atStop)return {text:msg(viewer.ring?'cancelExitAt':'requestExitAt',{stop:stopName(viewer.service.next)}),fn:()=>{if(viewer?.ring)viewer.ring=false;else brake(viewer,true)}}
   if(viewer)return {text:viewer.halt?.leave?msg('afterStop'):viewer.dropoff?msg('seekingKerb'):msg('exitVehicle',{vehicle:name(viewer)}),fn:()=>{if(!viewer?.halt)brake(viewer,true)}}
   if(!ctx.available||ctx.player.swimming)return
   if(!requested){
     const action=stopAction()
     if(action)return action
   }
   let choice,distance=1e5,ready=false
   for(const v of requested?[requested]:vehicles){
     if(!transport(v)||stalled(v)||abs(v.p.y-ctx.player.y)>1.75||v.end&&v.end-v.arc<8.8)continue
     const x=ctx.player.x-v.p.x,z=ctx.player.z-v.p.z
     const along=x*v.fx+z*v.fz,side=abs(x*v.rx+z*v.rz)
     const lateral=max(0,side-v.width*.5)
     const d=hypot(max(0,abs(along)-v.length*.5),lateral)
     const boardable=d<3.89&&v.speed<.316&&!v.horizon?.entered
     if(v.airport&&(!boardable||!v.atStop||!v.airport.route.stops[v.airport.index].boarding))continue
     if(!boardable&&(along<-.84||d>(v.kind==='taxi'?max(22,v.speed**2*.116+5):22)||lateral>7||v.speed>16||road.expressway(v.f)||v.f.flags&1))continue
     const score=d+(boardable?0:7)+(v.kind==='bus'?(mark()?24:0):.22)
     if(score<distance){choice=v;distance=score;ready=boardable}
   }
   if(!requested){
     const button=crossing.near(controls,ready)
     if(button)return button
   }
   if(ready)return {text:msg('boardNearby',{vehicle:name(choice)}),fn:()=>ctx.focus.start(choice.id)}
   if(requested){
     const v=requested,r=v.redLight
     const player=ctx.player
     const m=Math.ceil(max(0,Math.sqrt(dist2(v.p,player))-v.width*.5))
     const approach=v.speed<.22&&v.halt.s-v.arc<.84?msg('doorDistance',{distance:m,direction:doorDirection(player,v.p)}):r&&v.lightGap<.8?msg('waitForGreen',{seconds:Math.ceil(32-(ctx.time+r.phase)%32)}):msg('waitForVehicle',{vehicle:name(v)})
     return {text:msg('cancelHail',{status:approach}),fn:()=>{requested.halt=null;requested=null}}
   }
   const shuttle=airportWait(shuttles,ctx,vehicles,()=>{refill=0})
   if(shuttle)return shuttle
   if(choice)return {text:msg('hail',{vehicle:name(choice)}),fn:()=>brake(choice)}
 }
 function eye(camera){
   if(!viewer)return false
   const v=viewer,bus=v.kind==='bus',seatEye=v.model.eye
   const h=v.upper?3.73:bus?1.749:seatEye[1]
   const inner=v.upper?-.789:bus?-.565:-max(.458,seatEye[0])
   const seat=v.upper?4.696:bus?4.334:-seatEye[2]-.062
   const lean=diff(v.yaw,viewerYaw),heave=.0097*sin(1.84*v.spin)*min(1,v.speed*.13)
   camera.position.set(inner,h+heave,-seat)
   camera.position.applyEuler(new T.Euler(v.pitch,-v.yaw,v.roll,'YXZ')).add(v.p)
   camera.rotation.set(viewerPitch+v.pitch*cos(lean)+v.roll*sin(lean)-v.accel*.0036,-viewerYaw,v.roll*.71,'YXZ')
   camera.fov=bus?74.5:76.1;camera.near=.044
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 function simulation(dt){
   crossing.update()
   player=ctx.player
   if(player.y-ctx.terrain.land(player.x,player.z)>590){
     if(vehicles.length||anchor||origin){clearTraffic();damage.step(0)}
     return
   }
   graph??=road.topology()
   pedestrians=ctx.physics.bystanders(player.x,player.z,189)
   nearby=ctx.vehicles.nearby(player.x,player.z,455)
   protectedCars(player,ctx.available&&!player.swimming,nearby,protectedUsers,config.doorSide??1)
   const sweptBody=previousCar(acceptedPoses.get(drivenBody),ctx.time,player)
   if(viewer&&!stalled(viewer))guidePassenger(viewer)
   else if(waiting&&!stalled(waiting.v))guidePassenger(waiting.v)
   const reset=!anchor||dist2(anchor,player)>156**2&&!viewer
   if(reset){vehicles.length=0;requested=waiting=null}
   if(!origin||dist2(player,origin)>176**2){
      origin=new T.Vector3(player.x,player.y,player.z);controls=controlIndex(road,player)
   }
   if(reset||refill<=ctx.time||dist2(player,anchor)>51**2){
     anchor=new T.Vector3(player.x,player.y,player.z);refill=ctx.time+1.36
     populate(reset)
   }
   let n=0,fresh=false
   for(const v of vehicles){
     const d=dist2(player,v.p)
     if(v!==viewer&&v!==waiting?.v&&(d>451**2||v.wait>73&&d>162**2||v.end&&v.wait>5.1&&d>41**2)){
       if(v===requested)requested=null
       continue
     }
     vehicles[n++]=v
     if(!v.horizon)fresh=true
     if(v.airport&&v.atStop&&v!==viewer&&v.airport.route.stops[v.airport.index].boarding&&v.hold>0&&v.hold<3&&!v.airport.extended&&d<27**2){
       v.hold=12.2;v.airport.extended=true
     }
     if(stalled(v)){
       stopMotor(v)
       if(v===requested)requested=null
       if(v===waiting?.v){waiting=null;ctx.notify(msg('busMissed'))}
       continue
     }
     if(v.halt&&!v.halt.leave&&(v.halt.until<ctx.time||d>42**2)){
       v.halt=null;if(v===requested)requested=null
     }
     // A queue can stop a hailed taxi short of its intended pickup. Hold
     // its actual position and show the door direction. Walking distance,
     // height and the normal boarding check still apply.
     if(v===requested&&v.kind==='taxi'&&v.halt&&!v.halt.leave&&v.halt.s-v.arc>.84&&
        v.speed<.12&&v.wait>1.35&&d<22**2&&abs(v.p.y-player.y)<1.75&&
        (v.queued&&v.junction<.5||v.driverLimit<.16)&&!v.backing&&
        !v.horizon?.entered&&!inJunction(v)&&!v.redLight&&!road.expressway(v.f)&&!(v.f.flags&1)){
       v.halt.s=v.arc
     }
     if(dt>0&&(d<61**2||!((nextTick+v.id)%4)))observeLocal(v,viewer||waiting?.v)
   }
   vehicles.length=n
   if(shuttles?.lead&&(stalled(shuttles.lead)||!vehicles.includes(shuttles.lead)))shuttles.lead=null
   if(dt>0){
     if(reset||fresh||nextTick%4===0)roadClearance(vehicles,ctx.time,viewer||waiting?.v,protectedUsers,pedestrians)
     // All co-loaded cars see the whole queue before setting off. A car
     // first materialising near a fork may already need to be stationary.
     if(fresh)for(const v of vehicles)if(!v.age){
        v.speed=min(v.speed,v.queueSpeed,v.curveSpeed,v.driverLimit??Infinity,signalSpeed(v.kind==='bus',v.control))
        v.accel=0
     }
     for(const v of vehicles){
       remember(v);step(v,road,dt,ctx.time)
       const intrusion=driverIntrusion(v,protectedUsers)
       if(intrusion&&!intrusion.door&&!intrusion.foot&&v.speed>1){
          const {x,y,z}=v.p
          const patch=ctx.physics.contact?.({id:v.id,kind:v.kind,position:{x,y,z},yaw:v.yaw,speed:v.speed,spec:v},dt)
          if(patch?.hit>0){
             const point=v.p.clone().lerp(intrusion.p,v.length/(v.length+intrusion.length))
             point.y=max(v.p.y,intrusion.p.y)+min(v.height,intrusion.height)*.55
             damage.crash(v,patch.hit,point)
          }
       }
       if(intrusion||sweptBody&&bodyGap(v,sweptBody)<.024&&bodyGap(v.prev,sweptBody)>=.024){
          restore(v);v.backing=0
       }
     }
     reserve(vehicles,damage)
   }
   damage.step(dt)
   for(const v of vehicles)if(stalled(v))stopMotor(v)
   if(waiting){
     const {v,stop,ready}=waiting
     if(dist2(stop,player)>8.48**2||abs(player.y-stop.y)>1.44||!ctx.available||!vehicles.includes(v)){
       waiting=null
     }else if(v.atStop===stop.pt){
       if(!ready&&v.doors>.56){
          v.hold=max(v.hold,12.6)
          waiting.ready=true
          ctx.sound('select')
          ctx.notify(msg('busArrived',{vehicle:name(v)}))
       }else if(ready&&v.hold<.73){
          waiting=null;ctx.notify(msg('busLeaving'))
       }
     }else if(ctx.time-waiting.at>102||v.wait>35||!v.service.calls.some(a=>a.pt===stop.pt)){
       waiting=null
       ctx.notify(msg('busMissed'))
     }
   }
   nextTick++
   if(viewer)seatedDriver(viewer,road.assets.guest,guest)
   if(render){
      const r=ctx.stage.quality?39:19
      for(const v of vehicles)if(v!==viewer&&v.model.pilot&&dist2(v.p,player)+(v.p.y-player.y)**2<r*r)
        passingCrew(v,road.assets.guest,guest)
   }
 }
 function redraw(){
   render?.draw(vehicles,ctx.player,ctx.time,viewer)
 }
 function update(dt,input){
   simulation(dt)
   const v=viewer
   if(!v||stalled(v)){redraw();return}
   if(v.model.double&&input.taps.has('Space')){
     v.upper=!v.upper
     viewerPitch=v.upper?-.062:-.078
     const destination=v.upper?'lowerDeck':'upperDeck'
     ctx.notify(ctx.touch?msg('deckTouch',{action:msg(destination),deck:msg(v.upper?'upperDeck':'lowerDeck')}):
       msg(v.upper?'upperDeckNotice':'lowerDeckNotice'))
     ctx.sound('select')
   }
   if(v.service?.plan&&input.taps.has('KeyF')){
      v.ring=!v.ring
      v.alightAfter=v.service.count||0
      ctx.sound('select')
      ctx.notify(v.ring?msg('ringPressed',{stop:stopName(v.service.next)||stationOf(v)||msg('nextStop')}):msg('ringCancelled'))
   }
   const lean=clamp(diff(turn,player.yaw),-1.48,1.48)
   viewerYaw=v.yaw+lean;viewerPitch=clamp(viewerPitch+player.pitch-lastPitch,-.84,.63)
   lastPitch=viewerPitch;turn=v.yaw
   const metres=Math.sqrt(dist2(player,v.p))
   if(metres>0&&metres<max(1,dt*31)){
     tripMetres+=metres
     ctx.events.emit('travel.distance',{mode:v.kind,metres})
   }
   ctx.avatar.pose({position:v.p,yaw:viewerYaw,face:v.yaw,pitch:viewerPitch,visible:false})
   const waypoint=mark(),targetKey=target=>target&&[target.x,target.z].join(',')
   if(v.kind==='taxi'&&targetKey(v.pickup)!==targetKey(waypoint)&&!v.halt&&!v.dropoff){
     v.pickup=waypoint
     if(!waypoint)v.goal=null
     else if(taxiRoute(v,graph,waypoint))ctx.notify(msg('destinationChanged',{place:waypoint.name||msg('mapPin')}))
     else ctx.notify(msg('unreachable'))
   }
   if(v.goal){
      const gap=taxiGap(v,64)
      if(Number.isFinite(gap))brake(v,true,gap)
   }
   if(v.end&&v.end-v.arc<(v.kind==='taxi'?28:7.6)&&!v.halt&&!v.dropoff)brake(v,true)
   if(v.dropoff&&!v.halt){
     seekDropoff(v)
     if(!viewer){redraw();return}
   }
   if(v.ring&&(v.airport||v.service.count>v.alightAfter)&&v.atStop&&v.doors>.61){
      if(ctx.focus.end('alight'))ctx.notify(msg('arrived',{place:stopName(v.atStop)||v.f.name}))
   }else if(v.halt?.leave&&v.speed<.32&&(!v.halt.planned||v.halt.s-v.arc<.35||ctx.time>v.halt.until)&&
       (!v.horizon?.entered||v.halt.s-v.arc<.3)&&(!v.airport||v.atStop)){
      if(ctx.focus.end('alight'))ctx.notify(msg('exited',{place:v.f.name||title}))
   }
   redraw()
 }
 function idle(dt){
   simulation(dt)
   redraw()
 }
 function clearTraffic(){
   vehicles.length=0;requested=waiting=null;anchor=origin=null;refill=0
   acceptedPoses.clear();drivenBody=null
   crossing.clear()
   if(shuttles){shuttles.lead=null;shuttles.called=null;shuttles.blocked.clear()}
 }
 let lastPitch=-.078,drivenBody=null
 function pedestrianContact(body){
   let {x,y,z}=body.position,changed=false
   for(const v of vehicles){
     if(v===viewer)continue
     const dx=x-v.p.x,dz=z-v.p.z
     if(abs(dx)>7||abs(dz)>7||y>v.p.y+v.height-.133||y+1.52<v.p.y)continue
     const u=v.rx*dx+v.rz*dz,o=v.fx*dx+v.fz*dz
     const a=v.width*.5+pedestrianRadius-abs(u),b=v.length*.5+pedestrianRadius-abs(o)
     if(a<=0||b<=0)continue
     const sign=(a<b?u:o)<0?-1:1
     const X=x+sign*(a<b?v.rx*a:v.fx*b),Z=z+sign*(a<b?v.rz*a:v.fz*b)
     if(!inside(X,Z)){x=X;z=Z;changed=true}
     v.hold=max(v.hold,.53);v.speed=v.accel=0;v.backing=0
   }
   if(changed)return {position:{x,y,z}}
 }
 function contact(body){
   if(body.type==='pedestrian')return pedestrianContact(body)
   if(body.type!=='vehicle'||body.waterborne)return
   const key=body.collider,position={...body.position}
   const draft={...body,p:position}
   const now=ctx.time
   for(const [key,pose] of acceptedPoses)if(now-pose.t>.071)acceptedPoses.delete(key)
   drivenBody=key
   const accepted=acceptedPoses.get(key)??{p:{},trial:{p:{}},contact:{},report:{}}
   if(key!==undefined)acceptedPoses.set(key,accepted)
   const blocked=(position,height,yaw)=>ctx.physics.hullBlocked({...body,position,yaw},{step:.196,height:height+.026})
   const crash=playerContact(now,draft,vehicles,accepted,blocked,
     (v,hit,point)=>damage.crash(v,hit,point))
   if(!crash)return
   let shake
   if(crash.hit>3.23&&collisionTime<now-.46){
     collisionTime=now;shake=clamp(crash.hit/97,.06,.279)
     ctx.sound('hit')
     ctx.stage.burst({x:crash.x,y:position.y+.511,z:crash.z},0xffc071)
   }
   return {position,yaw:draft.yaw,speed:draft.speed,shake,hit:crash.hit}
 }
 const bodyOf=v=>({type:'vehicle',waterborne:false,id:v.id,kind:v.kind,position:{x:v.p.x,y:v.p.y,z:v.p.z},yaw:v.yaw,
   length:v.length,width:v.width,height:v.height,speed:v.speed,
   beam:[v.model?.headZ==null?v.length*.516:-v.model.headZ,v.model?.headX??v.width*.37,
     v.model?.headY??(v.kind==='bus'?.829:.69),v.kind==='bus'?2.45:1.97]})
 const signalId=signal=>signal&&[signal.x,signal.z,signal.ux,signal.uz].join(',')
 const roadOf=v=>({
   ...bodyOf(v),pitch:v.pitch,roll:v.roll,wayType:v.f.type,model:v.model.id,road:v.f.name,wayKey:v.f.laneKey,flags:v.f.flags,step:v.current.step,
   brake:v.brake,damage:v.damage?.phase??null,doors:v.doors,waiting:v.wait,direction:v.signal,service:v.service?.line.ref,
   stop:v.atStop?.bus?.name,nextStop:v.service?.next?.bus?.name,
   control:v.control,obstacle:v.obstacle,gridlock:v.gridlock??0,reverse:v.backing??0,
   stopBar:signalId(v.redLight),committed:signalId(v.committed),clearBy:v.clearBy
 })
 function bodies(x,z,radius){
   return vehicles.filter(v=>(v.p.x-x)**2+(v.p.z-z)**2<radius*radius).map(bodyOf)
 }
 const destinations=(shuttles?.config.bays??[]).filter(bay=>bay.boarding).map((bay,i)=>({
   id:'shuttle-'+i,name:bay.name,label:msg('shuttleStop',{stop:bay.name}),x:bay.arrival?.x??bay.x,y:bay.arrival?.y??bay.y,z:bay.arrival?.z??bay.z,
   yaw:bay.arrival?.yaw??0,raw:true,pitch:-.126
 }))
 return {enter,exit,near,eye,update,idle,background:idle,contact,bodies,destinations,look:true,steer:false,reroute:false,
   composite:frame=>render?.rear(frame),
   reset(){clearTraffic();damage.step(0);redraw()},
   dispose(){damage.dispose();clearTraffic();render?.dispose()},
   status:()=>viewer?msg('speed',{vehicle:name(viewer),speed:Math.round(viewer.speed*3.6)}):'',
   summary:()=>trips.bus||trips.taxi?[msg('busTrips',{count:trips.bus}),msg('taxiTrips',{count:trips.taxi})].join(' · '):'',
   record:()=>({...trips}),
   get keys(){
     if(!viewer)return
     return [viewer.model.double&&msg(viewer.upper?'spaceLowerDeck':'spaceUpperDeck'),
       viewer.service?.plan&&msg(viewer.ring?'keyCancelBell':'keyStopBell'),msg('keyExit')].filter(Boolean).join('    ')
   },
   get buttons(){
     if(!viewer)return
     return {KeyF:viewer.service?.plan?(viewer.ring?msg('cancelBell'):msg('stopBell')):null,
       Space:viewer.model.double?(viewer.upper?msg('lowerDeck'):msg('upperDeck')):null,KeyE:msg('getOff')}
   },
   get state(){
     return {
       passenger:viewer?{...roadOf(viewer),upper:viewer.upper,ring:viewer.ring,goal:viewer.goal&&{...viewer.goal}}:null,
       waiting:waiting?{coach:waiting.v.id,ready:waiting.ready,station:waiting.stop.pt.bus.name}:null,
       crossing:crossing.snapshot(),vehicles:vehicles.map(roadOf)
     }
   }
 }
}
