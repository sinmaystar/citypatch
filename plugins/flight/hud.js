import {t as msg} from './messages.js'
import {V,clamp,dir,dist,bearing,delta} from '../../src/engine/math.js'
import {incomingHUD} from './intercept.js'
import {aimPoint} from './airfx.js'
const seconds=n=>msg.number(n,{minimumFractionDigits:1,maximumFractionDigits:1})
const ink='#082238',white='#fafffa',mint='#64ffdf',amber='#ffda60',coral='#ff7566',back='#061d31df'
function drawing(c,w,h,camera){
 const tau=Math.PI*2,light='#fffced'
 function box(x,y,width,height,color,r=4){
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,width,height,r);c.fill()
 }
 function line(x,y,a,b,color,width=1){
   c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 function circle(x,y,r,fill,stroke,width=1){
   c.beginPath();c.arc(x,y,r,0,tau)
   if(fill){c.fillStyle=fill;c.fill()}
   if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 }
 function text(s,x,y,size=14,color=light,align='left',maxWidth=w){
   c.textAlign=align;c.textBaseline='middle';c.font='700 '+size+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
   c.fillStyle=color;c.fillText(s,x,y,maxWidth)
 }
 function chip(s,x,y,size=14,color=light,limit=w-32){
   c.font='700 '+size+'px "Avenir Next","PingFang SC",sans-serif'
   const width=Math.min(limit,c.measureText(s).width)
   box(x-width/2-13,y-size*.5-8,width+26,size+16,'#071d30d9',5)
   text(s,x,y+.5,size,color,'center',width)
 }
 function bar(x,y,l,r,color,a=6){
   box(x,y,l,a,'#031324b3',2)
   if(r>0)box(x,y,l*clamp(r,0,1),a,color,2)
 }
 function world(p){
   const q=V().copy(p).project(camera)
   return [w*.5*(1+q.x),h*.5*(1-q.y),q.z<1&&q.z>0&&Math.abs(q.x)<1&&Math.abs(q.y)<1]
 }
 return {text,chip,line,box,circle,bar,world}
}

export function flightHUD(ctx,air,v,c,w,h){
 if(!v)return
 const {text,chip,line,box,circle,bar,world}=drawing(c,w,h,ctx.camera.view)
 const b=air.battle,{touch,time,player}=ctx
 const tight=w<830,m=w*.5,park=v.mode==='park',launch=v.mode==='launch',home=v.mode==='home',fly=v.mode==='fly'
 const x=tight?14:27,y=tight?14:24,top=tight?56:79
 const tracked=b.armed&&b.tracked(v),carrier=air.base.carrier
 const title=home?msg('autopilot'):v.mode==='landing'?msg('verticalLanding'):park?(v.field?msg('fieldParked'):msg(carrier?'deckStandby':'baseStandby')):launch?(v.field?msg('verticalTakeoff'):msg(carrier?'deckTakeoff':'baseTakeoff')):b.wave===3?msg('redWingLeader'):b.armed?msg('airPatrol'):msg('freeFlight')
 const heading=Math.round((v.yaw*180/Math.PI%360+360)%360)%360
 const speed=Math.round(3.6*v.speed)+' km/h',altitude=Math.round(v.p.y)+' m'
 c.save()
 if(b.armed){
  box(x,y,tight?159:217,65,back,7)
  text(v.name,x+14,y+20,17,white,'left',tight?78:127)
  text(msg('health',{hp:Math.ceil(player.hp)}),x+(tight?144:200),y+20,14,player.hp<32?coral:mint,'right')
  bar(x+14,y+36,tight?130:186,player.hp/player.maxHp,player.hp<32?coral:mint,5)
  text(b.wave>0?msg('hudWave',{title,wave:b.wave,total:3}):title,x+14,y+52,13,amber,'left',tight?130:123)
  if(!tight&&b.wave)text(msg('hudScore',{count:b.score}),x+200,y+52,13,white,'right')
  const rx=w-x-(tight?160:210),by=y+19
  box(rx,y,tight?160:210,65,back,7)
  text(msg('missilesGauge'),rx+13,by,14,b.target?.screen?amber:mint)
  for(let i=0;i<4;i++){
   const ax=rx+57+i*(tight?20:27)
   const color=i<v.missiles?mint:'#99d2df52'
   line(ax,by,ax+14,by,color,4);line(ax,by-4,ax,by+4,color,2)
   if(i===v.missiles)line(ax,by,ax+14*b.refill/4.4,by,amber,3)
  }
  text(msg('cannonGauge'),rx+13,y+45,14,b.stall?coral:white)
  bar(rx+57,y+42,tight?85:134,1-b.gunTemp,b.gunTemp>.72?coral:white)
  const bottom=touch?y+88:h-80
  chip(speed,x+(tight?46:52),bottom,15)
  chip(altitude,x+(tight?128:151),bottom,15)
  if(!touch&&fly)chip(b.flare>0?msg('flareActive',{time:seconds(b.flare)}):msg('flareReady'),w-x-66,bottom,14,b.flare>0?white:mint)
 }else{
  const width=tight?224:204
  box(x,y,width,58,back,7)
  text(v.name,x+13,y+17,14,white,'left',88)
  text(title,x+width-13,y+17,13,mint,'right',width-116)
  text(speed,x+13,y+40,16,white)
  text(altitude,x+(tight?105:width-13),y+40,16,white,tight?'left':'right')
  if(tight)text(heading+'°',x+width-13,y+40,15,amber,'right')
 }
 if(!tight){
   const fade=c.createLinearGradient(m-186,0,m+186,0)
   fade.addColorStop(0,'#08223800');fade.addColorStop(.35,'#082238be');fade.addColorStop(.65,'#082238be');fade.addColorStop(1,'#08223800')
   box(m-186,0,372,59,fade)
   for(let i=-7;i<=7;i++){
    const d=(Math.round(heading/10)*10+i*10+360)%360
    const offset=m+delta(v.yaw,d*Math.PI/180)*172
    line(offset,11,offset,d%30===0?23:18,white,1.2)
    if(d%30===0&&Math.abs(offset-m)>51)text(d%90===0?msg(['compassNorth','compassEast','compassSouth','compassWest'][d/90]):d,offset,35,13,white,'center')
   }
   chip(String(heading%360).padStart(3,'0')+'°',m,36,15,amber)
 }
 if(fly&&b.armed&&!air.dropView){
   const point=v.p.clone().add(V(0,1.54,0)).addScaledVector(dir(v.yaw,v.tilt),66)
   const [cx,cy]=world(point)
   c.shadowColor='#042235';c.shadowBlur=2.4
   const color=b.hitmark>0?b.killmark?coral:amber:mint
   if(b.target&&!b.hitmark)c.globalAlpha=b.gunLead&&!b.gunLead.assist?.75:.33
   circle(cx,cy,13,null,color,1.5)
   line(cx-25,cy,cx-8,cy,color,1.6);line(cx+8,cy,cx+25,cy,color,1.6)
   line(cx,cy-21,cx,cy-10,color,1.5);circle(cx,cy,2,color)
   if(b.hitmark>0)for(const i of [-1,1])for(const j of [-1,1])line(cx+i*9,cy+j*9,cx+i*19,cy+j*19,color,2)
   c.shadowBlur=0;c.globalAlpha=1
 }
 const targets=b.armed&&!air.dropView?b.foes.filter(e=>e.hp>0):[]
 if(b.armed&&!air.dropView&&b.target&&!b.target.flying)targets.push(b.target)
 if(fly&&!air.dropView&&!targets.length&&ctx.navigation.waypoint)targets.push({p:ctx.navigation.waypoint,mark:true})
 // The buttons are placed in CSS pixels. Convert their occupied edges
 // once, then constrain both visible target labels and off-screen arrows.
 const tall=touch&&h>w,unit=1
 const low=tall?.86*h-210/unit:h-80
 const lEdge=touch?tall?68/unit:Math.max(w*(h*unit<=365?.15:.076)+59/unit,w*.05+112/unit):0
 const rEdge=touch?w-(tall?68:164)/unit:w
 for(const e of targets){
  const locked=b.target===e,ready=locked&&b.lock>=1&&!e.screen
  const center=e.mark?e.p:aimPoint(e),d=Math.round(v.p.distanceTo(center))
  const [ax,ay,inside]=world(center),tint=e.mark?amber:ready?mint:locked?amber:coral
  const within=inside&&ax>44&&ax<w-44&&ay>85&&ay<h-91
  c.save();c.shadowColor=ink;c.shadowBlur=2
  if(within){
   const r=e.mark?12:clamp(2100/Math.max(d,1),19,82)
   if(e.mark){
    c.save()
    c.translate(ax,ay);c.rotate(Math.PI/4)
    c.strokeStyle=tint;c.lineWidth=2;c.strokeRect(-8,-8,16,16)
    c.restore()
   }else for(const i of [-1,1])for(const j of [-1,1]){
    line(ax+i*r,ay+j*r,ax+i*r,ay+j*(r-9),tint,2)
    line(ax+i*r,ay+j*r,ax+i*(r-9),ay+j*r,tint,2)
   }
   if(!e.mark)bar(ax-21,ay-r-8,42,e.hp/e.max,tint,3.5)
   
   if(locked&&!e.screen){
    c.lineWidth=2.1;c.strokeStyle=tint;c.beginPath();c.arc(ax,ay,r+4,-Math.PI/2,Math.PI*2*b.lock-Math.PI/2);c.stroke()
   }
   // The lock ring stays on the aircraft. The smaller diamond marks
   // where a cannon round fired now would meet its current flight path.
   const cue=fly&&locked&&e.flying&&!e.screen&&!b.stall&&b.gunLead?.target===e?b.gunLead:null
   const lead=cue&&world(cue.point)
   if(lead?.[2]){
     const [px,py]=lead,dx=px-ax,dy=py-ay,gap=Math.hypot(dx,dy)
     if(gap>12&&px>20&&px<w-20&&py>85&&py<h-84){
       const hue=cue.assist?mint:white
       c.save()
       c.setLineDash([3,4])
       if(gap>24)line(ax+dx*10/gap,ay+dy*10/gap,px-dx*9/gap,py-dy*9/gap,hue,1.3)
       c.setLineDash([])
       c.translate(px,py);c.rotate(Math.PI/4)
       c.fillStyle='#062136b0';c.fillRect(-5.3,-5.3,10.6,10.6)
       c.strokeStyle=hue;c.lineWidth=1.8;c.strokeRect(-5.3,-5.3,10.6,10.6)
       if(cue.assist)circle(0,0,2.3,hue)
       c.restore()
     }
   }
   const message=e.mark?e.p.name:e.screen?msg('targetShield'):ready?b.bolts.some(q=>q.active&&q.target===e)?msg('targetTracking'):msg('targetLocked'):locked?msg('targetAcquiring'):e.ace?msg('targetLeader'):''
   const offset=76+r
   // Keep the range readout clear of both thumb clusters. Keep the
   // tracking brackets attached to the actual world-space target.
   const pad=e.mark?88:55
   const left=lEdge+pad+6,right=rEdge-pad-6
   const avoid=lead?.[2]&&lead[0]>ax+offset-57&&Math.abs(lead[1]-ay)<25&&ax-offset>left
   const label=clamp(ax+(!avoid&&ax+offset<(touch?right:w-66)?offset:-offset),left,right)
   const row=touch&&Math.abs(ax-label)<r+52?ay+(ay-r>198?-r-33:r+31):ay
   const tagY=touch?clamp(row,tall?183:142,low):row
   const tagX=touch&&!tall&&(h-tagY)*unit<110?Math.min(label,w-202/unit-pad):label
   chip(message?msg('targetRange',{label:message,distance:d}):msg('distance',{distance:d}),tagX,tagY,13,tint,e.mark?150:w-32)
  }else if(tracked===e||e.mark){
   const angle=delta(v.yaw,bearing(v.p,center)),mul=Math.sign(angle)||1
   const side=Math.abs(angle)>.47
   const rawX=side?m+mul*(w*.32):m+angle*w*.46,rawY=side?h*.4:ay<85?h*.24:h*.67
   const ey=touch?clamp(rawY,tall?192:145,low-30):rawY
   const edge=touch&&!tall&&(h-ey-30)*unit<110?w-202/unit:rEdge
   const pad=e.mark?88:38
   const ex=clamp(rawX,lEdge+pad,edge-pad)
   c.translate(ex,ey);c.rotate(side?mul*Math.PI/2:ay<85?0:Math.PI)
   c.fillStyle=tint;c.beginPath();c.moveTo(0,-14);c.lineTo(10,9);c.lineTo(0,4);c.lineTo(-10,9);c.fill()
   c.rotate(side?-mul*Math.PI/2:ay<85?0:-Math.PI)
   chip(e.mark&&e.p.name?msg('targetRange',{label:e.p.name,distance:d}):msg('distance',{distance:d}),0,30,13,tint,150)
  }
  c.restore()
 }
 if(fly&&b.armed)incomingHUD(b,v,w,h,c,world,line)
 const turn=tracked&&fly&&(!b.canFollow(v,tracked)||tracked.ace&&Math.abs(delta(v.yaw,bearing(v.p,tracked.p)))>.298)&&dist(v.p,tracked.p)>21
 const clockwise=turn&&delta(v.yaw,bearing(v.p,tracked.p))>0
 const guideTurn=clockwise?touch?msg('veerRightTouch'):msg('veerRightKeys'):touch?msg('veerLeftTouch'):msg('veerLeftKeys')
 const cue=b.result?.until>time?b.result.text:b.warning?msg(touch?'alertTouch':'alertKeys',{time:seconds(b.incoming)}):air.boundary>time?msg('boundary'):air.low>time?msg('lowAltitude'):turn?guideTurn:time<air.until?air.message:tracked?.screen&&b.flare>.05?msg('flareCooldown',{time:seconds(b.flare)}):tracked?.screen?(touch?msg('shieldCueTouch'):msg('shieldCueKeys')):b.delay>0?msg('reinforcements',{time:Math.ceil(b.delay)}):null
 const guideY=tight&&(!touch||h>w)?144:top+24
 const change=air.planes.length>1&&!v.field&&msg('keySwap')
 const patrol=ctx.config.patrol&&msg(b.armed?'patrolDisarm':'keyPatrol')
 if(air.transfer)chip(air.transfer.launch?msg('prepareTakeoff'):msg('boarding'),m,guideY,15,mint)
 else if(air.dropView&&!b.warning)chip(air.dropLabel,m,guideY,16,mint)
 else if(cue)chip(cue,m,guideY,16,b.warning?coral:amber)
 else if(park&&v.field)chip(touch?msg('parkFieldTouch'):[msg('parkFieldKeys'),patrol].filter(Boolean).join(' · '),m,guideY,17,amber)
 else if(park)chip(touch?msg(carrier?(b.armed?'parkDeckTouchArmed':'parkDeckTouchFree'):b.armed?'parkBaseTouchArmed':'parkBaseTouch'):[msg('parkDeckKeys'),change,patrol].filter(Boolean).join(' · '),m,guideY,17,amber)
 else if(launch&&!b.armed)chip(v.field?msg('freeVertical'):msg(carrier?'freeDeck':'baseFreeFlight'),m,guideY,16,mint)
 else if(launch||fly&&b.armed&&v.age<8&&b.score===0&&!b.seeking)chip(touch?msg('missileCueTouch'):msg('missileCueKeys'),m,guideY,16,mint)
 else if(home){
   const vertical=v.variant&&v.planeTimer>=v.returning.time
   chip(touch&&v.p.y<v.home.y+7.5?msg(carrier?'landingLocked':'baseLandingLocked'):vertical?msg('verticalTouchdown',{distance:seconds(Math.max(0,v.p.y-v.home.y))}):msg(v.planeTimer>=v.returning.time?'alignRunway':'returnDistance',{distance:Math.ceil(dist(v.p,v.home))}),m,guideY,15,white)
  }
 if(!touch&&!tight&&!air.nose&&(home||park||fly&&v.age<8)){
  const guide=home?(v.p.y<v.home.y+7.5?msg(carrier?'autoLanding':'baseLanding'):msg(carrier?'autoLandingKeys':'baseLandingKeys')):park?msg('parkGuide'):[msg('flyGuide'),b.armed&&msg('weapons'),b.armed&&ctx.config.ordnance&&msg('keyDrop'),patrol].filter(Boolean).join(' · ')
  chip(guide,m,h-32,14,white)
 }
 c.restore()
}
