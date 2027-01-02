import {MathUtils,Vector3} from 'three'
import {guideHand} from './pose.js'

const {abs,atan2,cos,hypot,max,min,sin,sqrt}=Math
const {smoothstep}=MathUtils
const gain=[.407,.627]
const child=new Vector3(),adult=new Vector3(),contact=new Vector3()

function available(p,side,t){
  if(p.responding||p.role==='runner'||p.role==='courier'||p.carried)return false
  if(p.ordering||p.chatUntil>t||p.photo||p.grip||p.umbrella)return false
  const {style}=p
  return side>0||style!==1&&style!==3&&style!==4&&style!==11&&style!==12
}

function shoulder(v,p,state,side,rows){
  const offset=state.hand.start+(side>0?9:8)*16+12
  const x=rows[offset]*state.width,z=rows[offset+2]*state.width
  return v.set(p.x+x*cos(p.yaw)-z*sin(p.yaw),p.y+state.height*rows[offset+1],
    p.z+x*sin(p.yaw)+z*cos(p.yaw))
}

// Reserve 24 mm of the two 292 mm arm segments for a bent elbow.
// Vertical and horizontal distances use different body scales.
function reach(v,state){
  const rise=(contact.y-v.y)/state.height
  return state.width*sqrt(max(0,.56**2-rise**2))
}

function goal(p,state,side){
  const {hand,height,width}=state
  const x=contact.x-p.x,z=contact.z-p.z
  const u=(x*cos(p.yaw)+z*sin(p.yaw))/width-.036*side
  const w=(z*cos(p.yaw)-x*sin(p.yaw))/width+(state.child?-.033:.033)
  hand.side=side
  hand.target.set(u,(contact.y-p.y)/height,w)
  hand.join=true
}

function guide(a,b,s,r,t,rows){
  const dx=b.x-a.x,dz=b.z-a.z
  const x=dx*cos(a.yaw)+dz*sin(a.yaw),z=dz*cos(a.yaw)-dx*sin(a.yaw)
  if(dx*dx+dz*dz<4.84){
    const height=b.y-a.y+1.61*(r.height-s.height)
    s.hand.nod=atan2(height,hypot(dx,dz))
    r.hand.nod=-s.hand.nod
  }
  if(!s.hand.close||!r.hand.close)return
  const side=x>0?1:-1
  const holding=s.hand.weight>.38
  const start=holding?.681:.79
  if(abs(x)<start||abs(x)>1.2||abs(z)>(holding?.42:.33)||abs(a.y-b.y)>.132||cos(a.yaw-b.yaw)<.85)return
  if(s.hand.weight&&s.hand.side!==side||r.hand.weight&&r.hand.side===side)return
  if(!available(a,side,t)||!available(b,-side,t))return
  shoulder(child,a,s,side,rows)
  shoulder(adult,b,r,-side,rows)
  const distance=hypot(adult.x-child.x,adult.z-child.z)
  // Share a fraction of each arm swing. As one person falls behind,
  // spend the extra reach on holding on instead of swinging forward.
  const swing=(1-smoothstep(abs(z),.169,.387))*side*(.054*r.stride-.016*s.stride)
  contact.y=max(a.y+.962*s.height,b.y+.818*r.height)+swing*swing*1.79
  // Lift only far enough for both to reach. As arms approach the
  // horizontal, each further centimetre of lift gains less reach.
  for(const lift of gain){
    contact.y+=min(.079,lift*max(0,distance+.037-reach(child,s)-reach(adult,r)))
  }
  const left=reach(child,s),right=reach(adult,r)
  if(distance>left+right+(holding?.026:-.013)||min(left,right)<.121)return
  const share=left/(left+right),forward=.012-.5*swing
  contact.x=child.x+(adult.x-child.x)*share+forward*(sin(a.yaw)+sin(b.yaw))
  contact.z=child.z+(adult.z-child.z)*share-forward*(cos(a.yaw)+cos(b.yaw))
  goal(a,s,side)
  goal(b,r,-side)
}

// Match both after posing so a turn or a new draw order cannot move
// one shoulder a frame ahead. The route and collision bodies stay put.
export function companions(states,rows){
  const nearby=new Map()
  function see(person,state,start,close=true){
    const hand=state.hand??={target:new Vector3(),weight:0,side:0}
    hand.close=close
    hand.join=false
    hand.nod=0
    hand.start=start
    nearby.set(person.seed,person)
  }
  function finish(t){
    for(const person of nearby.values()){
      const state=states.get(person)
      if(!state.child)continue
      const other=nearby.get(person.partner)
      if(other&&other.partner===person.seed)guide(person,other,state,states.get(other),t,rows)
    }
    for(const person of nearby.values()){
      const {child,hand}=states.get(person)
      const dt=hand.last===undefined?1:abs(t-hand.last)
      hand.last=t
      const gaze=min(1,dt*6)
      hand.pitch=(hand.pitch??0)*(1-gaze)+hand.nod*gaze
      hand.weight=hand.join?min(1,hand.weight+dt*2.9):max(0,hand.weight-dt*3.24)
      if(!hand.weight||person.umbrella||person.grip)continue
      guideHand(rows,hand.start,hand.target,hand.side,smoothstep(hand.weight,0,1),child)
    }
    nearby.clear()
  }
  return {see,finish}
}
