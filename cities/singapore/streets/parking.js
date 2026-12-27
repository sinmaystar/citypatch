// Surface parking only. Surveyed parking blocks, traffic access and
// missing bay positions are rebuilt off-line by cities/singapore/art/sg-street-parking.
// The live index contains stable slot identities for the city's garage.
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
import {areas} from '../art/sg-street-parking/areas.js'
import {contains} from '../map/data.js'
import {t} from '../places/messages.js'
const {floor,min,max,abs,cos,sin,atan2}=Math
const key=(x,z)=>floor(x/32)+floor(z/32)*4096
function put(cells,k,a){
 let list=cells.get(k)
 if(!list)cells.set(k,list=[])
 list.push(a)
}
function read(){
 const data=atob(areas),bytes=new Uint8Array(data.length)
 for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
 return JSON.parse(new TextDecoder().decode(gunzipSync(bytes)))
}
function polygon(v){
 const pts=new Float32Array(v.length*2)
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 for(let i=0;i<v.length;i++){
    const x=pts[2*i]=v[i][0]/64,z=pts[2*i+1]=v[i][1]/64
    left=min(x,left);right=max(x,right);top=min(z,top);bottom=max(z,bottom)
 }
 return {pts,left,right,top,bottom}
}
function excludes(sg,x,z){
 if(sg.inside(x,z)||sg.land(x,z)<.22)return true
 if(sg.rail?.blocked(x,z,3.485)||sg.rail?.nearestGate?.(x,z,6.11))return true
 return sg.gardenPlan?.(x,z)||sg.durians?.clear(x,z)||sg.airsideClear?.(x,z)||sg.inJewel?.(x,z)
}
export function installParking(sg){
 if(sg.parking)return sg.parking
 const lots=[],surfaces=new Map(),bays=new Map(),tiles=new Map(),planting=new Map(),gates=new Map(),lamps=[]
 let count=0
 for(const [osm,name,ref,style,groups,entry,positions,arrows,garden=[]] of read()){
    const [gx,gz,angle,side,offset]=entry
    const gate={x:gx/64,z:gz/64,yaw:angle/1e5,side:side/1e3,offset:(offset??0)/1e3}
    const lot={osm,subject:name,name:name||ref||t('parking.generic'),ref,style,gate,x:0,z:0,slots:[],arrows,groups:[],garden:[]}
    let sumX=0,sumZ=0,id=0
    for(const p of positions){
      const x=p[0]/64,z=p[1]/64,yaw=p[2]/1e5,width=p[3]/1000,length=p[4]/1000
      if(excludes(sg,x,z))continue
      const rx=cos(yaw),rz=sin(yaw),dx=rx*width*.48,dz=rz*width*.48
      const fx=rz*length*.48,fz=-rx*length*.48
      if(sg.inside(x+fx+dx,z+fz+dz)||sg.inside(x+fx-dx,z+fz-dz)||
         sg.inside(x-fx+dx,z-fz+dz)||sg.inside(x-fx-dx,z-fz-dz)||sg.inside(x+rz*5.72,z-rx*5.72))continue
      const pitch=atan2(sg.land(x+1.425*rz,z-1.425*rx)-sg.land(x-1.425*rz,z+1.425*rx),2.85)
      const roll=atan2(sg.land(x+.83*rx,z+.83*rz)-sg.land(x-.83*rx,z-.83*rz),1.66)
      // A terraced reservoir bank can invalidate a once-flat pair of bays.
      // Avoid spawning sideways across a grade steeper than ten degrees.
      if(max(abs(pitch),abs(roll))>.17453)continue
      const y=sg.land(x,z)+.024
      const a={x,y,z,yaw,width,length,pitch,roll,lot,id:++id}
      lot.slots.push(a)
      sumX+=x;sumZ+=z
    }
    if(id<2)continue
    lot.x=sumX/id;lot.z=sumZ/id;count+=id
    if(!name){
       const f=sg.road(gate.x,gate.z,21)?.f
       if(f?.name){lot.subject=f.name;lot.name=t('parking.road',{name:f.name})}
    }
    for(const group of groups){
       const shape=polygon(group[0])
       shape.holes=group.slice(1).map(polygon)
       lot.groups.push(shape)
       for(let i=floor(shape.left/32);i<=floor(shape.right/32);i++)
       for(let j=floor(shape.top/32);j<=floor(shape.bottom/32);j++)put(surfaces,i+4096*j,shape)
    }
    for(const bay of lot.slots)put(bays,key(bay.x,bay.z),bay)
    // Adjacent HDB sections often share a single gate. Retain one
    // entry marking and display both official references on it.
    const k0=key(gate.x,gate.z)
    for(let i=-1;i<=1&&!gate.shared;i++)for(let j=-4096;j<=4096;j+=4096){
       const cell=gates.get(k0+i+j)
       if(!cell)continue
       const first=cell.find(a=>(a.gate.x-gate.x)**2+(a.gate.z-gate.z)**2<91)
       if(!first)continue
       gate.shared=true
       if(ref&&first.ref&&ref!==first.ref)first.gate.title=first.ref+' / '+ref
       break
    }
    if(!gate.shared){
      put(gates,k0,lot)
      if(gate.side){
        const a=cos(gate.yaw),b=sin(gate.yaw),u=gate.side,t=gate.offset-.729
        const X=gate.x+a*u+b*t,Z=gate.z+b*u-a*t
        lamps.push([X,sg.land(X,Z)+3.24,Z,.319])
      }
    }
    for(const [u,v,angle,kind] of garden){
       const x=u/64,z=v/64
       if(excludes(sg,x,z))continue
       const y=sg.land(x,z),yaw=angle/1e5
       const q={x,y,z,yaw,kind:kind%10,wide:kind>10}
       lot.garden.push(q)
       put(planting,sg.tile(x,z).id,q)
       if(q.kind===1)lamps.push([x,y+7.13,z,.77])
    }
    lots.push(lot)
    // A large car park may span several streamed blocks. Keep its shell
    // and bay paint in one LOD to avoid duplicate paint along tile edges.
    const k=sg.tile(lot.x,lot.z).id
    put(tiles,k,lot)
 }
 function inside(x,z){
    const cell=surfaces.get(key(x,z))
    if(cell)for(const f of cell){
       if(!contains(f,x,z))continue
       let ok=true
       for(const hole of f.holes)if(contains(hole,x,z)){ok=false;break}
       if(ok)return true
    }
    return false
 }
 function near(x,z,radius=48,sort=true){
    const result=[],r=radius*radius
    const dist=a=>(x-a.x)**2+(z-a.z)**2
    for(let i=floor((x-radius)/32);i<=floor((x+radius)/32);i++)
    for(let j=floor((z-radius)/32);j<=floor((z+radius)/32);j++){
       const cell=bays.get(i+j*4096)
       if(cell)for(const bay of cell)if(dist(bay)<=r)result.push(bay)
    }
    if(sort)result.sort((a,b)=>dist(a)-dist(b))
    return result
 }
 return sg.parking={lots,count,inside,near,tiles,planting,lamps}
}

// Rotation YXZ applies roll around local Z and lifts a vehicle's nose
// (local -Z) for positive pitch. Solve the plane through the two wheelbase
// midpoints. Keeping each axle's two contact heights also handles crowns.
export function parkedPose(sg,slot,spec){
 const {x,z,yaw}=slot,rx=cos(yaw),rz=sin(yaw)
 const half=spec.track*.5,nose=-spec.frontZ,aft=spec.rearZ
 const sample=(u,t)=>sg.land(x+u*rx+t*rz,z+u*rz-t*rx)+.024
 const fl=sample(-half,nose),fr=sample(half,nose),rl=sample(-half,-aft),rr=sample(half,-aft)
 const delta=(fr+fl-rr-rl)*.5
 const pitch=atan2(delta,nose+aft)
 const roll=atan2((fr+rr-fl-rl)*.5,spec.track*cos(pitch))
 const y=(rl+rr)*.5+delta*aft/(nose+aft)-.001
 return {x,y,z,yaw,pitch,roll}
}
