// Three work benches and a place to sit. Input ownership and transitions
// are shared with other seated activities. The craft actions happen at
// the actual counters in the room, using shop-local coordinates.
import {arrange,postcardPlacement} from './market-bench.js'
import {workshopHUD,legend,narrative} from './market-guide.js'
const {abs,min,max,PI,sin,cos,exp,hypot,round,atan2}=Math
const clamp=(x,lo=0,hi=1)=>min(hi,max(lo,x))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))
const lerp=(a,b,t)=>a+(b-a)*t
const track=(x,y,c,h)=>y+(x-y)*exp(-c*h)
function foley(a,action,q=0){
 const ping=(f,t,l,d=0)=>a.pulse('sine',f,f*.991,t,l,d)
 const rustle=(f,to,dur,volume,d=0)=>a.pulse('noise',f,to,dur,volume,d)
 if(action==='print'){
    rustle(621,133,.164,.126)
    ping(86,.141,.139)
    rustle(1191,326,.092,.062,.093)
 }else if(action==='ink'){
    rustle(1257,2035,.029,.028)
    ping(792+q*201,.041,.031)
 }else if(action==='paper'){
    rustle(2273,956,.126,.044)
    rustle(3017,1194,.046,.051,.11)
    ping(483,.059,.019,.13)
 }else if(action==='tin'){
    ping(1377+q*173,.112,.037)
    ping(2461,.231,.014,.02)
    rustle(962,279,.082,.046)
 }else if(action==='lever'){
    ping(443,.142,.041)
    rustle(754,323,.053,.051)
    rustle(1871,973,.032,.041,.063)
 }else if(action==='stream'){
    const F=716+658*q
    rustle(2487-q*531,481,.167,.046)
    a.pulse('sine',F*1.126,F,.068,.01,0)
    ping(F*.746,.046,.006,.046)
 }else if(action==='sip')rustle(1462,241,.338,.041)
}
const set=(v,stage)=>{v.stage=stage;v.age=0}
const next=(i,d=1)=>(i+d+3)%3
const direction=(input)=>input.taps?.has('KeyA')?-1:
 (input.taps?.has('KeyD')||input.taps?.has('KeyF'))?1:0
// Energy comes from the challenge, not from repeated purchases. Order
// variants each have their own high water mark and a single first bonus.
function saveResult(ctx,v){
 const best=v.book[v.id].slice()
 const previous=best[v.index]
 const coins=previous<82&&v.score>=82?32:0
 best[v.index]=max(v.score,previous)
 const cards=v.id==='press'?v.book.cards|1<<v.index:v.book.cards
 const next={...v.book,[v.id]:best,count:v.book.count+1,cards}
 const saved=coins?ctx.save.award(coins,next):ctx.save.write(next)
 v.savePending=!saved
 if(!saved)return
 Object.assign(v.book,next)
 v.best=best[v.index]
 v.album=cards
 v.prize=coins
 if(coins)ctx.sound('coin')
 else foley(ctx.sound,'tin',1)
}
function seal(ctx,v,score){
 v.score=clamp(round(score),0,100)
 saveResult(ctx,v)
 set(v,'done')
}
function prepare(v){
 Object.assign(v,{
   stage:'pick',age:0,meter:0,band:0,choice:0,tea:[-1,-1],index:v.index??0,
   fold:0,hand:0,insert:0,knot:0,score:null,prize:0,savePending:false,steam:0,lift:0,
   lens:0,up:0,offsetX:0,offsetZ:0,arrange:0,press:0,stamp:false,
   tap:0,source:0,flow:0,volume:0,water:0,ratio:0,spilled:0,
   top:0,drip:0,close:0,flash:0,seal:0,swirl:0,sound:0
 })
 v.order=[[0,2,1],[1,0,2],[2,1,0]][v.index]
 v.recipe=[.54,.62,.42][v.index]
 v.album=v.book.cards
 v.best=v.book[v.id]?.[v.index]||0
 v.band=v.choice=0
 if(v.id==='seat'){
    v.stage='linger';v.view=0;v.index=[0,1,2].find(i=>v.album&1<<i)??0
 }
}
function gift(ctx,v,dt,tap,dir){
 const n=v.tea[0]<0?0:v.tea[1]<0?1:2
 if(v.stage==='pick'){
    if(dir){
       v.index=next(v.index,dir);prepare(v);foley(ctx.sound,'paper')
    }else if(tap){set(v,'choose');foley(ctx.sound,'tin')}
 }else if(v.stage==='choose'){
    if(dir){v.choice=next(v.choice,dir);foley(ctx.sound,'tin',v.choice)}
    else if(tap){
       v.tea[n]=v.choice;v.insert=0
       set(v,'pack');foley(ctx.sound,'paper')
    }
 }else if(v.stage==='pack'){
    v.insert=smooth(v.age/.527)
    if(v.insert>=1){
       foley(ctx.sound,'tin',v.choice)
       v.choice=next(v.choice)
       set(v,n===1?'choose':'trim')
    }
 }else if(v.stage==='trim'){
    if(dir){v.band=next(v.band,dir);foley(ctx.sound,'paper')}
    else if(tap){foley(ctx.sound,'paper');set(v,'wrap')}
 }else if(v.stage==='wrap'){
    v.fold=smooth(v.age/.527)
    v.seal=smooth((v.age-.474)/.425)
    v.knot=smooth((v.age-.841)/.296)
    v.hand=smooth((v.age-1.101)/.534)
    if(!v.tap&&v.age>.47){v.tap=1;foley(ctx.sound,'tin',v.band)}
    if(v.tap===1&&v.age>.799){v.tap=2;foley(ctx.sound,'paper')}
    if(v.age>1.67){
       const correct=v.tea.reduce((a,b,i)=>a+Number(b===v.order[i]),0)
       const credit=correct===2?70:v.tea.every(i=>v.order.indexOf(i)<2)&&v.tea[0]!==v.tea[1]?49:35*correct
       seal(ctx,v,credit+(v.band===v.order[2]?30:0))
    }
 }
}
function print(ctx,v,dt,tap,dir){
 if(v.stage==='pick'){
    if(dir){
       v.index=next(v.index,dir);prepare(v);foley(ctx.sound,'paper')
    }else if(tap){
       foley(ctx.sound,'lever')
       set(v,'slide')
    }
 }else if(v.stage==='slide'||v.stage==='roll'){
    const first=v.stage==='slide'
    const current=first?'offsetX':'offsetZ'
    const x=first?-cos(v.age*(2.467+.213*v.index)):cos(v.age*(2.024+.163*v.index))
    v[current]=v.meter=x
    if(tap&&v.age>.167){
       if(first){foley(ctx.sound,'paper');set(v,'roll')}
       else {foley(ctx.sound,'lever');set(v,'stamp')}
    }
 }else if(v.stage==='stamp'){
    // Bring the inked face into contact with the paper before exposing
    // the impression. The platen then rebounds and the card slides out.
    v.press=smooth(v.age/.402)*(1-smooth((v.age-.647)/.496))
    if(!v.stamp&&v.press>.992){foley(ctx.sound,'print');v.stamp=true}
    v.lift=smooth((v.age-.987)/.496)
    if(v.age>1.51)seal(ctx,v,102-52*hypot(v.offsetX,v.offsetZ))
 }
}
function brew(ctx,v,dt,tap,dir){
 if(v.stage==='pick'&&dir){
    v.index=next(v.index,dir);prepare(v);foley(ctx.sound,'ink',v.index)
 }
 if(v.stage==='brew'||v.stage==='mix'){
    const stop=(tap&&v.age>.105)||v.volume>=1
    if(stop){foley(ctx.sound,'lever');set(v,v.stage==='brew'?'settle':'serve')}
 }else if((v.stage==='pick'||v.stage==='second')&&tap){
    v.source=v.stage==='second'?1:0
    set(v,v.source?'mix':'brew');foley(ctx.sound,'lever')
 }
 const pouring=v.stage==='brew'||v.stage==='mix'
 const action=pouring?1:0
 v.tap=track(v.tap,action,pouring?17:24,dt)
 v.flow=track(v.flow,v.tap,27,dt)
 const rate=v.source?.268:.324
 const q=rate*dt*v.flow
 if(q>.000018){
    v.volume=min(1,v.volume+q)
    if(!v.source)v.water=v.volume
    v.sound-=dt
    if(v.sound<=0){
       v.sound=.078
       foley(ctx.sound,'stream',v.volume)
    }
 }
 v.swirl=track(v.swirl,v.flow,4.94,dt)
 v.steam=track(v.steam,min(1,3*v.volume),5,dt)
 if(v.stage==='settle'&&v.age>.41){
    v.ratio=v.volume;foley(ctx.sound,'ink')
    set(v,'second')
 }
 if(v.stage==='serve'){
    v.close=smooth((v.age-1.044)/.446)
    v.hand=smooth((v.age-.342)/.962)
    if(!v.seal&&v.age>1.458){v.seal=1;foley(ctx.sound,'lever')}
    if(v.age>1.66){
       if(v.volume>.581)ctx.avatar.heal(9)
       seal(ctx,v,103-263*abs(v.ratio-v.recipe)-248*abs(v.volume-.914))
    }
 }
 v.meter=v.volume
}
function relax(ctx,v,dt,tap,dir){
 const cards=[0,1,2].filter(i=>v.album&1<<i)
 if(dir&&v.stage==='linger'){
    if(cards.length){
       v.index=cards[(cards.indexOf(v.index)+dir+cards.length)%cards.length]
       const card=postcardPlacement,dx=card.x-.648
       ctx.avatar.pose({
          yaw:v.originAngle+atan2(dx,-card.z),
          pitch:atan2(card.tableHeight+card.y-1.218,hypot(dx,card.z))
       })
    }else{
       v.view=next(v.view,dir)
       ctx.avatar.pose({yaw:v.originAngle+[-PI/2-.626,-1.748,-2.496][v.view],pitch:-.128})
    }
    foley(ctx.sound,'paper')
 }
 if(tap&&v.stage==='linger'){set(v,'sip');foley(ctx.sound,'tin')}
 if(v.stage==='sip'){
    v.up=smooth(v.age/.749)*(1-smooth((v.age-1.416)/.739))
    if(v.up>.992&&!v.tap){foley(ctx.sound,'sip');v.tap=1}
    if(v.age>2.174){v.tap=0;set(v,'linger')}
 }
 v.viewYaw=track(v.viewYaw,ctx.player.yaw,9.2,dt)
 v.viewPitch=track(v.viewPitch,clamp(ctx.player.pitch,-1.118,.767),9.2,dt)
}
const functions={gift,press:print,bar:brew,seat:relax}
export function create(ctx){
 const {t}=ctx
 const site=ctx.layers['pagoda-workshop']
 const {frame:M,stations:service,table}=site
 const destinations=ctx.sites.map(entry=>({...entry,site:entry.id,id:'plugin-print-shop-'+entry.id}))
 const seat=service.find(station=>station.id==='seat')
 if(seat){
    const [x,y,z]=M(seat.x,0,seat.z)
    destinations.push({x,y,z,raw:true,yaw:seat.yaw+M.angle,pitch:-.19,
       id:'plugin-print-shop-tea-seat',name:t('teaSeat'),label:t('entrance',{station:seat.sign})})
 }
 const data=ctx.save.read()
 const book={bar:[0,0,0],gift:[0,0,0],press:[0,0,0],cards:0,count:0,...data}
 let active=null,props
 function display(v){
   const p=ctx.player
   const close=hypot(p.x-M.x,p.z-M.z,p.y-4)<34
   if(close&&!props){
      const finishes=site.finishes()
      if(finishes)props=arrange(ctx.stage,site,finishes)
   }
   props?.(v,close)
 }
 function enter(station){
   const {x,y,z,yaw,pitch}=ctx.player
   const v=active={
      site:station,id:station.id,saved:{x,y,z},base:[yaw,pitch],time:0,age:0,dolly:0,book,
      index:station.id==='seat'?0:max(0,book[station.id].findIndex(i=>i<82)),buttons:{},
      viewYaw:station.yaw+M.angle+(station.id==='seat'?.626:0),viewPitch:-.144,originAngle:M.angle
   }
   prepare(v)
   legend(v,t)
   ctx.avatar.settle()
   const [X,Y,Z]=station.id==='seat'?M(table[0]+.663,-.032,table[1]):M(station.x,.004,station.z)
   ctx.avatar.pose({position:{x:X,y:Y,z:Z},yaw:v.viewYaw,face:v.viewYaw,pitch:v.viewPitch,shake:0,visible:false})
   foley(ctx.sound,station.id==='bar'?'ink':'paper')
   display(v)
 }
 function exit(){
   const v=active
   active=null
   ctx.avatar.pose({position:v.saved,face:v.base[0],yaw:v.base[0],pitch:v.base[1]})
   display(null)
 }
 function near(){
   if(active)return {text:t(active.id==='seat'?'leaveSeat':'stop'),fn:()=>ctx.focus.end()}
   if(!ctx.available)return
   const p=ctx.player
   if(abs(p.x-M.x)>27||abs(p.z-M.z)>26||abs(p.y-M.y)>.686)return
   const [x,z]=M.at(p.x,p.z)
   for(const s of service){
      if(s.counter){
         if(z>s.counter-.458||z<2.036||x<.18||x>20.3)continue
      }else if(x< -3.439||x>.014||z>6.217)continue
      if(hypot(s.x-x,s.z-z)<(s.counter?1.421:1.673))return {text:t('entrance',{station:s.sign}),fn:()=>ctx.focus.start(s)}
   }
 }
 function update(dt,input){
   const v=active
   v.time+=dt;v.age+=dt
   v.flash=max(0,v.flash-dt)
   const act=input?.taps,dir=input?direction(input):0
   const tap=!!(act?.has('Space')||act?.has('Mouse0')||act?.has('KeyJ'))
   if(v.time>.114&&dt>0){
      if(v.stage==='done'&&v.savePending&&tap){
         saveResult(ctx,v)
      }else if(v.id!=='seat'&&(act?.has('KeyR')||v.stage==='done'&&tap)){
         if(v.stage==='done'&&v.score>=82&&tap)v.index=next(v.index)
         prepare(v);foley(ctx.sound,'paper')
      }else if(v.stage!=='done'){
         functions[v.id](ctx,v,dt,tap,dir)
      }
   }
   legend(v,t)
   display(v)
 }
 function eye(camera){
   const v=active
   if(!v)return false
   const wide=smooth((camera.aspect-.435)/.81)
   const a=v.time
   if(v.id==='seat'){
      const {viewYaw:y,viewPitch:b}=v
      const x=table[0]+.648+.018*cos(a*.671)
      const z=table[1]+.015*sin(a*.609)
      camera.position.set(...M(x,1.218+.0024*sin(a*2.111),z))
      camera.rotation.set(b,-y,0,'YXZ')
      camera.fov=72-13*wide;camera.near=.027
   }else{
      const {site:s}=v
      const x=s.x,z=s.counter
      const bar=v.id==='bar',gift=v.id==='gift'
      const open=smooth(v.time/.708)
      const end=bar?v.hand:gift?v.hand:v.lift
      const zoom=.093*(1-open)
      const dx=bar?.141-.179*end:gift?-.108+.113*end:.084-.053*end
      const h=bar?.321+.062*end:gift?.473-.022*end:.558-.033*end
      const advance=bar?.739-.127*end:gift?.531-.096*end:.419+.018*end
      const distance=(1.338-.337*wide)*(1-.046*end)
      const focus=bar?.192-.096*end:gift?.147-.036*end:.108-.033*end
      const offset=bar?-.132-.211*end:gift?-.041-.069*end:-.069-.125*end
      camera.position.set(...M(x+dx*distance,s.top+h*distance+zoom,z+offset-advance*distance-zoom))
      camera.lookAt(...M(x,focus+s.top,z+offset))
      camera.fov=(bar?42.5:gift?47.4:49.5)+(1-wide)*18.23+zoom*60
      camera.near=.015
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 return {
   destinations,directPointer:true,lockMenu:true,steer:false,
   get buttons(){return active?.buttons??{}},
   record:()=>({bar:book.bar.slice(),gift:book.gift.slice(),press:book.press.slice(),cards:book.cards,count:book.count}),
   near,enter,exit,eye,update,idle(){display(null)},
   draw(c,w,h){if(active)workshopHUD(c,w,h,active,ctx.touch,t)},
   status(){
     if(!active)return
     const [title,detail,side]=narrative(active,ctx.touch,t)
     const moving=active.id==='bar'&&['brew','mix','settle','serve'].includes(active.stage)
     return [title,detail,moving?'':side].filter(Boolean).join(' · ')
   },
   get state(){
     if(!active)return {working:false}
     const {id,stage,index,choice,band,volume,score,prize,best,album,tea}=active
     return {working:true,id,stage,index,choice,band,volume,score,prize,best,album,tea:tea.slice()}
   }
 }
}
