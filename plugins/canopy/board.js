import {t as msg} from './messages.js'
// A brass tracer moves in the actual recesses of the miniature labyrinth.
// The local x and y axes point right and up when seen from the walkway.
// finger_paths.py also drives the raised walls in the Blender asset.
import * as T from 'three'
const {sin,cos,abs,min,max,floor,PI,hypot}=Math
export const placards=['placard.seed','placard.leaf','placard.flower']
export const steps=[1,7,-1,-7]
const keys=[['KeyD','ArrowRight'],['KeyS','ArrowDown'],['KeyA','ArrowLeft'],['KeyW','ArrowUp']]
export const first=41,goal=0
export const mx=i=>(i%7-3)*.071,my=i=>(2.5-floor(i/7))*.072
export function solve(edges,from=first){
 const seen=new Set([from]),queue=[[from]]
 for(let j=0;j<queue.length;j++){
    const path=queue[j],a=path.at(-1)
    if(a===goal)return path
    for(let k=0;k<4;k++){
       const next=a+steps[k]
       if(edges[a]>>k&1&&!seen.has(next)){
          seen.add(next);queue.push([...path,next])
       }
    }
 }
 throw Error(msg('error.disconnected'))
}
export function lacquer(){
 const root=new T.Group()
 root.name='Jewel / brass tracing stylus'
 const hue=(color,glow,metal=.764,roughness=.316)=>new T.MeshStandardMaterial({color,emissive:glow,roughness,metalness:metal})
 const copper=hue(0xffc574,0x563219)
 const enamel=hue(0x097468,0x022a2c,.39,.18)
 const chalk=hue(0xb45131,0x7f351f,.347,.327)
 const lime=hue(0x33dcb5,0x1c9071,.48,.21)
 const glint=hue(0xf4f5ca,0x8f623d,.74,.2)
 function metal(parent,mesh,mat,z,name){
    const o=new T.Mesh(mesh,mat)
    o.name=name;o.position.z=z;o.castShadow=true;o.receiveShadow=true
    parent.add(o)
    return o
 }
 const pen=new T.Group();root.add(pen)
 const base=new T.CylinderGeometry(.0191,.0234,.0064,32)
 base.rotateX(PI*.5)
 metal(pen,base,copper,.002,'Tapered saddle')
 metal(pen,new T.TorusGeometry(.0177,.0039,7,30),copper,.008,'Gold rim')
 const button=metal(pen,new T.SphereGeometry(.0167,26,11),enamel,.009,'Enamel')
 button.scale.z=.651
 metal(pen,new T.TorusGeometry(.006,.00077,4,22),glint,.019,'Inlay')
 const tail=new T.InstancedMesh(new T.BoxGeometry(1,1,.0023),chalk,42)
 tail.name='Ink / cooling trail'
 tail.count=0;tail.frustumCulled=false
 root.add(tail)
 const dot=metal(root,new T.TorusGeometry(.021,.0021,6,32),lime,.009,'Destination')
 dot.position.set(mx(goal),my(goal),.0032)
 const tip=metal(root,new T.SphereGeometry(.0096,13,9),glint,.01,'Hint')
 const temp=new T.Matrix4()
 const m=new T.Vector3(),s=new T.Vector3(),q=new T.Quaternion()
 const piece=(a,b,x,y,i)=>{
    s.set(max(.006,abs(a-x)+.004),max(.006,abs(b-y)+.004),1)
    temp.compose(m.set((x+a)/2,(y+b)/2,.007),q,s)
    tail.setMatrixAt(i,temp)
 }
 function set(b){
    const {x,y,z,yaw}=b.anchor
    root.rotation.y=-yaw
    root.position.set(x+.626*sin(yaw),y+1.218,z-.626*cos(yaw))
    root.visible=true
    update(b)
 }
 function update(b){
    const t=b.t,index=b.pos
    const u=T.MathUtils.smoothstep(t-b.moved,0,.105)
    const dx=mx(index),dy=my(index)
    const bounce=.0054*(1-T.MathUtils.smoothstep(t-b.bump,0,.122))*sin((t-b.bump)*37)
    const px=dx*u+mx(b.previous)*(1-u)+bounce*([1,0,-1,0][b.miss]||0)
    const py=dy*u+my(b.previous)*(1-u)+bounce*([0,-1,0,1][b.miss]||0)
    pen.position.set(px,py,.009+.0011*sin(u*PI))
    const list=b.trail
    let j=0
    for(let i=1;i<list.length;i++){
       const a=list[i-1],d=list[i]
       if(u<1&&d===index&&a===b.previous)break
       piece(mx(a),my(a),mx(d),my(d),j++)
    }
    if(u<1)piece(mx(b.back?index:b.previous),my(b.back?index:b.previous),px,py,j++)
    tail.count=j;tail.instanceMatrix.needsUpdate=true
    const done=b.solved>0
    if(done){
       copper.emissive.setRGB(.374,.231,.062)
       chalk.emissive.setRGB(.066,.616,.421)
    }else{
       copper.emissive.setRGB(.136,.049,.012)
       chalk.emissive.setRGB(.244,.036,.009)
    }
    dot.scale.setScalar(1.06+.107*sin(t*6.795))
    tip.visible=b.hintUntil>t&&b.tip!=null&&!done
    if(tip.visible){
       const u=.32+.616*((t-b.hintUntil+2.718)*1.753%1)
       tip.position.set(dx*(1-u)+mx(b.tip)*u,dy*(1-u)+my(b.tip)*u,.014)
    }
 }
 function dispose(){
    tail.dispose()
    root.traverse(object=>object.geometry?.dispose())
    for(const material of [copper,enamel,chalk,lime,glint])material.dispose()
 }
 return {root,set,update,dispose}
}

export class MazeBoard{
 constructor(i,anchor,edges,trail){
    this.i=i;this.anchor=anchor;this.edges=edges
    this.trail=trail
    this.previous=this.pos
    this.solved=this.t=this.repeat=this.hintUntil=0
    this.axis=-1;this.bump=this.moved=-1
    this.dragX=this.dragY=0
    this.closing=0
 }
 get pos(){return this.trail.at(-1)}
 get title(){return msg(placards[this.i])}
 get complete(){return this.pos===goal}
 drag(dx,dy){
    if(this.closing||this.solved)return
    this.dragX+=dx;this.dragY+=dy
 }
 motion(k,sound){
    const here=this.pos
    if(!(this.edges[here]>>k&1)){
       this.bump=this.t;this.miss=k
       sound.pulse('noise',640,147,.046,.027)
       return false
    }
    const next=here+steps[k]
    this.back=this.trail.at(-2)===next
    if(this.back)this.trail.pop()
    else this.trail.push(next)
    this.previous=here;this.moved=this.t;this.hintUntil=0
    sound.pulse('noise',5174,395,.059,.029)
    sound.pulse('sine',this.back?643:951,this.back?347:714,.018,.013)
    if(this.pos===goal)this.solved=this.t
    return true
 }
 update(dt,input,sound){
    this.t+=dt
    const {keys:held,taps}=input
    if(this.closing)return
    if(taps.has('KeyE')||this.solved&&this.t>this.solved+.873){
       this.closing=this.t
       return
    }
    if(this.solved)return
    if(taps.has('KeyR')){
       this.trail.splice(1);this.previous=first;this.hintUntil=0;this.moved=-1
       this.dragX=this.dragY=0
       sound('select')
    }
    if(taps.has('KeyF')){
       this.tip=solve(this.edges,this.pos)[1]
       this.hintUntil=this.t+2.718
       this.hinted=true
    }
    let k=keys.findIndex(pair=>pair.some(c=>taps.has(c)))
    const key=k>=0
    if(k<0)k=keys.findIndex(pair=>pair.some(c=>held.has(c)))
    if(k<0&&hypot(input.mx||0,input.mz||0)>.36)k=abs(input.mx)>abs(input.mz)?input.mx>0?0:2:input.mz>0?3:1
    const drag=k<0&&max(abs(this.dragX),abs(this.dragY))>=1
    if(drag)k=abs(this.dragX)>abs(this.dragY)?this.dragX>0?0:2:this.dragY>0?1:3
    const undo=held.has('KeyJ')||taps.has('KeyJ')||held.has('Mouse2')
    if(undo&&this.trail.length>1)k=steps.indexOf(this.trail.at(-2)-this.pos)
    if(k<0){this.axis=-1;return}
    if(!key&&this.axis===k&&this.repeat>this.t)return
    if(!key&&this.t-this.moved<.083)return
    const advanced=this.motion(k,sound)
    if(drag){
       const x=k===0||k===2?'dragX':'dragY'
       this[x]=advanced?this[x]-Math.sign(this[x]):0
       this[k%2===0?'dragY':'dragX']*=.51
    }else this.dragX=this.dragY=0
    this.repeat=this.t+(k===this.axis||drag||undo?.122:.267)
    this.axis=k
 }
}
