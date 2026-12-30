import {BufferGeometry,Color,DynamicDrawUsage,Float32BufferAttribute,InstancedMesh,MeshLambertMaterial,Object3D} from 'three'
import {V,clamp,rnd} from '../../engine/math.js'

const {cos,sin,min,max,sqrt}=Math
const concrete=[0xb4a58f,0x7b726a,0xd7cbb7,0x504b48]
const pebbles=[0x585453,0x393a3e,0x74716c,0x927a60]
const glass=[0x8dbabd,0xd9fcff,0x638998,0xd1e5ed]
const steel=[0xa9b4b5,0x485052,0x793f24,0xe1e6df]
const bark=[0x6a4e37,0x8b6a48,0x523b29,0xb8966b]
const leaves=[0x4c6b32,0x3b5826,0x6a4e37,0x708b3e]
const impacts={
  glass:{cue:'shatter',chips:18,tint:glass},
  chip:{chips:5,tint:concrete},
  metal:{cue:'panel',chips:7,tint:steel},
  wood:{cue:'fracture',chips:10,tint:bark},
  foliage:{cue:'fracture',chips:22,dust:2,shake:.028,tint:leaves},
  breach:{cue:'fracture',chips:23,dust:5,shake:.062,tint:concrete},
  gravel:{cue:'gravel',chips:14,dust:3,shake:.022,tint:pebbles},
  creak:{cue:'strain',shake:.022},
  debris:{chips:5,dust:5,tint:concrete},
  floor:{cue:'fracture',chips:13,dust:9,shake:.089,tint:concrete},
  collapse:{cue:'landslide',chips:30,dust:16,shake:.185,tint:concrete},
  fire:{},
  ember:{}
}

function fragmentShape(){
  const base=[[-.49,-.45,-.38],[-.16,-.46,.5],[.47,-.49,.04],[.28,-.43,-.48]]
  const crown=[[-.33,.47,-.21],[-.07,.12,.43],[.5,.26,-.04],[.22,.36,-.41]]
  const triangles=[]
  const face=(a,b,c,d)=>triangles.push(...a,...b,...c,...a,...c,...d)
  face(...crown)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    face(base[i],base[j],crown[j],crown[i])
  }
  face(...base.reverse())
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(triangles,3))
  g.computeVertexNormals()
  return g
}

function fragments(scene,capacity){
  const mesh=new InstancedMesh(fragmentShape(),new MeshLambertMaterial(),capacity)
  mesh.name='Airborne shards'
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.count=0
  scene.add(mesh)
  return mesh
}

export function destructionEffects({scene,space,fx,audio,p,compact,software,reducedMotion=false},eye=()=>p){
  const limited=!!(compact||software),calm=!!reducedMotion
  const capacity=calm?48:limited?72:180
  const maxFires=calm?3:limited?4:10
  const fireCull=calm?120:limited?180:280
  const plumeCap=limited?260:420
  const pieces=[],spare=[],fires=[],soundUntil=new Map()
  const pose=new Object3D(),color=new Color()
  let time=0,mesh,shake=0,allowance=32

  function eject(spec,point,size,direction){
    if(!spec.chips||pieces.length>=capacity)return
    mesh??=fragments(scene,capacity)
    const shard=spec.tint===glass,metal=spec.tint===steel
    const scale=calm?.35:limited?.67:1
    const count=min(capacity-pieces.length,Math.ceil(spec.chips*sqrt(size)*scale))
    for(let i=0;i<count;i++){
      const f=spare.pop()??{p:V(),v:V()}
      const angle=rnd(-Math.PI,Math.PI),speed=rnd(1.6,5.8)*sqrt(size)
      f.p.copy(point)
      f.v.set(speed*cos(angle),rnd(1.1,shard?3.3:6.8)*sqrt(size),speed*sin(angle))
      if(direction)f.v.addScaledVector(direction,-speed*.56)
      f.spin=rnd(-12,12);f.angle=rnd(-Math.PI,Math.PI);f.age=0;f.life=rnd(.85,1.94)
      f.length=(.048+.183*rnd(0,1)**2)*sqrt(size)*(spec.dust?1.15:1)
      f.width=f.length*rnd(.33,.92)
      f.depth=f.length*(shard?.041:metal?.14:rnd(.24,.69))
      f.tint=spec.tint[i%spec.tint.length]
      pieces.push(f)
    }
  }

  function plume(point,v,tint,r,life,mode,opacity){
    if(allowance<1||fx.plumes.live.length>=plumeCap)return
    fx.plumes.emit(point,v,tint,r,life,mode,opacity)
    allowance--
  }

  function emit(type,position,strength=1,direction){
    const spec=impacts[type]
    if(!spec)return
    const distance=p.distanceTo(position)
    const size=clamp(strength,.28,3)
    if(spec.shake&&!calm)shake=max(shake,spec.shake*sqrt(size)*max(0,1-distance/80)**1.6)
    if(spec.cue&&distance<172&&time>=(soundUntil.get(spec.cue)??0)){
      soundUntil.set(spec.cue,time+(spec.dust?.17:.105))
      audio.play(spec.cue,position)
    }
    const visible=eye().distanceTo(position)
    if(visible>(spec.dust?520:174))return
    const point=V().copy(position)
    if(visible<142)eject(spec,point,size,direction)
    const count=Math.ceil((spec.dust??0)*(calm?.45:limited?.7:1))
    for(let i=0;i<count&&allowance>0;i++){
      const angle=i*2.4,speed=rnd(.6,3.2)*size
      const upward=rnd(.35,1.9)*size,velocity=V(cos(angle)*speed,upward,sin(angle)*speed)
      const start=point.clone().addScaledVector(velocity,.23)
      plume(start,velocity,i%3?0xb4a48c:0x695f58,rnd(1.32,3.16)*size,rnd(1.21,2.74),0,.72)
    }
    if((type==='fire'||type==='collapse'||type==='ember')&&visible<fireCull){
      const firePos=point.clone()
      if(direction&&type!=='ember')firePos.addScaledVector(direction,-.32)
      const collapse=type==='collapse',emberOnly=type==='ember'
      const flame=emberOnly?0:collapse
        ?(calm?rnd(1.5,2.2):limited?rnd(2.8,4.0):rnd(4.0,5.6))
        :(calm?rnd(1.2,1.8):limited?rnd(2.2,3.2):rnd(2.8,4.5))
      const total=collapse
        ?(calm?rnd(5.5,7.5):limited?rnd(11.5,16.0):rnd(20.0,29.0))
        :emberOnly
          ?(calm?rnd(5.0,7.0):limited?rnd(10.0,14.5):rnd(17.0,25.0))
          :(calm?rnd(4.5,6.5):limited?rnd(9.5,13.5):rnd(15.5,22.0))
      const existing=fires.find(f=>f.point.distanceToSquared(firePos)<2.4**2)
      if(existing){
        existing.size=max(existing.size,size)
        existing.total=max(existing.total-existing.age,total)+existing.age
        if(flame>0)existing.flame=max(existing.flame,existing.age+flame)
      }else{
        if(fires.length>=maxFires&&!emberOnly){
          let victim=-1,farthest=-1
          const origin=eye()
          for(let i=0;i<fires.length;i++){
            const f=fires[i]
            if(f.age<f.flame)continue
            const d2=origin.distanceToSquared(f.point)
            if(d2>farthest){farthest=d2;victim=i}
          }
          if(victim>=0)fires.splice(victim,1)
        }
        if(fires.length<maxFires)fires.push({point:firePos,size,age:0,flame,total,next:0})
      }
    }
  }

  function burn(dt,view){
    const limit2=fireCull*fireCull
    for(let i=fires.length-1;i>=0;i--){
      const fire=fires[i],{point,size}=fire
      if((fire.age+=dt)>=fire.total||view.distanceToSquared(point)>limit2){
        fires.splice(i,1)
        continue
      }
      if((fire.next-=dt)>0)continue
      if(fire.age<fire.flame){
        fire.next=calm?.32:limited?.16:.087
        const active=clamp(1-(fire.age/max(.01,fire.flame))*.45,.35,1)
        const r=size*active*rnd(.6,1.1)
        const hot=point.clone().add(V(rnd(-.32,.32)*r,.16*r,rnd(-.32,.32)*r))
        plume(hot,V(.32,rnd(1.35,3.2),-.18),0xff520d,.69*r,.39,3,calm?.68:.86)
        if(!calm)plume(hot,V(.12,1.93,-.07),0xffda65,.47*r,.26,3,.91)
        plume(hot,V(.62,rnd(1.65,2.93),-.26),0x413c38,1.54*r,calm?1.35:1.83,0,calm?.36:.52)
        continue
      }
      const tail=max(.01,fire.total-fire.flame)
      const smolder=clamp(1-(fire.age-fire.flame)/tail,0,1)
      fire.next=(calm?.92:limited?.52:.28)+(1-smolder)*(calm?.65:limited?.55:.44)
      const r=size*(.46+.58*smolder)*rnd(.78,1.08)
      const drift=point.clone().add(V(rnd(-.45,.45)*r,.12*r,rnd(-.45,.45)*r))
      const ash=smolder>.45?0x4b4642:0x67635f
      const opacity=(.11+.30*smolder)*(calm?.65:1)
      plume(drift,V(.42,rnd(.85,1.65)*(.55+.45*smolder),-.18),ash,1.38*r,calm?1.25:rnd(1.75,2.55),0,opacity)
      if(!calm&&smolder>.18&&rnd(0,1)<.45+.45*smolder){
        const ember=drift.clone().add(V(rnd(-.28,.28)*r,.08*r,rnd(-.28,.28)*r))
        const tint=smolder>.55?0xff6212:0xd9430c
        plume(ember,V(.18,rnd(.9,1.85),-.12),tint,(.14+.18*smolder)*size,rnd(.38,.72),4,.38+.48*smolder)
      }
    }
  }

  function step(dt,view=eye()){
    time+=dt
    shake=max(0,shake-dt*.38)
    allowance=min(32,allowance+dt*(limited?76:142))
    if(fires.length)burn(dt,view)
    if(!pieces.length)return
    let n=0
    for(const f of pieces){
      if((f.age+=dt)>=f.life||view.distanceToSquared(f.p)>162**2){spare.push(f);continue}
      const y=f.p.y
      f.angle+=dt*f.spin
      f.v.y-=14.7*dt
      f.p.addScaledVector(f.v,dt)
      if(f.v.y<0){
        const floor=space.ground(f.p.x,f.p.z,y+.08)+f.depth*.42
        if(f.p.y<floor){
          f.p.y=floor
          f.v.multiplyScalar(.53);f.v.y*=-.57;f.spin*=.64
          if(f.v.y<.45)f.life=min(f.life,f.age+.19)
        }
      }
      const angle=f.angle
      pose.position.copy(f.p)
      pose.rotation.set(angle,angle*.79,angle*.54)
      pose.scale.set(f.width,f.depth,f.length).multiplyScalar(min(1,(f.life-f.age)*4))
      pose.updateMatrix()
      mesh.setMatrixAt(n,pose.matrix)
      mesh.setColorAt(n,color.setHex(f.tint))
      pieces[n++]=f
    }
    pieces.length=mesh.count=n
    if(n)mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true
  }

  function tremor(camera){
    if(!shake||calm)return
    camera.position.x+=shake*.46*sin(time*51)
    camera.position.y+=shake*.79*cos(time*39)
    camera.updateMatrixWorld()
  }
  return {emit,step,tremor,activeFires:()=>fires.length}
}
