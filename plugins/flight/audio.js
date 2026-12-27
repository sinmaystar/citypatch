const {min,max}=Math
const vary=(a,b)=>a+Math.random()*(b-a)
const ducks={radar:.49,coin:.79,counter:.49,overheat:.51,rearm:.63,patrolWin:1.31}

export function flightAudio(ctx,profile){
 const {sound}=ctx
 let alert=0,loops,turbine,bolt,loaded=false,disposed=false
 function decode(){
   if(loaded||!sound.ready)return
   loaded=true
   const files=ctx.assets
   if(files.turbine)sound.decode(files.turbine).then(buffer=>{
     if(!disposed)turbine=sound.loop('file',0,13600,buffer)
   }).catch(()=>{})
   if(files.bolt)sound.decode(files.bolt).then(buffer=>{if(!disposed)bolt=buffer}).catch(()=>{})
 }
 function cue(id,point,foot=0,rel=null){
   if(ducks[id])alert=max(alert,sound.time+ducks[id])
   const player=ctx.player,d=point?Math.hypot(point.x-player.x,point.z-player.z):0
   const enclosed=profile().cabin,sea=['blow','breach','breakup','pass'].includes(id)
   const volume=1/(1+max(0,d-4)*(sea?.021:.049)),rate=vary(.936,1.061)
   const cutoff=enclosed?.49:1
   const fx=(type,from,to,duration,level,delay=0)=>{
     const filter=type==='noise'?cutoff:1
     sound.pulse(type,from*rate*filter,to*rate*filter,duration,level*volume,delay)
   }
   const rush=(level,cut,attack,release,delay=0)=>{
     const duration=attack+release
     fx('noise',cut,max(47,cut*.31),duration,level*.54,delay+attack*.31)
   }
   const click=(level,rate,delay=0)=>{
     if(bolt)sound.play(bolt,rate,level*volume,delay)
     else fx('noise',4520,312,.077,level*.6,delay)
   }
   switch(id){
   case 'canopy':
    click(.17,.72);rush(.21,713,.051,.27);fx('sine',97,43,.23,.084,.047);break
   case 'touchdown':
    fx('noise',2410,133,.73,.49);fx('triangle',115,48,.383,.43)
    fx('sine',623,336,.218,.11,.06);click(.2,.66,.15);rush(.38,510,.147,1.05);break
   case 'lift':
    rush(.69,1250,.42,1.89);fx('sine',55,192,1.52,.136);click(.18,.68,.88);break
   case 'cannon':
    {
     const warm=profile().warm||0,level=alert>sound.time?.49:1
     fx('noise',vary(5800,8310),380+warm*290,.18-warm*.055,.34*level)
     fx('triangle',vary(118,143)+warm*21,49,.213,.29*level)
     fx('noise',vary(1090,1480),190,.248,.195*level,.038)
     click(.099*level,1.19+warm*.31,.042)
     break
    }
   case 'overheat':
    click(.31,.61);rush(.53,3680,.048,.524);fx('triangle',317,134,.22,.23,.018)
    fx('triangle',289,101,.21,.23,.206);click(.15,.69,.29);fx('noise',4900,940,.66,.22,.346);break
   case 'rearm':
    fx('sine',285,1920,.53,.25);rush(.36,3875,.19,.42)
    fx('sine',808,1553,.31,.189,.237);fx('noise',4897,991,.231,.26,.303);break
   case 'patrolWin':
    // Keep the completion cue clear of the initial debris impact.
    fx('sine',880,1210,.315,.23,.43);fx('sine',1380,1840,.57,.216,.535)
    click(.115,1.28,.64);fx('noise',4500,375,.56,.092,.58);break
   case 'pass':
    rush(.86,1820,.33,1.38);rush(.46,605,.48,1.23,.063)
    fx('triangle',370+min(144,(rel?.length()||36)*2),117,1.16,.135,.12);break
   case 'remoteLaunch':
    fx('noise',4240,240,.33,.45);rush(.34,2140,.044,.58);break
   case 'interdict':
    fx('sine',117,38,.41,.61);fx('noise',7360,417,.34,.63);rush(.55,1980,.047,.49);break
   case 'rushBy':
    rush(.42,4480,.36,.89);fx('triangle',1067,222,.83,.069,.064);break
   case 'launch':
    click(.28,.59);fx('noise',9265,720,.29,.48,.014);fx('sine',176,50,.44,.33,.082)
    rush(.98,2900,.086,1.16,.056);fx('triangle',681,138,.88,.12,.1);break
   case 'acquired':
    fx('sine',1022,1038,.097,.098);fx('sine',1513,1561,.215,.088,.079);break
   case 'flares':
    for(let i=0;i<4;i++){
     for(const s of [-1,1]){
      fx('noise',6760,418,.36,.22,.075*i+(s+1)*.006)
     }
     fx('sine',520,92,.23,.101,.075*i)
    }
    break
   case 'radar':
    for(const s of [0,.17,.34])fx('triangle',1136,666,.214,.23,s)
    break
   case 'breakup':
    fx('noise',6330,166,.65,1.12);fx('sine',91,29,1.24,1.03)
    fx('triangle',108,49,.68,.61,.097);rush(1.24,762,.046,1.47,.104)
    if(profile().cabin){click(.17,.72,.18);fx('noise',331,141,.41,.61,.086);fx('triangle',64,45,.38,.33,.095)}
    break
   case 'counter':
    for(const s of [0,.086,.15])fx('sine',968+1700*s,1290+2500*s,.21,.14,s)
    rush(.24,6200,.063,.28);break
   case 'jam':
    click(.16,.721);fx('sine',294,101,.29,.16);break
   default:
    sound(id,point,foot,rel)
   }
 }

 cue.update=(playing,v,cabin)=>{
   if(!sound.ready)return
   if(playing&&v&&!loops){
     decode()
     const airframe=sound.loop('noise',0,177)
     const vents=sound.loop('noise',0,828)
     airframe.f.Q.value=1.36;vents.f.Q.value=.92
     loops={airframe,vents,wind:sound.loop('noise',0,941),jet:sound.loop('sine',126,720)}
   }
   if(!loops)return
   const {airframe,vents,wind,jet}=loops,t=sound.time,time=ctx.time
   const set=(param,value,tau=.075)=>param?.setTargetAtTime(value,t,tau)
   const active=playing&&!!v,speed=v?.speed??0,thrust=v?.throttle??0,swift=v?.variant===1
   const load=v?Math.abs(v.bank)*.61+Math.abs(v.tilt)*.65:0
   const rolling=v&&v.gear>.95&&v.p.y<(v.field?v.pad.end.y:v.home.y)+.12
   const buzz=.89+.07*Math.sin(time*14)+.04*Math.sin(time*19)
   const trim=alert>t?.47:1
   const wash=v?.bank===undefined?1:.93+.09*Math.sin(time*2)*Math.sin(time*1.4)+Math.abs(v.bank)*.21
   set(airframe.gain,active?(.024+thrust*.053+load*.038+(rolling?min(speed/34,1)*.21:0))*(cabin?1.7:1)*buzz:0,.084)
   set(airframe.f.frequency,(swift?97:76)+speed*.97+thrust*26+load*33+(rolling?41:0),.14)
   set(vents.gain,active&&cabin?.039+load*.033:0,.12)
   set(vents.f.frequency,424+Math.sin(time*1.15)*17+thrust*96)
   set(turbine?.f.frequency,cabin?943+speed*8:13600,.067)
   set(turbine?.gain,active?(.23+thrust*.52)*trim*wash*(cabin?.68:1):0,trim<1?.022:.175)
   set(turbine?.src.playbackRate,.65+thrust*.49+speed*.0039+(v?v.tilt*.12+.012*Math.sin(time*.96)+load*.048:0)+(swift?.115:0),.22)
   set(wind.gain,active?speed*.0022*trim*wash*(cabin?.37:1):0,trim<1?.024:.175)
   set(wind.f.frequency,cabin?470+speed*5:710+speed*22+195*Math.cos(time*2.4))
   set(jet.gain,active?.004+thrust*.009:0)
   set(jet.src.frequency,149+thrust*272+Math.sin(time*4)*1.2,.14)
 }
 cue.dispose=()=>{disposed=true}
 return cue
}
