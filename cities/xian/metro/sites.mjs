// Rebuild the street entrance placements on the same terrain and wall
// index as the player. Do not move a road, building, bus stop or landing.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../bundle.mjs'
import {reserved,freeOfWalls} from '../streets/verge.js'
import {closest,index,key} from '../../../src/engine/survey/data.js'
import survey from '../survey.json' with {type:'json'}
import map from '../map.json' with {type:'json'}
import network from './alignments.json' with {type:'json'}

const {abs,sin,cos,hypot,floor,round,PI}=Math
const raw=file=>readFileSync(new URL('../'+file,import.meta.url))
const {data}=layoutSurface(gunzipSync(raw('survey.bin.gz')),survey)
for(const [id,items] of data.walls)if(items.some(f=>f.metro))data.walls.set(id,items.filter(f=>!f.metro))
// A freestanding survey roof only gains supporting columns in districtSpace.
// Keep the approach and the new roof clear of its entire footprint.
for(const f of data.buildings)if(f.type===5&&!f.bot)index(data.walls,f,3.6)
const reservedPoints=[map.spawn,...map.stops]
for(const file of readdirSync(new URL('../plugins/',import.meta.url))){
  const {sites=[],vehicles=[]}=JSON.parse(raw('plugins/'+file))
  reservedPoints.push(...sites,...vehicles)
}

const byName=new Map()
for(const [x,z,kind,name] of data.places){
  if(kind!=='subway_entrance')continue
  const match=name.match(/^(.+?)-?([A-Z]\d?)[口区]$/)
  if(!match)continue
  const [,label,ref]=match
  const title=label.replace(/站$/,'').replaceAll('(','（').replaceAll(')','）')
  const station=({'机场西':'机场西（T1、T2、T3）','建筑科技大学':'建筑科技大学·李家村'})[title]??title
  if(!byName.has(station))byName.set(station,[])
  byName.get(station).push({x,z,ref})
}

const interchanges=new Map()
for(const line of network.lines)for(const stop of line.stations){
  const {name}=stop
  const [x,z]=line.points[round((stop.d-network.start)/network.step)]
  if(!interchanges.has(name))interchanges.set(name,[])
  interchanges.get(name).push({...stop,x,z,line})
}

function clear(x,z,r){
  if(reserved(data,x,z)||!freeOfWalls(data,x,z,r)||data.shore.signed(x,z)<r)return false
  const roads=data.lines.get(key(floor(x/64),floor(z/64)))
  if(roads)for(const f of roads){
    if(f.type===20)continue
    const w=f.h*.5+r+.55
    if(x<f.left-w||x>f.right+w||z<f.top-w||z>f.bottom+w)continue
    if(closest(f,x,z,w*w))return false
  }
  return true
}

const gates=[]
function available(x,z,yaw){
  const a=sin(yaw),b=-cos(yaw)
  const u=x+a*6,v=z+b*6
  if(!clear(u,v,2.9)||!clear(x+a*3,z+b*3,2.87)||!clear(x+a*9,z+b*9,2.87))return false
  for(const p of reservedPoints)if((p.x-u)**2+(p.z-v)**2<125||(p.x-x)**2+(p.z-z)**2<130)return false
  for(const p of gates)if((p.x-x)**2+(p.z-z)**2<21**2)return false
  const y=data.surface(u,v)
  if(abs(y-data.land(u,v))>.23)return false
  for(const d of [-7,-4.8,-2.6,-1.92,0,1.5,3,6,9]){
    const X=x+a*d,Z=z+b*d
    if(!freeOfWalls(data,X,Z,d>=3?2.87:1.42)||abs(y-data.surface(X,Z))>.24)return false
    if((d===0||d===-1.92)&&!clear(X,Z,1.36))return false
  }
  return true
}

const snap=(n,d=100)=>round(n*d)/d
function choose(point,range){
  const {x,z}=point
  let axis=data.road(x,z,95)?.yaw||0
  if(x<0&&x> -125&&z< -82&&z> -380&&cos(axis)<0)axis+=PI
  if(x<20&&x> -152&&z>1060&&z<1310&&cos(axis)>0)axis+=PI
  for(let r=0;r<=range;r+=r>22?3:1.75){
    const steps=Math.max(1,round(PI*2*r/(r>22?3:1.85)))
    for(let i=0;i<steps;i++){
      const angle=axis+i*PI*2/steps
      const X=snap(x+cos(angle)*r),Z=snap(z+sin(angle)*r)
      if(!clear(X,Z,1.36))continue
      for(const rot of [0,PI,PI/2,-PI/2]){
        const yaw=snap(axis+rot,10000)
        if(available(X,Z,yaw))return {x:X,z:Z,yaw}
      }
    }
  }
}

const connections=[...data.passage.rails,...data.mall.gates]
for(const [name,peers] of interchanges){
  const indoor=connections.filter(site=>peers.some(p=>p.code===site.code))
  const exits=(byName.get(name)??[]).filter(e=>!indoor.some(g=>g.ref===e.ref))
  const options=exits.flatMap(source=>{
    const spot=choose(source,17)
    return spot?[{...spot,ref:source.ref,source}]:[]
  })
  const accept=(stop,site)=>{
    const {source,...gate}=site
    const route=stop.line
    gates.push({...gate,code:stop.code,name,english:stop.english,
      lines:[route,...peers.map(q=>q.line).filter(v=>v!==route)].map(v=>v.number)})
  }
  for(const stop of peers){
    const sorted=options.filter(p=>available(p.x,p.z,p.yaw))
      .sort((a,b)=>hypot(a.x-stop.x,a.z-stop.z)-hypot(b.x-stop.x,b.z-stop.z))
    const first={'214':'A1','213':'B','217':'B'}[stop.code]
    const selected=sorted.find(p=>p.ref===first)??sorted[0]
    if(selected){accept(stop,selected);continue}
    const source=exits.find(e=>!gates.some(g=>g.name===name&&g.ref===e.ref))??stop
    const gate=choose(source,400)
    if(!gate)throw Error('No accessible entrance at '+stop.code+' '+name)
    console.log('Adapted',stop.code,name,source.ref??'-',gate,round(hypot(gate.x-source.x,gate.z-source.z)))
    accept(stop,{...gate,ref:source.ref??''})
  }
  for(const site of options)if(available(site.x,site.z,site.yaw)){
    const {x,z}=site
    const choice=[...peers].sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))
    accept(choice[0],site)
  }
  for(const {code,ref,x,y,z,yaw} of indoor){
    accept(peers.find(p=>p.code===code),{x:snap(x,10000),z:snap(z,10000),yaw:snap(yaw,10000),
      ref,indoor:true,y:snap(y,10000)})
  }
}
const result=gates.map(g=>JSON.stringify(g)).join(',\n')
writeFileSync(new URL('gates.json',import.meta.url),'[\n'+result+'\n]\n')
console.log(gates.length,'gates at',interchanges.size,'stations')
