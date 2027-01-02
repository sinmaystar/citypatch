// Distance selection and replacement are shared. A regional art layer only
// builds a requested tile and manages its GPU resources. An unfinished
// replacement is never drawn and cannot displace its previous level.
import {Vector3} from 'three'
const {floor,hypot,max,min,sqrt}=Math
const compactStreet=228,fullStreet=780,replanDistance=46

// Long buildings belong to just one tile. A player can reach a projecting
// end before moving far enough to request that tile's street detail.
export function reachesBeyondStreetDetail(survey,f){
  const x=floor(f.x/256)*256+128,z=floor(f.z/256)*256+128
  const dx=max(x-f.left,f.right-x),dz=max(z-f.top,f.bottom-z)
  const radius=survey.software||survey.compact?compactStreet:fullStreet
  return dx*dx+dz*dz>=(radius-replanDistance)**2
}

// Walking on a high ridge still needs kerbs and the full terrain mesh.
function altitudeBand(survey,p){
 const height=p.y<=380?0:p.y-max(0,survey.land(p.x,p.z))
 return height>=660?2:height>380?1:0
}

export function surveyView(survey,p){
  const compact=survey.software||survey.compact
  const climb=min(1,max(0,(p.y-120)/260))
  const view=compact?1500+1950*climb:4600+2100*climb
  return {compact,climb,view,blocks:compact?870:2220,threshold:p.y>380?24:48}
}

export class SurveyStream{
 tiles=new Map()
 queue=[]
 retiring=[]
 anchor=new Vector3(1e6,0,1e6)
 constructor(survey){this.survey=survey}
 plan(p,lead=0,band=altitudeBand(this.survey,p)){
  const {survey}=this
  const {x:X,z:Z,width:W,height:H}=survey.grid
  const wanted=new Map(),jobs=[]
  const sky=p.y>380,near=band===0
  const add=(key,x,z,d,level,tile=null)=>{
    const prev=this.tiles.get(key)
    wanted.set(key,level)
    // Both renderers filter distant buildings by absolute observer height.
    const skyline=level===-2&&sky
    if(prev?.level===level&&prev.skyline===skyline)return
    const below=!tile&&x<=p.x&&p.x<x+512&&z<=p.z&&p.z<z+512
    jobs.push({key,x,z,level,skyline,tile,priority:below?-1:d+(tile?26:0)})
  }
  // Keep the whole current view. A penalty of half the predicted travel
  // stops distant work from outranking the nearest tiles.
  const dx=p.x-this.anchor.x,dz=p.z-this.anchor.z
  const scale=lead?lead/hypot(dx,dz):0
  const aheadX=p.x+scale*dx,aheadZ=p.z+scale*dz
  const distance=(x,z)=>{
    const d=sqrt((x-p.x)**2+(z-p.z)**2)
    return lead?min(d,sqrt((x-aheadX)**2+(z-aheadZ)**2)+lead/2):d
  }
  // Reduce distant survey detail for mobile and CPU rendering. Keep the detailed
  // near ground, landing zones, named buildings and all map/collision data.
  const {compact,climb,view,blocks,threshold}=surveyView(survey,p)
  const cx=floor(p.x/256),cz=floor(p.z/256)
  const tiles=Math.ceil(view/256)+1
  for(let j=cz-tiles;j<=cz+tiles;j++)for(let i=cx-tiles;i<=cx+tiles;i++){
    const d=distance(i*256+128,j*256+128)
    if(d>view)continue
    let t=survey.blocks.get(i+j*4096)
    if(!t){
     if(d>1480)continue
     if(!survey.cover(i*256+128,j*256+128)&&!survey.cover(i*256+6,j*256+6)&&!survey.cover(i*256+250,j*256+250))continue
     t=survey.tile(i*256,j*256)
    }
    const level=compact
      ?d<compactStreet&&near?1:d<462?0:d<blocks?-1:-2
      :d<340&&near?2:d<fullStreet&&band<2?1:d<1480?0:d<blocks?-1:-2
    if(level===-2&&!t.buildings.some(f=>f.h>threshold))continue
    if(level===-1&&!t.buildings.length)continue
    add(t.id,t.x,t.z,d,level,t)
  }
  const cx2=floor(p.x/512),cz2=floor(p.z/512)
  const radius=compact?5+9*climb:13+7*climb
  const span=Math.ceil(radius+lead/1024)
  for(let j=cz2-span;j<=cz2+span;j++)for(let i=cx2-span;i<=cx2+span;i++){
   const x=i*512,z=j*512
   if(x<X||x>=X+W*8||z<Z||z>=Z+H*8)continue
   const d=distance(x+256,z+256)
   if(d>radius*512)continue
   const detail=compact?(d<480&&near?8:d<1060?32:64):(d<1750&&near?8:d<3400?16:d<5720?32:64)
   add('ground'+(i+j*4096),x,z,d,detail)
  }
  jobs.sort((a,b)=>b.priority-a.priority)
  return {jobs,wanted}
 }
 schedule(p,lead,band){
  const {jobs,wanted}=this.plan(p,lead,band)
  this.anchor.copy(p)
  this.band=band
  this.ahead=lead>0
  this.retiring=[]
  for(const id of this.tiles.keys())if(!wanted.has(id))this.retiring.push(id)
  const partial=this.queue.at(-1)
  if(partial?.root){
    const idx=jobs.findIndex(v=>v.key===partial.key&&v.level===partial.level&&v.skyline===partial.skyline)
    if(idx>=0){jobs.splice(idx,1);jobs.push(partial)}
    else this.discard(partial.root)
  }
  this.queue=jobs
 }
 advance(p,force=false){
  const start=performance.now()
  const {dirty,streets}=this.survey.destruction??{}
  if(dirty?.size){
    // A yielded job can already contain the old wall. Restart that job only.
    const pending=this.queue.at(-1)
    if(pending?.root&&dirty.has(pending.key)){
      this.discard(pending.root)
      pending.root=pending.layers=undefined
    }
    for(const id of dirty){
      const resident=this.tiles.get(id)
      if(resident)this.rebuild(resident.root,this.survey.blocks.get(id),resident.level,resident.skyline)
      dirty.delete(id)
      if(!force&&performance.now()-start>2.5)break
    }
  }
  const travel=hypot(this.anchor.x-p.x,this.anchor.z-p.z)
  const band=altitudeBand(this.survey,p)
  const elapsed=start-this.plannedAt
  const changed=band!==this.band||(p.y>380)!==(this.anchor.y>380)||Math.abs(p.y-this.anchor.y)>80
  force=force||travel>640
  if(force||travel>replanDistance||changed||this.ahead&&elapsed>2000){
    // Project up to two seconds of fast movement, capped at one terrain tile.
    const speed=force?0:travel*1000/max(1,elapsed)
    this.schedule(p,min(512,max(0,speed-40)*2),band)
    this.plannedAt=start
  }
  // A descent retires much of the horizon. Leave time for nearby arrivals.
  while(this.retiring.length){
    const id=this.retiring.pop()
    const root=this.tiles.get(id).root
    streets?.drop(root)
    this.drop(root)
    this.tiles.delete(id)
    if(!force&&performance.now()-start>.5)break
  }
  tiles:while(this.queue.length){
    const job=this.queue[this.queue.length-1]
    const {key,x,z,level,tile}=job
    const timing=this.profile?performance.now():0
    job.layers??=this.layers(job,p)
    while(!job.layers.next().done){
      if(!force&&performance.now()-start>2.1){
        this.profile?.('section',level,x,z,performance.now()-timing,job.root.children.length)
        break tiles
      }
    }
    this.queue.pop()
    const {root}=job
    const prev=this.tiles.get(key)
    if(prev){
      streets?.drop(prev.root)
      this.drop(prev.root)
    }
    streets?.attach(root)
    this.attach(root,x,z)
    this.tiles.set(key,{root,level,skyline:job.skyline})
    this.profile?.(tile?'block':'surface',level,x,z,performance.now()-timing,root.children.length)
    if(!force&&performance.now()-start>2.1)break
  }
  return force
 }
}
