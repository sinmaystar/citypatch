// Model dimensions are available before streaming the kit. The archive
// stores one wheel in its own frame, plus one body in each of three LODs.
// Each decoded archive owns the cache for its body, wheel and cabin meshes.
import * as T from 'three'
import {catalogue} from './cars-list.js'
import {roadInstrumentLight,steeringPosture} from '../rider-controls.js'
export const garage=catalogue
const byID=new Map(garage.map(q=>[q.id,q]))
export function carSpec(id){
 const item=byID.get(id?.id??id)
 if(!item)throw Error('No such road car '+id)
 return item
}
export function readCars(raw,required=garage){
 const cache=new Map()
  const v=raw instanceof Uint8Array?raw:new Uint8Array(raw)
  const view=new DataView(v.buffer,v.byteOffset,v.byteLength)
  if(view.getUint32(0,true)!==0x31524453)throw Error('Invalid passenger car package')
  const length=view.getUint32(4,true)
  const header=JSON.parse(new TextDecoder().decode(v.subarray(8,length+8)))
  const offset=v.byteOffset+8+length,buffer=v.buffer
  const c=new T.Color()
  const palette=header.palette.map(([hex,treatment,finish])=>{
    c.setHex(hex)
    return [c.r,c.g,c.b,treatment,finish]
  })
  for(const q of required)if(!header.records[q.id])throw Error('Incomplete road car archive '+q.id)
 function part(position){
  const at=offset+position
  const [n,i]=new Uint32Array(buffer,at,2)
  return {n,i,p:new Int16Array(buffer,at+8,n*6),c:new Uint8Array(buffer,at+8+n*12,n*4),
     index:new Uint16Array(buffer,at+8+n*16,i)}
 }
 function geometry(q,lod,interior=false){
  const key=q.id+(interior?'/interior':'/'+lod)
  if(cache.has(key))return cache.get(key)
  const rec=header?.records?.[q.id]
  if(!rec)throw Error('Missing road car geometry for '+key)
  const body=part(rec[interior?6:lod*2]),wheel=interior?null:part(rec[lod*2+1])
  const count=body.n+4*(wheel?.n||0)
  const indices=new (count>65535?Uint32Array:Uint16Array)(body.i+4*(wheel?.i||0))
  const pos=new Float32Array(count*3),N=new Float32Array(count*3),C=new Float32Array(count*3),
    info=new Float32Array(count*3),axis=new Float32Array(count*4),doors=new Int8Array(count)
  let v=0,i=0
  function merge({n,p,c,index},x,y,z,pin,mirror=1){
     for(let j=0;j<n;j++){
        const u=(j+v)*3,k=(j+v)*4
        pos[u]=p[j]*.0001*mirror+x;pos[u+1]=p[j+n]*.0001+y;pos[u+2]=p[j+2*n]*.0001+z
        N[u]=p[j+3*n]*mirror/32767;N[u+1]=p[j+4*n]/32767;N[u+2]=p[j+5*n]/32767
        const colour=palette[c[j]]
        C[u]=colour[0];C[u+1]=colour[1];C[u+2]=colour[2]
        const treatment=interior&&colour[3]!==8&&colour[3]!==9?13:colour[3]
        info[u]=treatment
        info[u+1]=treatment>=3&&treatment<=5?colour[4]:c[j+2*n]/255
        info[u+2]=c[j+3*n]/127
        if(pin){
           axis[k]=x;axis[k+1]=y;axis[k+2]=z;axis[k+3]=pin+(c[j+n]===5?.25:0)
        }else if(c[j+n]===4)doors[v+j]=pos[u]<0?-1:1
        else if(c[j+n]===6||c[j+n]===7){
           const arm=c[j+n]-6
           const origin=q.wipers[arm].pivot
           axis[k]=origin[0];axis[k+1]=origin[1];axis[k+2]=origin[2];axis[k+3]=4+arm
        }else if(c[j+n]===3){
           axis[k]=q.wheel[0];axis[k+1]=q.wheel[1];axis[k+2]=q.wheel[2];axis[k+3]=3
        }
     }
     for(let j=0;j<index.length;j+=3){
        indices[i++]=index[j]+v
        indices[i++]=index[j+(mirror>0?1:2)]+v
        indices[i++]=index[j+(mirror>0?2:1)]+v
     }
     v+=n
  }
  merge(body,0,0,0,0)
  if(wheel)for(const s of [-1,1]){
    merge(wheel,s*q.track*.5,q.radius,q.rearZ,1,s)
    merge(wheel,s*q.track*.5,q.radius,q.frontZ,2,s)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(N,3))
  g.setAttribute('color',new T.BufferAttribute(C,3))
  g.setAttribute('treatment',new T.BufferAttribute(info,3))
  g.setAttribute('pivot',new T.BufferAttribute(axis,4))
  g.setAttribute('door',new T.BufferAttribute(doors,1))
  g.setIndex(new T.BufferAttribute(indices,1))
  g.computeBoundingBox();g.computeBoundingSphere()
  g.name=q.title+' • '+(interior?'Right hand drive':['Street','Traffic','Coachwork'][lod])
  cache.set(key,g)
  return g
 }
 function roadCar(id,lod=2){
  if(!Number.isInteger(lod)||lod<0||lod>2)throw RangeError('Road car detail level must be 0, 1 or 2')
  return geometry(carSpec(id),lod)
 }
 function cabin(id){return geometry(carSpec(id),2,true)}
 return {roadCar,cabin}
}

// The actor uses the seat's local coordinates as its standing frame. Offset
// that frame so the pelvis rests on the cushion and the ankle sits above
// the mat. The palms track the tilted rim under both roll and steering.
export function driverRig(seat,id){
 const q=carSpec(id)
 const {driverSeat,category}=q
 const [x,y,z]=driverSeat,[wx,wy,wz]=q.wheel
 const s=seat.scale.y=Math.min(1,Math.max(.883,(q.height-y-.112)/.961))
 seat.position.set(x,y-.849*s,z-.065)
 const v=()=>new T.Vector3()
 const g={hands:[v(),v()],axes:[v(),v()],feet:[v(),v()],angles:[0,0],
    bend:0,turn:0,force:0,brake:0,wave:0}
 seat.userData.rider={
    contacts:g,posture:steeringPosture(g,.103),apparel:{relaxed:true,openGrip:true,stowPouch:true},
    elbowTuck:[.279,.637],kneeChamber:.87,legSplay:.044,instrumentLight:roadInstrumentLight
 }
 const high=category==='suv'||category==='crossover'
 const tall=category==='van'||category==='mpv'
 const sport=category==='sports'||category==='coupe'
 const sill=q.floor??(tall?.297:high?.226:.145)
 const R=q.wheelRadius,c=Math.cos(q.wheelTilt),h=Math.sin(q.wheelTilt)
 function pose(steeringRad=0,turn=0,speed=0,accel=0,brake=false,dt=0){
    const {damp,clamp}=T.MathUtils
    const ease=(a,b,k)=>dt?damp(a,b,k,dt):b
    g.turn=ease(g.turn,turn,10)
    g.force=ease(g.force,clamp(accel*.037,-1,1),11)
    g.brake=ease(g.brake,brake?1:0,18)
    g.bend=ease(g.bend,turn*clamp(Math.abs(speed)*.106,0,1),8)
    for(let j=0;j<2;j++){
       const side=j?1:-1,a=side*.211+steeringRad
       const up=side*R*Math.sin(a)
       g.hands[j].set(wx+side*R*Math.cos(a)-x,(wy+c*up-seat.position.y)/s,wz-h*up-seat.position.z)
       g.axes[j].set(Math.sin(a),-c*Math.cos(a)/s,h*Math.cos(a)).normalize()
       g.angles[j]=j?.228-.073*g.brake:.163
       g.feet[j].set(side*.122-(j?.072*g.brake:0),(sill+.108+(j?.015*g.brake:0)-seat.position.y)/s,
           (sport?-.723:tall?-.505:-.584)+(j?.025*g.brake:.04))
    }
 }
 pose()
 return pose
}
