import {t as msg} from './messages.js'
import {V} from '../../src/engine/math.js'

const light='#eef7ff',gold='#ffca64',jade='#83f1cf',red='#ff806f'
function box(c,x,y,w,h,colour){
  c.beginPath();c.roundRect(x,y,w,h,6);c.fillStyle=colour;c.fill()
}
function text(c,msg,x,y,size,ink=light,align='center',weight=650,maxWidth){
  c.font=weight+' '+size+'px system-ui, sans-serif'
  c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=ink
  if(maxWidth===undefined)c.fillText(msg,x,y)
  else c.fillText(msg,x,y,maxWidth)
}
function chip(c,msg,x,y,size,colour,claim){
  c.font='650 '+size+'px system-ui, sans-serif'
  const span=c.measureText(msg).width+18
  if(claim&&!claim(x,y,span,size*1.84))return false
  box(c,x-span/2,y-size*.92,span,size*1.84,'#061622d9')
  text(c,msg,x,y,size,colour)
  return true
}

export function drivingHUD(c,w,h,car,parking,touch,guide){
  const speed=Math.round(Math.abs(car.speed)*3.6),cab=car.view===1&&!car.rear
  const gear=car.motor?.reverse?'R':speed===0?'P':car.spec.ev?'D':'D'+(car.motor?.gear||1)
  const right=w-26,bottom=h-31,portrait=touch&&w<h
  const touchTop=portrait?108:63
  c.save()
  if(car.rider.crossing)chip(c,msg('boarding'),w/2,portrait?touchTop-26:26,14,jade)
  if(guide){
    const width=Math.min(w-28,390)
    const top=touch?touchTop:16
    box(c,(w-width)/2,top,width,34,'#061622d9')
    text(c,guide,w/2,top+17,14,jade,'center',700,width-18)
  }
  if(!cab||portrait&&w<=420){
    const wide=touch?112:154
    const y=touch?touchTop+(guide?41:0):bottom-55
    box(c,right-wide,y,wide,55,'#061622ba')
    text(c,gear,right-wide+16,y+27,16,gear==='R'?gold:jade)
    text(c,speed,right-46,y+27,touch?26:33,light,'right',850)
    text(c,'km/h',right-9,y+31,13,light,'right',500)
  }
  const spot=parking.probe
  const parkingY=touch?touchTop+(guide?121:85):h-(cab?76:116)
  const parkingActive=spot&&!spot.result
  if(parkingActive){
    const hue=spot.fit?jade:gold
    const tip=Math.abs(spot.u)>.165
      ?msg(spot.u>0?'parkingRight':'parkingLeft',{offset:Math.round(Math.abs(spot.u)*100)})
      :spot.angle>.083?msg('parkingStraight'):spot.fit?msg('parkingBrake'):
        msg(spot.z<0?'parkingForward':'parkingBack',{offset:msg.number(Math.abs(spot.z),{minimumFractionDigits:1,maximumFractionDigits:1})})
    c.font='850 13px system-ui, sans-serif'
    const labelWidth=c.measureText(spot.label).width
    c.font='600 13px system-ui, sans-serif'
    const width=Math.min(w-44,Math.max(164,labelWidth+c.measureText(tip).width+42))
    const x=touch?w/2:w-24-width/2,y=parkingY
    box(c,x-width/2,y-17,width,35,'#061622d9')
    text(c,spot.label,x-width/2+13,y,13,hue,'left',850,Math.max(width/2-16,width-c.measureText(tip).width-42))
    text(c,tip,x+width/2-13,y,13,light,'right',600,width/2)
    if(spot.fit&&parking.timer>0)box(c,x-width/2+9,y+13,(width-18)*Math.min(1,parking.timer/.71),3,jade)
  }
  if(car.radar){
    const {range,bearing,reverse}=car.radar
    const label=Math.abs(bearing)>.437
      ?bearing>0?msg(reverse?'radarRightBack':'radarRightFront'):msg(reverse?'radarLeftBack':'radarLeftFront')
      :msg(reverse?'radarBack':'radarFront')
    const bottomGap=touch?(portrait?200:147):96
    const clearOfParking=touch&&!portrait&&parkingActive?parkingY+33:0
    if(range<(reverse?1.52:1.214))chip(c,msg('radarDistance',{bearing:label,distance:Math.round(range*100)}),
      w/2,Math.max(h-bottomGap,clearOfParking),14,range<.44?red:gold)
  }
  c.restore()
}

export function parkedLabels(c,w,h,ctx,cars,claim){
  if(!ctx.available||ctx.touch&&w<600)return
  c.save()
  const camera=ctx.camera.view
  for(const v of cars){
    const distance=v.p.distanceTo(ctx.player)
    if(distance<4.34||distance>38)continue
    const screen=V(v.p.x,v.p.y+2.58,v.p.z).project(camera)
    const x=(screen.x+1)*w/2,y=(1-screen.y)*h/2
    if(screen.z< -1||screen.z>1||x<51||x>w-51||y<105||y>h-154)continue
    if(!chip(c,v.spec.title,x,y,12.5,'#fff7d7',claim))continue
    c.beginPath();c.arc(x,y+19,3,0,Math.PI*2);c.fillStyle=light;c.fill()
  }
  c.restore()
}
