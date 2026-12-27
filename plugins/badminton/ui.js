import {t as msg} from './messages.js'
import * as T from 'three'
import {sample} from './flight.js'
import {targetPreview} from './match.js'
const {cos,sin,PI,min,max,round,abs}=Math
const {clamp,smoothstep:S}=T.MathUtils
const screen=new T.Vector3(),trail=new T.Vector3()
const ivory='#fffcef',green='#c7f593',cyan='#9de4f4',peach='#ffc19a'
const font='"Helvetica Neue","PingFang SC",sans-serif'
const serif='Georgia,"Songti SC",serif'
export function courtHUD(c,w,h,v,{camera,touch},model){
  const narrow=w<704
  const {home,away,fly:f,result:r,server,phase,receiver}=v
  const ready=phase==='ready',final=phase==='final',rally=phase==='rally'
  const serve=ready||phase==='serve',receive=rally&&receiver===home&&!home.out&&home.mark
  const margin=narrow?14:26
  const elapsed=v.time-v.struck
  const until=receive?home.mark.time-elapsed:null
  c.save()
  c.lineCap='round';c.lineJoin='round'
  function text(t,x,y,n=15,color=ivory,align='left',weight=600,family=font,width=w){
      c.font=weight+' '+n+'px '+family
      c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
      c.fillText(t,x,y,width)
  }
  function roundBox(x,y,w,h,color,r=8){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
  }
  function line(x,y,u,b,color,width=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,b)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function circle(x,y,r,tint,stroke=0,from=0,to=2*PI){
    c.beginPath();c.arc(x,y,r,from,to)
    if(stroke){c.lineWidth=stroke;c.strokeStyle=tint;c.stroke()}
    else{c.fillStyle=tint;c.fill()}
  }
  function project(x,y,z){
     screen.set(x,y,z).applyMatrix4(model.root.matrixWorld).project(camera)
     screen.set((screen.x*.5+.5)*w,(.5-screen.y*.5)*h,screen.z)
     return screen
  }
  function marker(at,radius,color,thick=2,progress=1){
     c.beginPath()
     for(let j=0;j<=36;j++){
        const a=PI*2*j*progress/36-PI*.5
        const q=project(at.x+cos(a)*radius,.018,at.z+sin(a)*radius)
        if(j)c.lineTo(q.x,q.y)
        else c.moveTo(q.x,q.y)
     }
     c.lineWidth=thick;c.strokeStyle=color;c.stroke()
  }
  // A projected marker stays glued to the playing surface as the camera
  // moves. The small highlight above it follows the actual white cork.
  const target=targetPreview(v)
  if(target){
     const safe=abs(target.x)<=2.598&&abs(target.z)<=6.71
     const colour=safe?'#afe5f4e3':peach
     const s=project(target.x,.023,target.z)
     if(s.z<1){
        const x=s.x,y=s.y,r=Math.max(6.5,h*.0111)
        c.globalAlpha=v.armed?.96:.733
        for(const k of [-1,1]){
           line(x+k*r,y-r*.431,x+k*r,y+r*.431,'#091f2854',3)
           line(x+k*r,y-r*.431,x+k*r,y+r*.431,colour,1.41)
           for(const d of [-1,1])line(x+k*r,y+r*d*.431,x+k*.457*r,y+r*d*.431,colour,1.41)
        }
        circle(x,y,1.7,colour)
        c.globalAlpha=1
     }
  }
  if(receive&&!home.swing?.active&&until>0){
     const early=until>.379
     const color=early?'#f0fffa89':green
     marker(home.mark.point,.267,'#11292269',4)
     marker(home.mark.point,.267,color,1.67)
     marker(home.mark.point,.306,color,2.25,clamp(1-until/.733,0,1))
  }
  if(r&&f&&!v.loose.net){
     marker(f.end,.132+.106*S(v.age,.018,.43),r.inside?green:peach,2.38)
     marker(f.end,.038,r.inside?green:peach,2)
  }
  if(rally){
     const mark=v.ball
     const len=clamp(.6+.14*v.velocity.length(),.95,3.26)
     for(let j=8;j>0;j--){
        sample(f,elapsed-j*.0068,trail)
        const start=project(trail.x,trail.y,trail.z)
        const x=start.x,y=start.y
        sample(f,elapsed-(j-1)*.0068,trail)
        const end=project(trail.x,trail.y,trail.z)
        c.globalAlpha=(1-j/9)*.58
        line(x,y,end.x,end.y,'#fffeea',(.75+len)*(1-j*.078))
     }
     c.globalAlpha=1
     const {x,y}=project(mark.x,mark.y,mark.z)
     if(x>=0&&x<=w&&y>=0&&y<=h){
        const r=max(2.38,h*.00443)
        circle(x,y,r+.94,'#0c240e97')
        circle(x,y,r,'#fffef1')
        if(receive&&until<.395&&until>-.091){
           const radius=6.1+clamp(until*17,0,7)
           circle(x,y,radius,'#17342694',3)
           circle(x,y,radius,green,1.31)
        }
     }
  }
  // A tournament scorecard sits in one corner. Keep the playable centre
  // clear even on a short phone screen.
  const x=margin,y=margin,small=narrow||h<490
  const W=small?125:177,H=small?77:100
  roundBox(x,y,W,H,'#06181cd8',9)
  const head=small?19:27,row=(H-head)*.5
  line(x+10,y+head,x+W-11,y+head,'#abc8c640')
  text(msg('hud.format'),x+12,y+head*.53,small?10.4:12.3,'#c3d6d3','left',500)
  for(let i=0;i<2;i++){
     const p=i?away:home,sy=y+head+row*(.48+i)
     roundBox(x+11,sy-row*.244,3,row*.488,i?peach:cyan,1.5)
     text(msg(i?'hud.rival':'hud.you'),x+22,sy,small?13:16,ivory)
     if((serve?server:r?.winner)===p)circle(x+W-(small?48:64),sy,small?2.7:3.2,green)
     text(msg.number(p.score),x+W-14,sy+.67,small?21:29,r?.winner===p?green:ivory,'right',600)
  }
  if(v.strokes&&!r){
     roundBox(x,y+H+5,W,small?22:27,'#071b1dbd',6)
     text(msg('hud.strokes',{count:v.strokes}),x+10,y+H+(small?16:19),small?11.5:13.5,ivory,'left',600,font,W*.35)
     text(msg('shot.'+f.kind),x+W-11,y+H+(small?16:19),small?11.5:13.5,v.sender===home?cyan:peach,'right',600,font,W*.53)
  }
  if(!small&&!touch&&rally&&f.kind==='smash'){
     roundBox(x,y+H+36,W,31,'#071617d0',6)
     text(msg('hud.speed'),x+10,y+H+51,12,'#cfdfdd')
     text(msg('hud.speed.value',{speed:round(f.speed*3.6)}),x+W-10,y+H+51,15,green,'right')
  }
  if(!small&&!touch){
     const t=msg(v.assist?'hud.action.auto':'hud.action.manual')
     roundBox(w-margin-210,y,210,33,'#081b1dc4',8)
     text(t,w-margin-195,y+17,13,v.assist?cyan:ivory,'left',600,font,98)
     line(w-margin-89,y+8,w-margin-89,y+25,'#b2c4b764')
     text(msg('hud.action.exit'),w-margin-16,y+17,13,ivory,'right')
  }
  if(final){
     const width=min(w-2*margin,371),u=w*.5-width*.5,b=h*.301
     roundBox(u,b,width,163,'#061719eb',13)
     text(msg('hud.final'),w*.5,b+26,13,'#bccecb','center',500)
     const won=r.winner===home
     text(msg(won?'hud.final.win':'hud.final.loss',{home:home.score,away:away.score}),w*.5,b+61,32,won?green:ivory,'center',600,serif)
     text(msg('hud.final.details',{hits:v.longest,marks:v.marks}),w*.5,b+98,14,ivory,'center',600,font,width-28)
     line(u+21,b+119,u+width-21,b+119,'#c4d9d443')
     text(msg(touch?'hud.final.touch':'hud.final.keyboard'),w*.5,b+141,14,cyan,'center')
  }else if(r){
     const won=r.winner===home
     const txt=msg(won?'hud.score.home':'hud.score.away',{reason:msg(r.reason)})
     const n=small?15:20
     c.font='600 '+n+'px '+font
     const width=min(w-2*margin,c.measureText(txt).width+34)
     const top=small?h*.398:h*.22
     roundBox(w*.5-width*.5,top-22,width,44,'#071919db',10)
     text(txt,w*.5,top,n,won?green:ivory,'center',600,font,width-20)
  }else{
     let status=''
     if(ready){
        if(v.wait)status=msg('hud.reposition')
        else if(server===home)status=msg(server.score%2?(touch?'hud.serve.left.touch':'hud.serve.left.keyboard'):
           (touch?'hud.serve.right.touch':'hud.serve.right.keyboard'))
        else status=msg('hud.receive')
     }else if(v.feedback&&v.time-v.feedback.time<.775){
        const {key,shot}=v.feedback
        status=msg(key,shot?{shot:msg('shot.'+shot)}:undefined)
     }
     else if(receive&&until>.031){
        status=v.armed?msg('hud.armed',{shot:msg(v.armed.kind==='smash'?'hud.armed.attack':'input.'+v.armed.kind)}):
            msg(until<.385?'hud.swing.now':until>.72?'hud.swing.track':'hud.swing.prepare')
     }
     const ty=touch?(small?h*.187:margin+28):h-(small?56:81)
     if(status){
        const n=small?13:16
        c.font='600 '+n+'px '+font
        const width=min(w-2*margin,c.measureText(status).width+37)
        roundBox(w*.5-width*.5,ty-17,width,34,'#091d1dd1',8)
        text(status,w*.5,ty+.7,n,receive&&until<=.385||v.feedback?.positive?green:ivory,'center',600,font,width-22)
     }
     if(!touch&&w>=610){
        const t=msg('hud.guide')
        const n=small?12.8:14.4
        c.font='500 '+n+'px '+font
        const width=min(w-2*margin,c.measureText(t).width+39)
        roundBox(w*.5-width*.5,h-47,width,31,'#06191dca',8)
        text(t,w*.5,h-31,n,'#f4f7ef','center',500,font,width-24)
     }
  }
  c.restore()
}
