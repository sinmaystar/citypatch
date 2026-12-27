import {Vector3,MathUtils} from 'three'

const {atan2,hypot,cos,sin,max,abs,round}=Math
const {clamp}=MathUtils
const angle=(x,z)=>atan2(x,-z)
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const vector=(x,y,z)=>new Vector3(x,y,z)

// Test the view of a face, not a full-height rectangle. Seated diners,
// people behind the pair and the crowd on another floor should not
// invalidate an otherwise usable photograph.
function faceBlocked(eye,subject,people){
 if(!people)return false
 const x=subject.x-eye.x,z=subject.z-eye.z,D=x*x+z*z
 if(D<.34)return false
 const y=subject.y+1.617*subject.height-eye.y
 for(const w of people){
    if(!w.visible||w.group&&w.group===subject.group||w.cast===false||w.occupancy<=.001)continue
    const dx=w.x-eye.x,dz=w.z-eye.z,u=(dx*x+dz*z)/D
    if(u<=0||u>=.982||dx*dx+dz*dz<.067)continue
    const h=w.height||1
    const top=w.y+(w.seatHeight!=null?w.seatHeight+.862*h:1.774*h)
    const target=eye.y+u*y
    if(target>top+.057||target<w.y)continue
    const r=(target>top-.226?.103:.219)*(w.width||1)+.048*u
    if((dx-x*u)**2+(dz-z*u)**2<r*r)return true
 }
 return false
}
export function portraits(ctx,art,recorded,viewfinder){
 const {t}=ctx
 const rigs=new Map((art.rigs??[]).map(rig=>[rig.id,rig]))
 const spots=(ctx.config.portraits??[]).map(row=>{
   const rig=rigs.get(row.id)
   if(!rig)throw Error(t('rigMissing',{id:row.id}))
   const {x,y,z,yaw}=rig
   return {...row,rig,x,y,z,yaw,from:vector(...row.from),back:vector(...row.back)}
 })
 let invited,request,result,until=0
 const eye=vector(),ray=vector(),point=vector()
 function context(s){
   const player=ctx.player
   return s.rig.subjects[0]?.visible&&distance(player,s)<2.83&&abs(player.y-s.y)<1.389
 }
 function talk(){
   if(request){
     const s=request
     if(context(s))return {text:t('endPortrait'),fn:()=>{
       ctx.notify(t('saidGoodbye',{name:s.name}))
       request=null
       invited=null
     }}
     return
   }
   const s=spots.find(context)
   if(!s)return
   const confirm=invited===s
   const text=t(confirm?'acceptPortrait':recorded(s.id)?'retakePortrait':'greetPortrait',{name:s.name})
   return {text,fn:()=>{
     if(!context(s))return
     ctx.sound('select')
     if(confirm){
       invited=null
       request=s
       result=null
       ctx.notify(t('posePortrait',{name:s.name,feature:s.feature}))
       s.rig.gesture(1,2.1)
     }else{
       invited=s
       s.rig.gesture(0,3.15)
       ctx.notify(t('portraitDialogue',{name:s.name,dialogue:s.ask}))
     }
   }}
 }
 function update(){
   const player=ctx.player
   const unavailable=!ctx.focus.owns&&(!ctx.available||ctx.focus.platform)
   if(unavailable||player.down||player.swimming||
      request&&(distance(player,request)>39||abs(player.y-request.y)>8))invited=request=null
   if(invited&&!context(invited))invited=null
   arrange()
 }
 function arrange(){
   for(const s of spots){
     const posing=s===request
     s.rig.arrange({posing,awake:s===invited||posing||s===result&&ctx.time<until})
   }
 }
 function reset(){
   invited=request=result=null
   until=0
   arrange()
 }
 function destination(s){
   const {x,y,z}=s.from
   return {name:t('pairNames',{first:s.name,second:s.friend}),x,y,z,yaw:atan2(s.x-x,z-s.z),pitch:.039,raw:true}
 }
 function composition(s,camera){
    const fix=caption=>({ok:false,score:0,caption})
    if(!s)return null
    const player=ctx.player
    const range=distance(player,s)
    if(range<2.17)return fix(t('backForBoth'))
    if(range>11.7)return fix(t('closerForBoth'))
    let x=0,y=0,h=0
    for(const p of s.rig.subjects){
       const body=p.height*1.766
       const crown=point.set(p.x,p.y+body+.047,p.z).project(camera)
       if(crown.z>=1||crown.z<0||abs(crown.x)>.876){
          const delta=angle(s.x-player.x,s.z-player.z)-player.yaw
          return fix(t(sin(delta)>0?'turnRight':'turnLeft'))
       }
       const a=crown.y
       x+=crown.x*.5
       const b=point.set(p.x,p.y-.04,p.z).project(camera).y
       if(a-b>1.681)return fix(t(viewfinder.zoom?'leaveRoom':'backForFull'))
       if(a>.932)return fix(t('raiseCamera'))
       if(b<-.932)return fix(t('lowerCamera'))
       y+=.25*(a+b);h+=.5*(a-b)
       const people=art.bystanders?.(p.x,p.z,range+1)
       if(faceBlocked(camera.position,p,people))return fix(t('faceObstructed'))
       ray.set(p.x,p.y+body*.88,p.z).sub(camera.position)
       const length=ray.length()
       if(ctx.physics.trace(camera.position,ray.normalize(),length)<length-.227)return fix(t('viewObstructed'))
    }
    if(h<.335)return fix(t('portraitTooSmall'))
    if(abs(x)>.691)return fix(t(x>0?'aimRight':'aimLeft'))
    const landmark=point.copy(s.back).project(camera)
    if(landmark.z>=1||landmark.z<0||abs(landmark.x)>.865||landmark.y>.91||landmark.y<-.84){
      if(viewfinder.zoom)return fix(t('zoomOutForFeature',{feature:s.feature}))
      if(landmark.y>.91&&abs(landmark.x)<.8)return fix(t('tiltForFeature',{feature:s.feature}))
      return fix(t('footprintsForFeature',{feature:s.feature}))
    }
    const toward=(camera.position.x-s.x)*sin(s.yaw)-(camera.position.z-s.z)*cos(s.yaw)
    if(toward<range*.58)return fix(t('faceSubjects'))
    const d=distance(player,s.from)
    const score=clamp(round(100-1.75*d-14*abs(h-.651)-9*abs(y)-11*abs(abs(x)-.273)),61,100)
    return {ok:true,score,caption:t('portraitReady',{feature:s.feature})}
 }
 function expose(camera){
   if(!request)return
   const s=request,grade=composition(s,camera)
   if(!grade.ok)return grade
   const pay=recorded(s.id)?0:105
   const {score}=grade
   s.rig.gesture(0,2.45)
   result=s;until=ctx.time+3.47;request=invited=null
   arrange()
   return {ok:true,id:s.id,score,pay,caption:t(pay?'portraitReward':'portraitRecorded',{name:s.name,thanks:s.thanks,score,pay})}
 }
 function frame(c,w,h,camera){
    const player=ctx.player,active=ctx.focus.owns
    const m=w/2,b=h/2,blue='#87e1d0',light='#fff6dc',warm='#ffd18e'
    const text=(str,x,y,size,col=light)=>{
       c.font='600 '+size+'px "Avenir Next","PingFang SC",sans-serif'
       c.textAlign='center';c.textBaseline='middle'
       const width=Math.min(w-16,c.measureText(str).width+25)
       c.fillStyle='#092030dc'
       c.beginPath();c.roundRect(x-width*.5,y-15,width,30,6);c.fill()
       c.fillStyle=col;c.fillText(str,x,y+.6,w-36)
    }
    const mark=(place,dy)=>{
       point.set(place.x,place.y+dy,place.z).project(camera)
       return point.z>0&&point.z<1&&abs(point.x)<.91&&abs(point.y)<.788
    }
    c.save()
    if(!request){
       if(!active&&!invited)for(const s of spots){
          if(!s.rig.subjects[0].visible||distance(s,player)>19||distance(s,player)<2.77||
             recorded(s.id)||!mark(s,2.173))continue
          const x=m*(1+point.x),y=b*(1-point.y)
          ray.set(s.x,s.y+1.59,s.z).sub(camera.position)
          const d=ray.length()
          if(ctx.physics.trace(camera.position,ray.normalize(),d)<d-.251)continue
          // A small viewfinder shape above the people. No quest text
          // until the player chooses to approach the pair.
          c.fillStyle='#061e29ce';c.beginPath();c.arc(x,y,13,0,2*Math.PI);c.fill()
          c.strokeStyle=warm;c.lineWidth=1.53
          c.beginPath();c.roundRect(x-8,y-5,16,11,2);c.stroke()
          c.beginPath();c.arc(x,y,3.17,0,2*Math.PI);c.stroke()
          c.fillStyle=warm;c.fillRect(x-5,y-7,5,2)
       }
       c.restore();return
    }
    const s=request
    const d=distance(player,s.from),phone=ctx.touch&&w<h
    if(!active||viewfinder.shutter<=0){
       const dy=phone?171:active?102:w<890?159:77
       if(active){
         const shutter=composition(s,camera)
         text(shutter.ok?t(ctx.touch?'shootPortraitTouch':'shootPortraitKeyboard',{caption:shutter.caption}):shutter.caption,m,dy,14,shutter.ok?blue:warm)
         if(shutter.ok){
            c.strokeStyle=blue;c.lineWidth=2
            for(const p of s.rig.subjects){
               eye.set(p.x,p.y+p.height*1.591,p.z).project(camera)
               const radius=clamp(63/distance(player,p),10,24)
               const x=m*(1+eye.x),y=b*(1-eye.y)
               c.beginPath()
               for(const side of [-1,1])for(const k of [-1,1]){
                  c.moveTo(x+side*(radius-5),y+k*radius)
                  c.lineTo(x+side*radius,y+k*radius)
                  c.lineTo(x+side*radius,y+k*(radius-5))
               }
               c.stroke()
            }
         }
       }else{
         text(t(ctx.touch?'portraitAimTouch':'portraitAimKeyboard',{feature:s.feature}),m,dy,14,blue)
       }
       if(d>1.23&&(!active||d>2.68)&&mark(s.from,.109)){
         const x=m*(1+point.x),y=b*(1-point.y)
         c.strokeStyle=warm;c.lineWidth=2.15
         c.beginPath();c.ellipse(x,y,20,7,0,0,Math.PI*2);c.stroke()
         for(const k of [-1,1]){
            c.fillStyle=warm;c.beginPath();c.ellipse(x+5*k,y,2.84,4.43,k*.17,0,Math.PI*2);c.fill()
         }
         text(t('metres',{distance:t.number(d,{minimumFractionDigits:1,maximumFractionDigits:1})}),x,y-27,13,warm)
       }else if(d>1.622&&!active){
         const delta=angle(s.from.x-player.x,s.from.z-player.z)-player.yaw
         text(t(cos(delta)<-.63?'footprintsBehind':sin(delta)>0?'footprintsRight':'footprintsLeft',{distance:t.number(d,{minimumFractionDigits:1,maximumFractionDigits:1})}),m,dy+34,13,warm)
       }
    }
    c.restore()
 }
 return {
   spots,talk,update,reset,frame,expose,destination,
   get request(){
     if(!request)return
     const {x,y,z,from}=request
     return {x,y,z,from:{x:from.x,y:from.y,z:from.z}}
   }
 }
}
