import {t as msg} from './messages.js'
import {bearing,clamp,delta} from '../../src/engine/math.js'
const {PI,sin,cos,max,min,abs,round}=Math
const decimal=n=>msg.number(n,{minimumFractionDigits:1,maximumFractionDigits:1})
const mist='#efffff',green='#74fbdb',gold='#ffcf83',ink='#051e27bd',red='#ff927e'
export function diveHUD(c,w,h,d){
 const {player:p,view,elapsed:t,time,touch,count,total}=d
 const x=w*.5,y=h*.5,narrow=w<825
 const label=(txt,a,b,size=14,colour=mist,align='left',weight=600,maxWidth=w-36)=>{
   c.fillStyle=colour;c.textAlign=align;c.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif'
   c.fillText(txt,a,b,maxWidth)
 }
 const box=(a,b,u,v,col=ink,r=6)=>{c.fillStyle=col;c.beginPath();c.roundRect(a,b,u,v,r);c.fill()}
 const line=(a,b,q,r,col=mist,n=1)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.moveTo(a,b);c.lineTo(q,r);c.stroke()}
 const ring=(a,b,r,col=mist,n=1,k=1)=>{c.strokeStyle=col;c.lineWidth=n;c.beginPath();c.arc(a,b,r,-PI/2,2*PI*k-PI/2);c.stroke()}
 c.save()
 if(t<1.23){
   const m=max(0,1-abs(t-.487)*(t<.487?4.3:1.41))
   c.globalAlpha=m*m*(3-2*m)
   c.fillStyle='#a3dace';c.fillRect(0,0,w,h)
   for(let i=0;i<72;i++){
    const a=(.5+.5*sin(i*251.43))*w,b=(1.41+.96*sin(i*1.8643)-t*(1.2+sin(i)*.81))*h
    const r=(1.03+sin(i*31.017))*8.4
    ring(a,b,r,'#eefdf875',1.25);ring(a-.08*r,b-.09*r,r*.78,'#fcffff90',1,.23)
   }
   c.globalAlpha=1
   if(t<.49){c.restore();return}
 }
 const air=d.air/d.maxAir,urgent=air<.226
 const mod=c.createRadialGradient(x,y,y*.63,x,y,Math.hypot(x,y))
 mod.addColorStop(0,'#02222600');mod.addColorStop(1,urgent?'#96291992':'#021e2984')
 c.fillStyle=mod;c.fillRect(0,0,w,h)
 c.globalAlpha=clamp((t-.52)*2.4,0,1)
 c.textBaseline='middle'
 const off=touch?65:22,len=min(narrow?224:291,w-198)
 box(22,off,len,79)
 label(view?.site||msg('openWater'),36,off+19,16,mist,'left',600,len-96)
 label(decimal(d.stage-p.y)+' m',len+7,off+19,17,green,'right')
 label(msg('airGauge',{time:Math.ceil(d.air)}),36,off+46,14,urgent?red:mist)
 label(msg('recorders',{count,total}),len+7,off+46,13,'#b8d3d5','right')
 box(36,off+62,len-29,4,'#bbe6e63f',2)
 box(36,off+62,(len-29)*air,4,urgent?red:green,2)
 // Centre reticle is also the field of recognition for the photo log.
 c.shadowColor='#00191e87';c.shadowBlur=4
 const colour=d.subject?green:'#eefffe9c',sz=narrow?45:71
 for(const u of [-1,1])for(const v of [-1,1]){
    const a=x+u*sz,b=y+v*.65*sz
    line(a,b,a-12*u,b,colour,1.45);line(a,b,a,b-10*v,colour,1.45)
 }
 ring(x,y,1.4,mist,1.9)
 if(d.subject&&!d.near){
   const m=d.subject
   label(msg('range',{name:m.name,distance:decimal(m.range)}),x,y+sz*.65+22,15,green,'center')
 }
 const age=time-d.ping
 if(age<1.13){
   c.globalAlpha=1-age/1.13
   ring(x,y,15+(1-(1-age/1.13)**2)*min(y,x)*.83,green,1.66)
   c.globalAlpha=1
 }
 if(view&&d.target&&(d.near||age<7.28&&d.echo===d.ping)){
   const mark=view.local(d.mark.x,d.mark.y-d.stage,d.mark.z).project(view.camera)
   let a=x+mark.x*x,b=y-mark.y*y
   if(mark.z>1||mark.z<0||abs(mark.x)>.81||abs(mark.y)>.62){
    const angle=delta(p.yaw,bearing(p,d.mark)),dy=clamp(p.pitch-Math.asin(clamp((d.mark.y-p.y)/d.range,-1,1)),-1,1)
    const f=min(x*.75/max(.01,abs(angle)),y*.59/max(.01,abs(dy)))
    a=x+angle*f;b=y+dy*f
    if(!d.near){
     c.save();c.translate(a,b);c.rotate(Math.atan2(dy,angle));c.fillStyle=green
     c.beginPath();c.moveTo(12,0);c.lineTo(-7,-7);c.lineTo(-4,0);c.lineTo(-7,7);c.fill();c.restore()
    }
   }else if(!d.near){ring(a,b,9,green,1.7);ring(a,b,17+2*sin(4.16*time),'#9cffe145',1.23)}
   if(d.near){
     const q=y+sz+47
     box(x-116,q-23,232,46)
     ring(x-89,q,12,'#78999b',2.3)
     ring(x-89,q,12,green,3,d.lock)
     label(touch?msg('recoverTouch'):msg('recoverKeys'),x+18,q,15,green,'center',600,172)
   }else{
     a=clamp(a,89,w-89);b=clamp(b-32,38,h-108)
     label(msg('range',{name:d.target.name,distance:decimal(d.range)}),a,b,15,green,'center')
   }
 }
 c.shadowBlur=0
 if(!touch){
   const s=narrow?msg('narrowKeys'):msg('keys')
   const l=narrow?308:574
   box(x-l*.5,h-61,l,39)
   label(s,x,h-41,14,mist,'center',500,l-24)
 }
 if(urgent||d.toastTime>time){
   const s=urgent?(msg(d.forced?'safetyBag':touch?'lowAirTouch':'lowAirKeys')):d.toast
   const q=touch?off+118:h-99
   c.font='600 16px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif'
   const l=min(w-34,c.measureText(s).width+44)
   c.globalAlpha=urgent?1:clamp((d.toastTime-time)*3.8,0,1)
   box(x-l*.5,q-20,l,40,'#041d2aee')
   label(s,x,q,16,urgent?red:gold,'center',600,l-24)
 }
 if(time-d.capture<.139){
   c.globalAlpha=.61*max(0,1-(time-d.capture)/.139)
   c.fillStyle=mist;c.fillRect(0,0,w,h)
 }
 c.restore()
}

