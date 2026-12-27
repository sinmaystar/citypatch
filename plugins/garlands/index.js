import * as T from 'three'
import {garlandBench,cycle} from './malai-bench.js'
import {stallStock,flowerIds} from './malai-flower.js'
const {abs,min,max,hypot,PI}=Math
const patterns=[
 ['morning','22011022',60],
 ['sunset','10021212001',90],
 ['window','21100211200112',120],
 ['free','333333333333',0]]
const day=['#e83e57','#ffb537','#fff9df','#70706a']
const seq=i=>Array.from(patterns[i][1],Number)
function quiet(sound){
   sound.pulse('noise',1121,654,.073,.023,.016)
   sound.pulse('noise',2732,1810,.026,.029,.008)
}
function fresh(t,index=0){
   Object.assign(t,{age:0,index:2,row:[],goal:seq(index),design:index,swivel:null,done:false,won:0,correct:false,todo:null,savePending:false})
}
export function create(ctx){
 const {t}=ctx
 const site=ctx.layers['flower-stall']
 const {position:pos,origin,yaw}=site
 const saved=ctx.save.read()
 let book={completed:saved.completed??[],last:saved.last}
 let guest,root,stock,detail
 function distance(){
   const p=ctx.player
   return hypot(p.x-pos.x,p.z-pos.z,p.y-pos.y)
 }
 function prepare(d){
   if(!root){
     root=new T.Group();root.name='Campbell Lane • flowers'
     root.rotation.y=yaw;root.position.copy(origin)
     ctx.stage.add(root);stock=stallStock(root)
   }
   root.visible=true
   if(!detail&&d<16.24){
      detail=garlandBench(ctx.stage,root,stock.petals,site)
      detail.refresh(null,book.last)
   }
   if(detail)detail.bench.visible=d<16.61
 }
 function exit(){
   const s=guest
   guest=null
   detail.refresh(null,book.last)
   ctx.avatar.pose({position:s.base,face:s.yaw,yaw:s.yaw,pitch:s.pitch})
 }
 function enter(){
   prepare(0)
   const {x,y,z,yaw:oldYaw,pitch}=ctx.player
   guest={base:{x,y,z},yaw:oldYaw,pitch,time:0}
   fresh(guest)
   ctx.avatar.settle()
   ctx.avatar.pose({position:pos,yaw:-yaw,face:-yaw,pitch:-.704,visible:false,shake:0})
   detail.refresh(guest)
 }
 function near(){
   if(guest)return {text:t('leaveWork'),fn:()=>ctx.focus.end()}
   if(!ctx.available)return
   if(abs(ctx.player.y-pos.y)>.479)return
   if(distance()<2.282)return {text:t('start'),fn:()=>ctx.focus.start()}
 }
 function eye(camera){
   if(!guest)return false
   detail.camera(camera,guest)
   return true
 }
 function saveGarland(s){
   const first=s.correct&&!book.completed.includes(s.design)
   const coins=first?patterns[s.design][2]:0
   const next={completed:first?[...book.completed,s.design]:book.completed,last:s.row.slice()}
   const saved=coins?ctx.save.award(coins,next):ctx.save.write(next)
   s.savePending=!saved
   if(!saved)return
   book=next
   s.won=coins
   if(coins)ctx.sound('coin')
 }
 function complete(s){
   s.done=true;s.age=0
   s.correct=s.goal.every((q,i)=>q===3||q===s.row[i])
   saveGarland(s)
 }
 function idle(){
   const d=distance()
   if(d<65)prepare(d)
   else if(root)root.visible=false
 }
 function update(dt,input){
   const s=guest
   s.time+=dt;s.age+=dt
   const tap=key=>input?.taps?.has(key)
   const undo=tap('KeyK')||tap('Mouse2')||tap('Space')
   const place=tap('Mouse0')||tap('KeyJ')
   const color=(tap('KeyA')||tap('KeyQ')?-1:tap('KeyD')||tap('KeyF')?1:0)
   const design=tap('KeyR')
   if(s.swivel!=null){
       // The flower in the fingers stays the same until released.
       // Queue the next selection so a tap during recovery is not lost.
       if(color)s.todo=((s.todo??s.index)+3+color)%3
       if(place&&s.swivel>cycle*.43)s.again=true
       if(undo)s.undo=true
       if(design)s.next=true
       s.swivel+=dt
       if(s.swivel>=cycle){
          s.row.push(s.index)
          if(s.undo){s.undo=false;s.row.pop()}
          if(s.todo!=null)s.index=s.todo
          s.todo=null;s.swivel=null
          if(s.row.length===s.goal.length)complete(s)
          else if(s.again)s.swivel=0
          s.again=false
          if(s.next){s.next=false;fresh(s,(s.design+1)%patterns.length)}
          quiet(ctx.sound)
       }
   }else if(design){
       fresh(s,(s.design+1)%patterns.length)
       quiet(ctx.sound)
   }else if(undo&&s.row.length){
       s.done=false;s.age=0;s.index=s.row.pop();s.won=0;s.savePending=false;quiet(ctx.sound)
   }else if(place&&s.done&&(s.savePending||s.age>.186)){
       if(s.savePending)saveGarland(s)
       else fresh(s,s.design)
   }else if(!s.done){
       if(color){s.index=(s.index+3+color)%3;quiet(ctx.sound)}
       if(place)s.swivel=0
   }
   detail.refresh(s)
 }
 const patternTitle=s=>t('patternTitle',{pattern:t('pattern.'+patterns[s.design][0])})
 function progress(s,current,chosen){
   if(s.savePending)return t('saveFailed')
   if(s.done)return t(s.correct?(s.won?'prize':'complete'):'saved',{coins:s.won})
   return t('flowerProgress',{flower:t('flower.'+flowerIds[chosen]),current,total:s.goal.length})
 }
 function draw(c,w,h){
   const s=guest
   if(!s)return
   const phone=w<610,short=h<515
   const headerH=short?73:93
   const edge=phone?16:short?26:36
   const bar=c.createLinearGradient(0,0,0,headerH+84)
   bar.addColorStop(0,'rgba(15,19,17,.87)');bar.addColorStop(.61,'rgba(15,17,11,.61)');bar.addColorStop(1,'rgba(19,20,14,0)')
   c.save();c.fillStyle=bar;c.fillRect(0,0,w,headerH+86)
   c.textBaseline='middle';c.shadowColor='rgba(0,0,0,.58)';c.shadowBlur=4
   const text=(t,x,y,px=16,face='system-ui',color='#fff8e6',align='left',limit=w-edge*2)=>{
      c.fillStyle=color;c.font='540 '+px+'px '+face;c.textAlign=align;c.fillText(t,x,y,limit)
   }
   const dots=(q,u,y,r)=>{
      c.fillStyle=day[q]
      if(q===3){c.beginPath();c.arc(u,y,r,0,PI*2);c.strokeStyle='#cdbb94';c.lineWidth=1.29;c.stroke();return}
      c.shadowBlur=0;c.beginPath()
      for(let i=0;i<6;i++){const a=i*PI/3;c.moveTo(u,y);c.arc(u+Math.cos(a)*r*.534,y+Math.sin(a)*r*.534,r*.48,0,PI*2)}
      c.fill()
      c.beginPath();c.arc(u,y,r*.266,0,2*PI);c.fillStyle=q===1?'#a05618':'#d9ac72';c.fill()
   }
   const y=short?21:31
   text(patternTitle(s),edge,y,phone?17:20,'Georgia, serif','#fff8e6','left',w*.57-edge)
   const active=s.swivel!=null&&s.swivel>cycle*.3
   const chosen=s.todo??s.index
   text(progress(s,s.row.length+Number(active),chosen),w-edge,y,phone?14:16,'system-ui',s.done?'#f7db97':day[chosen],'right',w*.4-edge)
   const x=edge+8,step=min((w-2*edge-12)/s.goal.length,short?19:23),oy=y+(short?23:30)
   for(const [i,q] of s.goal.entries()){
      const u=x+i*step
      if(i===s.row.length){
         c.strokeStyle='#ffdf94';c.lineWidth=1.52
         c.beginPath();c.arc(u,oy,step*.463,0,PI*2);c.stroke()
      }
      dots(q,u,oy,step*.316)
      if(i<s.row.length)dots(s.row[i],u,oy+step*.922,step*.319)
   }
   if(!ctx.touch){
      const label=t(s.savePending?'saveRetryKeys':s.done?'doneKeys':'keys')
      const ramp=c.createLinearGradient(0,h-104,0,h);ramp.addColorStop(0,'rgba(12,16,14,0)');ramp.addColorStop(1,'rgba(12,16,14,.839)')
      c.fillStyle=ramp;c.fillRect(0,h-104,w,104)
      text(label,w/2,h-34,min(16,w/36),'system-ui','#fff2d6','center')
   }else if(!s.done){
      text(t('touchKeys'),edge,oy+step*1.87,phone?13:15)
   }
   c.restore()
 }
 return {directPointer:true,lockMenu:true,steer:false,
   get buttons(){if(!guest)return {};return {KeyE:t('leave'),Space:guest.row?.length?t('undo'):null,Mouse0:t(guest.savePending?'saveRetry':guest.done?'again':'add'),
     KeyF:guest.done?null:t('flower'),KeyR:t('pattern')}},
   status(){
     if(!guest)return
     const s=guest,pattern=patternTitle(s)
     const details=progress(s,s.row.length,s.index)
     if(s.done)return pattern+' · '+details
     const target=flowerIds[s.goal[s.row.length]]
     return [pattern,details,target?t('targetFlower',{flower:t('flower.'+target)}):t('anyFlower')].join(' · ')
   },
   get state(){
     if(!guest)return {working:false}
     const {done,won,correct,index,row,goal}=guest
     const {hand,stem,bench}=detail
     const {palm,joints}=hand
     const grip={
       visible:palm.visible,position:palm.position.toArray(),rotation:palm.quaternion.toArray(),
       joints:Object.fromEntries(Object.entries(joints).map(([name,p])=>[name,p.toArray()])),
       stem:stem.visible?stem.getWorldPosition(new T.Vector3()).toArray():null,
       worktop:bench.getWorldPosition(new T.Vector3()).y
     }
     return {working:true,done,won,correct,index,row:row.slice(),goal:goal.slice(),grip}
   },
   record:()=>({completed:book.completed.slice()}),
   near,enter,eye,idle,update,exit,draw}
}
