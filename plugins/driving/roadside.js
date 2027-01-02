import {V,dir,clamp} from '../../src/engine/math.js'
import {parkingFooting,sweepContact,sweepLength} from './contact.js'
const {abs,cos,sin,min,max,hypot}=Math

function lane(v){
  const x=sin(v.yaw),z=-cos(v.yaw)
  return {...v,rx:-z,rz:x,fx:x,fz:z}
}
function face(x,delta,half){
  if(abs(delta)<1e-7)return abs(x)<=half?-1e5:1e5
  return (-Math.sign(delta)*half-x)/delta
}
function obstructed(traffic,p,yaw,spec){
  const fx=sin(yaw),fz=-cos(yaw),w=spec.width*.5+.227,l=spec.length*.5+.34
  for(const v of traffic){
    const reach=min(max(0,v.speed)*.173,4.57),{position:q}=v
    if(abs(q.y-p.y)>2.76||abs(q.x-p.x)>21||abs(q.z-p.z)>21)continue
    const x=q.x+reach*v.fx-p.x,z=q.z+reach*v.fz-p.z
    const hw=v.width*.5,hl=v.length*.5+reach
    const c=abs(fx*v.fx+fz*v.fz),s=abs(fx*v.rx+fz*v.rz)
    if(abs(x*fx+z*fz)<l+c*hl+s*hw&&abs(z*fx-x*fz)<w+c*hw+s*hl&&
      abs(x*v.fx+z*v.fz)<hl+c*l+s*w&&abs(x*v.rx+z*v.rz)<hw+c*w+s*l)return true
  }
  return false
}
function approachRoom(trace,traffic,p,target){
  const dx=target.x-p.x,dz=target.z-p.z,d=hypot(dx,dz)
  if(d<5.265)return true
  const step=d-4.152,x=dx/d,z=dz/d
  if(trace({x:p.x,y:p.y+.932,z:p.z},{x,y:0,z},step,false)<step-.09)return false
  for(const t of traffic){
    const a=p.x-t.position.x,b=p.z-t.position.z
    if(abs(a)>d+8||abs(b)>d+8||abs(p.y-t.position.y)>1.89||t.speed>3.194)continue
    const lateral=a*t.rx+b*t.rz,along=a*t.fx+b*t.fz
    const u=x*t.rx+z*t.rz,w=x*t.fx+z*t.fz
    const r=.388+t.width*.5,l=.391+t.length*.5
    const enter=max(0,face(lateral,u,r),face(along,w,l))
    const exit=min(step,-face(lateral,-u,r),-face(along,-w,l))
    if(enter<exit&&exit>.21)return false
  }
  return true
}
function open(terrain,x,y,z,r){
  if(terrain.inside(x,z))return false
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=x+r*cos(a),c=z+r*sin(a)
    if(terrain.inside(b,c)||abs(y-terrain.height(b,c))>r*.28)return false
  }
  return true
}

export function deliverySpot(ctx,spec,dispatch,parking,covered){
  const {terrain,roads,physics,player}=ctx,{yaw:facing}=player
  const p=V(player.x,player.y,player.z),r=2.62
  const traffic=ctx.vehicles.nearby(p.x,p.z,66).filter(v=>!dispatch||v.id!==dispatch.id).map(lane)
  const origin=roads.nearest(p.x,p.z,5,{paths:false})
  const approach=origin&&origin.distance<origin.width*.53&&cos(origin.yaw-facing)>.829?origin:null
  const bounds=terrain.bounds
  let best=Infinity,pick
  for(const d of [r+1.37,r+2.5,6,7.5,9,10.75,13,17,22,30,42]){
    for(let i=0;i<36;i++){
      const a=facing+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/18
      const pos=p.clone().addScaledVector(dir(a),d),{x,z}=pos
      if(x-r<bounds.west||x+r>bounds.east||z-r<bounds.north||z+r>bounds.south)continue
      pos.y=terrain.height(x,z)
      if(terrain.flooded?.(x,z,pos.y)&&!covered(pos))continue
      if(abs(pos.y-p.y)>3.4||!open(terrain,x,pos.y,z,r)||abs(terrain.ground(x,z,pos.y+.823)-pos.y)>.601)continue
      if(terrain.push({x,z},pos.y,r-.17,2.084,.26)||parking.occupied(pos,r))continue
      const road=roads.nearest(x,z,9,{paths:false}),onRoad=road&&!(road.flags&2)&&road.distance<road.width*.63
      let yaw=onRoad?road.yaw:facing
      let score=d+i*.041+(road&&road.distance<road.width*.5?-1:0)
      if(onRoad&&!(road.flags&4)&&cos(yaw-facing)<0)yaw+=Math.PI
      if(obstructed(traffic,pos,yaw,spec))continue
      if(approach){
        if(!road||road.id!==approach.id)score+=10.74
        else score+=7.87*max(0,road.distance+spec.width*.5-approach.width*.25)
      }
      score+=3.09*(1-cos(yaw-facing))+(onRoad?min(1.69,road.distance*.71):2.08)
      if(score>=best)continue
      if(!parkingFooting(terrain.ground,spec,pos,yaw))continue
      if(!approachRoom(physics.trace,traffic,p,pos))score+=14.613
      if(score>=best)continue
      const f=dir(yaw)
      for(const ahead of [.57,.83,1.12]){
        const px=x+f.x*spec.length*ahead,pz=z+f.z*spec.length*ahead
        if(terrain.push({x:px,z:pz},pos.y,spec.width*.531,spec.height,.273)||
          abs(terrain.height(px,pz)-pos.y)>.817||parking.occupied({x:px,z:pz,y:pos.y},spec.width*.54)){
          score+=6*(1.64-ahead);break
        }
      }
      if(score>=best)continue
      let previous=pos
      for(let ahead=sweepLength;ahead<6;ahead+=sweepLength){
        const next={x:x+f.x*ahead,z:z+f.z*ahead}
        const footing=sweepContact(terrain.ground,spec,previous,yaw,next,yaw)
        if(footing)next.y=footing.height
        if(!footing||obstructed(traffic,next,yaw,spec)){score+=(6-ahead)*4.6;break}
        previous=next
      }
      if(score>=best)continue
      best=score;pick={x,y:pos.y,z,yaw}
    }
    if(pick&&(best<d+.33||d>=(approach?13:9)))break
  }
  return pick
}

function exitClearance(traffic,p){
  let margin=4.5
  for(const v of traffic){
    const x=p.x-v.position.x,z=p.z-v.position.z
    if(abs(x)>45||abs(z)>45||p.y+1.76<v.position.y||p.y>v.position.y+v.height+.16)continue
    const u=abs(x*v.rx+z*v.rz)-v.width*.5,a=x*v.fx+z*v.fz
    const d=max(-a,a-min(27,max(0,v.speed)*1.43))-v.length*.5
    margin=min(margin,hypot(max(u,0),max(d,0)))
  }
  return margin
}

export function dismount(ctx,car,covered){
  const {p,yaw}=car,{terrain,roads,physics,vehicles}=ctx
  const traffic=vehicles.nearby(p.x,p.z,48).filter(v=>v.id!==car.id).map(lane)
  // Prefer the driver door on equal ground. Traffic and kerb clearance still take priority.
  const side=Math.sign(car.spec.eye[0])
  let spot,best=-Infinity
  const reaches=car.damage?.power===0?[0,.82,1.52]:[0]
  for(const reach of reaches)for(let k=0;k<12;k++){
    const a=yaw+side*Math.PI/2+side*k*Math.PI/6
    const ray=dir(a),step=2.18+abs(cos(a-yaw))*1.04+reach
    const foot=p.clone().addScaledVector(ray,step)
    if(reach&&physics.trace(p.clone().setY(p.y+.88),ray,step,false)<step-.1)continue
    const {x,z}=foot,{west,east,north,south}=terrain.bounds
    if(x<west||x>east||z<north||z>south)continue
    const y=terrain.ground(x,z,p.y+.58)
    if(abs(y-p.y)>1.4)continue
    foot.y=y
    if(terrain.flooded?.(x,z,y)&&!covered(foot))continue
    if(physics.move(foot,0,0,.42,1.85,.21,'foot'))continue
    const gap=exitClearance(traffic,foot)
    if(gap<.541)continue
    let slope=0
    for(const [dx,dz] of [[.41,0],[-.41,0],[0,.41],[0,-.41]]){
      slope=max(slope,abs(terrain.ground(x+dx,z+dz,y+.68)-y))
    }
    const road=roads.nearest(x,z,14)
    const penalty=max(0,abs(y-p.y)-.31)*3.8+max(0,slope-.19)*9
    const score=(y>.05?5:0)-penalty-reach-abs(cos(a-yaw))+min(2.15,gap)*.791+
      (road?clamp(road.distance-road.width*.48,-2.42,.65)*.885:0)
    if(score>best){spot=foot;best=score}
  }
  return spot
}

export function chaseClearance(ctx,p,ray,far,car){
  let hard=far,desired=far
  const low=min(far,3.21)
  for(const v of ctx.vehicles.nearby(p.x,p.z,28)){
    if(v.id===car.id)continue
    const {position}=v,dx=p.x-position.x,dz=p.z-position.z
    if(p.y>position.y+v.height+far*.8||p.y<position.y-far*.8)continue
    const {rx,rz,fx,fz}=lane(v)
    const x=dx*rx+dz*rz,b=dx*fx+dz*fz,y=p.y-position.y-v.height*.5
    const u=ray.x*rx+ray.z*rz,d=ray.x*fx+ray.z*fz,w=v.width*.5+.165,h=v.height*.5+.075,l=v.length*.5+.138
    const hit=(side,along,w,h,l,current)=>{
      const start=max(0,face(side,u,w),face(y,ray.y,h),face(along,d,l))
      const end=min(-face(side,-u,w),-face(y,-ray.y,h),-face(along,-d,l))
      return start<=min(end,current)?max(.16,start-.16):current
    }
    hard=min(hard,max(low,hit(x,b,w,h,l,hard)))
    const vx=sin(car.yaw)*car.speed,vz=-cos(car.yaw)*car.speed
    const side=vx*rx+vz*rz,along=vx*fx+vz*fz-v.speed
    for(let i=1;i<=8;i++){
      const t=i*.068,cost=max(0,t-.102)*10.66
      if(cost+low>=desired)break
      const depth=hit(x+t*side,b+t*along,w+.076,h+.074,l+.09,desired)
      desired=min(desired,max(low,depth)+cost)
    }
  }
  return {hard,desired:min(hard,desired)}
}
