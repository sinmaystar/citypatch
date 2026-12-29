import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {crowdBatch} from '../life/batch.js'
import {SPAN} from './network.js'
import {platform,releasePlatform} from './platform.js'

const {ceil,floor,sin,cos,PI}=Math
const concrete=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false})
function tube(root,line,start,end){
  const kit=new CityKit()
  const n=ceil((end-start)/4)
  const coords=(p,x,y)=>[p.x+p.rx*x,p.y+y,p.z+p.rz*x]
  function ring(p,angle,r=2.96){return coords(p,r*cos(angle),2.29+r*sin(angle))}
  for(const side of [-1,1]){
    let a=line.sample(start,side)
    for(let i=1;i<=n;i++){
      const b=line.sample(start+(end-start)*i/n,side)
      for(let j=0;j<16;j++){
        const t=j*PI/8,s=(j+1)*PI/8
        const shade=(i%5===2?1.43:1)*(.8-.34*sin(t))
        kit.face(0x222622,ring(a,t),ring(a,s),ring(b,s),ring(b,t),shade)
        if(i%3===1)kit.rod(0x414445,ring(a,t,2.88),ring(a,s,2.88),.033,.033,4)
      }
      kit.face(0x2a2720,coords(a,-2,-.13),coords(a,2,-.13),coords(b,2,-.13),coords(b,-2,-.13))
      for(const sign of [-1,1]){
        kit.rod(0x6e7375,coords(a,sign*.717,0),coords(b,sign*.717,0),.065,.065,4)
        for(const y of [1.27,1.45,3.24]){
          kit.rod(y>2?0x4d3730:0x363937,coords(a,sign*2.58,y),coords(b,sign*2.58,y),.067,.067,4)
        }
      }
      if(i%5===2){
        const x=side*2.768
        kit.rod(0xc4d4c9,coords(a,x,2.97),coords(a,x,2.172),.063,.063,6)
        kit.rod(0x706f64,coords(a,x,1),coords(a,x,4),.08,.08,4)
        kit.rod(0x6fcc83,coords(a,-x,1.54),coords(a,-x,1.681),.071,.071,5)
      }
      a=b
    }
  }
  kit.put(root,'Metro / tunnel lining',false,concrete)
}

// Index short tunnel sections once. The player can change tracks, jump
// to the next stop, or transfer between lines outside the surface stream.
function interiors(lines){
  const buckets=new Map(),visible=new Map()
  const cell=(x,z)=>floor(x/256)+4096*floor(z/256)
  function index(line,pos,draw){
    const id=cell(pos.x,pos.z)
    if(!buckets.has(id))buckets.set(id,[])
    buckets.get(id).push({line,draw})
  }
  for(const line of lines){
    for(const q of line.stations)index(line,q,group=>platform(group,q,line))
    for(let i=line.loopEnd?1:0;i<=line.stations.length;i++){
      const start=i?line.stations[i-1].d+SPAN:-204
      const end=line.stations[i]?line.stations[i].d-SPAN:line.loopEnd?line.loopEnd-SPAN:line.length+204
      const count=ceil((end-start)/166)
      for(let j=0;j<count;j++){
        const a=start+(end-start)*j/count,b=start+(end-start)*(j+1)/count
        index(line,line.sample((a+b)/2),group=>tube(group,line,a,b))
      }
    }
  }
  let previous
  return (scene,p)=>{
    const id=p?cell(p.x,p.z):null
    if(id===previous)return
    previous=id
    const wanted=new Set()
    if(p)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const entries=buckets.get(id+i+j*4096)
      if(entries)for(const item of entries)wanted.add(item)
    }
    for(const [item,root] of visible)if(!wanted.has(item)){
      releasePlatform(root)
      visible.delete(item)
    }
    for(const item of wanted)if(!visible.has(item)){
      const group=new T.Group()
      item.draw(group)
      group.traverse(o=>o.layers.set(item.line.layer))
      scene.add(group)
      visible.set(item,group)
    }
  }
}

export function underground(site,lines,lifecycle){
  const show=interiors(lines)
  const people=[]
  let cast,time,active=false
  function observe(scene,p){
    if(!active&&!cast)return
    show(scene,active?p:null)
    if(people.length&&!cast)cast=crowdBatch(scene,84,undefined,5)
    cast?.draw(people,time,p)
  }
  site.colours=new Map(lines.map(line=>[line.id,'#'+line.color.toString(16).padStart(6,'0')]))
  site.observe=observe
  lifecycle.onDispose(()=>{
    show(null,null)
    cast?.dispose()
    delete site.colours
    delete site.observe
  })
  return {
    stationLight(t,shade){time=t;active=shade>0;people.length=0},
    guest(style,seed,role){
      if(role==='seated')style=[0,6,16,17][seed%4]
      return {style,seed,role}
    },
    cast(actor){people.push(actor)}
  }
}
