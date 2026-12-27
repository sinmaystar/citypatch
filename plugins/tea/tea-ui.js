const {round,max,min,PI}=Math
export function teaInstruction(v,touch,t){
 if(v.savePending)return t(touch?'saveFailedTouch':'saveFailedKeyboard')
 return t(v.phase==='ready'?(touch?'readyTouch':'readyKeyboard'):
      v.phase==='pour'?(v.pending>0?'wait':v.volume>=.97?'full':'prediction'):
      v.phase==='settled'?(v.volume<.006?(touch?'emptyTouch':'emptyKeyboard'):(touch?'settledTouch':'settledKeyboard')):
      v.phase==='drink'?'drinking':touch?'refillTouch':'refillKeyboard')
}
export function teaScore(v,ml,t){
 return t(v.won?'scorePrize':'score',{score:v.score,volume:round(v.volume*ml),count:v.won})
}
export function teaHUD(c,w,h,v,blend,ml,touch,best,t,venue){
 const {phase}=v
 const slim=w<795,wide=!slim
 const white='#fffdfa',pale='#d9c295',muted='#d9d7c9',red='#ffc5a7',mint='#b3ebd6'
 const sans='"Helvetica Neue", "PingFang SC", sans-serif'
 const serif='Georgia, "Songti SC", "Noto Serif SC", serif'
 c.save()
 const put=(msg,x,y,s,tone=white,weight=500,font=sans,align='left',limit=w-44)=>{
   c.fillStyle=tone;c.font=weight+' '+s+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(msg,x,y,limit)
 }
 const line=(x,y,a,b,tone,th=1)=>{
   c.beginPath();c.strokeStyle=tone;c.lineWidth=th;c.moveTo(x,y);c.lineTo(a,b);c.stroke()
 }
 const fill=(x,y,a,b,tone,r=.01)=>{
   c.beginPath();c.fillStyle=tone;c.roundRect(x,y,a,b,r);c.fill()
 }
 // Keep the table itself unobscured. An engraved mark and the three
 // tea names sit in the margin of the view rather than on a modal menu.
 const fade=c.createLinearGradient(0,0,0,slim?202:224)
 fade.addColorStop(0,'#091712cf');fade.addColorStop(1,'#061b1500')
 c.fillStyle=fade;c.fillRect(0,0,w,slim?202:224)
 const x=slim?22:40,y=slim?29:43
 put(venue,x,y,12,pale,500,serif)
 put(t('tea.'+blend.id),x,y+38,slim?27:33,white,700,serif)
 put(t('note.'+blend.id),x,y+75,15,muted)
 if(wide||w>=515){
   for(let j=0;j<3;j++){
     const u=w-x-(2-j)*23
     c.beginPath();c.arc(u,y,6,0,2*PI)
     c.strokeStyle=pale;c.lineWidth=1.24;c.stroke()
     if((best[j]??0)>=92){c.fillStyle=pale;c.fill()}
     if(v.index===j)line(u-5,y+13,u+5,y+13,white,1.4)
   }
   put(t('best',{score:best[v.index]||'—'}),w-x+6,y+41,15,pale,600,sans,'right')
 }else if(best[v.index]){
   put(t('best',{score:best[v.index]}),w-x,y,13,pale,600,sans,'right')
 }
 const finished=phase==='finish',excess=v.waste>.001
 const settled=phase==='settled'
 const target=round(ml*blend.target)
 const instruction=teaInstruction(v,touch,t)
 const corner=!finished&&w>=850&&w>h
 const panelW=corner?min(391,w*.321):min(w-40,418)
 const barY=touch?(h>w?198:corner?h-84:132):h-89
 const mx=corner?x+.5*panelW:w*.5,bx=mx-panelW/2
 const meter=touch&&w<704?barY+3:barY
 if(finished){
   fill(bx-2,meter-86,panelW+4,142,'#0d241edc',13)
   const desc=t(v.score>=92?'perfect':excess?'spill':v.volume<blend.target?'under':'over',{volume:round(v.waste*ml)})
   put(desc,mx,meter-56,24,white,700,serif,'center')
   put(teaScore(v,ml,t),mx,meter-19,18,v.won?mint:pale,600,sans,'center')
   line(bx+35,meter-1,bx+panelW-35,meter-1,'#c9b08070')
   put(instruction,mx,meter+27,16,white,500,sans,'center',panelW-24)
 }else if(phase!=='drink'){
   const l=panelW-56
   fill(bx,meter-55,panelW,111,'#0b211cde',11)
   put(t('target',{volume:target}),bx+27,meter-29,15,pale,600)
   put(t(excess?'volumeSpill':'volume',{spill:round(ml*v.waste),volume:round(v.volume*ml)}),bx+panelW-27,meter-29,16,excess?red:white,600,sans,'right')
   const left=bx+28,goal=left+blend.target*l
   fill(left,meter-3,l,6,'#66867ba1',2.8)
   fill(goal-.044*l,meter-6,.088*l,12,'#a3e1bd7a',2)
   if(v.volume>0)fill(left,meter-3,min(l,max(3,l*v.volume)),6,excess?red:pale,2.9)
   line(goal,meter-8,goal,meter+8,white,1.7)
   if(v.falling>.002&&phase==='pour'){
      c.beginPath();c.arc(left+min(1,v.volume+v.falling)*l,meter,4.9,0,PI*2);c.fillStyle=white;c.fill()
   }
   put(instruction,mx,meter+29,16,white,500,sans,'center',panelW-24)
 }
 if(!touch)put(t('resetLeave'),w-33,38+h-74,14,white,600,sans,'right')
 c.restore()
}
