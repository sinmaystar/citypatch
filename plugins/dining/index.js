// The diner is an on-location seat, sharing an actual table and world
// transform with the promenade. Payment is committed when the dish arrives.
// Leaving the table during service always cancels the unfilled order.
import * as T from 'three'
import {tasting} from './supper.js'
import {course,tea,cutlery,joinery} from './kitchen.js'
import {aroma} from '../../src/models/structures/cook.js'
import {CityKit,random} from '../../src/models/structures/kit.js'
const {sin,cos,PI,abs,max,min,atan2,exp}=Math
const clamp=x=>min(1,max(0,x)),ease=t=>t*t*(3-2*t)
const menu=[
 {id:'chicken',price:6,hp:24},
 {id:'laksa',price:8,hp:32},
 {id:'crab',price:16,hp:64}
]
function sound(a,kind){
 const contact=(pitch,duration,strength,delay)=>a.pulse('sine',pitch,pitch*.991,duration,strength,delay)
 if(kind===0){
   a.pulse('noise',694,113,.191,.074)
   contact(387,.088,.02,.023)
 }else if(kind===1){
   a.pulse('noise',2470,646,.143,.069)
   contact(1530,.216,.017,.007);contact(2564,.105,.011,.009)
   contact(1778,.117,.012,.101);contact(328,.082,.018,.014)
 }else{
   a.pulse('noise',3784,533,.054,.029)
   contact(1988,.168,.019,.034);contact(2948,.077,.003,.041)
 }
}
function caption(phase,touch,t){
 if(phase==='served')return t(touch?'servedTouch':'served')
 if(phase==='finished')return t(touch?'finishedTouch':'finished')
 if(phase==='menu')return t(touch?'chooseTouch':'choose')
 return t(phase)
}
function ledger(root,{t,city,touch}){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=768;canvas.height=984
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mat=new T.MeshBasicMaterial({map,toneMapped:false})
 const panel=new T.Group()
 const face=new T.Mesh(new T.PlaneGeometry(.278,.355),mat)
 panel.add(face)
 const k=new CityKit()
 k.box(0x60442f,0,0,-.009,.294,.369,.012)
 k.box(0x8e6440,0,-.172,-.043,.304,.019,.098)
 k.box(0xb48a49,0,-.164,.003,.304,.006,.008)
 k.put(panel,'Standing wooden menu',true)
 panel.position.set(.173,.925,-.243);panel.rotation.set(-.184,-.237,0,'YXZ')
 root.add(panel)
 const ink='#162e2b',red='#933b2b',paper='#eee5cc',gold='#b58c4c',light='#ffefcd'
 const font='-apple-system,"PingFang SC","Noto Sans SC",Arial,sans-serif'
 function put(text,x,y,size,tone,align='left',family=font,weight=600,limit=636){
    c.font=weight+' '+size+'px '+family
    c.textAlign=align;c.fillStyle=tone
    c.fillText(text,x,y,limit)
 }
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 return state=>{
   const {index,table,phase}=state
   const rand=random(52)
   rect(0,0,768,984,paper)
   for(let i=0;i<4703;i++)rect(rand()*768,rand()*984,3,1,'rgba(107,82,44,.095)')
   c.lineWidth=4;c.strokeStyle=gold;c.strokeRect(19,19,730,946)
   rect(36,36,696,172,ink)
   put(table.venue||t(table.type?'clarke':'boat'),384,111,57,light,'center','Georgia,serif',700)
   put(city.name,384,171,32,'#d6bd85','center')
   put(t('menu'),64,281,46,red)
   put(t('freeTea'),696,279,34,ink,'right')
   for(let i=0;i<menu.length;i++){
      const dish=menu[i],y=313+i*162,on=i===index
      if(on)rect(48,y,672,148,'#244f46')
      else rect(67,y+149,634,2,'#ceb997')
      put(t('dish.'+dish.id),74,y+68,54,on?light:ink,'left',font,600,428)
      put(t('side.'+dish.id),76,y+119,26,on?'#e5c587':'#755b3e')
      put(t('price',{count:dish.price}),690,y+62,42,on?light:ink,'right')
      put(t('healing',{hp:dish.hp}),688,y+112,33,on?'#e6cb97':red,'right')
   }
   put(caption(phase,touch,t),384,866,41,red,'center')
   put(t(touch?'seatTouch':'seatKeys'),384,925,28,ink,'center')
   map.needsUpdate=true
 }
}
function createPlace(ctx,setting){
 const root=new T.Group();root.name='Quayside table • first person'
 const table=[setting(0),setting(1)],grain=joinery(true)
 for(const t of table){
   t.rotation.y=PI*.5;t.receiveShadow=true;t.material=grain
   root.add(t)
 }
 const snack=tea()
 snack.position.set(-.264,.736,-.234)
 root.add(snack)
 const card=ledger(root,ctx)
 const tray=new T.Group()
 const timber=new CityKit()
 timber.box(0x5a3926,0,-.011,0,.476,.018,.431)
 timber.box(0x976848,0,-.002,0,.464,.004,.422)
 for(const s of [-1,1]){
    timber.box(0x77503a,.232*s,.004,0,.011,.017,.431)
    timber.box(0x936949,0,.004,.209*s,.476,.017,.011)
 }
 for(let j=-7;j<=7;j++)timber.box(j%3===0?0x966747:0x9e7150,j*.0297,.0003,0,.0292,.0004,.411)
 timber.put(tray,'Teak serving board',false,joinery(false))
 const fork=cutlery();fork.position.set(.132,.001,.029);tray.add(fork)
 const eat=tasting(tray,fork),steam=aroma(tray)
 eat(0,0)
 const meals=[]
 root.add(tray);root.visible=false
 ctx.stage.add(root)
 function dine(i){
   if(!meals[i]){
     const q=meals[i]=course(i)
     q.root.position.set(-.061,.001,.037)
     tray.add(q.root)
   }
   for(const page of meals)if(page)page.root.visible=page===meals[i]
   return meals[i]
 }
 return {root,card,tray,table,dine,eat,steam}
}
const reachHeight=1.119
const directions=['north','northeast','east','southeast','south','southwest','west','northwest']
function nearbyStaff(ctx,venue,asked){
 const {t}=ctx
 const p=ctx.player
 let person,nearest=2.624**2
 for(const a of venue.staff()){
   const x=p.x-a.x,z=p.z-a.z,d=x*x+z*z
   if(d>=nearest||x*sin(a.yaw)-z*cos(a.yaw)<.402)continue
   person=a;nearest=d
 }
 if(!person)return
 const recommend=!asked.has(person.id)
 return {text:t(recommend?'askDish':'askSeat'),fn(){
   if(recommend){
      asked.add(person.id)
      const dish=menu[person.face]??menu[0]
      ctx.notify(ctx.balance<menu[0].price?t('suggestTea'):t('suggest.'+dish.id,{count:dish.price}))
      return
   }
   asked.delete(person.id)
   let d=Infinity,spot
   for(const b of venue.tables){
      if(!b.type||b.busy||b.venue)continue
      const r=(p.x-b.x)**2+(p.z-b.z)**2
      if(r<d){spot=b;d=r}
   }
   if(!spot)return ctx.notify(t('suggestWalk'))
   const bearing=atan2(spot.x-p.x,p.z-spot.z)
   const way=directions[(Math.round(bearing*4/PI)+8)%8]
   ctx.notify(t('suggestDirection',{direction:t('dir.'+way),metres:Math.round(Math.sqrt(d))}))
 }}
}
function seatPosition(q,side){
 const a=q.yaw-side*PI*.5
 return {x:q.x-sin(a)*.721,y:q.y,z:q.z+cos(a)*.721,a}
}
export function create(ctx){
 const {t}=ctx
 const venue=ctx.layers['river-tables']
 const asked=new Set()
 let guest=null,room=null
 const setPose=(v,side)=>{
   const q=v.table,s=seatPosition(q,side)
   v.side=side;v.a=s.a
   room.root.position.set(q.x,q.y,q.z);room.root.rotation.y=-s.a
   ctx.avatar.pose({position:{x:s.x,y:s.y,z:s.z},yaw:s.a,face:s.a,pitch:-.454,visible:false})
 }
 function enter({table,side}){
   if(venue.occupied().includes(table.id))return false
   if(!room)room=createPlace(ctx,venue.setting)
   const {x,y,z,yaw}=ctx.player
   const v=guest={table,phase:'menu',index:0,age:0,base:{x,y,z},prev:yaw,zoom:0,moved:false}
   venue.showFurnishing(table.id,false)
   ctx.avatar.settle()
   ctx.avatar.pose({shake:0})
   room.root.visible=true;room.tray.visible=false
   room.table.forEach((t,i)=>{t.visible=table.type===i})
   setPose(v,side)
   room.card(v)
   sound(ctx.sound,0)
   ctx.notify(t('welcome'))
 }
 function near(){
   if(guest)return {text:t(guest.phase==='serving'?'cancelAndLeave':'leave'),fn:()=>ctx.focus.end()}
   if(!ctx.available)return
   const p=ctx.player
   const occupied=new Set(venue.occupied())
   let candidate,side,best=2.671,closestTable=Infinity,floor
   for(const q of venue.tables){
      const distance=(p.x-q.x)**2+(p.z-q.z)**2
      if(distance<closestTable){closestTable=distance;floor=q.y}
      if(distance>5.17||abs(p.y-q.y)>reachHeight||occupied.has(q.id))continue
      for(const next of [-1,1]){
         const s=seatPosition(q,next)
         const d=(s.x-p.x)**2+(s.z-p.z)**2
         if(d>=best||ctx.terrain.inside(s.x,s.z))continue
         candidate=q;side=next;best=d
      }
   }
   if(candidate)return {text:t('sit'),fn:()=>ctx.focus.start({table:candidate,side})}
   if(abs(p.y-floor)<=reachHeight)return nearbyStaff(ctx,venue,asked)
 }
 function destinations(){
   for(const table of venue.tables){
      if(table.busy)continue
      for(const side of [-1,1]){
         const s=seatPosition(table,side)
         if(ctx.terrain.inside(s.x,s.z))continue
         // Stand in the aisle until the diner chooses to sit. The chair is solid.
         for(const step of [.83,1.14,.56]){
           const x=s.x-sin(s.a)*step,z=s.z+cos(s.a)*step
           if(ctx.terrain.inside(x,z)||!ctx.terrain.clear(x,z))continue
           return [{id:'plugin-dining-table',name:t('title'),label:t('sit'),x,y:s.y,z,raw:true,yaw:s.a,pitch:-.2}]
         }
      }
   }
   return []
 }
 function exit(){
   const v=guest
   guest=null
   venue.showFurnishing(v.table.id,true)
   room.root.visible=false;room.tray.visible=false
   ctx.avatar.pose({position:v.base,pitch:-.128,yaw:v.prev,face:v.prev})
   if(v.phase==='serving')ctx.notify(t('cancelled'))
 }
 function order(v){
   const d=menu[v.index]
   if(ctx.balance<d.price){ctx.notify(t('shortOnCoins'));return}
   v.meal=room.dine(v.index);room.eat(0,v.index)
   v.meal.meat.visible=v.meal.liquid.visible=true
   v.meal.meat.scale.setScalar(.01);v.meal.liquid.scale.setScalar(.01)
   v.phase='serving';v.age=0;v.hot=0
   v.focus=.85
   room.tray.position.set(.864,.881,.225);room.tray.rotation.y=-.086
   room.tray.visible=true;room.card(v);sound(ctx.sound,2)
 }
 function settle(v){
   const d=menu[v.index]
   if(!ctx.spend(d.price)){
     v.phase='menu';v.age=0;room.tray.visible=false
     room.card(v);ctx.notify(t('failedPayment'))
     return
   }
   v.phase='served';v.age=0;v.focus=.881
   const delta=max(0,min(d.hp,ctx.player.maxHp-ctx.player.hp))
   ctx.avatar.heal(delta)
   ctx.notify(t(delta?'paidAndHealed':'paid',{dish:t('dish.'+d.id),count:d.price,hp:Math.round(delta)}))
   room.card(v)
   sound(ctx.sound,1)
 }
 function update(dt,input){
   const v=guest
   v.age+=dt
   const tap=key=>input?.taps?.has(key)
   const select=tap('KeyJ')||tap('Mouse0')
   const mx=input?.mx||0
   const move=tap('KeyA')||mx<-.651&&!v.moved?-1:tap('KeyD')||tap('KeyF')||mx>.651&&!v.moved?1:0
   v.moved=abs(mx)>.441
   if(tap('Space')&&v.age>.21&&v.phase!=='serving'&&v.phase!=='taste'){
      const s=seatPosition(v.table,-v.side)
      if(!ctx.terrain.inside(s.x,s.z)){
         setPose(v,-v.side)
         ctx.avatar.pose({yaw:v.a+v.side*.856,pitch:-.093})
         v.focus=0;v.zoom=0
         sound(ctx.sound,0)
      }
   }
   if(v.phase==='menu'||v.phase==='finished'){
      if(move){
        v.index=(v.index+move+menu.length)%menu.length
        v.phase='menu';v.focus=.52
        room.card(v);sound(ctx.sound,2)
      }
      if(select&&v.age>.244){
        if(v.phase==='finished'){
          v.phase='menu';v.age=0
          room.tray.visible=false;room.card(v)
        }else order(v)
      }
   }else if(v.phase==='serving'){
      // Leave enough time to read the cancellation control and reach it.
      const t=ease(clamp(v.age/1.65))
      room.tray.position.set(-.017+.881*(1-t),.761+.119*(1-t),.083+.142*(1-t))
      room.tray.rotation.y=-.086*(1-t)
      if(t===1)settle(v)
   }else if(v.phase==='served'&&select&&v.age>.371){
      v.phase='taste';v.age=0;v.focus=3.031
      v.lift=v.scoop=false
      room.card(v)
   }else if(v.phase==='taste'){
      // Pull the camera back to the river as the table is cleared.
      room.eat(v.age,v.index)
      if(v.age>=.349&&!v.lift){v.lift=true;sound(ctx.sound,2)}
      if(v.age>=1.078&&!v.scoop){v.scoop=true;sound(ctx.sound,2)}
      const t=ease(clamp((v.age-2.529)/.657))
      room.tray.position.set(-.017+.821*t,.761+.089*t,.083+.136*t)
      if(t===1){
         room.tray.visible=false
         v.age=0;v.phase='finished';v.zoom=0
         room.card(v)
       }
   }
   if(room.tray.visible){v.hot+=dt;room.steam(v.hot,v.index)}
   if(v.focus>0){
      v.focus=max(0,v.focus-dt)
      const look=1-exp(-dt*5.82)
      const food=v.phase==='serving'||v.phase==='served'
      const bite=v.phase==='taste'
      const lift=bite?ease(clamp((v.age-1.124)/.664)):0
      const tilt=bite?ease(clamp((v.age-1.159)/.739)):0
      const turn=bite?ease(clamp((v.age-1.849)/.971)):0
      const aim=v.a+(food?-.081:bite?-.036+turn*v.side*1.19:.119)
      const {yaw,pitch}=ctx.player
      ctx.avatar.pose({
         yaw:yaw+atan2(sin(aim-yaw),cos(aim-yaw))*look,
         pitch:pitch+((food?-.674:bite?-.623+.503*tilt:-.452)-pitch)*look
      })
      v.zoom+=((food?1:bite?.671*(1-lift):0)-v.zoom)*look
   }
 }
 function eye(camera){
   const v=guest
   if(!v)return false
   const p=ctx.player
   const lean=.068*v.zoom
   camera.position.set(p.x+sin(v.a)*lean,p.y+1.232+.0038*sin(ctx.time*1.961),p.z-cos(v.a)*lean)
   const menuView=v.phase==='menu'?ease(clamp((.91-camera.aspect)/.445)):0
   camera.rotation.set(p.pitch,-p.yaw-.17*menuView,0,'YXZ')
   const look=abs(atan2(sin(p.yaw-v.a),cos(p.yaw-v.a)))
   camera.fov=55.31-13.6*v.zoom+13*ease(clamp((look-.517)*1.14))+6*menuView
   camera.near=.033;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
   return true
 }
 return {
   keys:t('keys'),directPointer:true,lockMenu:true,
   get destinations(){return destinations()},
   get buttons(){
     if(!guest)return {}
     const choosing=guest.phase==='menu'||guest.phase==='finished'
     return {KeyE:t(guest.phase==='serving'?'cancel':'leave'),Mouse0:guest.phase==='served'?t('eat'):choosing?t('order'):null,
       Space:choosing||guest.phase==='served'?t('swap'):null,KeyF:choosing?t('dishes'):null}
   },
   status(){
     if(!guest)return
     const dish=menu[guest.index]
     return [t('dish.'+dish.id),t('price',{count:dish.price}),caption(guest.phase,ctx.touch,t)].join(' · ')
   },
   near,enter,exit,update,eye,
   get state(){
     if(!guest)return {seated:false}
     const {phase,index,side}=guest
     return {seated:true,phase,index,side}
   }
 }
}
