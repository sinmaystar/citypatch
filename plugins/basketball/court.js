import {t as msg,modeKeys,readText} from './messages.js'
import * as T from 'three'
import {shotWindow} from './match.js'
const {abs,min,max,atan2,atan,sin,cos,tan,hypot,ceil,PI}=Math
const {clamp,smoothstep:S,damp}=T.MathUtils
const aim=new T.Vector3(),eye=new T.Vector3()
const DEG=180/PI
export function courtCamera(cam,dt,v,terrain){
 const {home:h,away:a,view:t}=v
 const portrait=clamp((1.343-cam.aspect)*1.21,0,1)
 const both=v.mode===1,show=both&&v.phase!=='end'
 const fresh=t.cx==null||dt<=0
 function blend(k,to,rate=8.45){return t[k]=fresh?to:damp(t[k],to,rate,dt)}
 const wide=blend('wide',v.high?1:0,5.768)
 const action=blend('action',show?1:0,6.206)
 const vz=show?max(h.z,a.z):h.z
 const gap=show?abs(h.x-a.x):0
 const w=max(abs(h.x),show?abs(a.x):0)
 const side=1.071*(1-.781*portrait)*(1-.703*wide)
 const offset=h.x*(.731-.463*action)+(show?a.x*.281:0)
 const cx=blend('cx',offset+side-h.vx*.018,10.183)
 const span=portrait*max(0,w*1.026-1.9,gap-1.294)
 const pull=3.825+wide*2.693+.923*action+.746*portrait+.478*span+max(0,gap-3.31)*.284
 const cz=blend('cz',max(5.281,vz+pull+.169*h.vz),7.451)
 const cy=blend('cy',2.102+.583*action+wide*3.354+.666*portrait+.393*span+.071*w,6.241)
 projectCamera(cam,v,terrain,cx,cy,cz,blend,wide,action,portrait)
}



// A camera in the same coordinate system as the game. Avoid sending it
// through a building on the short courts next to HDB blocks. Use the top
// of the backboard and the jump apex to frame a shot before it leaves.
const probe=new T.Vector3()
function projectCamera(cam,v,terrain,x,y,z,blend,wide,action,portrait){
 const {home:h,away:a,ball:b,view:t,model,court:q}=v
 const two=v.mode===1
 const reach=q.length*.5-1.575+q.padLength*.5
 let curtain=z
 if(z>reach||abs(x)>q.padWidth*.5){
    for(let back=max(reach-.17,h.z+1.03);back<z+.28;back+=.374){
       const r=min(z,back),u=(z-r)/max(1,z-h.z)
       probe.set(x+(h.x-x)*u,y+(1.337-y)*u,r).applyMatrix4(model.root.matrixWorld)
       const wall=terrain.inside(probe.x,probe.z)
       if(wall&&terrain.base(wall)+wall.h>probe.y-.34||terrain.land(probe.x,probe.z)>probe.y-.477||
          terrain.soffit(probe.x,probe.z,q.y)<probe.y+.174){
         curtain=r-.26;break
       }
    }
 }
 const delta=max(0,z-curtain)
 const lift=blend('extra',delta,delta>(t.extra||0)?18:5)
 z-=max(lift,delta)
 y+=max(lift,delta)*.874
 const angle=(X,Z)=>atan2(X-x,max(.01,z-Z))
 const basket=angle(0,0)
 const player=angle(h.x,h.z)
 const opposite=two?angle(a.x,a.z):player
 const ball=angle(b.p.x,b.p.z)
 const fy=clamp(.614-.226*action,.373,.7)
 const avg=player*fy+opposite*.294*action+basket*(1-fy-.294*action)
 const edgeL=min(basket-.051,player-.111,opposite-.088,ball-.042)
 const edgeR=max(basket+.051,player+.111,opposite+.088,ball+.042)
 const center=(edgeL+edgeR)*.5
 const yaw=blend('yaw',avg+(center-avg)*(.293+.639*portrait),14.416)
 const depth=(X,Z)=>max(.05,(X-x)*sin(yaw)+(z-Z)*cos(yaw))
 const lo=atan2(-y-.194,depth(h.x,h.z))
 const low=min(lo,two?atan2(-y-.136,depth(a.x,a.z)):lo,atan2(-y-.094,depth(0,0)))
 const head=atan2(2.692-y,depth(h.x,h.z))
 let high=max(atan2(4.188-y,depth(0,0)),head,two?atan2(2.606-y,depth(a.x,a.z)):head)
 if(v.phase==='flight'||v.phase==='loose'){
    const future=clamp(b.v.y/9.81,0,.231)
    const d=depth(b.p.x+b.v.x*future,b.p.z+b.v.z*future)
    high=max(high,atan2(b.p.y+.448-y+future*(b.v.y-4.905*future),d))
 }
 const top=blend('top',high,high>(t.top||0)?15.381:4.698)
 const bottom=blend('bottom',low,9.767)
 const pitch=blend('pitch',bottom*.522+top*.478,13.068)
 // Widen for baseline cuts, especially in portrait, without breathing
 // with every dribble. On steep pitches allow for the ground distance.
 const azimuth=max(yaw-edgeL,edgeR-yaw)
 const xf=2*atan(tan(min(1.45,azimuth))/(cam.aspect*max(.91,cos(pitch)*.991)))
 const yf=max((top-pitch)*2,(pitch-bottom)*2)
 const desired=clamp(max(xf*DEG+5.639,yf*DEG+6.854),46.091+portrait*19.964-4.577*wide,87+portrait*20)
 const fov=blend('fov',desired,desired>(t.fov||0)?10.739:4.072)
 const tilt=pitch+.00181*v.impact*sin(v.time*76)
 const flat=cos(tilt)
 eye.set(x,y+.004*v.impact,z).applyMatrix4(model.root.matrixWorld)
 aim.set(x+flat*sin(yaw),y+sin(tilt),z-flat*cos(yaw)).applyMatrix4(model.root.matrixWorld)
 cam.position.copy(eye);cam.lookAt(aim)
 cam.near=.062;cam.fov=fov-.256*v.impact
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
}


const ink='rgba(9,20,24,.83)',ivory='#fff9ed',grey='#c2d0cd',foam='#9ce9e5',lime='#c2f58d',sun='#ffbd84'
const sans='"Helvetica Neue","PingFang SC",sans-serif'
const screen=new T.Vector3()
export function gameOverlay(c,w,h,v,{camera,touch}){
 const {home:p,away:a,mode,result,read,owner}=v
 const face=v.model.root.matrixWorld
 const narrow=w<=635,short=h<=485,small=narrow||short
 const border=small?13:25
 const drill=mode===2,duel=mode===1
 const possession=owner===p&&v.phase==='handle',shot=p.shot
 const mid=w*.5
 c.save();c.lineCap='round';c.lineJoin='round';c.textBaseline='middle'
 function label(s,x,y,size=14,color=ivory,align='left',weight=590,width=w){
    c.font=weight+' '+size+'px '+sans;c.fillStyle=color;c.textAlign=align
    c.fillText(s,x,y,width)
 }
 function panel(x,y,w,h,r=8,fill=ink){
    c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function stroke(x,y,a,b,color,width=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function project(x,y,z){
    screen.set(x,y,z).applyMatrix4(face).project(camera)
    screen.set(mid*(1+screen.x),h*.5*(1-screen.y),screen.z)
    return screen
 }
 function base(s,f,clr,width,start=0){
    c.beginPath()
    for(let i=0;i<=48;i++){
       const theta=PI*2*(start+f*i/48)-PI*.5
       const q=project(s.x+cos(theta)*.509,.025,s.z+sin(theta)*.509)
       if(i)c.lineTo(q.x,q.y)
       else c.moveTo(q.x,q.y)
    }
    c.lineWidth=width;c.strokeStyle=clr;c.stroke()
 }
 if(!result){
    base(p,1,'#091a21aa',3.592)
    base(p,p.energy,p.energy<.23?sun:foam,1.78)
    if(duel&&v.clear&&possession&&v.phase==='handle'){
       const l=hypot(p.x,p.z)
       const x=p.x/max(l,.001),z=l>.05?p.z/l:1
       const reach=min(.915,max(.36,v.court.arc-l+.061))
       const u=p.x+x*reach,b=p.z+z*reach
       const {x:x0,y:y0}=project(u,.031,b)
       for(const side of [-1,1]){
          const q=project(u-.193*x+.154*side*z,.032,b-.193*z-.154*side*x)
          stroke(x0,y0,q.x,q.y,sun,3)
       }
    }
 }
 // Compact score above the court. Keep the numeric columns stationary.
 const pw=duel?small?163:205:drill?small?167:221:small?154:213,ph=small?53:69
 const x=border,y=border
 panel(x,y,pw,ph)
 const ty=y+(small?14:19),by=y+(small?36:46)
 const tx=x+(small?12:16),rx=x+pw-(small?12:16)
 const H=small?18:24,SZ=small?10:12
 label(msg(duel?'hud.mode.duel':modeKeys[mode]),tx,ty,SZ,grey,'left',590,pw*.49)
 const metric=duel?msg('hud.target'):drill?
    msg('hud.station',{spot:min(5,1+Math.floor((v.attempts-(v.phase==='handle'?0:1))/3))}):
    msg('hud.streak',{count:v.streak})
 label(metric,rx,ty,SZ,grey,'right',590,pw*.35)
 if(duel){
    label(msg('hud.you'),tx,by+1,SZ,foam)
    label(msg.number(p.score),tx+(small?25:34),by,H,foam,'center',720)
    label('–',tx+(small?45:60),by-1,SZ+3,grey,'center')
    label(msg.number(a.score),tx+(small?62:85),by,H,sun,'center',730)
    label(msg('hud.opponent'),tx+(small?76:104),by+1,SZ,sun)
    const s=v.clock<=4?msg.number(v.clock,{minimumFractionDigits:1,maximumFractionDigits:1}):msg.number(ceil(v.clock))
    label(s,rx,by,H-3,v.clock<=4?'#ffa188':ivory,'right',670)
 }else{
    label(msg.number(v.made),tx,by,H,foam,'left',710)
    const len=c.measureText(msg.number(v.made)).width
    label(msg('hud.attempts',{attempts:drill?15:v.attempts}),tx+len+5,by+1,H-6,grey)
    label(drill?msg('hud.score',{count:v.home.score}):v.attempts?msg.number(v.made/v.attempts,{style:'percent'}):'—',rx,by,H-3,ivory,'right')
 }
 if(!touch&&!narrow){
    const controls=msg('hud.controls',{mode:msg(modeKeys[(mode+1)%modeKeys.length]),
       camera:msg(v.high?'input.closeCam':'input.wideCam')})
    const L=small?11:13
    c.font='560 '+L+'px '+sans
    const d=c.measureText(controls).width+27
    panel(w-border-d,y,d,small?29:35,7)
    label(controls,w-border-14,y+(small?15:18),L,ivory,'right',560)
 }
 if(result){
    const d=min(w-36,354),bh=short?152:200,bx=mid-d/2,y=(h-bh)*.45
    panel(bx,y,d,bh,12,'rgba(8,19,24,.922)')
    const u=y+(short?24:34),dy=short?32:43
    const headline=msg(duel?(result.won?'hud.duel.win':'hud.duel.end'):'mode.drill')
    label(headline,mid,u,small?15:17,grey,'center')
    label(duel?msg('hud.duel.final',{home:p.score,away:a.score}):msg('hud.score',{count:result.score}),mid,u+dy,short?28:33,duel&&!result.won?sun:foam,'center',720)
    label(duel?msg('hud.duel.stats',{rebounds:result.rebounds,steals:result.steals,blocks:result.blocks}):
        msg('hud.drill.stats',{made:result.made,clean:result.clean,best:result.best??result.score}),
        mid,u+dy*2-3,14,ivory,'center',590,d-30)
    if(result.bonus)label(msg('hud.bonus',{count:result.bonus}),mid,u+dy*2+18,12,lime,'center')
    label(msg(touch?'hud.result.touch':'hud.result.keyboard'),mid,y+bh-(short?17:23),13,foam,'center')
    c.restore();return
 }
 if(shot&&(!shot.released||shot.age-shot.pressed<.27)){
    // Keep the release gauge beside the shoulder. The green interval is
    // the same measured timing window used by the trajectory solver.
    const radius=short?39:clamp(h*.092,51,82)
    const q=project(p.x,1.288+p.jump*.717,p.z)
    const delta=clamp(h*.159,59,139)
    const X=clamp(q.x+(q.x>mid*1.313?-delta:delta),24,w-24)
    const Y=clamp(q.y,86+radius,h-radius-42)
    const t=shot.pressed??shot.age
    const den=shot.ideal+.194,ideal=Y+radius*(1-2*shot.ideal/den)
    const width=2*radius*(shot.window??shotWindow(p))/den
    const current=Y+radius*(1-2*clamp(t/den,0,1))
    const right=abs(t-shot.ideal)<(shot.window??shotWindow(p))*.754
    panel(X-8,Y-radius-7,16,2*radius+14,8,'#0c1a20cd')
    stroke(X,Y-radius,X,Y+radius,'#c6d6d14d',4)
    stroke(X,Y+radius,X,current,right?lime:ivory,3)
    panel(X-5,ideal-width,10,width*2,3,'#9bdd77b0')
    stroke(X-6,ideal,X+6,ideal,lime,1.566)
    stroke(X-10,current,X+10,current,'#17231fab',6)
    stroke(X-10,current,X+10,current,right?lime:ivory,3.6)
 }
 const hint=read&&read.until>v.time
 const guide=v.phase==='reset'?null:duel?(v.clear&&owner===p?'hud.guide.clear':v.phase==='flight'&&!v.ball.through?'hud.guide.rebound':
     owner===a?'hud.guide.defend':owner===p?'hud.guide.attack':null):drill?'hud.guide.shot':null
 let message=hint?readText(read.titleKey,read.data):guide&&msg(guide,{attempt:min(15,v.attempts+(possession?1:0))})
 if(!message&&touch&&!p.shot&&possession)message=msg('hud.guide.touch')
 if(message){
    const size=small?13:16,detail=hint&&readText(read.detailKey,read.data)
    c.font='670 '+size+'px '+sans
    const titleWidth=c.measureText(message).width+26
    c.font='590 '+(small?11:12)+'px '+sans
    const detailWidth=detail?c.measureText(detail).width+24:0
    const maxWidth=w-2*border-(narrow||hint?0:pw+7)
    const half=min(maxWidth,max(titleWidth,detailWidth))*.5
    const py=narrow?y+ph+10:hint?y+ph+8:short?y+6:y+8
    const x=narrow?mid:hint?border+half:clamp(mid,pw+border+half+7,w-half-border)
    c.globalAlpha=hint?S(read.until-v.time,0,.126):1
    panel(x-half,py,2*half,detail?small?47:56:small?29:36,7)
    label(message,x,py+(small?15:18),size,hint?read.color===1?lime:read.color===2?sun:ivory:foam,'center',670,2*half-18)
    if(detail)label(detail,x,py+(small?34:40),small?11:12,grey,'center',590,2*half-18)
    c.globalAlpha=1
 }
 if(!touch&&w>=601){
    const shooting=possession||!duel
    const tips=msg(drill?'hud.guide.drill':shooting?'hud.guide.shoot':'hud.guide.guard')
    const n=short?11:13
    c.font='530 '+n+'px '+sans
    const d=min(w-2*border,c.measureText(tips).width+32)
    const Y=h-(short?26:38)
    panel(mid-d*.5,Y-16,d,32,8,'rgba(7,18,22,.74)')
    label(tips,mid,Y,n,ivory,'center',530,d-22)
 }
 c.restore()
}
