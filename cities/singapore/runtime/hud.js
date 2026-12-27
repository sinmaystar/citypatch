import {formatDistance,routeInstruction,routeLevelHint} from '../../../src/engine/navigation.js'
import {HudSurface} from '../../../src/client/hud-surface.js'
import {fitWaypointText} from '../../../src/client/waypoint-text.js'
import {noticeLayout} from './notice-layout.js'
import {t as msg} from './messages.js'
import {V,clamp,dist,bearing,delta} from '../../../src/engine/math.js'
import {cityMini} from '../travel/atlas.js'
const tau=Math.PI*2,ink='#071e31',light='#fffced',gold='#ffd048',jade='#5ffbd9',red='#ff6652'
const hudFont=(size,weight=700)=>weight+' '+size+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
const marks=['north','northEast','east','southEast','south','southWest','west','northWest'].map(key=>msg(key))
export class HUD extends HudSurface{
  drawsNotice=true
  note='';until=0;gain=0;gainTime=0
  chartHit(clientX,clientY){
    const area=this.touchChart
    if(!area)return false
    const x=clientX/this.scale,y=clientY/this.scale
    return Math.hypot(x-area.x,y-area.y)<=area.r+9

  }
  draw(g,objective,detail,reserve){
   const c=this.ctx,w=this.w,h=this.h,m=w/2,b=h/2,touch=g.touch,narrow=w<904&&!(touch&&w>h&&w>750)
   const box=(x,y,w,h,col,r=4)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
   const line=(x,y,a,b,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
   const circle=(x,y,r,fill,stroke,width=1)=>{
     c.beginPath();c.arc(x,y,r,0,tau)
     if(fill){c.fillStyle=fill;c.fill()}
     if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
   }
   const text=(s,x,y,size=14,col=light,align='left',weight=700,limit=Infinity)=>{
     c.textAlign=align;c.textBaseline='middle';c.font=hudFont(size,weight)
     c.fillStyle=col
     if(limit<Infinity&&c.measureText(s).width>limit){
       const letters=[...s]
       while(letters.length>1&&c.measureText(letters.join('')+'…').width>limit)letters.pop()
       s=letters.join('')+'…'
     }
     c.fillText(s,x,y)
   }
   const pin=(x,y,r,col)=>{c.save();c.translate(x,y);c.rotate(.7854);box(-r,-r,r*2,r*2,ink,1.7);box(-r+2,2-r,r*2-4,r*2-4,col,1);box(-r*.34,-r*.34,r*.68,r*.68,ink,0);c.restore()}
   const bar=(x,y,l,r,color,a=6)=>{box(x,y,l,a,'#031324b3',2);if(r>0)box(x,y,l*clamp(r,0,1),a,color,2)}
   const world=(p,add=0)=>{
     const v=V(p.x,(p.y??g.space.height(p.x,p.z))+add,p.z).project(g.camera)
     return [m+v.x*m,b-v.y*b,v.z<1&&v.z>0&&Math.abs(v.x)<1&&Math.abs(v.y)<1]
   }
   const chip=(s,x,y,sz=14,col=light)=>{
     c.font=hudFont(sz)
     const l=Math.min(w-44,c.measureText(s).width)
     x=clamp(x,l/2+16,w-l/2-16)
     reserve(x,y,l+26,sz+16)
     box(x-l/2-13,y-sz*.5-8,l+26,sz+16,'#071d30d9',5)
     text(s,x,y+.5,sz,col,'center',700,l)
   }
   const r=touch?48:narrow?58:74,xx=touch&&narrow?w-r-29:27+r,yy=touch?(narrow?76:158):h-r-30
   const waypointChip=(name,distance,x,y,side=0)=>{
     const size=13,pad=13,height=size+16,arrow=side?16:0
     const alongsideMap=Math.abs(y-yy)<r+6+height/2
     const left=(alongsideMap&&xx<m?xx+r+10:16)+(side<0?arrow:0)
     const right=(alongsideMap&&xx>=m?xx-r-10:w-16)-(side>0?arrow:0)
     c.font=hudFont(size)
     const measure=value=>c.measureText(value).width
     const maxWidth=Math.min(260,w*(side ? .48 : .68),right-left)
     const caption=fitWaypointText(name,formatDistance(distance),maxWidth-pad*2,measure)
     if(!caption)return
     const width=measure(caption)+pad*2
     x=clamp(x,left+width/2,right-width/2)
     reserve(x+side*arrow/2,y,width+arrow,height)
     box(x-width/2,y-height/2,width,height,'#071d30d9',5)
     text(caption,x,y+.5,size,light,'center')
     if(side){
       const tip=x+side*(width/2+13)
       for(const [stroke,weight] of [[ink,6],[gold,3]])for(const s of [-1,1])
         line(tip-side*7,y+s*8,tip,y,stroke,weight)
     }
   }
   if(g.hurt>0){
     const grad=c.createRadialGradient(m,b,h*.27,m,b,w*.57)
     grad.addColorStop(0,'#ff121200');grad.addColorStop(1,'rgba(254,35,15,'+g.hurt*.85+')')
     c.fillStyle=grad;c.fillRect(0,0,w,h)
   }
   const target=g.waypoint
    if(!narrow){
     const fade=c.createLinearGradient(m-224,0,m+224,0)
     fade.addColorStop(0,'#021e3000');fade.addColorStop(.26,'#061e32a1');fade.addColorStop(.74,'#061e32a1');fade.addColorStop(1,'#021e3000')
     reserve(m,26,448,52)
     box(m-224,0,448,52,fade,0)
     const degrees=g.yaw*180/Math.PI
     for(let k=Math.ceil((degrees-52)/5);k*5<=degrees+52;k++){
      const x=m+(k*5-degrees)*4.05,dir=((k%72)+72)%72
      c.globalAlpha=clamp((211-Math.abs(x-m))/65,0,1)
      line(x,39,x,k%3===0?30:35,'#ffffffe0',1.4)
      if(k%9===0)text(marks[dir/9],x,19,15,light,'center',850)
      else if(k%3===0)text(dir*5,x,19,11,'#ffffffbc','center')
     }
     c.globalAlpha=1
     c.fillStyle=gold;c.beginPath();c.moveTo(m,40);c.lineTo(m-5,48);c.lineTo(m+5,48);c.fill()
     if(target)pin(m+clamp(delta(g.yaw,bearing(g.p,target))*232,-196,196),36,6,gold)
    }
    const sub=detail||g.city.street||msg('hud.map')
    const accent=gold,top=24,left=touch&&narrow?16:25,wd=touch&&narrow?Math.min(234,w-left-158):234
    const grad=c.createLinearGradient(left,top,left+wd+48,top)
    grad.addColorStop(0,'#061c31ef');grad.addColorStop(.65,'#092841bd');grad.addColorStop(1,'#0d263900')
    reserve(left+wd/2,top+34,wd,68)
    box(left,top,wd+48,68,grad,2);box(left,top,4,68,accent,0);pin(left+23,top+22,8,accent)
    text(objective,left+43,top+22,18,light,'left',850,wd-28)
    const n=g.guidance.next
    const level=routeLevelHint(g.p,target)
    if(level||n&&!narrow)chip(level||routeInstruction(n),left+123,top+87,14,!n||n.foot?gold:jade)
    text(sub,left+16,top+48,13.5,'#effaff','left',700,wd-5)
    if(!narrow){
     reserve(w-199,top+17,112,34)
     box(w-255,top,112,34,'#071e33ce',5);pin(w-237,top+17,7,gold);text(msg.number(g.save.coins),w-220,top+17,16,gold)
    }
    if(target){
      const d=dist(g.p,target),[x,y,ok]=world(target,3.8)
      if(ok&&d>4&&!(touch&&narrow&&h>900&&y<285)){
       const px=clamp(x,touch&&!narrow?211:85,touch&&!narrow?w-270:w-85)
       const top=touch&&narrow?295:touch||this.until>g.t&&Math.abs(x-m)<230?196:157
       // Lift markers above the shoulder as they cross the middle.
       // A continuous weight avoids a left/right jump at the reticle.
       const weight=clamp((237-Math.abs(px-m))/97,0,1)
       const raw=clamp(y,top,h-162)
       const py=raw-Math.max(0,raw-Math.max(top,b-87))*weight
       pin(px,py,9,gold)
       waypointChip(target.name,d,px,py-30)
      }else if(!ok&&d>7&&!narrow){
       const side=delta(g.yaw,bearing(g.p,target))>0?1:-1
       const px=side>0?w-(touch?273:96):touch?214:96,py=touch?b-59:Math.max(183,b-101)
       waypointChip(target.name,d,px,py,side)
      }
    }
    reserve(xx,yy,r*2+16,r*2+16)
    this.touchChart={x:xx,y:yy,r}
    circle(xx,yy,r+6,'#031b30d6','#ffffffb8',1.2);cityMini(g,c,xx,yy,r*2)
    circle(xx,yy,r,null,'#edf8f5ae',1.6)
    circle(xx,yy-r,10,ink);text(marks[0],xx,yy-r,13,light,'center',800)
    if(!narrow&&g.hp<g.maxHp){
      const x=xx+r+19,y=yy+24
      box(x,y-3,171,26,'#071f35c9',5)
      text(msg('hud.health',{hp:Math.ceil(g.hp)}),x+10,y+8,12,light,'left',700,51)
      bar(x+68,y+3,93,g.hp/g.maxHp,g.hp<30?red:'#77e46d',8)
    }
   if(this.until>g.t&&g.notice){
     const message=this.note
     const short=touch&&!narrow&&w<960
     c.font='700 15.5px "Avenir Next","PingFang SC",sans-serif'
     const fitsUnderCompass=!touch&&c.measureText(message).width+36<w-2*(left+wd+48)
     const noteY=narrow?touch?165:193:fitsUnderCompass?74:110
     if(touch&&narrow&&this.scale*w<=650){
       c.font=hudFont(14)
       const nav=this.canvas.ownerDocument?.querySelector('#walk nav')?.getBoundingClientRect()
       const limit=nav?.width?nav.left/this.scale:w-93/this.scale
       if(this.arrival?.message!==message||this.arrival.screen!==w||this.arrival.limit!==limit){
         this.arrival={message,screen:w,limit,...noticeLayout(message,w,limit,s=>c.measureText(s).width)}
       }
       const {x,width,rows}=this.arrival
       const height=12+rows.length*18,y=noteY-height/2
       reserve(x,noteY,width,height)
       box(x-width/2,y,width,height,'#071d30e8',5)
       rows.forEach((s,i)=>text(s,x,y+15.5+i*18,14,gold,'center'))
     }else chip(message,short?m-59:m,noteY,short?13.6:narrow?14:15.5,gold)
   }
   if(!touch&&this.gainTime>g.t)chip('+'+this.gain,w-204,78,15,gold)
   if(g.down>0){
     box(0,0,w,h,'#200b18a8',0);text(msg('hud.interrupted'),m,b-12,43,light,'center',900);text(msg('hud.safe'),m,b+38,18,light,'center')
   }
 }
}
