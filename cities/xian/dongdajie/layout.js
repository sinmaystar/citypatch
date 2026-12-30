import {amenities} from './walks.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {District} from '../tang/layout.js'
import {at,frame} from '../modern/plan.js'
import {blocks,interiors,plantRooms} from './blocks.js'

const {PI,atan2,hypot}=Math
const parcel=(x,z)=>x+z*8192
const records=new Map(blocks.map(([x,z,id,h,levels,fronts])=>[parcel(x,z),{id,h,levels,fronts}]))

export function claimsDongdajie(f){
  return f.left>75&&f.right<743&&f.top>=-241&&f.bottom<160&&records.has(parcel(f.left,f.top))
}

class Street extends District{
  staff=[]
  get vendorLimit(){return this.staff.length}
  vendors(visible,eye,hour){
    for(const person of this.staff){
      if(hour<person.open||hour>=person.close)continue
      const d=(eye.x-person.x)**2+(eye.z-person.z)**2+(eye.y-person.y)**2
      if(d<28**2)visible.push(person)
    }
  }
  footpath(from,to,spacing,kind='market'){
    this.paths.push({from,to,spacing,kind,height:this.paving,open:6.5,close:23.5})
  }
  paving=(x,z)=>this.data.grade(x,z)+.158
}

function fitOut(street,s){
  const {w,d,y,angle,ceiling,opening,trade}=s
  const p=frame(s.x,s.z,angle)
  const map=(u,v)=>at(p,u,v)
  const side=(w-opening)*.5
  const block=(...params)=>street.block(s,...params)
  const [x,z]=map(0,-d*.5)
  street.plot({x,z,angle},w,d+.22,()=>y)
  for(const sign of [-1,1]){
    block(sign*(w-side)*.5,0,side,.17,ceiling)
    block(sign*(w*.5-.091),-d*.5,.182,d,ceiling)
  }
  block(0,0,opening,.21,ceiling,2.76)
  function fit(kind,u,v,width,depth,h){
    s.furniture.push({kind,u,v,w:width,d:depth,h})
    block(u,v,width,depth,h)
  }
  const food=trade==='cafe'||trade==='meal'
  const till=food?0:w*(trade==='book'?.222:.189)
  fit('counter',till,1.56-d,food?w*.76:w*.39,.81,1.02)
  for(const sign of [-1,1]){
    fit('case',sign*(w*.5-.486),-(d*.5-.39),.583,d-1.29,2.33)
    const stand=(u,width)=>fit(food?'table':'display',sign*u,-2.18,width,1.05,food?.81:.91)
    if(w>15.6){
      stand(2.69,1.72)
      stand(w*.325,2.42)
    }else stand(w*.277,Math.min(2.42,w*.207))
  }
  const [cx,cz]=map(till,.623-d)
  const open=food?7.5:9,close=food?22.5:21.5
  const seed=spotSeed(cx*16,cz*16)
  street.staff.push({x:cx,y,z:cz,yaw:angle+PI,role:'vendor',seed,style:7+seed%2,open,close})
  const span=w*.5-1.54
  street.paths.push({from:map(-span,-3.88),to:map(span,-3.88),height:()=>y,
    open,close,kind:'market',spacing:5.2,indoor:true,browse:[angle-PI*.5,angle+PI*.5]})
}

// Retain the full upper footprint. Fold only the ground floor back around
// open units so the pavement, shop windows and ceiling have separate hits.
function building(street,f,{id,h,levels,fronts}){
  const {data}=street
  const base=data.grade(f.x,f.z)+.16
  const head=base+4.21
  const edges=[]
  const site=street.add('block',f.x,f.z,{id,y:base,h,levels,edges,plant:[]})
  for(const [x,z,w,d,rise] of plantRooms[id]??[]){
    const item={x,z,w,d,rise,y:base+h,angle:0}
    site.plant.push(item)
    street.block({...item,y:base},0,0,w,d,h+rise,h)
  }
  if(id==='minsheng'){
    const clock=site.clock={x:259.18,z:51.42,angle:0,y:base+h}
    street.block({...clock,y:base},0,0,10.31,10.31,h+9.37,h)
  }
  if(id==='seventh'){
    const billboard=site.billboard={x:247.18,z:-57.94,angle:PI*.5,y:base+h}
    street.block({...billboard,y:base},0,0,22.63,1.28,h+6.54,h)
  }
  if(id==='qunguang'){
    const letters=site.letters={x:649.64,z:-56.37,angle:PI*.5,y:base+h}
    street.block({...letters,y:base},0,0,10.14,.87,h+5.034,h)
  }
  const body=[],pts=f.pts
  street.shelter(data.obstacle(pts,base,h,head-base))
  for(let j=0;j<pts.length;j+=2){
    const a=pts[j],b=pts[j+1],next=(j+2)%pts.length
    const dx=pts[next]-a,dz=pts[next+1]-b
    const angle=atan2(dz,dx),length=hypot(dx,dz)
    const edge={x:a,z:b,y:base,w:length,angle,index:j/2,shops:[]}
    edges.push(edge)
    body.push(a,b)
    const labels=fronts[j/2]
    if(!labels)continue
    if(id==='minsheng'&&edge.index===26)street.block(edge,4.61,1.41,.43,3.21,23.35,5.56)
    const step=length/labels.length
    const line=frame(a,b,angle)
    for(let i=0;i<labels.length;i++){
      const label=labels[i],trade=interiors[label]
      const [x,z]=at(line,(i+.5)*step,0)
      const y=data.grade(x,z)+.233
      const w=step-.38,d=7.38
      const s={x,y,z,angle,w,d,label,trade,opening:Math.min(3.54,w*.315),
        ceiling:head-y,furniture:[]}
      edge.shops.push(s)
      street.block(s,0,.51,w+.18,1.19,3.19,3.04)
      if(!trade)continue
      street.block(s,.913-w*.5,.91,.161,1.514,4.006,2.98)
      const l=(i+.5)*step-w*.5,r=l+w
      body.push(...at(line,l,0),...at(line,l,-d),...at(line,r,-d),...at(line,r,0))
      fitOut(street,s)
    }
  }
  data.obstacle(body,base-1,head-base+1)
}

function forecourts(street){
  for(const [l,b,r,f] of [
    [84.25,-40.62,127,-19.54],[127,-38.25,153.625,-21.36],
    [153.625,-82.34,221.94,-24.6],[111,-82.34,153.625,-72.45],
    [234.31,-90,239.4,-25.76],[239.4,-37.35,310,-25.76],[310,-37.92,362.5,-26.44],
    [362.5,-34.51,406,-27.28],[406,-34.55,457.74,-30.67],
    [457.74,-40.4,501,-31.85],[501,-43.84,557.76,-33.2],[557.76,-83,571.52,-34.81],
    [125.71,9.29,219.32,26.1],[125.71,26.1,128.3,61],
    [219.32,6.77,242.53,119],[242.53,6.77,268.1,38],
    [268.1,4.09,391.4,25.21],
    [401,7.18,439.79,17.84],[401,17.84,414.78,86],
    [439.79,6.48,517.7,16.94],[517.7,5.51,568.51,16.78],
    [552.72,16.78,568.51,35.5],[560.72,35.5,568.51,86.61],
    [619.12,-119.41,631.12,-37.17],[631.12,-59.84,636.13,-37.17],
    [636.13,-54.62,742.47,-45.31],[636.13,-45.31,669.97,-37.17],[680.29,-45.31,742.47,-37.17]
  ]){
    const w=r-l,d=f-b
    const s=street.add('paving',(l+r)*.5,(f+b)*.5,{w,d,height:street.paving})
    street.plot(s,w,d,street.paving)
  }
  for(const [x,z,angle,length] of [
    [108,-28.73,0,6.42],[158,-46.8,PI*.5,6.81],[185,-43.6,0,8.61],
    [204,-65.39,PI*.5,8.32],[141,-73.81,0,6.53],[255,-27.75,0,6.48],
    [316,-28.03,0,4.82],[488,-33.56,0,4.21],[547,-37.86,0,5.12],
    [165,9.54,0,5.3],[247,21.71,PI*.5,7.43],[372,16.35,0,6.25],[406,48,PI*.5,8.63],
    [620.79,-88.6,PI*.5,8.41],[657.39,-39.26,0,8.83],[703.28,-39.26,0,8.83]
  ]){
    const s=street.add('bench',x,z,{w:length,d:1.42,y:street.paving(x,z),angle})
    street.block(s,0,0,length,1.42,.67)
    for(const step of [-.35,.35]){
      const [u,v]=street.point(s,length*step,-.16)
      street.trees.push({x:u,z:v,y:s.y+.54,kind:'shrub',h:1.03})
    }
    if(length>7.2)street.trees.push({x,z,y:s.y+.57,kind:'scholar',h:6.9})
  }
  for(const [x,z,a,b,gap] of [
    [86,-31.5,123,-32.45,5.6],[93,-25.58,196,-26.72,4.2],[161,-34,196,-34,4.9],
    [199,-27,198,-74,4.82],[156,-63,196,-63,6.2],[120,-77.3,184,-77.3,4.51],
    [236.1,-68,236.1,-28.1,5.5],[239,-30.91,351,-31.26,4.2],
    [352,-30.3,405,-30.72,5.81],[406,-32.38,456,-32.39,6.57],
    [458,-35,526,-36.6,5.9],[518,-39.5,553,-39.5,7.1],
    [130,13.2,214,11.71,5.12],[221,17.44,221,58,5.21],
    [231,8.42,231,46.85,4.5],[238,51.9,238,114,5.1],
    [238,12,272,11.5,4.5],[254,25.88,264,25.88,3.4],
    [299,9.72,365,9.6,5.4],[300,14.34,359,15.7,4.7],
    [405,11.21,437,11.21,5.48],[411,20,411,82.3,5.35],
    [442,9.4,515,8.55,7.31],[520,11.55,557,12.21,6.25],[566,20.6,566,82,5.29],
    [625.53,-117,624.74,-45,5.3],[624.8,-46.53,727,-46.76,6.07],[657,-50.23,709,-50.3,6.12]
  ])street.footpath([x,z],[a,b],gap)
}

export function installDongdajie(data){
  if(data.dongdajie)return data.dongdajie
  const street=new Street(data)
  for(const f of data.buildings){
    if(claimsDongdajie(f))building(street,f,records.get(parcel(f.left,f.top)))
  }
  // OSM locates the cafe by a point in the square, without a building ring.
  building(street,{x:171,z:-46,pts:[164,-42,178,-42,178,-50,164,-50]},
    {id:'tim',levels:0,h:4.86,fronts:{0:['tim']}})
  forecourts(street)
  amenities(street)
  return data.dongdajie=street
}
