import {BufferGeometry,Color,DynamicDrawUsage,Float32BufferAttribute,InstancedMesh,MeshLambertMaterial,Object3D} from 'three'
import {V,clamp,rnd} from '../../engine/math.js'

const {cos,sin,min,max,sqrt}=Math
const concrete=[0xb4a58f,0x7b726a,0xd7cbb7,0x504b48]
const pebbles=[0x585453,0x393a3e,0x74716c,0x927a60]
const glass=[0x8dbabd,0xd9fcff,0x638998,0xd1e5ed]
const steel=[0xa9b4b5,0x485052,0x793f24,0xe1e6df]
const impacts={
  glass:{cue:'shatter',chips:18,tint:glass},
  chip:{chips:5,tint:concrete},
  metal:{cue:'panel',chips:7,tint:steel},
  breach:{cue:'fracture',chips:23,dust:5,shake:.062,tint:concrete},
  gravel:{cue:'gravel',chips:14,dust:3,shake:.022,tint:pebbles},
  creak:{cue:'strain',shake:.022},
  debris:{chips:5,dust:5,tint:concrete},
  floor:{cue:'fracture',chips:13,dust:9,shake:.089,tint:concrete},
  collapse:{cue:'landslide',chips:30,dust:16,shake:.185,tint:concrete},
  fire:{}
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

export function destructionEffects({scene,space,fx,audio,p,compact,software},eye=()=>p){
  const limited=compact||software
  const capacity=limited?72:180
  const pieces=[],spare=[],fires=[],soundUntil=new Map()
  const pose=new Object3D(),color=new Color()
  let time=0,mesh,shake=0,allowance=32

  function eject(spec,point,size,direction){
    if(!spec.chips||pieces.length>=capacity)return
    mesh??=fragments(scene,capacity)
    const shard=spec.tint===glass,metal=spec.tint===steel
    const count=min(capacity-pieces.length,Math.ceil(spec.chips*sqrt(size)*(limited?.67:1)))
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
    if(allowance<1||fx.plumes.live.length>=420)return
    fx.plumes.emit(point,v,tint,r,life,mode,opacity)
    allowance--
  }

  function emit(type,position,strength=1,direction){
    const spec=impacts[type]
    if(!spec)return
    const distance=p.distanceTo(position)
    const size=clamp(strength,.28,3)
    if(spec.shake)shake=max(shake,spec.shake*sqrt(size)*max(0,1-distance/80)**1.6)
    if(spec.cue&&distance<172&&time>=(soundUntil.get(spec.cue)??0)){
      soundUntil.set(spec.cue,time+(spec.dust?.17:.105))
      audio.play(spec.cue,position)
    }
    const visible=eye().distanceTo(position)
    if(visible>(spec.dust?520:174))return
    const point=V().copy(position)
    if(visible<142)eject(spec,point,size,direction)
    const count=Math.ceil((spec.dust??0)*(limited?.7:1))
    for(let i=0;i<count&&allowance>0;i++){
      const angle=i*2.4,speed=rnd(.6,3.2)*size
      const upward=rnd(.35,1.9)*size,velocity=V(cos(angle)*speed,upward,sin(angle)*speed)
      const start=point.clone().addScaledVector(velocity,.23)
      plume(start,velocity,i%3?0xb4a48c:0x695f58,rnd(1.32,3.16)*size,rnd(1.21,2.74),0,.72)
    }
    if((type==='fire'||type==='collapse')&&fires.length<(limited?4:10)){
      if(direction)point.addScaledVector(direction,-.32)
      fires.push({point,size,life:rnd(2.68,5.72),next:0})
    }
  }

  function burn(dt,view){
    for(let i=fires.length-1;i>=0;i--){
      const fire=fires[i],{point,size}=fire
      if((fire.life-=dt)<=0||view.distanceToSquared(point)>320**2){
        fires.splice(i,1)
        continue
      }
      if((fire.next-=dt)>0)continue
      fire.next=limited?.16:.087
      const r=size*min(1,fire.life)*rnd(.6,1.1)
      const hot=point.clone().add(V(rnd(-.32,.32)*r,.16*r,rnd(-.32,.32)*r))
      plume(hot,V(.32,rnd(1.35,3.2),-.18),0xff520d,.69*r,.39,3,.86)
      plume(hot,V(.12,1.93,-.07),0xffda65,.47*r,.26,3,.91)
      plume(hot,V(.62,rnd(1.65,2.93),-.26),0x413c38,1.54*r,1.83,0,.52)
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
    if(!shake)return
    camera.position.x+=shake*.46*sin(time*51)
    camera.position.y+=shake*.79*cos(time*39)
    camera.updateMatrixWorld()
  }
  return {emit,step,tremor}
}
