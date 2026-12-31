import {Group,InstancedMesh} from 'three'
import {spans} from '../streets/junctions.js'
import {profile} from '../geo/ribbon.js'
import {overCrossing} from '../railway/level.js'
import {Ballast} from './bed.js'
import {sleeperPitch,center,railHead,railTop} from './approaches.js'

const {ceil}=Math
const stone=0x89847b

function shoulder(batch,at,a,b,offset,w){
  const start=(offset+a)%sleeperPitch
  for(const side of [-1,1]){
    const inside=side*w,outside=side*(w+.319)
    batch.bed(at(a,inside),at(b,inside),at(b,outside,-.074),at(a,outside,-.074),
      start,start+b-a,inside,outside)
  }
}

function railFoot(batch,at,a,b){
  for(const sign of [-1,1]){
    const x=sign*center
    for(const s of [-1,1]){
      const lip=x+s*railHead/2
      batch.strip(2,0x584637,at(a,lip,railTop),at(b,lip,railTop),at(b,lip,.121),at(a,lip,.121))
      const toe=x+s*.077
      batch.strip(2,0x47362e,at(a,x,.087),at(b,x,.087),at(b,toe,.057),at(a,toe,.057))
    }
  }
}

function tie(batch,at,t){
  const side=1.3
  const a=t-.119,b=t+.119
  const p=at(a,-side,.049),q=at(b,-side,.049),r=at(b,side,.049),s=at(a,side,.049)
  batch.strip(3,stone,p,q,r,s)
  batch.strip(4,0x5b564a,p,q,at(b,-side-.011),at(a,-side-.011))
  batch.strip(4,0x5b564a,r,s,at(a,side+.011),at(b,side+.011))
  for(const x of [a,b]){
    const edge=x+(x<t?-.017:.017)
    batch.strip(4,0x57544e,at(x,-side,.049),at(x,side,.049),at(edge,side),at(edge,-side))
  }
  for(const c of [-center,center])for(const s of [-1,1]){
    const low=c+s*.184,high=c+s*.053
    batch.strip(5,0x433d34,at(t-.099,low,.05),at(t+.099,low,.05),at(t+.093,high,.091),at(t-.093,high,.091))
  }
}

let geometry
function repeat(root,u,material,transforms){
  if(!transforms.length)return
  if(!geometry){
    const pattern=new Ballast()
    tie(pattern,(x,z,y=0)=>[x,y,z],0)
    geometry=pattern.draw(new Group(),u).geometry
    geometry.userData.shared=true
  }
  const mesh=new InstancedMesh(geometry,material,transforms.length/16)
  mesh.instanceMatrix.array.set(transforms)
  mesh.name='Concrete sleepers and rail fasteners'
  mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  root.add(mesh)
}

// Keep the same mitres as the rail heads. Interpolate the narrow fittings
// across each section so a fastener does not need its own terrain lookup.
function cross(at,t,w){
  const a=at(t,-w),b=at(t,w),n=1/(w*2)
  const dx=(b[0]-a[0])*n,dy=(b[1]-a[1])*n,dz=(b[2]-a[2])*n
  return (side,h=0)=>[a[0]+dx*(side+w),a[1]+dy*(side+w)+h,a[2]+dz*(side+w)]
}

export function sleepers(root,data,x,z,u){
  const batch=new Ballast(),transforms=[]
  for(const f of data.junctions.tracks(x,z,64)){
    spans({x,z},f,part=>{
      const at=profile(data,f,part)
      const {first,last,step,offset,ux,uz}=part
      let left=cross(at,first*step,f.h/2)
      for(let i=first;i<last;i++){
        const a=i*step,b=(i+1)*step
        const head=left,right=cross(at,b,f.h/2)
        left=right
        if(f.planks&&overCrossing(f,part,a,b))continue
        const fitting=(t,z,h)=>(t===a?head:right)(z,h)
        if(!(f.flags&1))shoulder(batch,fitting,a,b,offset,f.h/2)
        railFoot(batch,fitting,a,b)
        const from=ceil((offset+a)/sleeperPitch),end=ceil((offset+b)/sleeperPitch)
        const [x,y,z]=head(0)
        const rise=(right(0)[1]-y)/step
        const tilt=(head(1)[1]-head(-1)[1])*.5
        for(let k=from;k<end;k++){
          const t=k*sleeperPitch-offset-a
          transforms.push(ux,rise,uz,0, 0,1,0,0, -uz,tilt,ux,0, x+t*ux,y+t*rise,z+t*uz,1)
        }
      }
    },64)
  }
  const rails=batch.draw(root,u)
  if(rails)repeat(root,u,rails.material,transforms)
}
