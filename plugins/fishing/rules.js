import {t as msg} from './messages.js'
import {clamp,rnd} from '../../src/engine/math.js'
const {sin,cos,hypot,max,min,round}=Math

export const lures=[
 {id:'shrimp',name:msg('lureShrimp'),depth:.69,odds:[1,1,1,1,1,1]},
 {id:'minnow',name:msg('lureMinnow'),depth:.32,odds:[.43,1.31,2.83,.24,2.34,.75]},
 {id:'jig',name:msg('lureJig'),depth:.85,odds:[1.42,.36,.54,2.27,.84,2.54]}
]
// Length, condition factor and fighting traits are balancing parameters,
// not limits or individual fish records. IDs remain the saved collection slots.
export const profiles=[
 {low:17,high:36,bulk:.021,period:2.31,burst:.37,pull:.42,speed:6.85,style:msg('fightBottom')},
 {low:12,high:21,bulk:.011,period:1.98,burst:.29,pull:.53,speed:9.01,style:msg('fightDart')},
 {low:23,high:55,bulk:.014,period:2.67,burst:.51,pull:.58,speed:7.41,style:msg('fightHead')},
 {low:26,high:76,bulk:.017,period:3.12,burst:.69,pull:.56,speed:5.56,style:msg('fightDive')},
 {low:32,high:92,bulk:.012,period:2.58,burst:.46,pull:.67,speed:6.57,style:msg('fightJump')},
 {low:27,high:61,bulk:.019,period:2.63,burst:.59,pull:.72,speed:7.73,style:msg('fightWide')}
]
function choose(f){
 const lure=lures[f.lure]
 const table=f.weights.map((q,i)=>q*lure.odds[i])
 const total=table.reduce((v,k)=>v+k,0)
 let roll=total*f.draw
 f.id=table.findIndex(w=>(roll-=w)<0)
 if(f.id<0)f.id=table.findLastIndex(w=>w>0)
 f.baitDepth=clamp(lure.depth*f.depth,.28,max(.31,f.depth-.21))
 measure(f)
}
function measure(f){
 const trait=profiles[f.id]
 f.trait=trait
 const size=min(1,f.size**1.39+.023*f.interest)
 f.cm=round((trait.low+(trait.high-trait.low)*size)*10)/10
 f.kg=round(trait.bulk*f.cm**3)/1000
 f.length=f.cm*.01
}
export function click(sound,heavy=false){
 sound.pulse('noise',heavy?3469:4077,heavy?198:866,heavy?.087:.034,heavy?.094:.047)
 sound.pulse('noise',heavy?1013:2367,heavy?106:614,heavy?.123:.042,heavy?.047:.024,.018)
}

export function startCast(p,player,ground,lure){
 const {depth,area,location,habitat,pilings,weights}=ground
 const f={
   stage:0,p,from:p.clone(),phase:0,age:0,tension:0,progress:0,ripple:1.19,
   draw:Math.random(),size:Math.random(),beat:0,slack:0,overload:0,jolt:0,
   delay:rnd(4.35,6.71),window:1.57,baitDepth:0,cycle:rnd(.03,.74),
   weights,area,location,habitat,pilings,depth,tug:0,interest:0,
   lure,change:0,clock:0,approach:0,feint:false,
   load:0,beats:0,rod:0,tired:0,force:0,
   label:msg('wait',{area})
 }
 choose(f)
 f.travel=hypot(p.x-player.x,p.z-player.z)
 f.line=f.travel
 f.bait=f.baitDepth
 return f
}

function entice(ctx,f,dt,press,swap,splash){
 f.change=max(0,f.change-dt)
 f.tug=max(0,f.tug-dt);f.jolt=max(0,f.jolt-dt)
 if(f.age>=.574&&!f.wet){f.wet=true;splash(f.p,.81);ctx.sound('splash',f.p)}
 if(swap&&f.change<.05){
   f.change=.71
   f.previousLure=f.lure
   f.lure=(f.lure+1)%lures.length
   f.interest=0;f.approach=0;f.tug=0;f.jolt=0;f.feint=false
   f.clock=0;f.lastJig=undefined;f.delay=f.phase+rnd(3.04,4.68)
   f.lastSwap=f.phase
   choose(f);click(ctx.sound,true)
 }
 f.clock+=dt
 f.bait+=(f.baitDepth-f.bait)*(1-Math.exp(-dt*4.23))
 const remaining=f.delay-f.phase
 f.feint=remaining<.936&&remaining>.624&&f.clock>1.15
 const cadence=f.clock-(f.lastJig??-3)
 if(press&&!f.tug&&f.clock>.41&&remaining>.122){
   if(f.feint){
     f.delay+=.92;f.jolt=.84;f.interest=max(0,f.interest-1)
     f.feint=false
   }else if(remaining>.97){
     f.tug=.49
     const good=cadence>.627&&cadence<1.576||f.interest===0
     if(f.interest<3&&good){
       f.interest++;f.delay=max(f.phase+.623,f.delay-.432)
       measure(f)
     }
     f.lastJig=f.clock
   }
   click(ctx.sound);splash(f.p,.33)
 }
 const start=f.lastSwap||0
 const approach=clamp((f.phase-start-(start?.21:.637))/max(.47,f.delay-start-(start?.21:.637)),0,1)
 f.approach+=(approach-f.approach)*(1-Math.exp(-dt*10.43))
 if(f.phase>=f.delay){
   f.stage=1;f.phase=0;f.approach=1;f.feint=false
   f.window=1.571-.069*f.id+.039*f.interest
   f.label=ctx.touch?msg('biteTouch'):msg('biteKeys')
   splash(f.p,.87);ctx.sound('bite')
 }else f.label=f.change?msg('newLure',{lure:lures[f.lure].name}):f.jolt?msg('startled'):
   f.feint?msg('feint'):remaining<.633?msg('readyBite'):
   f.tug?msg('jigPause'):f.interest?msg('following'):msg('jigWait')
}
function fight(ctx,f,dt,held,pressDown){
 const a=f.trait,t=f.phase
 const period=a.period+.11*sin(f.cycle*4.71)
 const clock=(t+f.cycle*.93)%period
 const start=period-a.burst-.252
 f.surge=clock>=start&&clock<start+a.burst
 f.warning=clock>=start-.39&&clock<start+a.burst
 // Pressure damps a run most effectively just before the burst. A held
 // rod outside this window loses mechanical advantage and line recovery.
 f.rod+=(Number(pressDown)-f.rod)*(1-Math.exp(-dt*13))
 f.force+=(Number(f.surge)-f.force)*(1-Math.exp(-dt*12.4))
 f.load+=(Number(held)-f.load)*(1-Math.exp(-dt*15.4))
 if(f.surge&&!f.lastSurge)click(ctx.sound,true)
 f.lastSurge=f.surge
 f.tired=min(.66,f.tired+dt*((f.surge&&pressDown?.122:.012)+.019*Number(held)))
 const strain=f.force*a.pull*(1-f.tired)*(1-.804*f.rod)
 const torque=held?.654+.029*f.id+.036*f.size:-.672
 const give=f.rod*(f.warning?.174:.281)
 const tremor=.082*sin(t*(4.36+.313*f.id)+f.cycle*3)
 f.tension=clamp(f.tension+dt*(torque+strain+tremor-give),0,1)
 f.slack=f.tension<.062?f.slack+dt:0
 f.overload=held&&f.tension>=.98?f.overload+dt:0
 if(f.overload>.55)return 'lineSnapped'
 if(f.slack>1.846||f.phase>31)return 'escaped'
 const good=f.tension>=.24&&f.tension<.79
 const rate=(good?1:.42)*(f.warning?1+.24*f.rod:1-.548*f.rod)
 const gain=held?rate:f.tension<.12?-.271:f.surge&&!pressDown?-.126:0
 const cost=2.45+.246*f.id+.39*f.size
 f.progress=clamp(f.progress+dt*gain/cost,0,1)
 f.line=f.travel*(1-f.progress)
 f.label=f.tension>.795?msg('lineTight'):f.slack>.265?msg('lineSlack'):
   f.warning?pressDown?msg('braceReel'):ctx.touch?msg('surgeTouch'):msg('surgeKeys'):
   pressDown?msg('unbrace'):held?msg('keepTension'):ctx.touch?msg('reelTouch'):msg('reelKeys')
 if((f.beats-=dt)<=0&&(held||f.surge)){
   f.beats=f.surge?.079:.134+.036*(1-f.tension);click(ctx.sound)
 }
 const wave=sin(f.phase*3.29)*(.37+.19*f.force)*(1-f.progress)
 const player=ctx.player
 const x=f.from.x+(player.x-f.from.x)*f.progress*.52+cos(player.yaw)*wave
 const z=f.from.z+(player.z-f.from.z)*f.progress*.52+sin(player.yaw)*wave
 const level=ctx.water.level(x,z)
 if(ctx.terrain.land(x,z)<level-.28&&ctx.terrain.ground(x,z)<level){f.p.x=x;f.p.z=z}
 if(f.progress>=1)return 'landed'
}
export function advanceCast(ctx,f,dt,{pressed,held,swap,pressDown},splash){
 f.ripple-=dt
 if(f.ripple<=0){splash(f.p,f.stage===2?.44:.283);f.ripple=f.stage===2?.77:1.43}
 f.age+=dt;f.phase+=dt
 f.beat+=dt*(f.trait.speed+f.force*8.37+f.load*2.44+(f.stage===1?4.07:0))
 if(f.stage===0)return entice(ctx,f,dt,pressed,swap,splash)
 if(f.stage===1){
   if(pressed){
     f.stage=2;f.phase=0;f.tension=.362
     f.label=msg('reelStart')
     splash(f.p,.52);click(ctx.sound,true)
   }else if(f.phase>f.window)return 'baitLost'
   return
 }
 return fight(ctx,f,dt,held,pressDown)
}
