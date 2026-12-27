import {t as msg} from './messages.js'
import * as T from 'three'
import {MazeBoard,first,goal,lacquer,placards} from './board.js'
import {fingerHUD,fmt,walkHUD} from './hud.js'
import {mazeSite} from './route.js'

const {min,max,abs,sin,cos,atan2,hypot,PI,atan}=Math
const {smoothstep,clamp}=T.MathUtils
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)

export function guidance(site,player,round,index,time){
 if(time>round.goUntil)return
 if(time>=round.hintTick){
    const path=site.guide(player,index)
    let start=0
    if(path.length>1){
       const [u,v]=path,dx=v.x-u.x,dz=v.z-u.z
       const along=(player.x-u.x)*dx+(player.z-u.z)*dz
       const cross=abs((player.x-u.x)*dz-(player.z-u.z)*dx)
       if((along>.001&&cross<.329*hypot(dx,dz))||gap(u,player)<.381)start=1
    }
    round.tip=path.find((point,i)=>i>=start&&gap(point,player)>.324)??path.at(-1)
    round.hintTick=time+.054
 }
 if(!round.tip)return
 const dx=round.tip.x-player.x,dz=round.tip.z-player.z
 const angle=atan2(dx,-dz)-player.yaw
 const distance=gap(player,index===3?site.tower:site.plaques[index])
 if(distance<1.025)return
 return {bearing:atan2(sin(angle),cos(angle)),title:msg(index===3?'waypoint.lookout':placards[index]),range:distance}
}

export function create(ctx){
 const {layout,origin,yaw,level,boards,makeArt}=ctx.layers['canopy-maze']
 const site=mazeSite({layout,origin,yaw,level,boards})
 const art=makeArt({titles:placards.map(name=>msg(name)),entry:msg('title'),exit:msg('sign.exit')})
 ctx.stage.add(art)
 const showArt=()=>{art.visible=gap(ctx.player,site.entry)<92&&ctx.player.y>20.2}
 showArt()
 const {center,halfSize,firstReward}=ctx.config
 const pivot=new T.Vector3(),direction=new T.Quaternion(),euler=new T.Euler(0,0,0,'YXZ')
 let record=ctx.save.read()
 let round=null,board=null,tracer=null,cool=0
 let recent=false,blend=0,headY=null

 const elapsed=()=>round.result?.duration??ctx.time-round.at
 const count=()=>round.paths.filter(path=>path.at(-1)===goal).length
 const guide=()=>{
    if(!round||board)return
    const unsolved=round.paths.findIndex(path=>path.at(-1)!==goal)
    return guidance(site,ctx.player,round,unsolved===-1?3:unsolved,ctx.time)
 }
 function reset(){
    if(tracer)tracer.root.visible=false
    board=null;round=null;recent=false;blend=0;headY=null;cool=0
 }
 function start(ranked){
    reset()
    round={at:ctx.time,paths:site.plaques.map(()=>[first]),ranked,goUntil:-1,hintTick:0}
    if(ranked){
       ctx.sound('select')
       ctx.notify(msg('intro'))
    }
 }
 function finish(){
    const {duration,ranked}=round.result??={duration:elapsed(),ranked:round.ranked}
    const best=ranked&&(!record.best||duration<record.best)
    const money=record.wins?0:firstReward
    const next={wins:(record.wins??0)+1,best:best?duration:record.best??null}
    const saved=money?ctx.save.award(money,next):ctx.save.write(next)
    if(!saved){ctx.notify(msg('saveFailed'));return}
    record=next
    ctx.sound(money?'coin':'select')
    round=null;recent=true
    const result=msg(best?'result.record':!ranked?'result.casual':'result',{time:fmt(duration)})
    ctx.notify(money?msg('result.reward',{result,coins:money}):result)
 }
 function hint(){
    round.goUntil=ctx.time+11.5;round.hintTick=0
    ctx.sound('select')
 }
 function beginClose(){
    if(board&&!board.closing)board.closing=Math.max(Number.EPSILON,board.t)
 }
 function near(){
    if(board)return !board.closing&&{text:msg('exit'),fn:beginClose}
    if(!ctx.available||ctx.time<cool)return
    const p=ctx.player
    if([p.x,p.y,p.z].some((value,i)=>abs(value-center[i])>halfSize[i]))return
    if(gap(p,site.entry)<1.573||gap(p,site.approach)<1.637){
       if(!round)return {text:record.best?msg('start.best',{time:fmt(record.best)}):msg('start'),fn:()=>start(true)}
       if(gap(p,site.approach)<1.31)return {text:msg('quit'),fn:()=>{reset();ctx.notify(msg('left'))}}
    }
    if(p.y>site.tower.y-.108&&gap(p,site.tower)<1.536&&round){
       return count()===3?{text:msg(round.result?'saveRetry':'finish'),fn:finish}:
         {text:msg('missing',{count:3-count()}),fn:hint}
    }
    if(p.y>site.entry.y+.194)return
    for(const [i,plaque] of site.plaques.entries()){
       if(gap(p,plaque)>1.029||round?.paths[i].at(-1)===goal)continue
       return {text:msg('solve',{name:msg(placards[i])}),fn:()=>ctx.focus.start(i)}
    }
    if(gap(p,site.exit)<1.48&&round)return {text:msg(count()===3?'find.lookout':'find.next'),fn:hint}
 }
 function enter(index){
    if(!Number.isInteger(index)||!site.plaques[index])return false
    if(!round)start(false)
    if(round.paths[index].at(-1)===goal)return false
    board=new MazeBoard(index,site.plaques[index],site.boards[index],round.paths[index])
    board.easeIn=blend<.5?.74:.512
    if(!tracer){
       tracer=lacquer()
       ctx.stage.add(tracer.root)
    }
    tracer.set(board)
    round.goUntil=-1
    ctx.avatar.settle()
    ctx.sound('select')
 }
 function exit(reason){
    if(!board)return
    const solved=board.solved,title=board.title
    tracer.root.visible=false
    board=null;cool=ctx.time+.064
    if(reason!=='leave')reset()
    else if(solved)ctx.notify(count()===3?msg('all.collected'):msg('collected',{name:title,count:count()}))
 }
 function update(dt,input){
    if(!board)return
    board.update(dt,input,ctx.sound)
    tracer.update(board)
    if(board.solved&&!board.chimed){
       board.chimed=true
       ctx.sound('select')
       ctx.sound.pulse('noise',2619,214,.133,.086,.032)
    }
    if(board.closing&&board.t-board.closing>=.439)ctx.focus.end()
 }
 function idle(){
    if(!round)return
    const p=ctx.player
    if(p.down||ctx.focus.platform||p.y<site.entry.y-.68||p.y>site.entry.y+6.31||gap(p,site.stair)>21.53){
       reset()
       return
    }
    if(p.grounded===false&&abs(p.velocity.y)>.8)round.ranked=false
 }
 function span(aspect){
    return max(ctx.touch?1.144:1.063,.817/max(.24,aspect))
 }
 function pointer({phase,dx,dy,width,height,buttons}){
    if(!board)return false
    if(phase==='down'||phase==='cancel'){
       board.dragX=board.dragY=0
       return true
    }
    if(phase==='move'&&((buttons&1)||ctx.touch)&&board.t>=board.easeIn*.71){
       const pitch=max(11,height*.071/span(width/height)*.738)
       board.drag(clamp(dx/pitch,-4,4),clamp(dy/pitch,-4,4))
    }
    return true
 }
 function eye(camera,dt){
    const p=ctx.player
    recent=recent&&p.y>site.entry.y-.43&&p.y<site.entry.y+3.33&&
       (site.inside(p.x,p.z)||gap(p,site.exit)<4.183||gap(p,site.entry)<3.672)
    if(!round&&!recent&&!blend)return false
    blend=clamp(blend+(round||recent?1:-1)*dt*(board?.easeIn>.7?1.363:1.727),0,1)
    if(!blend)return false
    const strength=smoothstep(blend,0,1)
    const step=.01*min(1,hypot(p.velocity.x,p.velocity.z)*.296)
    const yBlend=headY===null||abs(p.y-headY)>.52?1:1-Math.exp(-dt*16.8)
    headY=yBlend===1?p.y:headY+(p.y-headY)*yBlend
    const firstLook=round?.ranked?1-smoothstep(elapsed(),0,.46):0
    pivot.set(p.x,headY+1.601+step*sin(ctx.time*12.85),p.z)
    direction.setFromEuler(euler.set(p.pitch+(-.184-p.pitch)*firstLook,-p.yaw,0,'YXZ'))
    camera.position.lerp(pivot,strength)
    camera.quaternion.slerp(direction,strength)
    camera.fov+=(73.4-camera.fov)*strength
    if(board){
       const t=smoothstep(board.t,board.easeIn*.227,board.easeIn)*
          (board.closing?1-smoothstep(board.t-board.closing,0,.416):1)
       const {x,y,z,yaw}=board.anchor
       const d=min(.95,.708+.117*max(0,1-camera.aspect)),delta=.626-d
       pivot.set(x+delta*sin(yaw),y+1.301,z-delta*cos(yaw))
       camera.position.lerp(pivot,t)
       direction.setFromEuler(euler.set(0,-yaw,0,'YXZ'))
       camera.quaternion.slerp(direction,t)
       camera.fov+=(360/PI*atan(span(camera.aspect)*.5/d)-camera.fov)*t
    }
    if(strength>.336||hypot(camera.position.x-p.x,camera.position.y-p.y,camera.position.z-p.z)<2.16)ctx.camera.hideAvatar()
    camera.near=min(camera.near,.044)
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    return true
 }
 function ambientDraw(c,w,h){
    if(!round||board)return false
    const stamps=count()
    walkHUD(c,w,h,{round,ready:stamps===3,elapsed:elapsed(),last:record.best,
       guidance:guide(),touch:ctx.touch})
    return true
 }
 return {
    near,enter,exit,update,idle,reset,eye,ambientEye:eye,ambientDraw,beforeRender:showArt,pointer,look:false,
    escape(){beginClose();return true},
    draw(c,w,h){if(board)fingerHUD(c,w,h,board,ctx.touch)},
    get buttons(){return board?{KeyJ:msg('input.undo'),KeyF:msg('input.hint'),KeyR:msg('input.reset'),KeyE:msg('input.back')}:undefined},
    get directPointer(){return !!board},
    get lockMenu(){return !!board},
    actions(){return round&&!board&&ctx.available?[{code:'KeyF',label:msg('input.directions'),run:hint}]:[]},
    record:()=>({...record}),
    status(){return board?msg('solve',{name:board.title}):undefined},
    ambientStatus(){return round&&!board?msg('status',{count:count()}):undefined},
    summary(){return round?(count()===3?msg('summary.climb'):msg('summary',{count:count()})):undefined},
    get state(){
       return {active:!!round,stamps:round?count():0,record:{...record},guidance:guide(),
          board:board?{index:board.i,position:board.pos,tip:board.tip,solved:!!board.solved}:null}
    },
    dispose(){
       reset()
       ctx.stage.remove(art)
       const materials=new Set()
       art.traverse(node=>{
          if(!node.isMesh)return
          node.geometry.dispose()
          if(node.isInstancedMesh)node.dispose()
          if(node.material.userData.disposable)materials.add(node.material)
       })
       for(const material of materials){
          material.map?.dispose()
          material.dispose()
       }
       if(tracer){ctx.stage.remove(tracer.root);tracer.dispose()}
    }
 }
}
