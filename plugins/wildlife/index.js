import {t as msg} from './messages.js'
import * as T from 'three'
import {trackRenderer} from './tracks.js'
import {wildlifeHUD} from './overlay.js'
import {makeAnimal,strideRate} from './model.js'
const {sin,cos,hypot,abs,min,max,PI}=Math
const {damp,smoothstep,clamp}=T.MathUtils
const subjects=[msg('maleSambar'),msg('femaleSambar'),msg('wildBoar')].map((name,index)=>({id:'wild'+index,name}))
const count=mask=>!!(mask&1)+!!(mask&2)+!!(mask&4)
const xyz=({x,y,z})=>({x,y,z})
const inside=(zone,x,z)=>'radius' in zone?(x-zone.x)**2+(z-zone.z)**2<zone.radius**2:
  x>=zone.west&&x<=zone.east&&z>=zone.north&&z<=zone.south
const axis=(x,z)=>Math.atan2(x,-z)
const turn=(x,y)=>Math.atan2(sin(y-x),cos(y-x))
const random=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
const point=new T.Vector3(),ray=new T.Ray(),sphere=new T.Sphere(),toward=new T.Vector3()
function progress(saved){
 const mask=key=>Number.isInteger(saved[key])&&saved[key]>=0&&saved[key]<=7?saved[key]:0
 const score=key=>Number.isFinite(saved[key])&&saved[key]>=0?saved[key]:0
 return {photo:mask('photo'),tag:mask('tag'),trail:mask('trail'),best:score('best'),far:score('far'),bonus:mask('bonus')}
}
function animal(style,n){
 const model=makeAnimal(style),pig=style===2
 model.root.name=subjects[style].id
 model.root.visible=false
 const scale=style===1?.903:1
 return {style,n,name:subjects[style].name,scale,pig,model,p:new T.Vector3(),focus:new T.Vector3(),
     eye:new T.Vector3(),active:false,tagged:false,recorded:false,d:Infinity,yaw:0,phase:0,
     speed:0,alert:0,grazing:0,look:0}
}
function unobstructed(physics,camera,target){
 toward.subVectors(target,camera.position)
 const length=toward.length()
 return length>0&&physics.trace(camera.position,toward.normalize(),length)>=length-.16
}
// Project anatomical boundaries instead of a fixed rectangular crop. A
// feeding deer, a high antler tip and a retreating hind need different frames.
function composition(camera,a){
 const e=point.copy(a.eye).project(camera)
 let left=e.x,right=e.x,top=e.y,bottom=e.y
 const matrix=a.model.root.matrixWorld
 const include=pt=>{
    pt.applyMatrix4(matrix).project(camera)
    if(pt.z<0||pt.z>=1)return
    left=min(left,pt.x);right=max(right,pt.x)
    bottom=min(bottom,pt.y);top=max(top,pt.y)
 }
 include(point.copy(a.model.nose))
 include(point.copy(a.model.crown))
 include(point.set(0,0,a.pig?.437:.577))
 include(point.set(0,0,a.pig?-.411:-.624))
 include(point.set(0,a.pig?.619:1.07,a.pig?.701:.813))
 include(point.set(.245,a.pig?.546:1.081,-.12))
 include(point.set(-.245,a.pig?.546:1.081,-.12))
 return {left,right,top,bottom}
}
function anchors(a){
 const root=a.model.root
 root.updateMatrixWorld()
 a.focus.set(0,a.pig?.593:1.035,0).applyMatrix4(root.matrixWorld)
 a.eye.copy(a.model.eye||point.set(0,a.pig?.58:1.63,a.pig?-.712:-.992)).applyMatrix4(root.matrixWorld)
}

export function create(ctx){
 const {terrain,roads,water,physics,events,stage}=ctx
 const geometry=ctx.layers?.habitat
 const {exclusions=[],habitats=[]}=ctx.config
 const book=progress(ctx.save.read())
 const animals=[animal(0,0),animal(2,1),animal(1,2),animal(2,3)]
 for(const a of animals)stage.add(a.model.root)
 let start=-Infinity,seen=null,active=false,track,trackedUntil=0,wind=.91,lastShot=-Infinity
 let lastX=Infinity,lastZ=Infinity,noise=0
 const marks=[],tracks=trackRenderer(stage,terrain)
 let stepIndex=0
 let rand=random(18696)

 function excluded(x,z){
    return exclusions.some(zone=>inside(zone,x,z))||geometry?.protectedGround(x,z)
 }
 function forest(x,z){
    return terrain.cover(x,z)===4||habitats.some(zone=>inside(zone,x,z))
 }
 function habitat(x,z,buffer){
    if(excluded(x,z)||!forest(x,z)||terrain.land(x,z)<water.level(x,z)+.8||terrain.inside(x,z))return false
    const road=roads.nearest(x,z,9,{paths:false})
    return !(road&&road.distance<.5*road.width+1.69)&&!geometry?.treesNear(x,z,buffer)
 }
 function award(key,base,next){
    const index=key==='photo'?1:2
    const finish=next[key]===7&&!(next.bonus&index)
    if(finish)next.bonus|=index
    const amount=base+(finish?key==='photo'?230:165:0)
    if(!(amount?ctx.save.award(amount,next):ctx.save.write(next)))return null
    Object.assign(book,next)
    return amount
 }
 function clear(){
    for(const a of animals)a.active=a.model.root.visible=false
    marks.length=0;active=false;track=null;tracks.paint(null,null)
 }
 function addMark(a,x,z,yaw,time,age=0){
    if(excluded(x,z))return
    const y=terrain.surface(x,z)
    if(y<water.level(x,z)+.15)return
    if(marks.length>=46)marks.shift()
    marks.push({p:new T.Vector3(x,y+.028,z),yaw,a,born:time-age,step:stepIndex++})
 }
 function populate(player,time){
    clear()
    const {x,y:playerY,z,yaw}=player
    const base=ctx.sites.find(site=>abs(x-site.x)<(site.radius??4)&&abs(z-site.z)<(site.radius??4))
    const intro=base?.yaw??yaw
    rand=random(Math.imul(x|0,63473)^Math.imul(z|0,35213))
    for(const a of animals){
       const i=a.n,range=base?[17.3,25.2,35.7,49][i]:17+7*i+rand()*13
       const theta=intro+[0,-.456,.249,.772][i]
       for(let j=0;j<46;j++){
          const phi=theta+(j?Math.sign(j%2-.5)*j*.037:0)
          const step=range+sin(2.3*j)*min(11,j*.52)
          const X=x+sin(phi)*step,Z=z-cos(phi)*step
          if(!habitat(X,Z,1.329)||animals.some(k=>k.active&&hypot(k.p.x-X,k.p.z-Z)<4.1))continue
          const y=terrain.surface(X,Z)
          point.set(x,playerY+1.55,z)
          toward.set(X,y+(a.pig?.573:1.022),Z).sub(point)
          const n=toward.length()
          if(j<31&&physics.trace(point,toward.normalize(),n)<n-.231)continue
          a.p.set(X,y,Z)
          Object.assign(a,{active:true,yaw:phi+(i%2?-1.891:1.927),speed:0,alert:0,phase:rand(),
            tagged:false,recorded:false,grazing:i===0?0:1,look:0,wait:i===0?8.31:1.83+rand()*5.7,
            walk:0,flee:0,cool:0,heading:0,foot:0,moment:rand()*6.28})
          a.model.root.visible=true
          if(!track){
             track=a
             for(let d=1.765;d<step-1.7;d+=1.793){
                const k=sin(d*.71)*.283
                addMark(a,x+sin(phi)*d+cos(phi)*k,z-cos(phi)*d+sin(phi)*k,phi,time,(step-d)*.437)
             }
          }
          active=true
          break
       }
    }
    start=time;trackedUntil=time+24;seen=null
 }
 function move(a,dt,player,time){
    const dx=player.x-a.p.x,dz=player.z-a.p.z
    const d=a.d=hypot(dx,dz),dir=axis(dx,dz),gap=turn(a.yaw,dir)
    const scent=max(0,-cos(dir-wind))
    const range=(3.54+max(0,cos(gap))**2*6.12+noise*18.4+6.06*scent**3)*(a.pig?.87:1)
    const heard=time-lastShot<.183||player.noiseRadius>0
    const alarm=heard&&d<71||player.seated&&d<29
    const alert=alarm||d<range*.558?1:1-smoothstep(d,range*.59,range*1.19)
    a.alert=damp(a.alert,alert,alarm?31:alert>a.alert?2.73:.857,dt)
    a.look=damp(a.look,clamp(-gap,-.98,.98)*a.alert,4.6,dt)
    a.wait-=dt;a.walk-=dt;a.flee-=dt
    if((alarm||a.alert>.763)&&a.flee<.25){
       a.flee=2.4+rand()*1.87
       a.heading=dir+PI+(rand()-.5)*.61
       a.wait=a.walk=a.cool=0
    }
    if(a.flee<=0&&a.wait<=0&&a.walk<=0){
       if(a.speed>.42)a.wait=2.82+rand()*6.17
       else{
          a.walk=2.57+rand()*3.4
          const home=d>62?dir:a.yaw
          a.heading=home+(rand()-.5)*1.81
       }
    }
    const running=a.flee>0,moving=running||a.walk>0&&a.alert<.49
    const resting=!moving&&a.alert<.304&&a.wait>1.038
    const sniff=a.n===0&&time-start<8.63||cos(a.moment+time*1.037)>.78&&a.wait>2.1
    a.grazing=damp(a.grazing,resting&&!sniff?1:0,running?7.34:1.82,dt)
    const desired=moving?running?(a.pig?5.36:7.28):a.pig?.779:1.013:0
    // Look a few metres ahead. Sample alternate headings on either side
    // before meeting a tree, passing a herd mate or reaching a steep bank.
    a.cool-=dt
    if(moving&&a.cool<=0){
       a.cool=.103+rand()*.074
       const ahead=running?3.38:1.76
       const direction=a.heading
       const side=turn(a.yaw,direction)<0?-1:1
       for(let i=0;i<12;i++){
          const theta=direction+Math.ceil(i/2)*.459*(i%2?side:-side)
          let open=true
          for(const d of [ahead*.395,ahead]){
             const x=a.p.x+sin(theta)*d,z=a.p.z-cos(theta)*d
             if(!habitat(x,z,.824)||abs(terrain.surface(x,z)-a.p.y)>d*.558+.13||
                animals.some(b=>b!==a&&b.active&&(b.p.x-x)**2+(b.p.z-z)**2<1.64)){
                open=false;break
             }
          }
          if(open){a.heading=theta;break}
       }
    }
    const yawChange=turn(a.yaw,a.heading),pathSpeed=desired*(1-.89*smoothstep(abs(yawChange),.481,2.74))
    a.speed=damp(a.speed,pathSpeed,running?5.18:3.9,dt)
    if(moving)a.yaw+=clamp(yawChange,-dt*(running?3.634:1.443),dt*(running?3.634:1.443))
    const step=a.speed*dt,x=a.p.x+sin(a.yaw)*step,z=a.p.z-cos(a.yaw)*step
    if(step>.0001){
       if(habitat(x,z,.58)&&abs(terrain.surface(x,z)-a.p.y)<.39){
          a.p.set(x,terrain.surface(x,z),z);a.foot+=step
          if(a.foot>(running?1.362:.962)){
             a.foot=0;addMark(a,x,z,a.yaw,time)
             if(d<17.96&&a.speed>.53)ctx.sound('step',a.p)
          }
       }else{
          a.speed=damp(a.speed,0,14,dt);a.heading=a.yaw+PI*.72;a.walk=2.1;a.cool=0
       }
    }
    a.phase=(a.phase+strideRate(a)*dt)%1
    a.model.pose(a,time,terrain)
    anchors(a)
 }
 function idle(dt){
    const player=ctx.player,time=ctx.time
    const {x,y,z,velocity,seated,airborne,low}=player
    if(excluded(x,z)||y-terrain.land(x,z)>24||seated&&airborne||!active&&!forest(x,z)){
       if(active){clear();lastX=Infinity}
       return
    }
    const shift=hypot(x-lastX,z-lastZ)
    const engaged=shift>91&&active&&animals.some(a=>a.active&&hypot(x-a.p.x,z-a.p.z)<53)
    if(shift>96&&!engaged||!active&&shift>17||dt===0&&active&&shift>6){
       lastX=x;lastZ=z
       if(forest(x,z))populate(player,time)
       else clear()
    }
    if(!active)return
    const speed=hypot(velocity.x,velocity.z)
    noise=damp(noise,clamp(speed/5.4,0,1)*(low>.5?.366:1),9,dt)
    wind=.819+sin(time*.036)*.776
    for(const a of animals)if(a.active)move(a,min(.065,dt),player,time)
    while(marks.length&&time-marks[0].born>85)marks.shift()
    tracks.paint(animals,marks,player,time)
 }
 function raycast({origin,direction,range}={}){
    if(!active||!origin||!direction||!Number.isFinite(range)||range<=0||ctx.player.seated||events.query('camera.active'))return
    const o=new T.Vector3().copy(origin),d=new T.Vector3().copy(direction)
    let limit=range
    ray.set(o,d)
    let result=null
    for(const a of animals){
       if(!a.active||a.tagged)continue
       for(const zone of [0,1,2]){
          const z=zone===2?.376:zone===1?-.366:0
          sphere.center.set(0,a.pig?.593:1.044,z*(a.pig?.82:1)).applyMatrix4(a.model.root.matrixWorld)
          sphere.radius=(a.pig?.254:.319)*a.scale
          if(!ray.intersectSphere(sphere,point))continue
          const t=point.distanceTo(o)
          if(t<limit){limit=t;result={distance:t,id:targetId(a),critical:zone===0}}
       }
    }
    return result
 }
 function targetId(animal){return 'wildlife:'+animal.n}
 function hit({id,distance}={}){
    if(!Number.isFinite(distance)||distance<0)return
    const a=animals.find(animal=>targetId(animal)===id)
    if(!a?.active||a.tagged)return
    const player=ctx.player,time=ctx.time
    const mask=1<<a.style,first=!(book.tag&mask)
    const prize=award('tag',first?85:0,{...book,tag:book.tag|mask,far:max(book.far,Math.round(distance))})
    if(prize===null){ctx.notify(msg('missedSave'));return true}
    a.tagged=true;track=a;trackedUntil=time+48
    ctx.sound('select')
    ctx.notify(msg(prize>85?'allTagged':'taggedAt',{name:a.name,distance:Math.round(distance),reward:prize}))
    a.flee=3.78;a.heading=axis(a.p.x-player.x,a.p.z-player.z);a.alert=1
    return true
 }
 function candidate(camera,player){
    let best=null
    for(const a of animals){
       if(!a.active||a.d>94||a.d<1.1)continue
       const p=point.copy(a.focus).project(camera)
       if(p.z<0||p.z>=1||abs(p.x)>.681||abs(p.y)>.612||!unobstructed(physics,camera,a.focus))continue
       const center=1-.68*hypot(p.x,p.y)
       const box=composition(camera,a),fraction=(box.top-box.bottom)*.5
       const crop=max(0,box.top-.9,-box.bottom-.9,box.right-.9,-box.left-.9)
       const profile=abs(sin(a.yaw-player.yaw))
       const blur=clamp(hypot(player.velocity.x,player.velocity.z)*.121,0,1)
       const visibleEye=unobstructed(physics,camera,a.eye)
       const score=clamp(Math.round(21+min(1,fraction/.318)*32+center*18+profile*10+
          (a.alert<.39?8:0)+(visibleEye?11:0)-clamp(crop*24,0,27)-blur*12),1,100)
       if(!best||score>best.score)best={a,score,box}
    }
    return best
 }
 function photo(){
    if(!active||!events.query('camera.active'))return
    const best=candidate(ctx.camera.view,ctx.player)
    if(!best)return
    const {a,score}=best,mask=1<<a.style,first=!(book.photo&mask)
    const prize=award('photo',first?110:0,{...book,photo:book.photo|mask,best:max(score,book.best)})
    if(prize===null)return {...subjects[a.style],caption:msg('missedSave'),score}
    a.recorded=true;track=a;trackedUntil=ctx.time+42
    const caption=msg(prize>110?'allPhotographed':prize?'photoReward':'photo',{name:a.name,score,reward:prize})
    return {...subjects[a.style],caption,score}
 }
 function near(){
    const player=ctx.player
    if(!active||!ctx.available||player.seated||player.swimming||player.airborne)return
    let nearest=null,d=2.86
    for(const m of marks){
       const dd=m.p.distanceTo(player)
       if(dd<d&&m!==seen&&(!seen||m.a!==seen.a||m.p.distanceTo(seen.p)>1.44)){d=dd;nearest=m}
    }
    if(!nearest)return
    const m=nearest
    return {text:msg('studyTracks'),fn(){
       track=m.a;seen=m;trackedUntil=ctx.time+42
       book.trail|=1<<track.style
       ctx.sound('select');ctx.save.write(book)
       ctx.notify(msg(ctx.time-m.born<25?'freshTrack':'oldTrack',{name:track.name,distance:Math.round(track.d)}))
    }}
 }
 function ambientDraw(c,w,h){
    const player=ctx.player
    if(!active||player.seated||player.down||player.airborne||player.swimming)return
    const viewfinder=events.query('camera.viewfinder'),optic=events.query('combat.optic')
    if(!ctx.available&&!viewfinder?.active&&!optic?.active)return
    const best=viewfinder?.active||optic?.scoped?candidate(ctx.camera.view,player):null
    const a=best?.a||track
    if(!a||!a.active||!best&&ctx.time>trackedUntil&&(!a.tagged||a.d>96))return
    wildlifeHUD(c,w,h,{player,viewfinder,optic,touch:ctx.touch,book,best,a,wind,noise,studied:!!seen})
 }
 events.on('targets.trace',raycast)
 events.on('targets.hit',hit)
 events.on('combat.shot',()=>{lastShot=ctx.time})
 events.on('wildlife.photo',photo)
 events.on('wildlife.subjects',()=>subjects)
 return {
    idle,near,ambientDraw,
    record:()=>({...book}),
    summary(){
       const photos=!!events.query('camera.viewfinder'),tags=!!events.query('combat.optic')
       if(!(book.trail||photos&&book.photo||tags&&book.tag))return ''
       const total=subjects.length
       const parts=[msg('journal'),msg('notes.tracks',{count:count(book.trail),total})]
       if(photos)parts.push(msg('notes.photos',{count:count(book.photo),total}))
       if(tags)parts.push(msg('notes.tags',{count:count(book.tag),total}))
       return parts.join(' · ')
    },
    atlas:{get markers(){
       return animals.filter(a=>a.active&&a.tagged).map(({p})=>({x:p.x,z:p.z,color:'#f8ca69',radius:3.4}))
    }},
    get state(){
       return {
          animals:animals.map(a=>({id:targetId(a),active:a.active,visible:a.model.root.visible,
             style:a.style,name:a.name,position:xyz(a.p),focus:xyz(a.focus),eye:xyz(a.eye),
             yaw:a.yaw,distance:Number.isFinite(a.d)?a.d:null,alert:a.alert,grazing:a.grazing,
             speed:a.speed,tagged:a.tagged,recorded:a.recorded})),
          marks:marks.map(m=>({position:xyz(m.p)}))
       }
    },
    reset(){
       clear()
       lastX=lastZ=Infinity;lastShot=-Infinity;seen=null;noise=0
    },
    dispose(){
       tracks.dispose()
       for(const {model:{root,tag}} of animals){
          stage.remove(root)
          root.skeleton.dispose()
          root.material.dispose()
          tag.material.dispose()
          tag.geometry.dispose()
       }
    }
 }
}
