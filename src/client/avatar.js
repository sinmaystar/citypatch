import {Vector3} from 'three'
import {poseBuffer} from '../models/actors/pose-buffer.js'
import {followTransform} from '../models/transform-link.js'

export function xyz({x,y,z}){
  return {x,y,z}
}

export function playerSnapshot(g){
  const {yaw,pitch,face,hp,maxHp,down}=g
  return Object.freeze({...xyz(g.p),yaw,pitch,face,hp,maxHp,down,
    airborne:!!g.air,noiseRadius:g.noiseRadius??0,
    low:g.low??0,invulnerableFor:g.invul??0,
    seated:!!g.mount,grounded:!(g.air||g.swim),swimming:!!g.swim,velocity:Object.freeze(xyz(g.vel))})
}

function unseat(g){
  if(!g.mount)return
  g.scene.add(g.hero)
  g.mount.anchor.removeFromParent()
  g.hero.position.copy(g.p)
  g.hero.rotation.set(0,-g.face,0)
  g.hero.scale.setScalar(1)
  g.mount=null
}

function stopMountMotion(g){
  const motion=g.mountMotion
  g.mountMotion=undefined
  if(motion){
    if(!g.mount)g.hero.scale.setScalar(1)
    motion.driver.reset()
  }
}

function cut(g){
  g.lastLook=g.t
  g.viewStart=0
  g.cameraCut=true
  g.glance=g.glancePitch=g.camDist=g.camDistance=0
  g.lastGround=g.p.y
  g.nearWall?.setComponents(0,1,0,1000)
}

function settle(g){
  g.vel.set(0,0,0)
  g.air=g.swim=false
  g.locomotionPose=undefined
  g.noiseRadius=0
  g.shake=g.low=0
  cut(g)
}

export function acquireAvatar(g){
  const camera=g.camera.clone(false)
  const {visible}=g.hero
  const head=g.hero.userData.headJoint,showHead=head?.visible
  const {mount,gesture,motion,casual}=g
  const start=g.p.clone()
  g.locomotionPose=undefined
  return reason=>{
    g.locomotionPose=undefined
    if(g.mount!==mount)unseat(g)
    if(!mount&&reason!=='leave')stopMountMotion(g)
    g.gesture=gesture
    g.hero.userData.hold?.(gesture?.object)
    g.motion=motion
    g.casual=casual
    g.hero.visible=visible
    if(head)head.visible=showHead
    g.camera.copy(camera,false)
    if(['fault','cancel'].includes(reason))g.p.copy(start)
    if(!mount&&!g.air)g.vel.set(0,0,0)
    cut(g)
  }
}

const walkFields={
  ...Object.fromEntries(['sprint','jump','lowered','handsFree','stairAssist','snapFacing','followSlope']
    .map(key=>[key,value=>typeof value==='boolean'])),
  ...Object.fromEntries(['height','response','turnRate'].map(key=>[key,value=>Number.isFinite(value)&&value>0])),
  heading:Number.isFinite,face:Number.isFinite,speed:Number.isFinite,
  motion:value=>Number.isFinite(value?.x)&&Number.isFinite(value?.z)&&
    (value.velocityScale===undefined||Number.isFinite(value.velocityScale))
}

export function avatar(g,focus,cleanup,locomotion=new Map()){
  let live=true
  cleanup?.(()=>{
    live=false
    if(g.mount?.owner===focus)unseat(g)
    if(g.mountMotion?.owner===focus)stopMountMotion(g)
  })
  function owner(){
    if(!live)throw Error('Avatar capability released')
    if(!focus.owns)throw Error('Avatar control requires foreground ownership')
  }
  function align(){
    if(g.mount||!focus.owns)return
    g.hero.position.copy(g.p)
    g.hero.position.y+=g.locomotionPose?.offsetY??0
    g.hero.rotation.y=-g.face
  }
  return Object.freeze({
    settle(){owner();settle(g)},
    walk(dt,input,options){
      owner()
      if(g.mount)throw Error('Dismount before walking')
      if(options)for(const [key,value] of Object.entries(options)){
        if(!Object.hasOwn(walkFields,key)||value!==undefined&&!walkFields[key](value))
          throw TypeError('Invalid avatar.walk field: '+key)
      }
      return g.walk(dt,input,options)
    },
    pose(patch){
      owner()
      if(patch.offset)g.hero.position.copy(patch.offset)
      if(patch.rotation){
        const {x,y,z,order='XYZ'}=patch.rotation
        g.hero.rotation.set(x,y,z,order)
      }
      if(typeof patch.scale==='number')g.hero.scale.setScalar(patch.scale)
      else if(patch.scale)g.hero.scale.copy(patch.scale)
      if(patch.headVisible!=null&&g.hero.userData.headJoint)g.hero.userData.headJoint.visible=patch.headVisible
      if(patch.position)g.p.copy(patch.position)
      if(patch.velocity)g.vel.copy(patch.velocity)
      if(patch.airborne!=null)g.air=!!patch.airborne
      if(patch.swimming!=null)g.swim=!!patch.swimming
      if(patch.visible!=null)g.hero.visible=patch.visible
      for(const field of ['yaw','pitch','face','shake']){
        if(Number.isFinite(patch[field]))g[field]=patch[field]
      }
      if(patch.invulnerableFor>0)g.invul=Math.max(g.invul||0,patch.invulnerableFor)
    },
    seat(parent,pose){
      owner()
      if(!parent?.isObject3D||!pose||typeof pose!=='object')throw TypeError('A seat requires a model transform and rider pose')
      const create=pose.transition?.create
      if(pose.transition&&typeof create!=='function')
        throw TypeError('A seat transition requires a create callback')
      if(create!==g.mountMotion?.create||create&&g.mountMotion?.owner!==focus){
        stopMountMotion(g)
        if(create){
          const driver=create()
          if(typeof driver?.advance!=='function'||typeof driver.reset!=='function')
            throw TypeError('A seat transition requires advance and reset callbacks')
          const buffer=poseBuffer(),target=buffer.bind(g.hero)
          const motion={create,driver,owner:focus,advance(input,dt){
            const seat=g.mount
            return buffer.edit([target],()=>driver.advance(target,input,dt),
              ()=>g.mountMotion===motion&&g.mount===seat)
          }}
          g.mountMotion=motion
        }
      }
      if(g.mount)unseat(g)
      const approach={position:g.p.clone(),yaw:g.yaw,pitch:g.pitch,face:g.face}
      const anchor=followTransform(parent)
      g.scene.add(anchor)
      anchor.add(g.hero)
      g.hero.position.set(0,0,0)
      g.hero.rotation.set(0,0,0)
      g.hero.scale.setScalar(1)
      const motion=Object.freeze({seat:parent,pose,approach:Object.freeze({...approach,position:approach.position.clone()})})
      const mount=g.mount={seat:parent,pose,anchor,motion,owner:focus,crossing:!!create}
      const crossing=()=>g.mount===mount&&mount.crossing
      return Object.freeze({
        get crossing(){return crossing()},
        cancel(){
          owner()
          if(!crossing())return false
          g.p.copy(approach.position)
          g.yaw=approach.yaw;g.pitch=approach.pitch;g.face=approach.face
          unseat(g)
          cut(g)
          return true
        }
      })
    },
    unseat(){owner();unseat(g)},
    locomotion(frame,{outfit,offsetY=0}={}){
      if(!live)throw Error('Avatar capability released')
      if(typeof frame!=='function')throw TypeError('Locomotion pose requires a frame callback')
      if(!Number.isFinite(offsetY))throw TypeError('Invalid locomotion offset')
      const token=Symbol('locomotion pose')
      const pose=Object.freeze({frame,outfit,offsetY})
      locomotion.set(token,pose)
      cleanup(()=>{
        locomotion.delete(token)
        if(g.locomotionPose===pose)g.locomotionPose=undefined
      })
      return token
    },
    articulation(provider){
      const release=g.hero.userData.articulation(provider,()=>focus.owns)
      cleanup(release)
      return release
    },
    outfit(build){
      if(!live)throw Error('Avatar capability released')
      const outfit=g.hero.userData.outfit(build)
      cleanup?.(outfit.remove)
      return outfit
    },
    attach(socket,object,{pose}={}){
      const detach=g.hero.userData.attach(socket,object,{pose})
      cleanup(detach)
      return detach
    },
    gesture(value){owner();g.gesture=value},
    motion(value){
      owner()
      g.motion=value
      if(typeof value?.casual==='boolean')g.casual=value.casual
    },
    anchor(name,{offset=new Vector3()}={}){
      align()
      return g.hero.userData.anchor(name,new Vector3().copy(offset))
    },
    repose(animation,{replace=false}={}){
      owner()
      align()
      g.hero.userData.repose(animation,replace)
    },
    checkpoint(point){owner();g.checkpoint=structuredClone(point)},
    heal(amount){
      if(Number.isFinite(amount)&&amount>0)g.hp=Math.min(g.maxHp,g.hp+amount)
    },
    damage(amount,{bearing,invulnerableFor=0,shake=0}={}){
      if(g.down||g.invul>0||!Number.isFinite(amount)||amount<=0)return false
      g.invul=invulnerableFor
      g.shake=Math.max(g.shake??0,shake)
      g.hp=Math.max(0,g.hp-amount)
      g.hurt=1
      g.safe=0
      g.hitBearing=bearing
      g.plugins?.damaged({amount,bearing})
      if(!g.hp)g.die?.()
      return true
    }
  })
}

export function cameraTools(g){
  const view=g.camera.clone(false)
  return Object.freeze({
    get view(){return view.copy(g.camera,false)},
    cut(){cut(g)},
    hideAvatar(){g.hero.visible=false}
  })
}
