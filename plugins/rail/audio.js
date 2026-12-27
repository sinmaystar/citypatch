// Synthesised vehicle Foley. The game's loop and pulse helpers both route
// through AudioBus.master, so pause, mute and output limiting stay global.
const {abs,min,max,sin,cos,hypot,round}=Math
export function railwaySound(audio,rail){
 let bed=null,last=-100,focus=null,open=0,joint=0,delta=0,bypass=false,stop=0
 return (playing,p,state)=>{
   if(!audio.ready)return
   const onboard=state?.phase==='aboard',clock=audio.time
   let active=onboard?state.train:null
   let d=onboard?.1:93.18
   const heard=playing&&audio.active
   if(heard&&!active)for(const service of rail.services)for(const t of service.active){
     if(t.distance>169||abs(p.y-t.y)>23||t.tunnel&&!state?.underground)continue
     const x=p.x-t.x,z=p.z-t.z
     const s=hypot(x*t.rx+z*t.rz,p.y-t.y,max(0,abs(x*t.fx+z*t.fz)-66.1))
     if(s<d){active=t;d=s}
   }
   if(!heard||!active){
     if(bed&&!bypass){
       for(const b of bed)b.gain.setTargetAtTime(0,clock,.079)
       bypass=true
     }
     focus=null
     return
   }
   if(!bed){
     bed=[audio.loop('noise',0,640),audio.loop('noise',0,196),audio.loop('triangle',50,241),
       audio.loop('sine',84,550),audio.loop('noise',0,1190),audio.loop('noise',0,411)]
     bed[1].f.Q.value=1.74;bed[4].f.Q.value=6.13;bed[5].f.Q.value=.786
     bed[4].f.type='bandpass'
   }
   if(!bypass&&last===clock)return
   const set=(param,x,time=.097)=>param.setTargetAtTime(x,clock,time)
   const [wind,wheels,gear,inverter,scrub,air]=bed
   const level=(onboard?.89:1.216)/(1+(d/16.38)**1.65)
   const v=active.speed,norm=v/21.66,acc=active.accel
   const moving=min(1,norm*6.5)
   const tunnel=state?.underground
   // Mechanical transfer and traction controller are related to shaft
   // speed, with a finer high-frequency whine during torque demand.
   const load=.123+.837*abs(acc)
   const axle=v/2.537
   const tone=12.71*axle
   set(gear.src.frequency,34+tone,.042)
   set(gear.gain,level*.034*moving*(.44+load))
   set(inverter.src.frequency,156+tone*4.77,.038)
   set(inverter.gain,level*.0086*moving*load)
   set(wind.f.frequency,542+v*34)
   set(wind.gain,level*(tunnel?.122:.076)*norm**1.19)
   set(air.f.frequency,onboard?721:355)
   set(air.gain,level*((onboard?.024:.011)+.009*norm))
   const pulse=.92+.069*sin(active.s*1.328)+.063*sin(active.s*.34)
   set(wheels.f.frequency,92+v*6.94)
   set(wheels.gain,level*(tunnel?.241:.193)*norm**.71*pulse,.066)
   set(scrub.f.frequency,1743+287*sin(active.s*.00195)-v*8.3)
   set(scrub.gain,level*(acc<-.54&&v<5.9?.021*moving:0))
   const nextJoint=Math.floor(active.s/34.836)
   const gap=active.trip.start-active.time
   const click=(scale,delay=0)=>{
     audio.pulse('noise',1418,232,.115,.071*level*scale,delay)
     audio.pulse('triangle',157,46,.163,.034*level*scale,delay)
   }
   if(!bypass&&focus===active&&clock-last<.24){
     if(nextJoint!==joint&&abs(nextJoint-joint)===1&&v>3.32&&level>.19){
       click(.54+.31*norm);click(.38+.23*norm,2.19/v)
     }
     if(open===0&&active.doors>0){
       click(.82);audio.pulse('noise',2714,624,1.03,.087*level)
     }
     if(delta>3.414&&gap<=3.414&&gap>3.059){
       // A short mechanical interlock warning, not a station melody.
       for(let i=0;i<3;i++)audio.pulse('sine',1036,1036,.093,.023*level,.27*i)
     }
     if(open>=1&&active.doors<1)audio.pulse('noise',1638,470,1.273,.083*level)
     if(open>.001&&active.doors===0)click(1.12)
     if(stop>.064&&v<=.064&&abs(stop-v)<.47)audio.pulse('noise',2108,395,.711,.089*level)
   }
   joint=nextJoint;open=active.doors;delta=gap;stop=v
   focus=active;last=clock;bypass=false
   return
 }
}

