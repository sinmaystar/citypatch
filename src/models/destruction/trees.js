import {Group,Quaternion,Vector3} from 'three'
import {blastScale} from '../../engine/damage.js'
import {clamp} from '../../engine/math.js'
import {key} from '../../engine/survey/data.js'
import {CityKit,hash} from '../structures/kit.js'

const {abs,atan2,cos,floor,hypot,max,min,sin,PI}=Math
const barkTones=[0x594534,0x4c3a2c,0x64503d]
const palmTones=[0x6d5e4d,0x5e5143]
const sapwood=0xc4a47a
const leafTones=[0x3f5e2c,0x4c6b32,0x314a22,0x567139]
const scrapeMomentum=7500

export function treeKey(x,z){
  return `${Math.round(x*16)},${Math.round(z*16)}`
}

function isStandingTree(t){
  return !!t&&!t.masonry&&!t.disabled&&t.radius>0&&t.height>0
}

function durability(tree){
  return 75+min(1.2,tree.radius)*165
}

function toppleMomentum(tree){
  return 12000+min(1.2,tree.radius)*32000
}

function release(object){
  if(!object)return
  object.removeFromParent()
  object.traverse(child=>child.geometry?.dispose())
}

function drawStump(kit,s){
  const {x,baseY:y,z,radius:r,stumpH:h,palm}=s
  const bark=(palm?palmTones:barkTones)[floor(hash(x,z,11)*2)%2]
  kit.rod(bark,[x,y-.08,z],[x,y+h,z],r*1.16,r*.94,7)
  // Freshly snapped pale sapwood core and jagged wood splinters on top.
  kit.rod(sapwood,[x,y+h-.03,z],[x,y+h+.025,z],r*.82,r*.78,7)
  const splinters=palm?3:5
  for(let i=0;i<splinters;i++){
    const a=i*2*PI/splinters+hash(x,z,21+i)*.8
    const radial=r*(.45+.32*hash(x,z,41+i))
    const lift=.07+.18*hash(x,z,61+i)
    const sx=x+cos(a)*radial,sz=z+sin(a)*radial
    kit.rod(i%2?sapwood:bark,[sx,y+h-.04,sz],[sx+cos(a)*.06,y+h+lift,sz+sin(a)*.06],r*.22,r*.04,4)
  }
}

function drawFallenTrunk(kit,s,local=false){
  const {x,baseY,z,radius:r,stumpH,length,palm,fx,fz,angle}=s
  const bark=(palm?palmTones:barkTones)[floor(hash(x,z,11)*2)%2]
  const ox=local?0:x,oy=local?0:baseY+stumpH*.82,oz=local?0:z
  const tilt=local?0:angle
  const sinA=sin(tilt),cosA=cos(tilt)
  const px=-fz,pz=fx
  const pt=(along,side=0,up=0)=>local?[
    -fx*up+px*side,
    along,
    -fz*up+pz*side
  ]:[
    ox+fx*(along*sinA-up*cosA)+px*side,
    oy+along*cosA+up*sinA,
    oz+fz*(along*sinA-up*cosA)+pz*side
  ]
  const start=.14
  const mid=length*.55,tip=length
  // Snapped pale wood butt face + tapered trunk segments.
  kit.rod(sapwood,pt(start-.04),pt(start+.05),r*.80,r*.84,6)
  kit.rod(bark,pt(start),pt(mid),r*.92,r*.64,7)
  kit.rod(bark,pt(mid),pt(tip),r*.64,r*(palm?.42:.32),6)
  if(palm){
    for(let i=0;i<5;i++){
      const spread=(i-2)*.42
      const reach=1.05+.35*hash(x,z,91+i)
      kit.rod(leafTones[i%leafTones.length],pt(tip-.15,0,0),
        pt(tip+reach*cos(spread),reach*sin(spread),.18*sin(i*1.7)),.16,.05,4)
    }
    return
  }
  const branches=3
  for(let i=0;i<branches;i++){
    const along=length*(.56+.13*i)
    const side=(i%2?1:-1)*(.75+.45*hash(x,z,111+i))
    const reach=.95+.75*hash(x,z,131+i)
    const up=.12+.24*hash(x,z,151+i)
    const base=pt(along,0,0),end=pt(along+reach*.68,side*reach,up)
    kit.rod(bark,base,end,r*.36,r*.12,5)
    const tuft=leafTones[i%leafTones.length]
    const [tx,ty,tz]=end
    const size=.46+.36*hash(x,z,171+i)
    kit.box(tuft,tx,ty+size*.15,tz,size*1.35,size*.68,size*1.1,atan2(fz,fx)+i*.7)
  }
  const [ex,ey,ez]=pt(tip,0,r*.15)
  const crown=.62+min(.65,r*.9)
  kit.box(leafTones[0],ex,ey+crown*.18,ez,crown*1.5,crown*.78,crown*1.25,atan2(fz,fx))
}

function settledSolid(s){
  const {x,baseY,z,radius:r,stumpH,length,fx,fz,angle}=s
  const sinA=sin(angle),cosA=cos(angle)
  const along=length*.46
  const cx=x+fx*along*sinA,cz=z+fz*along*sinA
  const cy=baseY+stumpH*.82+along*cosA
  const span=length*.78*sinA
  const halfH=max(.14,r*.78)
  return [{
    x:cx,z:cz,w:max(.4,span),d:max(.28,r*1.55),
    y:cy-halfH,top:cy+halfH,yaw:atan2(fz,fx),
    material:'wood',traceOnly:false
  }]
}

export function destructibleTrees({data,space,scene,solids,emit,dirtyCanopy}){
  const states=new Map()
  const falling=new Set()
  const fallingMeshes=new Map()
  const root=new Group()
  root.name='Damaged street trees'
  let staticBatch=null,version=0,clock=0
  let lastEye=null,visibleIds=new Set(),meshDirty=false
  const limited=!!(data.compact||data.software)
  const cullDist=limited?75:135
  const surface=(x,z,upTo)=>space.map.surface(x,z,upTo)
  const axis=new Vector3(),quat=new Quaternion()
  // A streamed survey can index stems by position, including places
  // beyond the visible tile list.
  const nearby=(x,z,r)=>data.destructionTrunks?.(x,z,r)??data.streetTrees

  function landAngleFor(s){
    const probe=s.length*.82
    const tx=s.x+s.fx*probe,tz=s.z+s.fz*probe
    const pivotY=s.baseY+s.stumpH*.82
    const tipY=surface(tx,tz,s.y+3)+s.radius*.48
    return clamp(PI*.5+atan2(pivotY-tipY,probe),PI*.34,PI*.64)
  }

  function traceBeforeTree(origin,direction,distance,radius){
    const before=max(0,distance-radius-.04)
    if(before<=.02)return distance
    const hit=space.trace(origin,direction,before)
    return hit>=before-.005?distance:hit
  }

  function fell(tree,direction,force=10){
    const id=treeKey(tree.x,tree.z)
    let s=states.get(id)
    if(s?.felled)return false
    let fx=direction?.x??0,fz=direction?.z??0
    const horiz=hypot(fx,fz)
    if(horiz>.01){fx/=horiz;fz/=horiz}
    else{
      const a=hash(tree.x,tree.z,701)*2*PI
      fx=cos(a);fz=sin(a)
    }
    const radius=min(.72,max(.14,tree.radius*.92))
    const stumpH=min(.52,max(.30,.28+tree.radius*.45))
    const length=min(7.2,max(2.8,tree.height*.62))
    const tileId=tree.tileId??data.tile(tree.x,tree.z).id
    s=Object.assign(s??{damage:0},{
      id,x:tree.x,y:tree.y,baseY:tree.y,z:tree.z,radius,stumpH,length,
      palm:!!tree.palm,tileId,fx,fz,angle:0,
      angVel:clamp(.72+force*.065,.72,2.4),
      felled:true,settled:false,bounced:false
    })
    s.landAngle=landAngleFor(s)
    states.set(id,s)
    falling.add(s)
    version++
    dirtyCanopy?.add(tileId)
    meshDirty=true
    lastEye=null
    emit('foliage',new Vector3(tree.x,tree.y+min(3.2,tree.height*.5),tree.z),
      min(2.2,.75+tree.radius*1.8),direction)
    return true
  }

  function applyDamage(tree,amount,direction,force=8){
    if(!(amount>0))return false
    const id=treeKey(tree.x,tree.z)
    let s=states.get(id)
    if(s?.felled)return false
    if(!s){s={id,damage:0,felled:false};states.set(id,s)}
    s.damage+=amount
    if(s.damage<durability(tree))return false
    return fell(tree,direction,force)
  }

  function impact(event){
    if(!(event.damage>0))return false
    if(event.solid){
      if(event.owner&&states.get(event.owner.id)===event.owner&&event.owner.felled){
        emit('wood',event.position,min(1.1,.38+event.damage/160),event.direction)
        return true
      }
      return false
    }
    const {x,y,z}=event.position
    const list=nearby(x,z,.09)
    if(!list?.length)return false
    for(const tree of list){
      if(!isStandingTree(tree))continue
      if(y<tree.y-.08||y>tree.y+tree.height+.08)continue
      if((x-tree.x)**2+(z-tree.z)**2>(tree.radius+.09)**2)continue
      emit('wood',event.position,min(1.2,.36+event.damage/140),event.direction)
      if(event.kind!=='melee')applyDamage(tree,event.damage,event.direction,event.force??4)
      return true
    }
    return false
  }

  function explode({position,radius,damage,force=0}){
    if(!(radius>0&&damage>0))return
    const seen=new Set(),eligible=[]
    const consider=tree=>{
      if(!isStandingTree(tree))return
      const id=treeKey(tree.x,tree.z)
      if(seen.has(id)||states.get(id)?.felled)return
      seen.add(id)
      const reach=radius+tree.radius
      const dx=tree.x-position.x,dz=tree.z-position.z
      if(dx*dx+dz*dz>reach*reach)return
      const targetY=clamp(position.y,tree.y+.35,tree.y+min(tree.height,3.4))
      const target=new Vector3(tree.x,targetY,tree.z)
      const dist=target.distanceTo(position)
      if(dist>=reach)return
      const exposure=blastScale(
        (o,d,len)=>traceBeforeTree(o,d,len,tree.radius),
        position,target,reach
      )
      if(!exposure)return
      const dir=target.clone().sub(position)
      if(dir.lengthSq()<.0025)dir.set(dx||1,0,dz)
      eligible.push([tree,damage*exposure,dir.normalize(),force*exposure])
    }
    const local=nearby(position.x,position.z,radius)
    if(local)for(const tree of local)consider(tree)
    if(data.destructionTrees){
      const {x,z}=position,reach=radius+16
      const tiles=new Set()
      for(let i=floor((x-reach)/256);i<=floor((x+reach)/256);i++)
      for(let j=floor((z-reach)/256);j<=floor((z+reach)/256);j++){
        const tile=data.blocks.get(key(i,j))
        if(tile)tiles.add(tile)
      }
      for(const tile of tiles)data.destructionTrees(tile,consider)
    }
    for(const [tree,amount,dir,f] of eligible)applyDamage(tree,amount,dir,f)
  }

  function ram({position,yaw,width,length,height,speed,mass,dt,direction}){
    const velocity=abs(speed)
    if(velocity<2.8||dt<=0)return false
    const effectiveMass=Number.isFinite(mass)&&mass>0?mass:width*length*height*135
    const momentum=effectiveMass*velocity
    if(momentum<scrapeMomentum)return false
    const c=cos(yaw),s=sin(yaw),sign=Math.sign(speed)
    const travel=velocity*dt
    const list=nearby(position.x,position.z,hypot(width*.5+.12,length*.5+.14+travel)+.5)
    if(!list?.length)return false
    const push=direction??new Vector3(sign*s,0,-sign*c)
    const origin=new Vector3(),ray=new Vector3()
    let knocked=false
    for(const tree of list){
      if(!isStandingTree(tree))continue
      const id=treeKey(tree.x,tree.z)
      let st=states.get(id)
      if(st?.felled||st?.ramUntil>clock)continue
      if(tree.y>position.y+height+.1||tree.y+tree.height<position.y+.06)continue
      const dx=tree.x-position.x,dz=tree.z-position.z
      const hw=width*.5+tree.radius+.12,half=length*.5+tree.radius+.14
      if(abs(dx*c+dz*s)>hw)continue
      const along=(dx*s-dz*c)*sign
      if(along>half||along<-half-travel)continue
      const hitY=clamp(position.y+height*.55,tree.y+.25,tree.y+tree.height-.1)
      const contact=new Vector3(tree.x,hitY,tree.z)
      origin.set(position.x,hitY,position.z)
      ray.subVectors(contact,origin)
      const span=ray.length()
      if(span>tree.radius+.06&&traceBeforeTree(origin,ray.multiplyScalar(1/span),span,tree.radius)<span-.023)continue
      if(!st){st={id,damage:0,felled:false};states.set(id,st)}
      st.ramUntil=clock+.45
      const threshold=toppleMomentum(tree)
      if(momentum<threshold){
        emit('wood',contact,.4,push)
        st.damage=min(durability(tree)-1,st.damage+12)
        continue
      }
      const force=min(28,velocity*(effectiveMass>=10000?1.6:1.05))
      if(fell(tree,push,force))knocked=true
    }
    return knocked
  }

  function undercut(x,z,reach){
    if(!states.size)return
    for(const s of states.values()){
      if(!s.felled)continue
      if((s.x-x)**2+(s.z-z)**2>(reach+s.length)**2)continue
      const nextBase=surface(s.x,s.z,s.y+.5)
      if(abs(nextBase-s.baseY)<.02&&abs(landAngleFor(s)-s.landAngle)<.01)continue
      s.baseY=nextBase
      s.landAngle=landAngleFor(s)
      if(s.settled){
        s.angle=s.landAngle
        solids.set(s,settledSolid(s))
      }
      meshDirty=true
    }
  }

  function advance(dt){
    clock+=dt
    if(!falling.size)return
    const stepDt=min(dt,.045)
    for(const s of falling){
      s.angVel+=(3.8*sin(max(.14,s.angle))+1.4)*stepDt
      s.angle+=s.angVel*stepDt
      if(s.angle>=s.landAngle){
        s.angle=s.landAngle
        if(!s.bounced&&s.angVel>.75){
          s.bounced=true
          s.angVel=-s.angVel*.22
          const mx=s.x+s.fx*s.length*.45,mz=s.z+s.fz*s.length*.45
          emit('wood',new Vector3(mx,s.baseY+.3,mz),.75)
        }else{
          s.settled=true
          s.angVel=0
          falling.delete(s)
          solids.set(s,settledSolid(s))
          const mesh=fallingMeshes.get(s.id)
          if(mesh){release(mesh);fallingMeshes.delete(s.id)}
          meshDirty=true
        }
      }
    }
  }

  function releaseGpu(){
    if(staticBatch){release(staticBatch);staticBatch=null}
    for(const mesh of fallingMeshes.values())release(mesh)
    fallingMeshes.clear()
    if(root.parent)root.removeFromParent()
  }

  function syncFalling(){
    for(const [id,mesh] of fallingMeshes){
      const s=states.get(id)
      if(!s||s.settled||!visibleIds.has(id)){
        release(mesh)
        fallingMeshes.delete(id)
      }
    }
    for(const s of falling){
      if(!visibleIds.has(s.id))continue
      let mesh=fallingMeshes.get(s.id)
      if(!mesh){
        const kit=new CityKit()
        drawFallenTrunk(kit,s,true)
        mesh=kit.put(root,'Falling street tree',!limited)
        if(!mesh)continue
        mesh.position.set(s.x,s.baseY+s.stumpH*.82,s.z)
        fallingMeshes.set(s.id,mesh)
      }
      axis.set(s.fz,0,-s.fx)
      if(axis.lengthSq()<1e-6)axis.set(1,0,0)
      else axis.normalize()
      quat.setFromAxisAngle(axis,s.angle)
      mesh.position.set(s.x,s.baseY+s.stumpH*.82,s.z)
      mesh.quaternion.copy(quat)
    }
  }

  function rebuildStatic(){
    if(staticBatch){release(staticBatch);staticBatch=null}
    const kit=new CityKit()
    for(const id of visibleIds){
      const s=states.get(id)
      if(!s?.felled)continue
      drawStump(kit,s)
      if(s.settled)drawFallenTrunk(kit,s,false)
    }
    staticBatch=kit.put(root,'Felled street trees and stumps',!limited)
  }

  function present(eye){
    if(!states.size||!eye){
      visibleIds.clear()
      releaseGpu()
      return
    }
    const max2=cullDist*cullDist
    if(!lastEye||lastEye.distanceToSquared(eye)>8**2){
      lastEye=new Vector3().copy(eye)
      const next=new Set()
      for(const s of states.values()){
        if(!s.felled)continue
        if((s.x-eye.x)**2+(s.z-eye.z)**2<=max2)next.add(s.id)
      }
      let changed=next.size!==visibleIds.size
      if(!changed)for(const id of next)if(!visibleIds.has(id)){changed=true;break}
      if(changed){visibleIds=next;meshDirty=true}
    }
    if(!visibleIds.size){
      releaseGpu()
      meshDirty=false
      return
    }
    if(!root.parent)scene.add(root)
    if(meshDirty){
      meshDirty=false
      rebuildStatic()
    }
    if(falling.size||fallingMeshes.size)syncFalling()
  }

  function dispose(){
    releaseGpu()
    for(const s of states.values())if(s.settled)solids.set(s,[])
    states.clear()
    falling.clear()
    visibleIds.clear()
  }

  return {
    impact,explode,ram,undercut,advance,present,dispose,
    isDown:(x,z)=>!!states.get(treeKey(x,z))?.felled,
    get version(){return version},
    get felledCount(){
      let n=0
      for(const s of states.values())if(s.felled)n++
      return n
    }
  }
}
