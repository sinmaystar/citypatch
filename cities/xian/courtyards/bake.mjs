import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {installCourtyards} from './layout.js'
import {design,seed} from '../blocks/layout.js'
import {frontage,edgeOf} from '../blocks/bays.js'
import {entrances,reserved,clearOfRoads,freeOfWalls} from '../streets/verge.js'
import {placement,outline,installSite} from './sites.js'
import map from '../map.json' with {type:'json'}
import survey from '../survey.json' with {type:'json'}

const {abs,max,min,round}=Math
const output=new URL('sites.json',import.meta.url)
const check=process.argv.includes('--check')
if(!check&&!existsSync(output))writeFileSync(output,'[]\n')
// In this one-shot process, clear the imported list before loading the
// city. A second bake must not see the previous run's houses as obstacles.
const {default:previous}=await import('./sites.json',{with:{type:'json'}})
previous.length=0
const {layoutSurface}=await import('../bundle.mjs')
const {gunzipSync}=await import('node:zlib')
const bytes=gunzipSync(readFileSync(new URL('../survey.bin.gz',import.meta.url)))
const {data}=layoutSurface(bytes,survey)
if(data.courtyards?.size)throw Error('Cannot bake over existing courtyards')
const busy=entrances(data,map,data.metro.gates)
const rows=[]

function place(edge,cm,kind){
  let item=placement(data,edge,cm,kind)
  const {x,z,c,s}=item
  if(data.zone(x,z)>1||data.cover(x,z)!==2)return
  if(!clearOfRoads(data,x,z,8.71))return
  if(!freeOfWalls(data,x,z,2.33)||!freeOfWalls(data,x-s*2.63,z+c*2.63,2.24))return
  if(busy(x,z)||reserved(data,x,z)||data.shore.signed(x,z)<4)return
  if(kind==='booth'&&!data.road(x,z,21,true))item=placement(data,edge,cm,'rack')
  const pts=outline(item)
  let low=item.y,high=item.y
  // Keep the probe circles smaller than the survey's wall bin margin.
  for(const sign of [-1,1]){
    const tx=x+sign*c*(item.a-.71),tz=z+sign*s*(item.a-.71)
    if(!freeOfWalls(data,tx,tz,2.23))return
  }
  for(let i=0;i<8;i+=2){
    const u=pts[i],v=pts[i+1]
    if(busy(u,v)||reserved(data,u,v))return
    const ground=data.land(u,v)
    low=min(low,ground)
    high=max(high,ground)
  }
  if(high-low>(kind==='car'?.083:.24))return
  const lift=kind==='car'?Math.ceil((high-item.y)*100)+2:0
  item.y+=lift*.01
  installSite(data,item,pts)
  return {kind:item.kind,lift}
}

function stand(f,edge,m,limit){
  const {x,z,w}=edge
  const {doors,pitch,end,tower}=frontage(m,edge)
  if(end)return
  const r=seed(x,z)
  const count=w<38?1:2
  for(let j=0;j<count&&rows.length<limit;j++){
    let u=(j+.29+r*.42)*w/count
    for(const i of doors){
      const p=(i+.5)*pitch
      if(abs(u-p)<5.22)u=p+(u<p?-5.22:5.22)
    }
    if(u<3||u>w-3)continue
    const use=seed(x+34,z-u)
    const cm=round(u*100)
    const site=place(edge,cm,use<(tower?.44:.32)?'garden':use<.69?'car':use<.91?'rack':'booth')
    if(!site)continue
    const side=(edge.end*.5+1)*(m.reverse?-1:1)
    const row=[indices.get(f),f.pts[0]*8,f.pts[1]*8,side,cm,site.kind]
    if(site.lift)row.push(site.lift)
    rows.push(row)
  }
}

const indices=new Map()
data.buildings.forEach((f,i)=>indices.set(f,i))
for(const tile of data.blocks.values()){
  const limit=rows.length+(max(abs(tile.x),abs(tile.z))<2400?10:5)
  for(const f of tile.buildings){
    if(rows.length>=limit)break
    // A building split for a through road can add wings to this tile
    // with no stable index in the survey used by the runtime.
    if(!indices.has(f))continue
    if(f.bot||f.type>2||f.h<8||f.h>114||max(f.right-f.left,f.bottom-f.top)<18)continue
    if(f.type===1&&f.h<10||max(abs(f.x),abs(f.z))>16000)continue
    if(max(abs(f.x),abs(f.z))>2400&&data.zone(f.x,f.z)!==1)continue
    const m=design(data,f)
    if(m.use||m.zone>1||m.bazaar||m.scholars||m.south||m.width<7||m.outer>1.03)continue
    if(m.style!=='tower'&&m.style!=='slab'&&m.style!=='brick'&&m.style!=='lane')continue
    const p=f.pts
    let first,second
    for(let i=p.length-2,j=0;j<p.length;i=j,j+=2){
      const e=edgeOf(p,m.reverse,i,j)
      if(!e||e.w<15)continue
      if(!first||e.w>first.w){second=first;first=e}
      else if(!second||e.w>second.w)second=e
    }
    if(!first)continue
    const before=rows.length
    stand(f,first,m,limit)
    if(second&&(rows.length===before||m.old))stand(f,second,m,limit)
  }
}
const replay=Object.assign(Object.create(data),{courtyards:null,walls:new Map(),districts:{trees:[]}})
for(const row of rows)previous.push(row)
const loaded=Array.from(installCourtyards(replay).values()).reduce((n,list)=>n+list.length,0)
if(loaded!==rows.length)throw Error('Loaded '+loaded+' of '+rows.length+' residential courtyard placements')

const text='[\n'+rows.map(row=>JSON.stringify(row)).join(',\n')+'\n]\n'
if(check){
  if(readFileSync(output,'utf8')!==text)throw Error('Regenerate sites.json after changing the Xi’an survey or site reservations')
}else writeFileSync(output,text)
console.log('Xi’an residential courts',rows.length)
