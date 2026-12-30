import {eachBay,lift} from './layout.js'

const {min}=Math
const bay=-100
// Only the inferred rows need an approach. Where an OSM aisle exists,
// its own roadway mesh supplies the pavement and takes precedence.
export function drawBays(data,tile,level,bed){
  const rows=data.parking?.tiles.get(tile.id)
  if(!rows)return
  for(const row of rows){
    const {width,length,c,s,approach}=row
    const half=width*.5
    eachBay(row,(x,z,i)=>{
      const at=(u,t,h=lift)=>{
        const v=length*.5-t
        const a=x+u*c-s*v,b=z+u*s+c*v
        return [a,data.land(a,b)+h,b]
      }
      const tint=(i+row.osm)%9===0?0x72706a:0x6a6964
      const cuts=level>0?2:1
      for(let k=0;k<cuts;k++){
        const a=length*k/cuts,b=length*(k+1)/cuts
        bed.band(tint,at(-half,a),at(-half,b),at(half,b),at(half,a),a,b,half,bay,0,1)
      }
      if(!approach)return
      const end=length+min(approach,2.94)
      bed.band(0x686862,at(-half,length),at(-half,end,.038),at(half,end,.038),at(half,length),
        length,end,half,0,0,1)
    })
  }
}
