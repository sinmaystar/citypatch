import {t as msg} from './messages.js'
const {abs,max,ceil,sin,cos,hypot}=Math
const phase=(signal,time)=>(time+signal.phase)%32
export function crossingCall(ctx,indicator){
 let active=null
 const stop=()=>{active=null;indicator?.()}
 function chirp(pressed){
   if(pressed){
      ctx.sound.pulse('noise',1360,287,.053,.047)
      ctx.sound.pulse('sine',1210,1175,.082,.047,.035)
   }else for(let k=0;k<4;k++){
      ctx.sound.pulse('sine',1234,1162,.071,.046,k*.19)
      ctx.sound.pulse('sine',2447,2278,.051,.009,k*.19)
   }
 }
 function press(q,p){
    const sec=phase(q,ctx.time)
    if(sec>=16&&sec<26.7){
       ctx.notify(msg('greenTime',{seconds:ceil(30.42-sec)}))
       return
    }
    if(active?.site===p){
       if(active.sound){active.sound=false;ctx.notify(msg('crossingMute'))}
       else{active.sound=true;ctx.notify(msg('crossingUnmute'))}
       return
    }
    const wait=sec<16?16-sec:48-sec
    active={site:p,q,start:ctx.time+wait,sound:true}
    indicator?.(p)
    chirp(true)
    ctx.notify(msg(sec>26.7&&sec<30.42?'flashingGreen':'queuedGreen',{seconds:ceil(wait)}))
 }
 function update(){
   if(!active)return
   const {site,start,sound}=active,p=ctx.player
   if(abs(site.y-p.y)>2.3||(site.x-p.x)**2+(site.z-p.z)**2>12**2||!ctx.available){
     stop();return
   }
   if(ctx.time>=start){
     if(sound)chirp(false)
     ctx.notify(msg('crossingGreen'))
     stop()
   }
 }
 function near(controls,boardable){
   if(!controls)return
   const {x,y,z}=ctx.player
   let hit,post,best=boardable?1.31:1.86
   for(const q of controls.all){
     if(q.stop||q.mark===4||abs(y-q.y)>1.2||abs(x-q.x)>17||abs(z-q.z)>17)continue
     for(let i=0;i<2;i++){
       const p=i?q.secondary:q.primary
       if(!p)continue
       const dx=p.x-x,dz=p.z-z,d=hypot(dx,dz)
       if(d>best||d<.09||dx*sin(ctx.player.yaw)-dz*cos(ctx.player.yaw)<-.18*d)continue
       best=d;hit=q;post=p
     }
   }
   if(!hit)return
   const sec=phase(hit,ctx.time),live=sec>=16&&sec<26.7
   const touched=active?.site===post
   const text=live?msg('greenRemaining',{seconds:ceil(30.42-sec)}):
       touched?msg(active.sound?'muteGreen':'unmuteGreen',{seconds:max(1,ceil(active.start-ctx.time))}):msg('crossingPress')
   return {text,fn:()=>press(hit,post)}
 }
 function snapshot(){
   if(!active)return null
   const {site:{x,y,z,side},q,start,sound}=active
   return {site:{x,y,z,side},signal:{x:q.x,z:q.z,ux:q.ux,uz:q.uz,width:q.width,phase:q.phase},start,sound}
 }
 return {update,near,clear:stop,snapshot}
}
