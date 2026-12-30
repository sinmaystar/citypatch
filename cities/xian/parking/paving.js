import {hash} from '../../../src/models/structures/kit.js'
import {eachBay,lift} from './layout.js'
import {strips,base} from './courts.js'

const paving=[0x716f69,0x626263,0x838178,0x89867c]
const stops=[-.887,-.665,-.333,.333,.665,.887]

// Let the whole bumper pass over the stop. Even the longest wheelbase
// leaves clearance for the parked tyre and its placement tolerance.
function stopper(batch,at,offset,concrete){
  const cap=concrete?0x9a978b:0x2a2c2c
  const side=concrete?0x73716a:0x1e2021
  const height=lift+(concrete?.103:.092)
  const a=(x,t)=>at(x,offset+t,lift-.016)
  const b=(x,t)=>at(x,offset+t,height)
  const w=.088,r=.057
  for(let i=0;i<stops.length-1;i++){
    const x=stops[i],y=stops[i+1]
    const stripe=!concrete&&(i===1||i===3)
    batch.face(stripe?0xe9a932:cap,b(x,-r),b(x,r),b(y,r),b(y,-r))
    batch.face(stripe?0xd59524:side,b(y,r),b(x,r),a(x,w),a(y,w))
  }
  const left=-.887,right=.887
  batch.face(side,b(left,-r),b(right,-r),a(right,-w),a(left,-w))
  for(const x of [left,right]){
    batch.face(side,a(x,-w),a(x,w),b(x,r),b(x,-r))
  }
}

export function drawBays(data,tile,level,bed,iron){
  const area=data.parking
  if(!area)return
  const courts=area.plots.tiles.get(tile.id)
  if(courts)for(const plot of courts){
    strips(plot,tile,level>0?4:8,face=>{
      const points=face.map(([x,z])=>[x,data.land(x,z)+base,z])
      bed.court(paving[plot.kind],points,plot.kind)
    })
  }
  const rows=area.tiles.get(tile.id)
  if(!rows)return
  for(const row of rows){
    const {width,length,c,s,osm}=row
    const half=width*.5
    const kind=area.plots.lots.get(osm)?.kind??0
    const style=hash(osm%997,osm%1319)
    const curb=iron&&level===2&&style>.31&&length>=5.26&&width>2.39
    eachBay(row,(x,z)=>{
      const at=(u,t,h=lift)=>{
        const v=length*.5-t
        const a=x+u*c-s*v,b=z+u*s+c*v
        return [a,data.land(a,b)+h,b]
      }
      const cuts=level>0?2:1
      for(let k=0;k<cuts;k++){
        const a=length*k/cuts,b=length*(k+1)/cuts
        bed.band(paving[kind],at(-half,a),at(-half,b),at(half,b),at(half,a),
          a,b,half,-100-kind,0,1)
      }
      if(curb&&hash(x,z)>.028)stopper(iron,at,length*.5-2.15,style>.85)
    })
  }
}
