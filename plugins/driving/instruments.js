import {t as msg} from './messages.js'
import * as T from 'three'
const {cos,sin,abs,PI,min,max,round}=Math
const inks=['#f2f9ff','#a4bdc9','#63d8e1','#c8ef86','#ff7348']
// One atlas contains both the right-hand cluster and the route display.
// Keep it small enough to refresh in a moving vehicle on an integrated GPU.
export function instruments(spec,cityName){
 const panel=document.createElement('canvas')
 panel.width=512;panel.height=512
 const ctx=panel.getContext('2d',{alpha:false})
 const texture=new T.CanvasTexture(panel)
 texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 texture.name=spec.title+' / instruments'
 const label=(msg,x,y,px,fg=0,bold=500,align='center')=>{
   ctx.fillStyle=inks[fg];ctx.textAlign=align
   ctx.textBaseline='middle';ctx.font=bold+' '+px+'px Arial, sans-serif'
   ctx.fillText(msg,x,y,475)
 }
 const pen=(ink,width,step)=>{
   ctx.beginPath();step()
   ctx.strokeStyle=typeof ink==='number'?inks[ink]:ink;ctx.lineWidth=width
   ctx.stroke()
 }
 const line=(x,y,d,w,c)=>pen(c,w,()=>{ctx.moveTo(x,y);ctx.lineTo(x+d,y)})
 function dial(x,y,r,u,labelText,div,unit){
   const a=.75*PI,len=1.5*PI
   const ring=(v,w,c)=>pen(c,w,()=>ctx.arc(x,y,r,a,a+len*min(1,max(.001,v))))
   ring(1,8,'#294055');ring(u,8,2)
   for(let j=0;j<=40;j++){
     const da=a+len*j/40,dr=j%5===0?14:6
     pen(j%5===0?0:1,j%5===0?2.7:1.1,()=>{
       ctx.moveTo(x+(r-8)*cos(da),y+(r-8)*sin(da))
       ctx.lineTo(x+(r-8-dr)*cos(da),y+(r-8-dr)*sin(da))
     })
     if(j%5===0)label(round(j/40*div),x+(r-34)*cos(da),y+(r-34)*sin(da),15,0,500)
   }
   const angle=a+len*min(u,1)
   pen(4,3.7,()=>{ctx.moveTo(x-9*cos(angle),y-9*sin(angle));ctx.lineTo(x+(r-14)*cos(angle),y+(r-14)*sin(angle))})
   ctx.fillStyle='#98acc5';ctx.beginPath();ctx.arc(x,y,8,0,2*PI);ctx.fill()
   label(labelText,x,y+61,19,1);label(unit,x,y+84,15,1)
 }
 function electricCluster(gear,speed,weather,braking,load){
   ctx.fillStyle='#13283a';ctx.fillRect(32,24,59,43)
   label(gear,62,47,31,gear==='R'?4:3,700)
   label(weather,472,47,23,1,600,'right')
   label(speed,148,127,speed>99?74:96,0,700)
   label('km/h',148,181,24,1)
   label(msg('panelPower'),284,103,24,1,600,'left')
   line(284,136,188,11,'#243c50')
   line(284,136,188*min(1,max(0,load)),11,2)
   line(32,205,440,2,'#243c50')
   label(braking?msg('panelBrake'):msg('panelReady'),472,228,22,braking?4:3,650,'right')
 }
 function map(p,yaw,roads,route,location,next,weather){
   ctx.save()
   ctx.beginPath();ctx.rect(0,0,512,256);ctx.clip()
   ctx.fillStyle='#1e3040';ctx.fillRect(0,0,512,256)
   const ax=cos(yaw),az=sin(yaw)
   const trace=points=>{
     for(let i=0;i<points.length;i+=2){
        const dx=points[i]-p.x,dz=points[i+1]-p.z
        const x=260+.954*(dx*ax+dz*az),y=171+.954*(dz*ax-dx*az)
        if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y)
     }
   }
   for(const {type,width,points} of roads?.(p.x,p.z,302)??[]){
      pen(type<=17?'#577488':'#38505f',max(2,min(10,width*.73)),()=>trace(points))
   }
   if(route?.length){
      pen('#104657',13,()=>trace(route))
      pen(2,7,()=>trace(route))
   }
   ctx.fillStyle=inks[0];ctx.strokeStyle='#14253b';ctx.lineWidth=2
   ctx.beginPath();ctx.moveTo(260,151);ctx.lineTo(276,185);ctx.lineTo(260,177);ctx.lineTo(244,185);ctx.closePath();ctx.fill();ctx.stroke()
   ctx.fillStyle='#0c1925';ctx.fillRect(0,0,512,39);ctx.fillRect(0,211,512,45)
   label(next?.name||location||cityName,256,235,25,0,600)
   label(next?msg('metres',{metres:round(next.distance)}):cityName,16,21,19,2,700,'left')
   label(weather,495,21,22,0,600,'right')
   ctx.restore()
 }
 let last=-1,prevMap=-5,weather=''
 function update({speed=0,braking=false,boost=false,force=false,time=0,position={x:0,z:0},yaw=0,dashboard,motor:engine}={}){
   if(!force&&time>=last&&time-last<.0832)return
   const v=round(abs(speed)*3.6)
   if(time-prevMap>.333||force||time<prevMap){
     const data=dashboard?.(position)
     weather=data?.weather??''
     map(position,yaw,data?.roads,data?.route,data?.location,data?.next,weather)
     prevMap=time
   }
   const gear=engine?.reverse||speed<0?'R':v<=1?'P':spec.ev||!engine?'D':'D'+engine.gear
   last=time
   // Single-display cabins have no separate binnacle. Keep the navigation
   // view clear of the driver readout on its right-hand side.
   if(spec.displays?.length===1){
     ctx.fillStyle='#0c1925';ctx.fillRect(383,38,129,173)
     label(gear,446,64,26,speed<0?4:3,700)
     label(v,446,115,v>99?48:56,0,700)
     label('km/h',446,153,20,1)
     line(406,169,82,1.6,2)
     label(braking?msg('panelBrake'):boost?msg('panelSport'):msg('panelReady'),446,190,19,braking?4:3,700)
     texture.needsUpdate=true
     return
   }
   ctx.save()
   ctx.translate(0,256)
   ctx.fillStyle='#09141e';ctx.fillRect(0,0,512,256)
   if(spec.ev)electricCluster(gear,v,weather,braking,engine?.load??0)
   else{
     dial(112,124,96,v/240,'km/h',240,'')
     dial(400,124,96,(engine?.rpm??810)/8000,msg('rpmUnit'),8,'× 1000')
     label(gear,256,39,34,3,600)
     label(v,256,111,v>99?48:62,0,700)
     label('km/h',256,154,22,1)
     label(weather,256,197,23,1,600)
     label(braking?msg('panelBrake'):boost?msg('panelSport'):msg('panelEco'),256,230,18,braking?4:3,600)
     line(216,171,80,1.6,2)
   }
   ctx.restore()
   texture.needsUpdate=true
 }
 return {texture,update}
}
