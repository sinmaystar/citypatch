// Lead foot plants, the non-racquet arm tracks the cork, the trunk turns,
// then the shaft rotates through the wrist. At impact the string centre
// and the simulated cork occupy the same point, including on a backhand.
import * as T from 'three'
import {courtPlayer} from '../../src/models/actors/rig-racket.js'
import {footShadows} from '../../src/models/courts/shadows.js'
import {racket,centre} from './art.js'
const {clamp,smoothstep:S,lerp}=T.MathUtils
const {sin,cos,PI,max,min,abs,hypot,sqrt}=Math
const V=(...a)=>new T.Vector3(...a)
const Q=()=>new T.Quaternion()
const f=V(),u=V(),side=V(),mat=new T.Matrix4()
const head=V(),travel=V(),aim=V(),shoulder=V(),goal=V(),curve=V(),elbow=V(),tangent=V()
const coil=V(),strike=V(),wrap=V(),left=V(),ready=V(),shaft=V()
const grip=Q(),blade=Q(),A=Q(),B=Q(),C=Q()
const plane=V(0,0,-1)
function frame(out,d,normal){
    u.copy(d).normalize()
    side.crossVectors(u,normal)
    if(side.lengthSq()<.00001)side.set(1,0,0)
    side.normalize()
    f.crossVectors(side,u)
    return out.setFromRotationMatrix(mat.makeBasis(side,u,f))
}
function aimBlade(out,x,y,z,n=.067){return frame(out,aim.set(x,y,z),plane.set(0,n,-1))}
function handFrame(out,d,hand,upper,pole){
    // The closed grip was sculpted around its local -Z axis. Fit the
    // transverse carpal crease toward the elbow, independent of the face.
    f.copy(d).negate()
    side.crossVectors(tangent.copy(upper).sub(hand).addScaledVector(pole,.221),f)
    if(side.lengthSq()<.00001)side.set(1,0,0)
    side.normalize()
    u.crossVectors(f,side).normalize()
    return out.setFromRotationMatrix(mat.makeBasis(side,u,f))
}
function hitPosition(a,p,out){
   const q=a.point
   return out.set((q.x-p.x)*p.side,q.y,(q.z-p.z)*p.side)
}
function contact(a,p){
   const {low,high,back,hard}=a
   const air=high*(hard?.324:.264)
   const base=1.347-.263*low+air+.062*high
   shoulder.set(.186,base,-.093-.292*low)
   goal.copy(a.local)
   head.subVectors(goal,shoulder)
   const d=max(.038,head.length())
   head.multiplyScalar(1/d)
   const extension=clamp(.484+.111*high+.101*S(d,.741,1.074),.33,.616)
   const along=clamp((d*d+centre*centre-extension*extension)/(2*centre*d),.052,.9997)
   // Direct the striking surface in front of the body. On overheads
   // the racquet passes to the right of the ear, across on the follow.
   curve.set(back?-.846:-.764,-.282-.462*low,-.372-.384*high+(back?1.547*low:0))
   curve.addScaledVector(head,-curve.dot(head)).normalize()
   shaft.copy(head).multiplyScalar(along).addScaledVector(curve,sqrt(1-along*along)).normalize()
   strike.copy(goal).addScaledVector(shaft,-centre)
   frame(B,shaft,plane.set(.137*a.aim.x,high>.7&&hard?-.275:.137+.576*low,-1))
}
function swing(p,v,o,dt){
    const readyServe=((v.phase==='ready'||v.phase==='serve')&&v.server===p)
    const a=p.swing
    const receiver=v.receiver===p&&v.phase==='rally'&&p.mark
    const x=(v.ball.x-p.x)*p.side,z=(v.ball.z-p.z)*p.side
    const t=v.time
    const distance=hypot(v.ball.x-p.x,v.ball.z-p.z)
    const speed=hypot(p.vx,p.vz)
    const fatigue=p.fatigue||0
    const stride=S(speed,.032,3.731)
    const prep=receiver?S(v.time-v.struck,p.mark.time-.504,p.mark.time-.193):0
    const rest=v.phase==='point'||v.phase==='final'||v.phase==='ready'&&v.wait
    const restGoal=rest?S(v.age,.254,.722):0
    const release=p.release=p.release==null?restGoal:T.MathUtils.damp(p.release,restGoal,11.68,dt)
    const hold=p.hold=p.hold==null?+readyServe:T.MathUtils.damp(p.hold,+readyServe,12.61,dt)
    const happy=rest&&v.result?.winner===p
    const breath=sin(t*(3.673+fatigue*.476)+p.side)
    const readyHigh=.202*prep*(p.mark?.high||0)
    Object.assign(o,{dt,t,night:v.night,speed,moveX:p.vx*p.side,moveZ:p.vz*p.side,
       jump:0,crouch:.28+.105*stride+.126*prep+.013*breath-.174*release,
       pitch:-.137-.133*stride-.069*prep+.058*release,turn:.104-.056*stride,roll:-.027*p.vx*p.side,limiter:1,
       lookX:clamp(Math.atan2(v.ball.y-1.61,max(.59,distance)),-.416,.673)*(1-.879*release),
       lookY:clamp(Math.atan2(-x,max(.516,-z)),-.533,.533)*(1-.864*release),
       lunge:0,leadLeft:false,effort:.23*fatigue,rightPole:elbow})
    const lower=.275*release
    ready.set(.337+.024*stride,1.205+.013*breath+readyHigh-lower,-.461-.028*prep+.175*release)
    left.set(-.279,1.153+.017*breath+readyHigh-.159*stride-.248*release,-.388+.176*release)
    elbow.set(.57,-.968,.532)
    aimBlade(blade,.19+.081*stride,.884-.972*release,-.44)
    if(hold>.001){
       ready.lerp(aim.set(.393,.986,-.321),hold)
       left.lerp(aim.set(.199,1.099,-.47),hold)
       blade.slerp(aimBlade(A,.416,-.733,-.432),hold)
       o.crouch=lerp(o.crouch,.143,hold);o.pitch=lerp(o.pitch,-.105,hold)
       o.lookY=lerp(o.lookY,-.121,hold);o.lookX=lerp(o.lookX,-.227,hold)
    }
    if(happy)left.y+=.183*release
    if(a){
       const h=v.time-a.hit,lead=clamp((h+a.pre)/a.pre,0,1),w=clamp(h/a.after,0,1)
       const {hard,serve,high,low,back}=a
       const load=S(lead,0,.465)*clamp((a.pre-.083)/.13,.144,1),hit=S(lead,.338,1)
       const coilEase=load*(1-hit)
       const follow=S(w,0,.426),rest=S(w,.372,1)
       const power=1-rest
       o.limiter=h<=0?S(-h,.003,.077):S(h,0,.039)
       const drive=S(lead,0,.811)*power
       const jump=high*(hard?.324:.264)*(1-S(w,0,.637))*S(lead,.014,1)
       const land=high*S(w,.193,.654)*(1-S(w,.681,1))
       o.jump=jump
       o.roll+=drive*(.128*high+.167*low*(back?1:-1))-.176*follow*power*high
       o.pitch+=drive*( .054*high-.474*low*(1-.618*follow)-.034)-.244*high*follow*power
       o.turn+=coilEase*(back?.561:-.667)+drive*(back?.232:.071)+.438*follow*power*(back?-1:1)
       o.crouch=clamp(o.crouch+.104*coilEase+.201*land+drive*(.578*low-.24*high),0,.892)
       o.lunge=low*drive
       o.leadLeft=back
       o.effort+=.51*drive
       contact(a,p)
       if(serve){
          if(a.kind==='short'){
             coil.set(.444,1.109,-.312);aimBlade(A,-.573,-.643,-.201)
          }else{coil.set(.493,.948,.057);aimBlade(A,.292,-.841,.531)}
          wrap.set(-.079,1.522,-.534);aimBlade(C,-.689,.633,-.391)
          const served=1-S(lead,.377,.856)
          left.lerp(aim.set(.199,1.099,-.47),served)
          left.x-=.143*hit;left.z+=.178*hit
       }else if(high>.371){
          coil.set(.391,1.803+jump,.082);aimBlade(A,.34,.214,.917)
          wrap.set(back?.442:-.206,1.224+jump,-.692);aimBlade(C,back?.878:-.819,-.457,-.204)
          left.lerp(aim.set(-.311,1.717+jump,-.411),coilEase)
          left.lerp(aim.set(-.402,1.179+jump,-.087),hit*power)
          elbow.set(.958,-.275,.971)
       }else if(back){
          // Open the strings under the cork from a low forearm slot.
          // A face-height backswing would pass through the ear as the
          // torso folds over the lead knee on a stretched retrieval.
          coil.set(-.141,1.204-.394*low,-.468-.113*low)
          aimBlade(A,-.779,.184-.631*low,.386-.222*low)
          wrap.set(.423,1.316,-.649+.156*(1-S(abs(p.z),1.134,1.75)));aimBlade(C,.729-.526*low,.562-.829*low,-.491-.346*low)
          left.lerp(aim.set(-.454,1.179,-.006),drive)
       }else{
          coil.set(.553,1.119-.366*low,-.097-.219*low)
          aimBlade(A,.711-.393*low,.052-1.336*low,.641-.617*low)
          const compact=1-S(abs(p.z),1.026,1.649)
          wrap.set(-.153,1.297,-.697+.155*compact);aimBlade(C,-.652,.449,-.579+.133*compact)
          left.lerp(aim.set(-.435,1.182-.118*low,.019),drive)
       }
       if(h<0){
          ready.lerp(coil,load).lerp(strike,hit)
          if(back)ready.z-=.059*sin(PI*hit)*low
          blade.slerp(A,load).slerp(B,hit)
       }else{
          ready.lerp(aim.copy(strike).lerp(wrap,follow),power)
          if(high>.37)ready.z-=.14*sin(PI*follow)*high*power
          blade.slerp(B.slerp(C,follow),power)
       }
       if(!serve&&h<0&&lead>.08){
          left.y+=.055*sin(lead*PI)
          o.lookX+=.109*high*hit
       }
    }else shoulder.set(.189,1.351,-.091)
    shaft.set(0,1,0).applyQuaternion(blade)
    o.left=left;o.right=ready
    o.rightQ=handFrame(grip,shaft,ready,shoulder,elbow)
}
export function racketPlayer(parent,p){
    const away=p.side<0
    const actor=courtPlayer({away}),root=actor.root
    root.rotation.y=away?PI:0
    parent.add(root)
    const bat=racket(root,away)
    const test=V(),grasp=V(),spot=V(),world=V(),position=V()
    const shade=footShadows(root)
    const pose={}
    const oldShaft=V(),lastUp=V(),ideal=V(),transport=Q(),cross=V()
    const oldRight=V(),oldLeft=V(),oldBlade=Q(),delta=V()
    const filter=(p,last,gain,limit)=>{
       delta.subVectors(p,last).multiplyScalar(gain)
       last.add(delta.clampLength(0,limit));p.copy(last)
    }
    const hand=actor.arms[1].hand
    function draw(v,dt){
       root.position.set(p.x,0,p.z)
       swing(p,v,pose,dt)
       if(oldShaft.lengthSq()>.3&&dt>0){
          // Preserve the hit pose exactly. Away from contact the shoulder
          // resists abrupt reversals more than the carbon head does.
          const until=p.swing?p.swing.hit-v.time:1
          const snap=until>=-.006&&until<.073?1-S(until,.004,.073):0
          const follow=1-S(abs(until),.09,.212)
          oldBlade.rotateTowards(blade,dt*(13.421+follow*5.78)+snap*PI)
          blade.copy(oldBlade)
          shaft.set(0,1,0).applyQuaternion(blade)
          filter(ready,oldRight,1-(1-snap)*Math.exp(-dt*50.74),dt*(6.039+2.183*follow)+snap)
          filter(left,oldLeft,1-Math.exp(-dt*30.7),dt*6.177)
          handFrame(grip,shaft,ready,shoulder,elbow)
       }else{oldRight.copy(ready);oldLeft.copy(left);oldBlade.copy(blade)}
       // Keep the carpal crease continuous as the shaft passes the
       // elbow axis. Only the twist about the shaft is damped.
       ideal.set(0,1,0).applyQuaternion(grip)
       if(oldShaft.lengthSq()>.3&&dt>0){
          lastUp.applyQuaternion(transport.setFromUnitVectors(oldShaft,shaft))
          const twist=Math.atan2(cross.crossVectors(lastUp,ideal).dot(shaft),lastUp.dot(ideal))
          lastUp.applyAxisAngle(shaft,clamp(twist,-14.23*dt,14.23*dt))
          f.copy(shaft).negate();side.crossVectors(lastUp,f).normalize()
          u.crossVectors(f,side)
          grip.setFromRotationMatrix(mat.makeBasis(side,u,f))
       }else lastUp.copy(ideal)
       oldShaft.copy(shaft)
       actor.pose(pose)
       hand.getWorldPosition(grasp)
       bat.position.copy(root.worldToLocal(grasp))
       bat.quaternion.copy(blade)
       shade(actor)
       spot.set(0,centre,0).applyQuaternion(blade).add(bat.position)
       world.set(p.x+p.side*spot.x,spot.y,p.z+p.side*spot.z)
       if(p.swing){
          hitPosition(p.swing,p,position)
          return spot.distanceTo(position)
       }
       return 0
    }
    return {actor,bat,draw,spot:world,bind(next){p=next;oldShaft.set(0,0,0)}}
}
