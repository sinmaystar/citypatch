import * as T from 'three'
import { p, glow, joint, piece, sides, half, pi } from '../../../src/models/actors/actors-model.js'

const {sin,cos}=Math

// Keep a short history of the actual edge in pilot space. The glint pauses
// with the swing clock during a hit stop and clears on a weapon change.
export function bladeTrail() {
  const count=18, samples=Array.from({length:count},()=>({base:new T.Vector3(),tip:new T.Vector3(),time:0}))
  const geometry=new T.BufferGeometry(), indices=[]
  const vertices=new T.BufferAttribute(new Float32Array(count*3*3),3)
  const colors=new T.BufferAttribute(new Float32Array(count*3*4),4)
  for(let i=0;i<count-1;i++)for(let j=0;j<2;j++){
    const a=i*3+j
    indices.push(a,a+1,a+3,a+3,a+1,a+4)
  }
  geometry.setAttribute('position',vertices)
  geometry.setAttribute('color',colors)
  geometry.setIndex(indices)
  const ribbon=new T.Mesh(geometry,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false
  }))
  ribbon.name='Cutlass trail'
  ribbon.frustumCulled=false
  ribbon.visible=false
  const mid=new T.Vector3()
  let size=0
  function update(active,phase,finisher,transform){
    ribbon.visible=false
    if(!active||phase<.15||phase>.82){size=0;return}
    if(size&&phase<samples[0].time)size=0
    if(!size||phase>samples[0].time){
      const sample=samples.pop()
      sample.time=phase
      sample.base.set(0,0,-.46).applyMatrix4(transform)
      sample.tip.set(0,.051,-.994).applyMatrix4(transform)
      samples.unshift(sample)
      size=Math.min(count,size+1)
    }
    const fade=1-T.MathUtils.smoothstep(phase,.56,.81)
    let n=0
    for(const {base,tip,time} of samples){
      if(n>=size)break
      const next=samples[Math.min(n+1,size-1)],travel=next.tip.distanceTo(tip)
      const speed=T.MathUtils.smoothstep(travel/Math.max(.001,time-next.time),.56,3.6)
      const opacity=Math.max(0,1-(phase-time)/.192)*fade*speed
      mid.lerpVectors(base,tip,.937)
      vertices.setXYZ(n*3,base.x,base.y,base.z)
      vertices.setXYZ(n*3+1,mid.x,mid.y,mid.z)
      vertices.setXYZ(n*3+2,tip.x,tip.y,tip.z)
      colors.setXYZW(n*3,.74,.87,.99,0)
      colors.setXYZW(n*3+1,.62,.83,1,opacity*(finisher?.274:.181))
      colors.setXYZW(n*3+2,1,.978,.929,opacity*.84)
      n++
      if(!opacity)break
    }
    vertices.needsUpdate=colors.needsUpdate=true
    geometry.setDrawRange(0,(n-1)*12)
    ribbon.visible=n>1
  }
  return {object:ribbon,update,dispose(){geometry.dispose();ribbon.material.dispose()}}
}

// One sector per type of swing. Correct for each machine's non-uniform
// scale so the outside line marks its reach, including the pending lunge.
function warningSector(root,angle){
  const group=joint(root,0,.044,0)
  const point=a=>[sin(a*angle),0,-cos(a*angle)]
  piece(group,'danger-wedge-'+angle,glow,({bar})=>{
    for(let i=0;i<14;i++)bar(i%2?p.orange:p.honey,point((i-7)/7),point((i-6)/7),.012,6)
    for(const s of sides)bar(p.red,[.06*s,0,-.16],point(s),.008,6)
  })
  function sector(inner,color){
    const geometry=new T.RingGeometry(inner,1,24,1,half-angle,angle*2)
    const mat=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,toneMapped:false})
    const mesh=new T.Mesh(geometry,mat)
    mesh.rotation.x=-half
    group.add(mesh)
    return mesh
  }
  const band=sector(.163,0xff411b),timer=sector(.965,0xffee88)
  return (danger,wind)=>{
    group.visible=!!danger&&danger.arc===angle
    if(!group.visible)return
    group.scale.set(danger.reach/root.scale.x,1,danger.reach/root.scale.z)
    band.material.opacity=danger.locked?.19:.08
    timer.material.opacity=danger.locked?.92:.52
    timer.scale.setScalar(.19+.81*wind)
  }
}

export function warning(root,kind) {
  const brute=kind==='brute'
  // HUD owns the above-head indicator. Anticipation in the world comes
  // from a charging muzzle or the heavy's footprint on the deck.
  let beacon
  const arcs=brute&&new Map()
  let shield
  if(kind==='boss'){
    const tint=new T.MeshBasicMaterial({color:0x52efff,transparent:true,depthWrite:false,opacity:.54})
    shield=joint(root,0,1,0)
    piece(shield,'shield-rings',tint,({ring,bar})=>{
      for(const s of sides){
        ring(p.white,0,s*.739,0,.793,.011,half,0,16)
        ring(p.white,0,s*.808,0,.771,.021,half,0,16)
      }
      for(let i=0;i<8;i++) {
        const x=sin(i*pi/4),z=cos(i*pi/4)
        bar(p.white,[.792*x,-.74,.792*z],[.844*x,-.49,.844*z],.019)
        bar(p.white,[.792*x,.74,.792*z],[.844*x,.49,.844*z],.019)
      }
    })
    const shell=new T.Mesh(new T.IcosahedronGeometry(1,1),
      new T.MeshBasicMaterial({color:0x3ecaff,transparent:true,depthWrite:false,opacity:.116}))
    shell.scale.set(.92,1.24,.92)
    shield.add(shell)
    root.userData.protect=on=>{shield.visible=on}
  }
  return (t,wind,protectedNow=false,danger=null)=>{
    if(!brute&&wind>0&&!beacon){
      beacon=piece(root.userData.muzzle,'charged-barrel',glow,({ring,ball})=>{
        ring(p.orange,0,0,-.06,.132,.023,0,0,12)
        ball(0xffed75,0,0,-.066,.082)
      })
    }
    if(beacon){
      beacon.visible=wind>0
      beacon.scale.setScalar(.4+wind*1.03)
    }
    if(arcs){
      if(danger&&!arcs.has(danger.arc))arcs.set(danger.arc,warningSector(root,danger.arc))
      for(const update of arcs.values())update(danger,wind)
    }
    if(shield){
      shield.visible=protectedNow
      shield.rotation.y=t*.557
    }
  }
}
