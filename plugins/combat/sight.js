import {t as msg} from './messages.js'
// Vector artwork in the same logical pixels as the HUD. The tube, light
// leaks and pupil follow the eye. The reticle uses the exact screen centre.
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
function digit(c,value,x,y,size,color=white,align='center',limit=160){
 c.textBaseline='middle';c.textAlign=align;c.fillStyle=color
 c.font='600 '+size+'px "SFMono-Regular",Menlo,"PingFang SC",monospace'
 c.fillText(value,x,y,limit)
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
 const k=min(1,exp(-t*21))*(view.shakeEnabled?1:.47)
 c.save();c.globalAlpha*=k
 const flash=tint(c,w*.51,h*.5+min(w,h)*.574,min(w,h)*.697,[[0,'#fcdf93cc'],[.45,'#ff993b54'],[.92,'#f6963800']])
 c.fillStyle=flash;c.fillRect(0,0,w,h)
 c.restore()
}
function ocular(view,c,w,h,o){
 const m=w*.5,b=h*.5,q=o.enter
 const s=min(w,h)*.432
 const r=s*(.718+.282*q-.036*o.jolt),x=m+o.u*r*.66,y=b+o.v*r*.69
 o.cx=x;o.cy=y;o.rx=o.ry=r
 const glow=max(.68,min(1,r/220))
 c.save()
 c.globalAlpha*=.438+.562*q
 c.beginPath();c.rect(0,0,w,h);c.arc(x,y,r-.5,0,tau,true)
 c.fillStyle='#070c11f7';c.fill('evenodd')
 // Anodised eyepiece with a beveled inner lip and a knurled outer ring.
 const wall=c.createLinearGradient(x-.61*r,y-r,x+.35*r,y+r)
 for(const [n,col] of [[0,'#767d7d'],[.12,'#434b4d'],[.36,'#202428'],[.57,'#30363b'],[.81,'#161b1e'],[1,'#4e5150']])wall.addColorStop(n,col)
 outline(c,x,y,r+11,wall,21)
 outline(c,x,y,r+22,'#15191e',3)
 outline(c,x,y,r+16,'#11171c',2)
 outline(c,x,y,r+14.1,'#92989382',.79)
 outline(c,x,y,r+6.1,'#080c11',8)
 outline(c,x,y,r+6.7,'#323d43',.7)
 outline(c,x,y,r+2.3,'#627574',1.19)
 c.beginPath()
 for(let i=0;i<159;i++){
   const a=i*tau/159,l=cos(a),f=sin(a)
   dash(c,x+l*(r+17.4),y+f*(r+17.4),x+l*(r+20.68),y+f*(r+20.68))
 }
 stroke(c,'#090f1486',1.56)
 c.save()
 arc(c,x,y,r);c.clip()
 const edge=tint(c,x,y,r,[[0,'#abd8d400'],[.52,'#abcaca00'],[.791,'#52758111'],[.907,'#2643543f'],[.967,'#08111ab0'],[1,'#00050be9']])
 c.fillStyle=edge;c.fillRect(0,0,w,h)
 const pupil=tint(c,m-.76*o.u*r,b-.97*o.v*r,r*1.05,[[0,'#00000000'],[.804,'#04050600'],[.933,'#02080d3e'],[1,'#030408fb']])
 c.fillStyle=pupil;c.fillRect(0,0,w,h)
 const coat=tint(c,x-.504*r,y-.93*r,r*.67,[[0,'#95e2ef59'],[.64,'#99d5e409'],[1,'#81c7d500']])
 c.fillStyle=coat;c.fillRect(0,0,w,h)
 arc(c,x,y,r-4.3,-2.48,-1.39);stroke(c,'#b8e4ee91',1.21)
 arc(c,x,y,r-2,.265,1.217);stroke(c,'#f2cf8d6e',1.39)
 // Sparse major and minor stadia. The 6x setting magnifies both the
 // sight picture and the engraved scale while keeping a small open centre.
 const step=s*.077*(1+.312*min(1,max(0,(17-view.fov)/5.5)))
 const gap=max(7,s*.028)
 c.beginPath()
 for(const j of [-1,1]){
   dash(c,m+j*gap,b,m+j*s*1.44,b)
   dash(c,m,b+j*gap,m,b+j*s*.739)
 }
 for(let i=-12;i<=12;i++)if(i){
   const n=i%4===0?8.8:i%2===0?5.6:2.38
   if(abs(i*step)<s*.754)dash(c,m+i*step,b-n,m+i*step,b+n)
   if(abs(i*step)<s*.641)dash(c,m-n,b+i*step,m+n,b+i*step)
 }
 strokePair(c,1.11*glow,ink,'#f5ece644')
 c.beginPath()
 for(const j of [-1,1])dash(c,m+j*s*.691,b,m+j*s*1.41,b)
 stroke(c,'#121714',4.83*glow)
 arc(c,m,b,2.08);c.fillStyle='#fc5c32';c.fill();stroke(c,'#4f2618',.76)
 const statusY=b-s*.616
 {
    const size=max(12,min(14,s*.049))
    const col=view.winded?'#ff967b':teal
    const label=view.breath?msg('holdBreath'):view.winded?msg('recoverBreath'):view.touch?msg('breathTouch'):msg('breathKeys')
    c.fillStyle='#061115c7';c.beginPath();c.roundRect(m-82,statusY-16,164,40,4);c.fill()
    digit(c,label,m+1,statusY-1,size,col,'center',94)
    digit(c,view.breath?'6×':'4×',m+61,statusY-1,size,white)
    const pulse=10*(view.breath?.091:view.winded?1.15:.65)
    c.beginPath()
    for(let i=0;i<23;i++){
       const x=m-71+i,y=statusY-1+sin(view.time*2.31-i*.242)*pulse
       if(!i)c.moveTo(x,y);else c.lineTo(x,y)
    }
    stroke(c,col,1.3)
    c.fillStyle='#dde8f047';c.fillRect(m-70,statusY+13,140,3)
    c.fillStyle=col;c.fillRect(m-70,statusY+13,140*(view.lungs??1),3)
 }
 c.restore()
 c.restore()
}
export function drawSight(view,c,w,h){
 const o=view.lens.active??view.lens.exit
 if(!o||!o.enter)return
 c.save()
 c.globalAlpha=Math.min(1,o.enter*(view.lens.active?1.66:1.21))
 ocular(view,c,w,h,o)
 glassFire(view,c,w,h,o)
 c.restore()
 if(o.enter<.67){
    c.save()
    c.globalAlpha=1-o.enter/.67
    arc(c,w*.5,h*.5,1.92)
    c.fillStyle=white;c.fill();stroke(c,ink,1.03)
    c.restore()
 }
 if(view.lens.active&&view.hitmark>0)drawConfirmation(view,c,w,h)
}
// Suppress world-space labels over the black housing during a quick
// pan. Account for the eye offset, the readouts and the label width.
export function insideSight(view,x,y,margin=16){
 const o=view.lens.active??view.lens.exit
 if(!o)return true
 if(o.enter<.43||!o.rx)return false
 const dx=abs(x-o.cx)+margin,dy=abs(y-o.cy)+12
 return dx*dx+dy*dy<(o.rx*.919)**2&&dy<o.ry*.713
}
export function drawConfirmation(view,c,w,h){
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
