import {t as msg} from './messages.js'
import {V,clamp,delta,dist} from '../../src/engine/math.js'
import {arms,magazine,position} from './equipment.js'
import {drawSight,insideSight,drawConfirmation} from './sight.js'

const ink='#071927dd',gold='#ffda99',jade='#9dffe4',light='#f8f8e6',red='#ff735e'
const circle=(c,x,y,r,color)=>{
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
const line=(c,x,y,u,v,color,width)=>{
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
const text=(c,value,x,y,size,color=light,align='center')=>{
  c.fillStyle=color;c.font='800 '+size+'px "Avenir Next","PingFang SC",sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillText(value,x,y)
}
function chip(c,value,x,y,size,color,claim){
  c.font='800 '+size+'px "Avenir Next","PingFang SC",sans-serif'
  const width=c.measureText(value).width+16
  if(claim&&!claim(x,y,width,size*1.52))return
  c.fillStyle=ink;c.beginPath();c.roundRect(x-width*.5,y-size*.76,width,size*1.52,4);c.fill()
  text(c,value,x,y,size,color)
}
function bar(c,x,y,width,f,color,height=4){
  c.fillStyle='#07131ed1';c.fillRect(x,y,width,height)
  c.fillStyle=color;c.fillRect(x+1,y+1,(width-2)*clamp(f,0,1),height-2)
}
function projector(camera,width,height){
  const point=V()
  return (p,raise=0)=>{
    point.copy(p);point.y+=raise;point.project(camera)
    return [(.5+point.x*.5)*width,(.5-point.y*.5)*height,point.z<1&&point.z>-1&&Math.abs(point.x)<1&&Math.abs(point.y)<1]
  }
}

export function drawCombat(sim,c,w,h,foreground=true,claim){
  const {ctx,weapon,station,enemies}=sim,player=ctx.player,camera=ctx.camera.view,p=position(player)
  const world=projector(camera,w,h),m=w*.5,b=h*.5
  const optic=foreground&&(weapon.scope||weapon.lens.exit?.enter>.223)
  const view={...weapon,time:ctx.time,shakeEnabled:ctx.settings.shake,
    touch:ctx.touch,fov:camera.fov}
  let drew=false
  if(foreground&&(optic&&weapon.lens.active||weapon.lens.exit))drawSight(view,c,w,h)
  for(const e of enemies){
    const distance=dist(p,e.p)
    if(e.hp<=0||!(e.alert>0||e.hit>0||optic||distance<28)||!optic&&distance>64)continue
    const [x,y,visible]=world(e.p,(e.kind==='drone'?.65:e.h)+.35)
    if(!visible||y<40||optic&&!insideSight(view,x,y-12))continue
    const d=e.p.clone().add(V(0,e.kind==='drone'?0:e.h*.76,0)).sub(camera.position),ray=d.length()
    if(ctx.physics.trace(camera.position,d.normalize(),ray)<ray-.38)continue
    if(!optic)bar(c,x-17,y,34,e.hp/e.max,red,4)
    if(e.wind>0&&(!optic||Math.hypot(x-m,y-b)>65)){
      circle(c,x,y-12,9,'#ee4e24');text(c,'!',x,y-12,15)
    }
    drew=true
  }
  for(const q of sim.damage){
    const [x,y,visible]=world(q.position,.42+(.56-q.end+ctx.time)*.79)
    if(!visible)continue
    const distance=camera.position.distanceTo(q.position)
    const gap=clamp(h*camera.projectionMatrix.elements[5]*q.radius*(weapon.selected>=2?.53:.83)/Math.max(1,distance),24,Math.min(238,w*.27))
    const side=x+gap>w-51?-1:1,tx=clamp(x+gap*side,26,w-26)
    if(!optic||insideSight(view,tx,y,21))chip(c,String(q.number),tx,y,q.critical?23:18,q.critical?gold:light)
    drew=true
  }
  if(station?.active&&(station.close||dist(p,station.origin)<875)&&!optic){
    const marker=(point,label,hp)=>{
      const [x,y,visible]=world(point,2.921)
      if(!visible||x<40||x>w-40||y<57||y>h-66)return
      circle(c,x,y,5,'#3a211f');circle(c,x,y,3.4,'#f29e5f')
      chip(c,msg('markerRange',{label,distance:Math.round(point.distanceTo(p))}),x,y-24,12,gold,claim)
      if(hp<1)bar(c,x-24,y+11,48,hp,'#f99e4e')
    }
    for(const target of station.targets)if(target.relay&&target.hp>0)marker(target.p,target.relay,target.hp/target.max)
    if(station.count===station.total)marker(station.terminal,msg('tower'),1)
    if(station.close&&foreground){
      const prompt=ctx.touch&&station.near()
      chip(c,prompt?.text||station.status,m,80,13,gold)
    }
    drew=true
  }
  if(!foreground)return drew
  if(!optic&&!player.swimming&&weapon.selected<2){
    const gap=weapon.aim?4+weapon.recoil*121:7+weapon.recoil*183
    for(let i=0;i<4;i++){
      const x=Math.round(Math.cos(i*Math.PI/2)),y=Math.round(Math.sin(i*Math.PI/2))
      line(c,m+x*gap,b+y*gap,m+x*(gap+6),b+y*(gap+6),'#08213396',3.7)
      line(c,m+x*gap,b+y*gap,m+x*(gap+6),b+y*(gap+6),light,1.9)
    }
    circle(c,m,b,1.55,light)
    drawConfirmation(view,c,w,h)
  }
  if(weapon.hurt>0&&weapon.hitBearing!=null){
    const a=delta(player.yaw,weapon.hitBearing)-Math.PI/2
    c.save();c.globalAlpha=clamp(weapon.hurt*2.5,0,1)
    for(const [stroke,size] of [['#59182da8',8],[red,5]]){
      c.beginPath();c.arc(m,b,Math.min(h,w)*.16,a-.28,a+.28);c.strokeStyle=stroke;c.lineWidth=size;c.stroke()
    }
    c.restore()
  }
  if(weapon.counter>0||weapon.counterHit>0){
    const ok=weapon.counterHit>0,y=b-Math.min(124,h*.217),color=ok?gold:jade
    chip(c,ok?msg('counterHit'):weapon.clash>0?msg('parryCounter'):weapon.focusTime>0?msg('dodgeCounter'):msg('counter'),m,y,15,color)
    if(!ok)bar(c,m-48,y+14,96,weapon.counter/1.5,color)
    for(const side of [-1,1]){
      const a=(ok?19+22*(1-weapon.counterHit/.38):27)*side
      for(const sign of [-1,1])line(c,m+a,b-7*sign,m+a+side*4,b,color,2.4)
    }
  }
  readout(c,weapon,player,w,h,ctx.touch,optic)
  if(!ctx.touch&&w>605)chip(c,msg('hudKeys'),m,h-22,13,light)
  return true
}

function readout(c,weapon,player,w,h,touch,optic){
  const i=weapon.selected,gun=i<2
  const label=gun?weapon.reload?msg('reloading'):msg('ammo',{rounds:weapon.ammo[i],capacity:magazine[i]}):
    weapon.comboTime>0?weapon.singleKick?msg('kick'):msg('comboStep',{step:weapon.combo+1}):msg('comboHold')
  const readiness=gun?(weapon.reload>0?1-weapon.reload/(i===0?1.22:1.65):weapon.ammo[i]/magazine[i]):weapon.comboTime/.82
  const health=msg('health',{hp:Math.ceil(player.hp)})
  const color=player.hp>32?jade:red
  const top=touch||optic||w<980
  const size=w<420?13:14,y=top?36:h-44
  const title=arms[i]+' · '+label
  c.font='800 '+size+'px "Avenir Next","PingFang SC",sans-serif'
  const left=16+c.measureText(health).width*.5
  const start=left*2+4
  const width=c.measureText(title).width
  const x=top?start+width/2:w-26-width/2
  chip(c,health,left,y,size,color)
  chip(c,title,x,y,size,gold)
  bar(c,x-width*.5,y+size,width,readiness,weapon.reload?jade:gold,5)
}
