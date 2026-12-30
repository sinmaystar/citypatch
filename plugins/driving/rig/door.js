// The player's root belongs to the sprung seat while entering. All route
// and contact points below are written in the vehicle's unscaled frame.
// This keeps a standing person life-size next to a low roof.
import * as T from 'three'
import {crossingMotion} from '../../../src/models/mounts/crossing.js'
const {sin,cos,abs,max,min,PI,hypot,atan2}=Math
const {lerp:L,smoothstep:S,clamp}=T.MathUtils
const temp=new T.Vector3(),pathPoint=new T.Vector3(),aim=new T.Vector3(),last=new T.Vector3()
const pulse=(u,a,b)=>sin(PI*S(u,a,b))
const turn=(a,b,t)=>a+atan2(sin(b-a),cos(b-a))*t
const roll=(u,a,b,c,d)=>S(u,a,b)*(1-S(u,c,d))

function prepareDoor(j){
 const spec=j.geometry=j.transition.geometry
 const {seat}=j
 const [x,y,z]=spec.driverSeat
 const wall=spec.width*.5,rear=spec.length*.5
 const route=[j.start.clone().multiply(seat.scale).add(seat.position)]
 const initial=route[0]
 // The pavement point in the body frame determines which door is nearer.
 const door=j.doorSide=initial.x<j.transition.centreX?-1:1
 j.driverSide=Math.sign(x)
 j.passenger=door!==j.driverSide
 const entryX=wall+.503,entryZ=spec.latch+.157
 const add=(x,z)=>{
    const q=route[route.length-1]
    if(hypot(q.x-door*x,q.z-z)>.162)route.push(new T.Vector3(door*x,0,z))
 }
 // Crossing from an end of the car goes around that bumper. The
 // outer shoulder stays clear of the adjacent wing mirror.
 const lateral=door*initial.x
 if(lateral<wall+.16){
   const side=initial.z<-.034?-1:1
   const edge=side*(rear+.382)
   add(wall-.126,edge)
   add(entryX,side*(rear-.082))
 }else if(abs(initial.z)>.84&&lateral<entryX)add(entryX,initial.z*.719)
 const end=new T.Vector3(door*entryX,0,entryZ)
 if(route.length>1&&route.at(-1).distanceTo(end)<.156)route.pop()
 route.push(end)
 j.knob=new T.Vector3()
 j.path=new T.CatmullRomCurve3(route)
 j.length=j.path.getLength()
 j.path.arcLengthDivisions=64
 j.approachTime=Math.max(.136,Math.min(1.624,.035+j.length*.211))
 j.shiftTime=j.passenger?.734:0
 j.time=j.approachTime+1.279+j.shiftTime
 j.fraction=j.approachTime/j.time
 j.stepCount=Math.max(1,Math.round(j.length/.714))
 j.wall=wall;j.entryX=entryX;j.entryZ=entryZ
 j.angleDoor=clamp(1.35-max(0,spec.latch-spec.hinge[2]-1)*.246,1.201,1.351)
 // When the pelvis moves through the opening, the outer hand drags
 // the door in by the inner handle. Estimate the widest viable arc at
 // full reach from the low shoulder position, in unscaled car space.
 // Long front doors on EVs need a larger return than a short MPV door.
 if(spec.pullAxis){
    const [hx,,hz]=spec.hinge,[gx,gy,gz]=spec.pull
    const [dx,dz]=[gx-hx,gz-hz]
    const sx=abs(x)+.16,sy=y+.594*seat.scale.y,sz=z-.136
    let lo=.446,hi=j.angleDoor
    for(let n=0;n<11;n++){
       const a=(lo+hi)*.5,c=cos(a),s=sin(a)
       if(hypot(hx+dx*c+dz*s-sx,gy-sy,hz+dz*c-dx*s-sz)<.589)lo=a
       else hi=a
    }
    j.follow=lo
 }
 j.terrainY=initial.y
 j.seatZ=z;j.seatY=y;j.seatX=x
}
function throughDoor(root,{start,progress:r,facing:face},j){
 const {wall,entryX,entryZ,seatZ,seatY,seat,seatX,angleDoor}=j
 const door=j.doorSide
 const cabin=clamp((r-j.fraction)/(1-j.fraction),0,1)*(1+j.shiftTime/1.279)
 const t=j.u=clamp(cabin,0,1)
 // From the other door, put both feet in the passenger footwell
 // first. Lift over the armrest, tuck the chin, then reach the pedals.
 const shift=j.shift=j.passenger?clamp((cabin-.716)/.855,0,1):1
 const cross=j.cross=S(shift,.146,.81)
 const arch=j.arch=roll(shift,.088,.341,.629,.942)
 const route=j.walk=clamp(r/j.fraction,0,1)
 const ease=route+.055*sin(route*PI)*sin(route*PI)
 const arrive=S(route,.671,1)
 j.path.getPointAt(ease,pathPoint)
 j.path.getTangentAt(ease,aim)
 // Reverse the same physically valid route when leaving a parked car.
 // The destination can move when the player starts walking immediately.
 if(j.exiting){
   temp.copy(start).multiply(seat.scale).add(seat.position)
   pathPoint.addScaledVector(temp.sub(j.path.points[0]),1-S(route,0,.853))
 }
 const stride=j.stride=sin(PI*clamp(route*1.11,0,1))**.68
 j.phase=route*PI*j.stepCount
 const rise=j.load=roll(t,.285,.453,.526,.773)
 const board=j.board=S(t,.353,.721)
 const lean=roll(t,.01,.118,.264,.408)
 const latch=j.latchWeight=roll(t,.009,.105,.189,.296)*clamp(.971-j.geometry.handle[1],.041,.301)
 const turnOut=S(t,.131,.37)
 const brace=j.brace=roll(t,.374,.475,.547,.793)
 j.grip=S(t,.783,.992)*S(shift,.727,.983)
 j.fold=rise
 // Unlatch, walk the trailing edge out, then pull the door shut from the
 // inside. A short damped rebound is smaller than the rubber seal width.
 const inside=j.follow!=null
 const returnAngle=inside?L(angleDoor,j.follow,S(t,...j.transition.returnWindow)):angleDoor
 // Leave the door on its detent until the outside knee has swung
 // under the wheel. A taller seat puts that knee further outboard.
 const clearance=j.transition.doorClearance*roll(t,.476,.534,.592,.651)
 const open=S(t,.089,.358)*(1-S(t,inside?.714:.738,.953))
 j.doorAngle=(returnAngle+clearance)*open+.003*pulse(t,.952,.995)
 j.transition.open(j.doorAngle,door,{u:t,r,shift,doorSide:door,doorAngle:j.doorAngle})
 j.shrink=L(1/seat.scale.y,1,S(t,.284,.478))
 root.scale.set(1,j.shrink,1)
 const yaw=turn(face,atan2(-aim.x,-aim.z),S(route,.013,.219))
 const headed=turn(yaw,door*1.218,arrive)
 const angle=turn(turn(headed,-door*.387,turnOut),0,S(t,.54,.811))+j.driverSide*.193*arch
 root.rotation.set(0,angle,0)
 const lateral=pathPoint.x-door*(.069*lean+.13*S(t,.238,.364)+.117*latch*(1-S(t,.112,.156)))
 const longitudinal=pathPoint.z+.267*pulse(t,.113,.304)-.101*S(t,.215,.388)
 const slide=S(t,.224,.451)
 const bodyZ=L(longitudinal,seatZ+.025,slide)
 const X=L(lateral,seatX*(2*cross-1),board)
 // Crossing from the right, slide back before lifting over the console.
 // The front glass slopes down well below the roof above the pedals.
 const back=j.driverSide<0?.048*roll(shift,0,.135,.884,1):0
 const Z=L(bodyZ,seat.position.z,S(t,.486,.707))+.051*arch+back
 const yStand=pathPoint.y+.916-.041*stride*cos(j.phase*2)-.083*lean-.38*latch
 const sitting=seatY+.069*seat.scale.y
 // Dip below the roof rail before the head crosses the window opening.
 const low=j.transition.roofDip
 // Leave weight on the heel at the edge of the sill. Let the knee
 // lead the descent, then settle onto the cushion with the shoulders in.
 const poised=(.049+.068*S(.507-seatY,.023,.297))*roll(t,.296,.406,.423,.518)
 const drop=.059*roll(t,.214,.312,.363,.423)
 const hip=L(yStand,sitting,S(t,.283,.542))-low*brace+poised-drop
 root.position.set(X-seat.position.x,(hip-seat.position.y)/seat.scale.y-.918*j.shrink,Z-seat.position.z)
 root.position.y=L(root.position.y,0,S(t,.709,.927))+.287*arch/seat.scale.y
 j.level=1-S(route,.05,.806)
}
function doorPosture(j,pelvis,body,head){
 const {u:t,load,brace,stride,phase,doorSide:d,arch,shift}=j
 const reach=roll(t,.009,.101,.252,.384)
 const sit=S(t,.708,.946)
 const pull=roll(t,.613,.727,.762,.899)
 const rock=.034*stride*sin(phase)
 pelvis.position.x*=sit;pelvis.position.z*=sit
 pelvis.position.y=L(.918,pelvis.position.y,sit)
 const dip=roll(t,.285,.39,.53,.684)
 body.rotation.x=L(-.103*stride-.282*reach-.407*j.latchWeight-.289*load-.127*dip,body.rotation.x,sit)
 body.rotation.y=L(rock-d*.183*reach+d*.186*brace,body.rotation.y,sit)
 body.rotation.z=L(rock-d*.063*reach+d*.578*brace,body.rotation.z,sit)
 head.rotation.x=L(.021*stride-.214*reach+.044*dip,head.rotation.x,sit)
 head.rotation.y=L(-.078*stride-d*.165*reach+d*.314*load,head.rotation.y,sit)
 head.rotation.z=L(-d*.343*brace,head.rotation.z,sit)
 body.rotation.z-=d*.302*pull
 body.rotation.y+=d*.178*pull
 head.rotation.y-=d*.611*pull
 head.rotation.z+=d*.247*pull
 head.position.y-=.063*brace+.034*pull
 if(j.passenger){
    const dip=roll(shift,.018,.276,.679,.996)
    head.rotation.y-=j.driverSide*.257*dip
    if(j.driverSide<0){
       // Keep the shoulders on the passenger side while the hips lead
       // over the armrest, then roll in behind the steering wheel.
       const c=j.cross,middle=4*c*(1-c)
       body.rotation.x-=(L(1.07,.855,c)+.328*middle)*dip
       body.rotation.y+=(L(.439,-.838,c)-.136*middle)*dip
       body.rotation.z+=(L(.483,-.945,c)-.653*middle)*dip
       head.rotation.x+=.663*dip
       head.position.y-=.09*roll(shift,0,.178,.86,.997)
    }else{
       body.rotation.x-=j.transition.crossCabinDip*dip
       body.rotation.y+=.413*dip
       body.rotation.z+=.139*dip
       head.rotation.x+=.486*dip
       head.position.y-=.043*arch
    }
 }
}
function bodyPoint(j,x,y,z,out=temp){
 const c=cos(j.yaw),s=sin(j.yaw)
 const X=x-j.seat.position.x-j.offset.x,Z=z-j.seat.position.z-j.offset.z
 return out.set(X*c-Z*s,((y-j.seat.position.y)/j.seat.scale.y-j.offset.y)/j.shrink,X*s+Z*c)
}
function relative(j,q){
 const c=cos(j.yaw),s=sin(j.yaw)
 const X=q.x-j.offset.x,Z=q.z-j.offset.z
 return temp.set(X*c-Z*s,(q.y-j.offset.y)/j.shrink,X*s+Z*c)
}
function doorFoot(j,{side,contact:foot,pitch},out){
 const {u:t,phase,stride}=j
 const free=side!==j.doorSide,lift=max(0,sin(phase)*side)*stride
 const advance=.284*cos(phase)*side*stride
 aim.set(side*.122,.116+.147*lift,advance-side*(1-stride)*.036)
 const plant=S(t,.034,.283)
 const clear=free?S(t,.34,.565):S(t,.507,.756)
 const toe=free?pulse(t,.34,.602):pulse(t,.494,.771)
 const step=S(t,.181,.352)
 const pad=free?.215:.461+j.transition.outsideStep*step
 const floor=j.geometry.floor
 // The outer foot pivots towards the front quarter as the latch clears.
 // A stationary foot behind the B-pillar would force the driver to kneel.
 const spot=free?j.entryZ-.421*S(t,.087,.242):L(j.entryZ-.069,j.seatZ-.123,step)
 const inside=bodyPoint(j,j.doorSide*(j.wall+pad),.116+(free?.071*pulse(t,.076,.216):.104*pulse(t,.179,.351)),spot)
 aim.lerp(inside,plant)
 if(foot&&j.passenger){
    const a=free?.018:.318,b=free?.686:.976
    const lift=roll(j.shift,a,a+.232,b-.237,b)
    const slide=S(j.shift,a+.083,b-.054)
    const contact=bodyPoint(j,L(-j.seatX+side*.122,j.seatX+foot.x,slide),
       L(floor+.109,foot.y*j.seat.scale.y+j.seat.position.y,slide)+(j.seatY-floor+.267)*lift,
       L(j.seatZ-.51,foot.z+j.seat.position.z,slide)+.173*lift)
    aim.lerp(contact,clear)
 }else if(foot)aim.lerp(relative(j,foot),clear)
 aim.y+=(floor+(free?.073:.126))*toe
 aim.z-=(free?.228:.119)*toe
 const lean=L(-.281*lift-.285*toe,pitch,clear)
 out.target.copy(aim)
 out.pitch=lean
 out.yaw=-side*.062
 out.chamber=.87*clear
 out.splay=L(.103+.224*toe,.044,clear)
}
function doorHand(j,hand,side,control,pelvis,inverse){
 const {u:t,phase,stride,doorAngle}=j
 const swing=.281*stride*side*cos(phase-.314)
 aim.set(side*(.293+.041*stride),-.079+.063*stride,-.035+swing)
 const d=j.doorSide
 let grip=S(t,side!==d?.44:.849,side!==d?.682:.998)*S(j.shift,.738,.999)
 if(side===d){
    const {handle:h,hinge:v}=j.geometry
    const outer=roll(t,.001,.108,.188,.319)
    const slack=roll(t,.168,.209,.221,.267)
    const outside=j.geometry.recessed?.0708:.001+.0184*roll(t,.067,.09,.103,.115)+.0208*roll(t,.152,.172,.186,.209)
    const arranged=!!j.geometry.pullAxis
    const inner=roll(t,.322,.436,arranged?.915:.827,arranged?.969:.94)
    const centre=inner>0
    const pull=j.geometry.pull
    // Lift away from the switch cluster as the door falls onto the
    // second detent. Release the fingers before reaching for the wheel.
    const free=arranged?S(t,.818,.901):0
    const x=centre&&pull?pull[0]-v[0]-.151*free:h[0]-v[0]+(centre?-.157:outside)+.092*slack
    const z=centre&&pull?pull[2]-v[2]-.064*free:h[2]-v[2]-(centre?.34:0)+.161*roll(t,.178,.225,.235,.286)
    const y=centre&&pull?pull[1]+.019*free:h[1]-(centre?.081:0)
    const point=bodyPoint(j,d*(v[0]+x*cos(doorAngle)+z*sin(doorAngle)),y,v[2]+z*cos(doorAngle)-x*sin(doorAngle))
    point.sub(pelvis).applyQuaternion(inverse)
    last.set(.206*side,.511,0)
    point.sub(last).clampLength(.0,.626).add(last)
    aim.lerp(point,outer+inner)
 }else{
    const fixed=roll(t,.152,.334,.469,.626)
    aim.y-=.039*fixed
    aim.z-=.198*fixed
    const secure=roll(t,.266,.421,.581,.79)
    // Catch the near side of the steering rim (or the matching dash on
    // the passenger side) while the outside hand draws the door inward.
    const {wheel,wheelRadius}=j.geometry
    const abutment=bodyPoint(j,d*(abs(wheel[0])+wheelRadius*.853),wheel[1]+.067,wheel[2]+.062)
    abutment.sub(pelvis).applyQuaternion(inverse)
    last.set(.202*side,.508,0)
    abutment.sub(last).clampLength(0,.614).add(last)
    aim.lerp(abutment,secure)
 }
 if(j.passenger){
    const near=side===j.driverSide
    const reach=near?S(t,.477,.706):S(t,.803,.991)
    const x=near?L(-j.driverSide*.096,j.seatX+j.driverSide*.212,j.cross):L(-j.seatX-j.driverSide*.174,j.driverSide*.015,j.cross)
    const handhold=bodyPoint(j,x,
       j.seatY+.228+.127*j.arch,j.seatZ-.268-.138*j.arch)
    handhold.sub(pelvis).applyQuaternion(inverse)
    last.set(.201*side,.503,0)
    handhold.sub(last).clampLength(0,.59).add(last)
    aim.lerp(handhold,reach)
 }
 if(control)hand.copy(relative(j,control)).sub(pelvis).applyQuaternion(inverse)
 hand.lerp(aim,1-grip)
 if(side===d&&j.geometry.pullAxis){
   const h=j.geometry.hinge,p=j.geometry.pull,X=p[0]-h[0],Z=p[2]-h[2]
   bodyPoint(j,d*(h[0]+X*cos(doorAngle)+Z*sin(doorAngle)),p[1],h[2]+Z*cos(doorAngle)-X*sin(doorAngle),j.knob)
      .sub(pelvis).applyQuaternion(inverse).sub(hand)
 }
 return grip
}


// The pull is attached to a rotating door, not the seat or steering axle.
// Convert its tangent into the forearm's frame before rotating the palm;
// this keeps the thumb on top while the hand travels across the opening.
function followPull(j,d,elbow,inverse,wheel){
 if(d!==j.doorSide||!j.geometry.pullAxis)return
 const t=j.u
 if(t<.321){
    const door=j.doorAngle,c=cos(door),s=sin(door),y=j.yaw
    const amount=roll(t,.001,.08,.208,.321)
    if(!amount)return
    const flat=j.geometry.recessed
    const a=flat?.149:.234
    forearm.copy(elbow).invert()
    const local=(axis,x,b,z)=>axis.set(x*cos(y)-z*sin(y),b,x*sin(y)+z*cos(y))
        .applyQuaternion(inverse).applyQuaternion(forearm).normalize()
    local(Z,d*s,0,c)
    local(Y,d*c,a,-s)
    X.crossVectors(Y,Z).normalize()
    Y.crossVectors(Z,X).normalize()
    const hold=j.wrist??=new T.Quaternion()
    hold.setFromRotationMatrix(matrix.makeBasis(X,Y,Z)).slerp(end.identity(),1-amount)
    soften(hold,.943-.418*S(t,.159,.2))
    return hold
 }
 const amount=roll(t,.322,.396,.867,.978)
 if(amount<=0)return
 const [ax,ay,az]=j.geometry.pullAxis
 const c=cos(j.doorAngle),s=sin(j.doorAngle),y=j.yaw
 const x=d*(ax*c+az*s),z=az*c-ax*s
 forearm.copy(elbow).invert()
 Z.set(x*cos(y)-z*sin(y),ay/(j.seat.scale.y*j.shrink),x*sin(y)+z*cos(y))
      .applyQuaternion(inverse).applyQuaternion(forearm).normalize()
 // The extended palm moves through a real gap in the fingers. Set a
 // reproducible plane for that motion before the grip starts to open.
 const local=(x,z)=>temp.set(x*cos(y)-z*sin(y),0,x*sin(y)+z*cos(y)).applyQuaternion(inverse).applyQuaternion(forearm)
 const open=1-S(t,.432,.507)*(1-S(t,.734,.809))
 const bank=t<.64?.802:j.passenger?j.transition.pullBank:-.359
 // An open wrist has a well-defined roll even at zero distance. Taking
 // the angle from the instantaneous hand-to-handle vector here would
 // introduce a singularity at contact on the way in and on release.
 const dx=d*(bank*.76*s-c),dz=bank*.76*c+s
 aim.set(dx*cos(y)-dz*sin(y),bank*.65/(j.seat.scale.y*j.shrink),dx*sin(y)+dz*cos(y))
    .applyQuaternion(inverse).applyQuaternion(forearm).normalize()
 if(open){
    temp.copy(j.knob).applyQuaternion(forearm).negate()
    temp.addScaledVector(Z,-temp.dot(Z))
    const length=temp.length()
    if(length>.009)aim.lerp(temp.multiplyScalar(1/length),S(length,.009,.047))
 }
 Y.set(0,1,0).lerp(aim,open)
 const hold=j.wrist??=new T.Quaternion()
 function frame(q){
    X.crossVectors(Y,Z).normalize()
    Y.crossVectors(Z,X).normalize()
    return q.setFromRotationMatrix(matrix.makeBasis(X,Y,Z))
 }
 frame(hold)
 if(amount<1){
   end.identity()
   if(t>.71&&!j.passenger){
      Z.copy(wheel)
      Y.set(0,1,0).lerp(local(0,1),1-S(t,.879,.975))
      frame(end)
   }
   hold.slerp(end,1-amount)
 }
 soften(hold,.963-.432*S(t,.836,.885))
 return hold
}
// A free wrist follows the forearm after the fingertips leave the rail.
// Limit only swing, keeping pronation throughout the change in direction.
function soften(q,limit){
   Y.set(0,1,0).applyQuaternion(q)
   const flex=Math.acos(clamp(Y.y,-1,1))
   if(flex<=limit)return
   temp.set(0,1,0)
   forearm.setFromUnitVectors(Y,temp)
   end.identity().slerp(forearm,1-limit/flex)
   q.premultiply(end)
}
const forearm=new T.Quaternion(),end=new T.Quaternion(),matrix=new T.Matrix4()
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()


function retime(next,last){
 // Keep the same latch angle on reversal. For an exit on the opposite
 // kerb, finish crossing the cabin before opening the other door.
 const exit=next.exiting
 if(exit&&last.doorSide!==next.doorSide&&last.r<.997){
    last.nextExit=next
    last.exiting=false;last.age=last.time*last.r
 }else{
    last.nextExit=null
    last.exiting=exit
    last.age=last.time*(exit?1-last.r:last.r)
 }
 return last
}

function handOpen({u:t,doorSide,geometry},side){
 if(side!==doorSide)return 0
 if(t>.321)return 1-S(t,.423,.484)+roll(t,.77,.825,.921,.982)
 if(geometry.recessed)return .774+.226*S(t,.217,.303)
 return 1-roll(t,.091,.122,.144,.185)
}

export function doorCrossing(geometry,open){
 const {category,driverSeat}=geometry
 const tall=category==='mpv'||category==='van'
 const low=category==='sports'||category==='coupe'
 return {
    create:crossingMotion,duration:0,geometry,open,centreX:-.067*Math.sign(driverSeat[0]),returnWindow:tall?[.473,.656]:[.444,.64],
    doorClearance:tall?.049:.024,roofDip:low?.033:.014,crossCabinDip:low?.948:.842,
    outsideStep:low?.071:.039,pullBank:low?-1.128:driverSeat[1]>.564?-.655:-.883,
    prepare:prepareDoor,transform:throughDoor,retime,finish:()=>open(0),
    skip:(pose,exiting,dt)=>pose.interior&&!exiting||pose.visible===false||dt===0,
    posture:doorPosture,foot:doorFoot,hand:doorHand,wrist:followPull,handOpen,
    elbowTuck:(j,side)=>side===j.doorSide?1.08*roll(j.u,.713,.814,.897,.982):0,
    bagFit:j=>S(j.u,.466,.609)
 }
}
