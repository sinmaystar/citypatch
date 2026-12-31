import {closest,index} from '../../../src/engine/survey/data.js'
import labels from './labels.json' with {type:'json'}

export function gates(data){
  const ring=data.buildings.find(f=>f.name===labels.wall&&f.left<-1900&&f.right>1900)
  if(!ring)throw Error('Expected a perimeter enclosing the old city')
  // OSM marks short underpasses as tunnels. They need a visible road deck
  // at street level under the masonry. Keep longer subways underground.
  const footbridge=new Set()
  for(const f of data.ways){
    if(f.type===20&&f.flags&1&&f.x>=-121&&f.x<=-2&&f.z>=828&&f.z<=1030){
      footbridge.add(f)
      continue
    }
    if(f.type>19||!(f.flags&2)&&!f.gate)continue
    const yuxiang=f.type===18&&Math.abs(f.x+2059)<34&&Math.abs(f.z+1135)<22
    if(!yuxiang&&(Math.hypot(f.right-f.left,f.bottom-f.top)>=32||!closest(ring,f.x,f.z,16**2,true)))continue
    // OSM 447556685 omits lanes. Continue the two marked lanes of
    // 48795850 and 447556686 without widening into the western pier.
    if(f.type===17&&f.h===9.8&&f.pts.length===4&&f.pts[0]===-789.625&&
      f.pts[1]===834.5&&f.pts[2]===-789.625&&f.pts[3]===848.25)f.h=7.5
    // Some building passages have already been reopened and indexed.
    f.rampart=true
    if(f.gate)continue
    f.flags&=~2
    f.gate=true
    index(data.lines,f,Math.min(34,f.h*.5+.4))
  }
  // The packed bus itineraries address the way table after the barbican
  // correction. Keep its offsets stable when replacing surveyed galleries.
  data.ways=data.ways.filter(f=>!footbridge.has(f))
  for(const f of data.overhead?.covered??[])footbridge.add(f)
  const keep=f=>!footbridge.has(f)
  for(const tile of data.blocks.values())if(tile.ways.some(f=>footbridge.has(f)))tile.ways=tile.ways.filter(keep)
  for(const map of [data.lines,data.bridges])for(const [id,group] of map){
    if(group.some(f=>footbridge.has(f)))map.set(id,group.filter(keep))
  }
}
