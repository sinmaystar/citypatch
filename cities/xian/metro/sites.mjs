// Rebuild the street entrance placements on the same terrain and wall
// index as the player. Do not move a road, building, bus stop or landing.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {layoutSurface} from '../layout.js'
import {reserved,freeOfWalls} from '../streets/verge.js'
import {closest,index,key} from '../../../src/engine/survey/data.js'
import survey from '../survey.json' with {type:'json'}
import map from '../map.json' with {type:'json'}
import network from './alignments.json' with {type:'json'}

const {abs,sin,cos,hypot,floor,round,PI}=Math
const raw=file=>readFileSync(new URL('../'+file,import.meta.url))
if(!process.argv[2])throw Error('Specify the regional survey input folder')
const script=fileURLToPath(new URL('entrances.py',import.meta.url))
const extra=JSON.parse(execFileSync('python3',[script,process.argv[2]]))
// Entrance footprints must be known before packing extra housing and shelters.
const {data}=layoutSurface(gunzipSync(raw('survey.bin.gz')),survey,gunzipSync(raw('geo/region.gz')))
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
function locate(x,z,name){
  const match=name.match(/^(.+?)-?([A-Z]\d?)[口区]$/)
  if(!match)return
  const [,label,ref]=match
  const title=label.replace(/站$/,'').replaceAll('(','（').replaceAll(')','）')
  const station=({'机场西':'机场西（T1、T2、T3）','建筑科技大学':'建筑科技大学·李家村'})[title]??title
  if(!byName.has(station))byName.set(station,[])
  const items=byName.get(station)
  if(!items.some(p=>p.ref===ref))items.push({x,z,ref})
}
for(const [x,z,kind,name] of data.places)if(kind==='subway_entrance')locate(x,z,name)
for(const [x,z,name] of extra)locate(x,z,name)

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

// Plaza plans and walking approaches at the stations, arch and airport
// hold space for their exits. Keep the surveyed fit at these interfaces.
function yongning(ref){
  const f=data.yongning.stairs.find(f=>f.id===ref)
  const [x,z]=f.point(f.len,0)
  return ['214',ref,snap(x),snap(z),snap(Math.atan2(f.x-x,z-f.z),10000)]
}
const forecourts=[
  ['203','B',-862.46,-13243.34,-1.8264],
  ['401','C',-737.21,-13282.4,1.2856],
  ['1410','D',-750.68,-13363.53,0.5526],
  ['1410','A',-899.91,-13323.46,2.8372],
  ['213','B',-100.5,-216.34,0.0094],
  yongning('A1'),yongning('D1'),
  ['214','B',-103.62,1288.75,-3.1323],
  yongning('D2'),yongning('A2'),
  // Align Xiaozhai F's stair with node 7813331067 and the north edge
  // of the adjacent shelter. Preserve the interchange's primary exit.
  ['217','B',-115.5,4134.88,3.1405],
  ['307','F',-19.75,4076.95,3.1416],
  ['414','C',1650.88,-1964.75,-1.636],
  ['1401','C1',-17159.9,-19962.56,-0.7116],
  ['1401','B',-17085.5,-19792.75,3.1416],
  ['1402','',-15042.59,-21628.56,-2.297],
]
const connections=[...data.passage.rails,...data.mall.gates]
for(const [name,peers] of interchanges){
  const indoor=connections.filter(site=>peers.some(p=>p.code===site.code))
  // Some source labels are attached to an entrance a station or two away.
  // Test all platforms at an interchange, including the staggered north exits.
  const exits=(byName.get(name)??[]).filter(e=>!indoor.some(g=>g.ref===e.ref)&&
    peers.some(p=>hypot(e.x-p.x,e.z-p.z)<450))
  // A paired stair can have mouths much closer than the separation
  // used when searching for two unrelated street pavilions.
  const attached=[]
  for(const stop of peers)for(const [key,p] of data.overhead.gates){
    const [code,ref]=key.split('-')
    if(code!==stop.code)continue
    attached.push({stop,ref,x:snap(p.x),z:snap(p.z),yaw:snap(p.yaw,10000)})
  }
  const options=exits.flatMap(source=>{
    if(attached.some(p=>p.ref===source.ref))return []
    const spot=choose(source,17)
    return spot?[{...spot,ref:source.ref,source}]:[]
  })
  const accept=(stop,site)=>{
    const {source,...gate}=site
    const route=stop.line
    gates.push({...gate,code:stop.code,name,english:stop.english,
      lines:[route,...peers.map(q=>q.line).filter(v=>v!==route)].map(v=>v.number)})
  }
  for(const {stop,...entry} of attached)accept(stop,entry)
  for(const [code,ref,x,z,yaw] of forecourts){
    const station=peers.find(p=>p.code===code)
    if(station)accept(station,{ref,x,z,yaw})
  }
  const unused=p=>!gates.some(g=>g.name===name&&g.ref===p.ref)&&available(p.x,p.z,p.yaw)
  for(const stop of peers){
    if(gates.some(g=>g.code===stop.code))continue
    const sorted=options.filter(unused)
      .sort((a,b)=>hypot(a.x-stop.x,a.z-stop.z)-hypot(b.x-stop.x,b.z-stop.z))
    const first=stop.code==='217'?'B':null
    const selected=sorted.find(p=>p.ref===first)??sorted[0]
    if(selected){accept(stop,selected);continue}
    const source=exits.find(e=>!gates.some(g=>g.name===name&&g.ref===e.ref))??stop
    const gate=choose(source,400)
    if(!gate)throw Error('No accessible entrance at '+stop.code+' '+name)
    console.log('Adapted',stop.code,name,source.ref??'-',gate,round(hypot(gate.x-source.x,gate.z-source.z)))
    accept(stop,{...gate,ref:source.ref??''})
  }
  for(const site of options)if(unused(site)){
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
