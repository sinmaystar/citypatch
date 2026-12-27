import {t as msg} from './messages.js'
import * as T from 'three'
import {vehicleSigns,riderShadows} from './signs.js'
import {railKit} from '../../src/models/vehicles/rail-kit.js'
import {parts,bytes} from './parts.js'
import {CAR,DOORS,railPoint,centre,color,departingService} from './network.js'
import {carriage} from './service.js'
const {PI,abs,sin,cos,hypot,atan2,floor,min,max,round}=Math
const costume=[0,1,3,0,4,3,1,0,3,4,1,3,0,1,2,3,0,4,3]
function cabinCrowd(v,f,crowd,guest){
 const i=f.index
 if(!v.guests)v.guests=[]
 const source=v.guests[i]??=[]
 const seed=(v.id.charCodeAt(1)+i*39+v.id.charCodeAt(0)*113+v.id.length*3)
 const at=(n,u,w,h,yaw,standing=false)=>{
   const item=source[n]??=guest(seed+n*337,standing?'commuter':'seated')
   item.x=f.x+f.rx*u+f.fx*w;item.z=f.z+f.rz*u+f.fz*w
   item.y=f.y+sin(f.pitch)*w+sin(f.roll)*u+h
   item.yaw=f.yaw+yaw
   item.pitch=f.pitch*cos(yaw)+f.roll*sin(yaw)
   item.bank=f.roll*cos(yaw)-f.pitch*sin(yaw)
   item.seatHeight=.455;item.grip=standing?1:0
   crowd.push(item)
 }
 let n=0
 for(const s of [-1,1]){
   for(const [j,z] of [-5.678,0,5.678].entries()){
     const a=(seed+j*7+4*s)%6
     at(n++,s*1.176,z+(a-2.5)*.477,0,-s*PI*.5)
     if((seed+3*j+s)%3===0)at(n++,s*1.177,z+((a+3)%6-2.5)*.477,0,-s*PI*.5)
   }
 }
 // The overhead bracket and the central pole share a fixed grab point.
 const t=(seed%2?1:-1)
 at(n++,t*(.349-.245),-t*5.678-t*.37,0,t===1?0:PI,true)
}
function platformCrowd(q,p,crowd,guest){
 if(!q.waiting)q.waiting=[]
 const scale=q.route.span/74.8
 const point=(i,x,v,s,standing=true)=>{
   const m=q.waiting[i]??=guest(q.index*153+i*27+167,standing?'commuter':'seated')
   const [X,Y,Z]=railPoint(q,x,v)
   if((p.x-X)**2+(p.z-Z)**2<.49&&abs(p.y-Y)<2.3)return
   m.x=X;m.y=Y;m.z=Z;m.yaw=q.yaw+s*PI*.5;m.seatHeight=.445
   crowd.push(m)
 }
 let k=0
 for(const s of [-1,1]){
   const x=s*(q.edge+(q.side?1.72:-1.72))
   for(let i=0;i<5;i++){
     let v=((-2.54+i*1.06)*CAR+((q.index+13+i*6)%9-.5)*1.269)*scale
     if(abs(v-14.394)<7.421)v+=8.932
     point(k++,x,v,q.side?-s:s)
   }
 }
 const x=q.side?q.edge+3.14:q.outer?8.827:0
 for(const v of [-51,19,42].map(a=>a*scale))point(k++,x-.72,v,-1,false)
}
function routeDisplay(scene,pose){
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=256
 const ctx=sheet.getContext('2d'),map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
 const geo=new T.PlaneGeometry(.742,.172)
 const mesh=new T.InstancedMesh(geo,mat,16)
 mesh.layers.enable(5);mesh.frustumCulled=false;mesh.name='MRT • dynamic route display';mesh.visible=false
 scene.add(mesh)
 const M=new T.Object3D(),car=new T.Matrix4()
 let key=''
 return (v,f)=>{
   mesh.count=0;mesh.visible=!!v
   if(!v)return
   const q=v.docked?v.station:v.ahead||v.station
   const tag=q.code+Number(v.docked)
   if(key!==tag){
     key=tag;ctx.fillStyle='#0a171a';ctx.fillRect(0,0,1024,256)
     ctx.fillStyle=color(q.route);ctx.fillRect(0,0,192,256)
     const text=(text,x,y,w,size,col)=>{
       ctx.fillStyle=col;ctx.font='650 '+size+'px "Helvetica Neue",Arial,"PingFang SC",sans-serif'
       ctx.textBaseline='middle';ctx.fillText(text,x,y,w)
     }
     text(q.code,15,129,165,72,'white')
     text(msg(v.docked?'displayCurrent':'displayNext'),222,52,769,46,'#f8ce6d')
     text(q.zh,216,165,784,111,'#e9fff6')
     map.needsUpdate=true
   }
   car.copy(pose(f))
   for(const x of [-1,1])for(const z of DOORS){
     M.position.set(x*1.303,2.052,z)
     M.rotation.set(0,-x*PI*.5,0);M.updateMatrix();M.matrix.premultiply(car)
     mesh.setMatrixAt(mesh.count++,M.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
}
export function rolling(stage,rails,{guest:figure,cast,stationLight}){
 const kit=railKit({parts,bytes},'MRT'),{pair,pose,light}=kit
 const root=new T.Group();root.name='MRT';stage.add(root)
 const guest=(seed,role)=>figure(costume[seed%costume.length],seed,role)
 const cache=new Map()
 function get(name){
   let b=cache.get(name)
   if(!b){
     const cap={saloon:22,commuter:36,distance:132,screen:264,wall:264,seating:36}[name]||40
     b=pair(root,name,cap,true,name==='saloon'||name==='commuter'||name==='front')
     cache.set(name,b)
   }
   return b
 }
 const display=routeDisplay(root,pose),text=vehicleSigns(root,rails,pose),shadow=riderShadows(root)
 const people=[]
 function render(viewer,p,time){
   text.begin()
   for(const b of cache.values())b.clear()
   const shade=viewer?.phase==='aboard'?(viewer.shade??Number(!!viewer.underground)):Number(!!viewer?.underground)
   light(time,shade)
   stationLight?.(time,shade)
   people.length=0
   const ride=viewer?.train
   for(const s of rails.services)for(const v of s.active){
     if(viewer?.underground&&s.route!==viewer.station.route)continue
     if(s.route.loopEnd){
       const station=viewer?.station
       const selected=station?.route===s.route&&departingService(station,s.dir,viewer.loop)
       if(s!==ride&&(selected?selected!==s:s.loop))continue
     }
     const direct=ride===v&&viewer.phase==='aboard'
     if(v.tunnel&&!viewer?.underground&&v.distance>169)continue
     for(let i=0;i<s.route.count;i++){
       const a=v.carriages[i]??={}
       carriage(v,i,a)
       const d=hypot(a.x-p.x,a.z-p.z)
       const high=d<64||direct&&abs(viewer.car-i)<2
       const mid=high||d<284
       const key=high?'saloon':mid?'commuter':'distance'
       const move=v.doors*.769
       get(key).push(pose(a),v.doorSide>0?move:0,v.doorSide<0?move:0,i)
       if(mid&&(i===0||i===s.route.count-1))get(high?'front':'pilot').push(pose(a,i?PI:0))
       if(mid&&i>0&&d<184){
         const b=v.carriages[i-1]
         const dY=atan2(sin(b.yaw-a.yaw),cos(b.yaw-a.yaw))
         get('vestibule').push(pose({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,z:(a.z+b.z)*.5,
           yaw:a.yaw+dY*.5,pitch:(a.pitch+b.pitch)*.5},0,1,1,1+abs(dY)*2.19))
       }
       if(high&&d<35)cabinCrowd(v,a,people,guest)
       if(d<129)text.update(v,a,d,direct)
     }
   }
   display(viewer?.phase==='aboard'?ride:null,ride?.carriages[viewer?.car])
   for(const q of rails.stations){
     const r=(p.x-q.x)**2+(p.z-q.z)**2
     if(r>423**2||q.sub&&!viewer?.underground||viewer?.underground&&q.route!==viewer.station.route)continue
     if(r<76**2&&!q.inner&&abs(q.y-p.y)<14)platformCrowd(q,p,people,guest)
     const doors=get(q.sub?'wall':'screen')
     for(const side of [-1,1]){
       const active=ride?.station===q&&ride.dir===-side?ride.service:departingService(q,-side,viewer?.loop)
       const train=active?.active.find(v=>v.station===q&&v.doors>0)
       const width=train?.doors||0
       const rev=side*(q.side?-1:1)
       for(let j=0;j<q.route.count;j++)for(const u of DOORS){
         const [x,y,z]=railPoint(q,side*q.edge,(j-centre(q.route))*CAR+u)
         doors.push(pose({x,y,z,yaw:q.yaw},rev<0?PI:0),width*.961)
       }
     }
   }
   text.commit();shadow(people)
   for(const p of people)cast(p)
   for(const p of cache.values())p.commit()
 }
 render.dispose=()=>{
   stage.remove(root)
   const geometries=new Set(),materials=new Set()
   root.traverse(o=>{
     if(o.isInstancedMesh)o.dispose()
     if(o.geometry&&!o.geometry.userData.keep)geometries.add(o.geometry)
     if(o.material&&!o.geometry?.userData.keep)materials.add(o.material)
   })
   for(const geometry of geometries)geometry.dispose()
   for(const material of materials){material.map?.dispose();material.dispose()}
   stationLight?.(0,0)
   kit.dispose()
 }
 return render
}
