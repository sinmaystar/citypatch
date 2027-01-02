// Predict both bumpers and the overhanging corners of the vehicle the
// player is driving. Service traffic uses a separate lane-based planner.
const {abs,atan,atan2,cos,hypot,max,min,sin}=Math
const space=[0,.094,.192,.313,.468,.672,.883,1.126,1.413,1.716,2.028]
const count=24
const axes=Array.from({length:count},(_,j)=>[cos(j*2*Math.PI/count),sin(j*2*Math.PI/count)])
const headHeight=1.67
const step=.12

// Collision hulls use crosswise half extent, nose and tail coordinates,
// and height above the vehicle position. Floating bodies leave road paths
// clear. A vehicle can opt into pedestrian interaction by registering a
// ground hull, regardless of how it moves or what its model is called.
export function pedestrianHull(position,yaw,spec){
  if(!position||!spec||spec.waterborne)return
  const {width,length,height}=spec
  if(![width,length,height].every(value=>Number.isFinite(value)&&value>0))return
  let halfWidth=width*.5,halfLength=length*.5,top=height
  const sections=spec.sections??[[halfWidth,-halfLength,halfLength,height]]
  for(const [side,front,back,topY] of sections){
    halfWidth=max(halfWidth,side)
    halfLength=max(halfLength,abs(front),abs(back))
    top=max(top,topY)
  }
  return {position,yaw,height:top,halfWidth,halfLength,sections}
}

export function trafficBodies(g){
   const {x,z}=g.p
   return (g.plugins?.bodies(null,x,z,160)??[]).flatMap(body=>{
     const hull=pedestrianHull(body.position,body.yaw,body.spec??body)
     if(!hull)return []
     const rx=cos(body.yaw),rz=sin(body.yaw)
     return [{...body,width:hull.halfWidth*2,length:hull.halfLength*2,rx,rz,fx:rz,fz:-rx}]
   })
}

// Vehicles have a much longer footprint than their centre-point radius,
// especially along a bus side. Check in lane coordinates and ignore decks
// above/below this path. Test the near-future front bumper as well so a
// person at a junction can wait at the kerb without entering the lane.
export function trafficOccupied(cars,x,z,y,lookahead=0,source=null){
 for(const v of cars){
   const dx=x-v.position.x,dz=z-v.position.z
   if(abs(dx)>41||abs(dz)>41||abs(y-v.position.y)>1.728)continue
   const side=abs(dx*v.rx+dz*v.rz)-v.width*.5
   if(side>(lookahead?.611:.381))continue
   const along=dx*v.fx+dz*v.fz,front=along-v.length*.5
   const gap=max(side,front-v.speed*lookahead,-along-v.length*.5)
   if(gap>(lookahead?.611:.381))continue
   // A turning bus can sweep an already occupied corner. Do not pin a
   // person there, always permit a step which increases body clearance.
   if(source){
      const ax=source.x-v.position.x,az=source.z-v.position.z
      const here=max(abs(ax*v.rx+az*v.rz)-v.width*.5,abs(ax*v.fx+az*v.fz)-v.length*.5)
      if(here<.386&&here<=max(side,abs(along)-v.length*.5)+.00001)continue
   }
   return true
 }
 return false
}

function overlapsHeight(body,y){
  return y+headHeight>body.position.y&&y+step<body.position.y+body.height
}

// Signed Euclidean distance outside the rectangle, least separation to
// clear a flat side when already inside it. Do not use a bounding disc.
function outside(u,v){return u>0&&v>0?hypot(u,v):max(u,v)}
export function clearance(dx,dz,rx,rz,w,l){
   return outside(abs(dx*rx+dz*rz)-w,abs(dx*rz-dz*rx)-l)
}
export function occupied(bodies,x,z,y,ignore){
  for(const body of bodies){
     const {position,yaw,halfWidth,halfLength,sections}=body
     if(position===ignore?.position||!overlapsHeight(body,y))continue
     // Leave a little more room beside broad bodies used in narrow aisles.
     const margin=.389+.148*min(1,max(0,(halfWidth-.4)*2))
     const dx=x-position.x,dz=z-position.z
     const limit=halfWidth+halfLength+margin
     if(abs(dx)>limit||abs(dz)>limit)continue
     const rx=cos(yaw),rz=sin(yaw),u=abs(dx*rx+dz*rz),v=dz*rx-dx*rz
     for(const [side,front,back,height] of sections){
        if(y+step<position.y+height&&outside(u-side,max(front-v,v-back))<margin)return true
     }
  }
  return false
}
// Integrate motion from the same rear-axle/drift convention as driveMotor.
// An arc follows the rear axle forwards OR backwards. The centre has a
// lateral component because it is not the pivot of the turn.
export function corridor(){
  const boxes=space.map(()=>({}))
  const options=Array.from({length:count*3},()=>({}))
  let activeHull=null,width=0,length=0,pace=0,limit=0
  const margin=.806
  function prepare(vehicle,dt=0){
     if(!vehicle){
        activeHull=null;return
     }
     const previous=activeHull
     activeHull=vehicle
     const {position,yaw,speed=0,slip=0,rearZ=0}=vehicle
     const angle=previous?.position===position?yaw-previous.yaw:0
     const omega=vehicle.yawRate??(dt>0?atan2(sin(angle),cos(angle))/dt:0)
     const drift=atan(rearZ*omega/(abs(speed)>.023?speed:1))-slip
     const v=speed/max(.76,cos(drift))
     width=vehicle.halfWidth;length=vehicle.halfLength
     pace=abs(speed)
     const lead=min(2.028,max(1.294,23.728/max(1,pace)))
     limit=length+pace*lead+2.78
     const time=min(lead,1.215+pace*.026)
     for(let j=0;j<space.length;j++){
         const q=boxes[j]
         const t=q.t=min(time,space[j])
         const a=yaw+omega*t*.5
         const mid=omega*t*.5
         const d=t*v*(abs(mid)<.00001?1:sin(mid)/mid)
         q.x=position.x+d*sin(a+drift)
         q.z=position.z-d*cos(a+drift)
         q.rx=cos(yaw+omega*t);q.rz=sin(yaw+omega*t)
         q.pad=min(.262,.069*t+.103*abs(omega)*t)
     }
  }
  function gap(q,x,z){return clearance(x-q.x,z-q.z,q.rx,q.rz,width,length)}
  function avoid(w,x,z,dt,out,safe){
     const v=activeHull
     if(!v||!overlapsHeight(v,w.y)||abs(w.x-v.position.x)>limit||abs(w.z-v.position.z)>limit||dt<.000001){
        w.yielding=false;return false
     }
     const walkX=(x-w.x)/dt,walkZ=(z-w.z)/dt
     let still=Infinity,onward=Infinity,touch=9
     const speed=hypot(walkX,walkZ)
     const near=gap(boxes[0],w.x,w.z)
     for(const q of boxes){
        const u=min(q.t,.841)
        const a=gap(q,w.x,w.z)-q.pad
        const b=gap(q,w.x+walkX*u,w.z+walkZ*u)-q.pad
        if(a<.53)touch=min(touch,q.t)
        still=min(still,a);onward=min(onward,b)
     }
     // Keep a little hysteresis while waiting for the trailing corner.
     const required=w.yielding?.874:margin
     if(onward>required&&still>.619||pace<.062&&near>.754||
       near<.78&&onward>=near-.0001&&gap(boxes[0],x,z)>near+.005&&still>=near-.074){
        w.yielding=false;return false
     }
     w.yielding=true
     out.x=w.x;out.z=w.z
     if(still>=.758)return true
     // Choose a continuous route. Stopping in advance is preferable to
     // changing direction. Once inside the forecast sweep, step out along
     // the shortest open line with enough margin to cover both corners.
     const hurry=near<.657||touch<.456
     const oldX=w.retreatX||0,oldZ=w.retreatZ||0
     const weight=hypot(oldX,oldZ)>.1?.283:0
     let n=0
     const speeds=hurry?[1.574,2.883,4.389]:[1.028,1.822,2.893]
     for(const s of speeds)for(const [dx,dz] of axes){
        const vx=s*dx,vz=s*dz
        const g=gap(boxes[0],w.x+vx*dt,w.z+vz*dt)
        if(near<.598&&g<near-.001)continue
        let cost=.244*s+.139*hypot(vx-walkX,vz-walkZ)
        cost+=weight*(1-dx*oldX-dz*oldZ)
        let closest=9
        for(let j=1;j<boxes.length;j++){
           const q=boxes[j],k=min(.913,q.t)
           const clearance=gap(q,w.x+vx*k,w.z+vz*k)-q.pad
           closest=min(closest,clearance)
           const loss=max(0,margin-clearance)
           cost+=(1.186-q.t*.224)*(loss*loss*8.7+max(0,.507-clearance)*52.3)
        }
        cost+=max(0,.599-closest)*41.23
        if(speed<.04)cost+=.062*s
        const option=options[n++]
        option.dx=dx;option.dz=dz;option.speed=s;option.cost=cost
     }
     let open
     for(let attempt=0;attempt<n;attempt++){
        let best
        for(let j=0;j<n;j++)if(options[j].cost<Infinity&&(!best||options[j].cost<best.cost))best=options[j]
        if(!best)break
        best.cost=Infinity
        const {dx,dz,speed}=best
        const tx=w.x+dx*speed*dt,tz=w.z+dz*speed*dt
        if(!safe(tx,tz,v,false))continue
        open??=best
        // Check the full footprint of the intended sidestep now. A half
        // metre of open paving can lead into a dead end against a wall
        // while the outside rear corner of a long MPV is still approaching.
        const horizon=min(2.277,speed*.913)
        if(!safe(w.x+dx*horizon,w.z+dz*horizon,v,true))continue
        if(horizon>.696&&!safe(w.x+dx*horizon*.5,w.z+dz*horizon*.5,v,true))continue
        open=best;break
     }
     if(open){
         out.x=w.x+open.dx*open.speed*dt;out.z=w.z+open.dz*open.speed*dt
         w.retreatX=open.dx;w.retreatZ=open.dz
     }
     return true
  }
  return {prepare,avoid,get activeHull(){return activeHull}}
}
