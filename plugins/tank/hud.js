import {t as msg} from './messages.js'
import {reloadTime} from './gunner.js'

const {min,max,cos,sin,PI,round,abs,exp}=Math
const tau=PI*2
const white='#edf1dc',teal='#b9facc',amber='#ffd394',ink='#161b19'
const arc=(c,x,y,r,start=0,end=tau)=>{
 c.beginPath();c.arc(x,y,r,start,end)
}
function stroke(c,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function tint(c,x,y,r,colors){
 const a=c.createRadialGradient(x,y,0,x,y,r)
 for(const [q,color] of colors)a.addColorStop(q,color)
 return a
}
function outline(c,x,y,r,color,size){
 arc(c,x,y,r);stroke(c,color,size)
}
function digit(c,value,x,y,size,color=white,align='center'){
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=color
 c.font='600 '+size+'px "SFMono-Regular",Menlo,"PingFang SC",monospace'
 c.fillText(value,x,y)
}
function dash(c,x,y,a,b){
 c.moveTo(x,y);c.lineTo(a,b)
}
function strokePair(c,w,primary,accent){
 stroke(c,accent,w+1.49);stroke(c,primary,w)
}
function glassFire(view,c,w,h,o){
 const t=view.time-o.fire
 if(t<0||t>.19)return
 const k=min(1,exp(-t*21))*(view.shake?1:.47)
 c.save();c.globalAlpha*=k
 const flash=tint(c,w*.51,h*.5+min(w,h)*.574,min(w,h)*.697,[[0,'#fcdf93cc'],[.45,'#ff993b54'],[.92,'#f6963800']])
 c.fillStyle=flash;c.fillRect(0,0,w,h)
 c.restore()
}
function gunner(view,c,w,h,o){
 const x=.5*w,y=.5*h,q=o.enter,z=min(w,h)*.438
 const r=min(.464*w,z*1.706)*(.893+.107*q),s=z*(.941+.059*q)
 const u=x+o.u*r*.31,v=y+o.v*s*.487
 const color=view.reload?amber:teal,background='#052123eb'
 c.save()
 c.beginPath();c.rect(0,0,w,h);c.roundRect(u-r,v-s,2*r,2*s,14)
 c.fillStyle='#060c0fee';c.fill('evenodd')
 c.beginPath();c.roundRect(u-r,v-s,2*r,2*s,14);stroke(c,'#485552',1.56)
 c.beginPath();c.roundRect(u-r-5,v-s-5,2*r+10,2*s+10,18);stroke(c,'#2b3637',2.74)
 c.beginPath();c.roundRect(u-r,v-s,2*r,2*s,14);c.clip()
 const edge=tint(c,u,v,Math.hypot(r,s),[[0,'#08442d08'],[.56,'#04242113'],[.836,'#0610115f'],[1,'#021013cf']])
 c.fillStyle=edge;c.fillRect(0,0,w,h)
 const k=min(1,z/302)
 // A separate FCS screen. Centre stays unobstructed throughout the
 // loading cycle. Tac marks and readouts share one restrained HUD colour.
 c.beginPath()
 for(const j of [-1,1]){
   dash(c,x+j*12,y,x+j*min(r*.51,166),y)
   dash(c,x,y+j*14,x,y+j*39)
   for(let i=1;i<=6;i++){
     const h=i%2?3:6.2
     dash(c,x+j*i*22*k,y-h,x+j*i*22*k,y+h)
   }
   dash(c,x+8*j,y+9,x,y+2)
 }
 for(let i=1;i<5;i++)dash(c,x-7-i*2,y+45+i*16,x+7+i*2,y+45+i*16)
 strokePair(c,1.49,color,background)
 arc(c,x,y,1.56);c.fillStyle=color;c.fill()
 for(const j of [-1,1]){
   arc(c,x,y,67,(j<0?.765:-.235)*PI,(j<0?1.235:.235)*PI);stroke(c,background,4.26)
   arc(c,x,y,67,(j<0?.765:-.235)*PI,((j<0?1.235:.235)-.47*view.reload/reloadTime)*PI);stroke(c,color,2.13)
 }
 const side=min(r*.425,254)
 c.beginPath()
 for(const j of [-1,1])for(const l of [-1,1]){
   const a=x+j*side,b=y+l*min(s*.489,136)
   dash(c,a-j*23,b,a,b);dash(c,a,b,a,b-l*18)
 }
 strokePair(c,1.47,teal,background)
 const bearing=(round(view.yaw*180/PI)%360+360)%360
 const footer=y+s*.823
 const tile=(position,label,col,width=113)=>{
   c.fillStyle='#061816c6';c.beginPath();c.roundRect(position-width*.5,footer-14,width,28,3);c.fill()
   digit(c,label,position,footer,15,col)
 }
 tile(x,min(view.range,640)>=639?'>640 m':round(view.range||0)+' m',white,91)
 tile(x-139,view.reload?msg('reloading',{time:msg.number(view.reload,{minimumFractionDigits:1,maximumFractionDigits:1})}):msg('ready'),color)
 tile(x+139,round(abs(view.speed)*3.6)+' km/h',teal)
 const top=y-.84*s
 c.fillStyle='#061816ba';c.beginPath();c.roundRect(x-51,top-14,102,28,3);c.fill()
 digit(c,bearing.toString().padStart(3,'0')+'°',x,top,16,teal)
 c.restore()
 digit(c,msg('health',{hp:Math.ceil(view.hp)}),x-r+8,y+s+23,14,view.hp>32?teal:amber,'left')
 if(view.station?.active)digit(c,msg('relays',{cleared:view.station.count,total:view.station.total??3}),x+r-8,y+s+23,14,white,'right')
}
function reticle(view,c,w,h){
 const x=w*.5,y=h*.5,color=view.reload?amber:teal
 const pulse=exp(-max(0,reloadTime-view.reload)*10.3),r=20+6*pulse
 for(const [ink,width] of [['#152629',3.8],[color,1.6]]){
   outline(c,x,y,r,ink,width)
   c.beginPath()
   for(const j of [-1,1])dash(c,x+j*9,y,x+j*(r+21),y)
   dash(c,x,y+7,x,y+r+11)
   stroke(c,ink,width)
 }
 arc(c,x,y,2);c.fillStyle=color;c.fill();stroke(c,ink,1)
 const text=(view.reload?msg('reloading',{time:msg.number(view.reload,{minimumFractionDigits:1,maximumFractionDigits:1})}):msg('ready'))+'  ·  '+(view.range>=639?'>640':round(view.range))+' m'
 c.font='600 12px "SFMono-Regular",Menlo,"PingFang SC",monospace'
 const width=c.measureText(text).width+26
 c.fillStyle='#071d30d9';c.beginPath();c.roundRect(x-width/2,y+49,width,24,5);c.fill()
 digit(c,text,x,y+61,12,color)
 if(view.reload){
   c.fillStyle='#122729'
   c.fillRect(x-42,y+78,84,3)
   c.fillStyle=amber
   c.fillRect(x-42,y+78,84*(1-view.reload/reloadTime),3)
 }
}

export function drawTank(view,lens,c,w,h){
 const o=lens.active??lens.exit
 c.save()
 if(!o||o.enter<=.223)reticle(view,c,w,h)
 if(o?.enter){
   c.globalAlpha=min(1,o.enter*(lens.active?1.66:1.21))
   gunner(view,c,w,h,o)
   glassFire(view,c,w,h,o)
   c.globalAlpha=1
 }
 drawConfirmation(view,c,w,h)
 c.restore()
}
function drawConfirmation(view,c,w,h){
 if(view.hitmark>0){
    c.save()
    const u=min(1,view.hitmark/.19)
    const col=view.killmark?'#ff7c57':view.critical?amber:white
    c.globalAlpha*=min(1,u*3.67)
    c.beginPath()
    for(const s of [-1,1])for(const k of [-1,1]){
       const d=7+6*u*u
       dash(c,w*.5+d*s,h*.5+d*k,w*.5+(d+7)*s,h*.5+(d+7)*k)
    }
    strokePair(c,2.26,col,'#271b1399')
    c.restore()
 }
}
