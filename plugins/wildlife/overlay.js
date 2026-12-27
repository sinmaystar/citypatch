import {t as msg} from './messages.js'
import * as T from 'three'
const {min,max,atan2,round}=Math
const {clamp}=T.MathUtils
const cyan='#8affd8',paper='#f3fff6',amber='#ffd47b',ink='#051e26df',muted='#b5ccc7'
const count=mask=>!!(mask&1)+!!(mask&2)+!!(mask&4)
const label=(c,text,x,y,color=paper,size=13,weight=650,align='center',maxWidth=280)=>{
 c.textAlign=align;c.textBaseline='middle'
 c.font=weight+' '+size+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
 c.fillStyle=color;c.fillText(text,x,y,maxWidth)
}
function panel(c,x,y,w,h,r=5){
 c.fillStyle=ink;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()
}
function arrow(c,x,y,a,color,s=1){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
 c.fillStyle=color
 c.beginPath();c.moveTo(0,-8);c.lineTo(6,6);c.lineTo(0,2);c.lineTo(-6,6);c.closePath();c.fill()
 c.restore()
}
function status(a){
 if(a.tagged)return msg('tagged')
 if(a.flee>0||a.speed>2.5)return msg('startled')
 if(a.alert>.44)return msg('alert')
 if(a.grazing>.74)return msg('foraging')
 if(a.speed>.33)return msg('roaming')
 return msg('listening')
}
function photoFrame(c,w,h,best,track,player,shutter){
 const m=w*.5,b=h*.5
 if(shutter>.78)return
 if(!best){
   if(track&&shutter<.02){
      const a=atan2(track.p.x-player.x,player.z-track.p.z)-player.yaw
      panel(c,m,b+h*.249,152,31)
      arrow(c,m-56,b+h*.249,a,amber,.819)
      label(c,msg('follow',{distance:round(track.d)}),m+8,b+h*.249,amber)
   }
   return
 }
 const {a,score,box}=best
 const x=m*(1+(box.left+box.right)*.5),y=b*(1-(box.top+box.bottom)*.5)
 const xRadius=clamp(m*(box.right-box.left)*.5+15,32,w*.328)
 const yRadius=clamp(b*(box.top-box.bottom)*.5+13,27,h*.317)
 const snap=clamp(shutter*.77,0,.51),size=clamp(xRadius*.24,8,21)
 c.save()
 c.strokeStyle=cyan;c.lineWidth=1.57+snap;c.shadowColor='#012d1a';c.shadowBlur=2.7
 for(const i of [-1,1])for(const j of [-1,1]){
    const u=x+i*(xRadius-snap*8),v=y+j*(yRadius-snap*8)
    if(u<16||u>w-16||v<78||v>h-88)continue
    c.beginPath();c.moveTo(u-i*size,v);c.lineTo(u,v);c.lineTo(u,v-j*size);c.stroke()
 }
 c.restore()
 const cy=b+h*.257
 panel(c,m,cy,256,34)
 label(c,a.name,m-111,cy,cyan,14,750,'left',67)
 label(c,round(a.d)+' m',m-28,cy,paper,13)
 label(c,status(a),m+27,cy,muted)
 label(c,msg('score',{score}),m+111,cy,score>84?amber:paper,14,760,'right')
}
function sound(c,x,y,level){
 for(let i=0;i<5;i++){
    c.fillStyle=level*5>i-.1?level>.61?amber:cyan:'#476465'
    c.fillRect(x+i*4,y+7-i*2,2.5,3+i*2)
 }
}
function scopeChip(c,w,h,a,delta){
 const r=min(w,h)*.427,m=w*.5,y=h*.5-r*.736
 const tone=a.tagged?cyan:a.alert>.39?amber:paper
 panel(c,m,y,208,28)
 arrow(c,m-86,y,delta,tone,.87)
 label(c,a.name,m-42,y,tone,13,650,'center',63)
 label(c,round(a.d)+' m',m+21,y,paper,13,750)
 label(c,status(a),m+71,y,a.tagged||a.alert>.39?tone:muted,12)
}
function trackChip(c,w,h,a,delta,{wind,noise,studied,touch,player,book,viewfinder,optic}){
 const small=w<904,stack=small&&touch&&w<h
 const x=w*.5,y=stack?230:max(148,h*.218)
 const tone=a.alert>.39||a.flee>0?amber:cyan
 const width=small?266:344,left=x-width/2
 const divider=small?216:269
 panel(c,x,y,width,36,6)
 arrow(c,left+19,y,delta,tone)
 label(c,a.name,left+35,y,paper,14,700,'left',small?70:95)
 label(c,round(a.d)+' m',left+(small?145:175),y,tone,13,780,'right',36)
 label(c,status(a),left+(small?154:187),y,a.tagged?cyan:tone,13,650,'left',small?55:70)
 c.fillStyle='#486b71';c.fillRect(left+divider,y-8,1,16)
 sound(c,left+divider+8,y-4,noise)
 if(small)arrow(c,left+252,y,wind-player.yaw,muted,.656)
 else{
   label(c,msg('wind'),left+302,y,muted,11,650,'left',22)
   arrow(c,left+329,y,wind-player.yaw,muted,.751)
 }
 if(optic?.aiming||touch&&w>h&&h<604)return
 const clues=touch?[msg('simulation'),msg('trackTouch')]:[msg('simulation'),msg('trackKeys')]
 if(viewfinder)clues.push(touch?msg('cameraTouch'):msg('cameraKeys'))
 if(optic&&!touch)clues.push(msg('tagKeys'))
 const progress=touch?[msg('journal')]:[]
 if(viewfinder)progress.push(msg(touch?'photosTouch':'photosKeys',{count:count(book.photo),total:3}))
 if(optic)progress.push(msg(touch?'tagsTouch':'tagsKeys',{count:count(book.tag),total:3}))
 const text=(studied?progress.length?progress:clues:clues).join('    ')
 const hintWidth=studied?245:280
 panel(c,x,y+34,hintWidth,25,4)
 label(c,text,x,y+34,muted,12.5,620,'center',hintWidth-14)
}

export function wildlifeHUD(c,w,h,view){
 const {player,viewfinder,optic,best,a}=view
 c.save()
 if(viewfinder?.active)photoFrame(c,w,h,best,a,player,viewfinder.shutter)
 else if(a){
   const delta=atan2(a.p.x-player.x,player.z-a.p.z)-player.yaw
   if(optic?.scoped)scopeChip(c,w,h,a,delta)
   else trackChip(c,w,h,a,delta,view)
 }
 c.restore()
}
