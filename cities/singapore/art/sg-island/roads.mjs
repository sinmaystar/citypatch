// National road, station and building registers for Blender, in local metres.
// Keep a lookup number per mapped way including tunnels. Junction paint and
// contact-level detail are authored separately in the game and local scenes.
import {sg} from '../../../../test/sg-data.mjs'
import {openSync,writeSync,closeSync,writeFileSync} from 'node:fs'
import {levelAirside} from '../../places/resort/airside-ground.js'
import {memorialLand} from '../../places/heritage/kranji-plan.js'
levelAirside(sg)
sg.memorial={grade:memorialLand}
const d='test/output/sg-island/'
const {floor,min,max,hypot,sin,cos,PI,abs,ceil,sqrt}=Math
const districts=new Map(),names=[],registry=new Map()
function district(x,z,type='ways'){
 const key=floor(x/2048)+':'+floor(z/2048)
 if(!districts.has(key))districts.set(key,{key,ways:[],plots:[]})
 return districts.get(key)[type]
}
for(let i=0;i<sg.ways.length;i++){
 const f=sg.ways[i]
 district(f.x,f.z).push(i)
}
for(let i=0;i<sg.buildings.length;i++){
 const f=sg.buildings[i]
 district(f.x,f.z,'plots').push(i)
}
const index=openSync(d+'network.wire','w')
function packet(record,data={}){
 record.fields=[]
 for(const [key,array] of Object.entries(data))
  record.fields.push([key,array.constructor.name,array.length])
 const msg=Buffer.from(JSON.stringify(record),'utf8')
 writeSync(index,new Uint32Array([msg.length]));writeSync(index,msg)
 for(const array of Object.values(data))writeSync(index,array)
}
const nRoads=Array(10).fill(0),lengths=Array(10).fill(0)
let points=0,tris=0,plots=0
function ribbons(list,key,subsurface){
 const p=[],ids=[],codes=[],tri=[],uv=[]
 let ways=0
 for(const id of list){
  const f=sg.ways[id]
  if(!!(f.flags&2)!==subsurface)continue
  const a=f.pts,N=a.length
  if(N<4||!f.h)continue
  const w=f.h*.5
  const i=f.type===20&&(f.flags&8)?7:f.type===20&&(f.flags&16)?8:f.flags&32?9:f.type-16
  const group=i===7||i===8?4:i
  const vertical=[.333,.298,.246,.216,.156,.137,.154,.176,.182,.144][i]+(id%137)*.00014
  const maxSpacing=f.flags&1?10:subsurface?42:22
  let prev=null,ux=0,uz=0,dist=0
  for(let j=0;j<N;j+=2){
   const x=a[j],z=a[j+1]
   let vx=ux,vz=uz
   if(j+3<N){
     const dx=a[j+2]-x,dz=a[j+3]-z,s=hypot(dx,dz)
     if(s<.01)continue
     vx=-dz/s;vz=dx/s
   }
   if(!prev){ux=vx;uz=vz}
   const factor=w/max(.75,1+ux*vx+uz*vz)
   const nx=(ux+vx)*factor,nz=(uz+vz)*factor
   const span=prev?hypot(x-prev.x,z-prev.z):0
   const steps=prev?max(1,ceil(span/maxSpacing)):1
   for(let s=1;s<=steps;s++){
    const t=s/steps,u=1-t
    const cx=prev?x*t+prev.x*u:x,cz=prev?z*t+prev.z*u:z
    const dx=prev?nx*t+prev.nx*u:nx,dz=prev?nz*t+prev.nz*u:nz
    if(prev){
     const n=p.length/3
     tri.push(n-2,n-1,n,n-1,n+1,n)
     codes.push(group,group);ids.push(id,id)
    }
    for(const sign of [-1,1]){
     const m=cx+dx*sign,n=cz+dz*sign
     const h=id===32252||id===32253?sg.land(m,n)-.5:subsurface?sg.land(m,n)-max(4.1,3.9*abs(f.bot)):
        sg.roadY(f,m,n)+vertical
     p.push(m,-n,h)
     uv.push(sign*w,dist+span*t)
    }
   }
   dist+=span
   prev={x,z,nx,nz};ux=vx;uz=vz
  }
  nRoads[i]++;lengths[i]+=dist;ways++
 }
 if(!tri.length)return
 points+=p.length/3;tris+=tri.length/3
 packet({tag:subsurface?'subsurface':'links',key,ways},{
  p:new Float32Array(p),q:new Uint32Array(tri),code:new Uint8Array(codes),
  id:new Uint32Array(ids),uv:new Float32Array(uv)})
}
function plans(list,key){
 const p=[],edges=[],ids=[]
 for(const id of list){
   const f=sg.buildings[id],a=f.pts
   const y=sg.base(f)+f.bot
   const u=p.length/3
   for(let j=0;j<a.length;j+=2){
    const i=p.length/3
    p.push(a[j],-a[j+1],y)
    edges.push(i,j+2>=a.length?u:i+1);ids.push(id)
   }
   plots++
 }
 if(edges.length)packet({tag:'plans',key,plots:list.length},{p:new Float32Array(p),q:new Uint32Array(edges),id:new Uint32Array(ids)})
}
for(const {key,ways,plots} of districts.values()){
 ribbons(ways,key,false);ribbons(ways,key,true)
 plans(plots,key)
}
for(let t=24;t<=28;t++){
 const p=[]
 for(const m of sg.points)if(m.type===t)p.push(m.x,-m.z,sg.land(m.x,m.z))
 packet({tag:'survey',type:t},{p:new Float32Array(p)})
}
closeSync(index)
let lines='Kind,Index,Name,Class,Flags,Height_or_width,Base_or_layer,East,North\n'
for(const [type,list] of [['Way',sg.ways],['Footprint',sg.buildings]])for(let i=0;i<list.length;i++){
 const f=list[i]
 let name=String(f.name||'').replaceAll('"','""')
 if(/^[+@=\-]/.test(name))name="'"+name
 lines+=[type,i,'"'+name+'"',f.type,f.flags,f.h,f.bot,f.x.toFixed(3),(-f.z).toFixed(3)].join(',')+'\n'
}
writeFileSync(d+'register.csv',lines)
const info={grid:districts.size,plots,points,tris,roads:nRoads.reduce((x,t)=>x+t),nRoads,km:lengths.map(x=>Math.round(x)*.001)}
console.log(info)
writeFileSync(d+'network.json',JSON.stringify(info,null,2))
