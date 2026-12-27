import {t as msg} from './messages.js'
import {placards} from './board.js'

const {PI,floor}=Math
export function fmt(t){
 const tenths=Math.round(t*10)
 return msg('time',{minutes:floor(tenths/600),seconds:msg.number(tenths%600/10,
    {minimumIntegerDigits:2,minimumFractionDigits:1,maximumFractionDigits:1})})
}

// During play keep all labels outside the brass track. The board is a
// physical part of the wall and stays under the hall's changing light.
export function fingerHUD(c,w,h,b,touch){
 const m=w*.5,fs=Math.max(14,Math.min(19,w*.022))
 c.save()
 const banner=(str,y,col,sz)=>{
   c.font='650 '+sz+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
   c.textAlign='center';c.textBaseline='middle'
   const width=Math.min(w-28,c.measureText(str).width+51)
   c.fillStyle='rgba(10,26,23,.876)';c.beginPath();c.roundRect(m-width/2,y-21,width,42,12);c.fill()
   c.fillStyle=col;c.fillText(str,m,y,width-19)
 }
 const phase=b.solved?'hud.stamped':b.t-b.bump<.244?'hud.bump':'hud.goal'
 banner(msg(phase,{index:msg.number(b.i+1,{minimumIntegerDigits:2}),name:b.title}),Math.max(35,h*.067),b.solved?'#c2ffda':'#fbeac6',fs)
 const guide=msg(touch?'hud.guide.touch':'hud.guide.keyboard')
 if(!b.solved)banner(guide,touch&&w<h?h*.804:h-36,'#f8f6ef',Math.min(15.5,fs))
 c.restore()
}
export function walkHUD(c,w,h,{round,ready,elapsed,last,guidance,touch}){
 const compact=touch&&w<h
 const width=Math.min(500,w-34),x=(w-width)*.5
 const y=compact?Math.min(196,h*.245):Math.min(155,h*.32)
 const height=last||!touch?89:66
 const panel=(x,y,l,d,r=11)=>{
    c.fillStyle='#0d221feb';c.beginPath();c.roundRect(x,y,l,d,r);c.fill()
 }
 const txt=(s,x,y,sz=16,ink='#f7f1d9',align='left',length=w)=>{
    c.textAlign=align;c.textBaseline='middle'
    c.fillStyle=ink;c.font='650 '+sz+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText(s,x,y,length)
 }
 c.save()
 panel(x,y,width,height)
 txt(msg(ready?'hud.climb':'hud.find'),x+14,y+20,17,'#f7f1d9','left',width-126)
 const time=round.ranked?fmt(elapsed):msg('hud.casual')
 txt(time,x+width-14,y+20,18,'#f2d399','right',96)
 for(let i=0;i<3;i++){
    const column=(width-28)/3,good=round.paths[i].at(-1)===0,X=x+14+i*column,Y=y+45
    const color=good?'#a7f1be':'#e7e1d3'
    c.beginPath();c.arc(X+6,Y,6.4,0,2*PI)
    if(good){c.fillStyle=color;c.fill()}
    else{c.lineWidth=1.4;c.strokeStyle='#9ba79f';c.stroke()}
    txt(msg(placards[i]),X+16,Y,14,color,'left',column-20)
 }
 if(!touch)txt(msg('hud.navigation'),x+14,y+71,13,'#c8dcd3','left',width-28)
 if(last)txt(msg('hud.best',{time:fmt(last)}),x+width-14,y+71,13,'#c8dcd3','right',110)
 c.restore()
 if(!guidance)return
 const m=w*.5,py=y+height+29
 c.save()
 panel(m-105,py-21,210,42,17)
 c.font='650 16px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
 c.fillStyle='#e7f6ed';c.textAlign='left';c.textBaseline='middle'
 c.fillText(msg('hud.distance',{name:guidance.title,meters:msg.number(guidance.range,{minimumFractionDigits:1,maximumFractionDigits:1})}),m-47,py,137)
 c.translate(m-76,py);c.rotate(guidance.bearing)
 c.beginPath();c.moveTo(0,-13);c.lineTo(9,9);c.lineTo(0,5);c.lineTo(-9,9);c.closePath()
 c.fillStyle='#8af6c1';c.fill()
 c.restore()
}
