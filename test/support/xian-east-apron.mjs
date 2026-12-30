import assert from 'node:assert/strict'
import {layer} from '../../cities/xian/layers/urban-roads.js'
import {circle,edge,mouths,start} from '../../cities/xian/geo/roundabout.js'
import {busRoute,locate,nearest} from '../../plugins/road-transit/lanes.js'
import {vehicle} from '../../plugins/road-transit/vehicles.js'
import settings from '../../cities/xian/plugins/road-transit.json' with {type:'json'}

// Sweep both directions of the 611 by distance. A coach turning into
// the ring can put its back wheel or tail over the kerb before the
// centreline reaches it. A static car at a survey vertex misses this.
function sweep(roads,route,side){
  const coach=vehicle(1,()=>.5,route)
  const {width,length,model:{frontZ,rearZ,track}}=coach
  const origin=nearest(route.path,{x:16,z:side<0?-11:7}).s
  const samples=[0,0,0],mouth=mouths[0]
  let last,margin=Infinity,turn=0
  for(let step=-380;step<=380;step++){
    coach.s=origin+step*.1
    locate(roads,coach)
    const {p,fx,fz,rx,rz}=coach
    const d=p.x-circle.x
    if(d<start-3||d>mouth.end+3||Math.abs(p.z)>35)continue
    if(last){
      const distance=Math.hypot(p.x-last.x,p.z-last.z)
      assert(distance>.088&&distance<.112,'Speed jumps on the East Street bend')
      const yaw=Math.atan2(fx*last.fz-fz*last.fx,fx*last.fx+fz*last.fz)
      turn=Math.max(turn,Math.abs(yaw))
    }
    last={x:p.x,z:p.z,fx,fz}
    function measure(group,along,across){
      const d=p.x+along*fx+across*rx-circle.x
      if(d<start||d>mouth.end)return
      const l=p.z+along*fz+across*rz-circle.z
      const gap=side*(edge(mouth,d,side)-l)
      assert(gap>.10,'Coach crosses the East Street kerb at '+d)
      samples[group]++
      margin=Math.min(margin,gap)
    }
    measure(0,0,0)
    for(const sign of [-1,1]){
      for(const z of [frontZ,rearZ])measure(1,-z,sign*track/2)
      for(const end of [-1,1])measure(2,end*length/2,sign*width/2)
    }
  }
  assert(samples[0]>360&&samples[1]>1440&&samples[2]>1440,'Incomplete sweep')
  // At a 10 cm step this allows a 5° change per metre of travel.
  assert(turn<.0087,'Coach yaw jumps along East Street')
  return margin
}

export function eastApproach(data){
  const roads=layer({data})
  for(const [id,side] of [[29884,-1],[30598,1]]){
    const f=data.ways[id],survey=[...f.pts]
    const line=settings.config.lines.find(q=>q.ways.some(([i])=>i===id))
    const route=busRoute(roads,line,settings.sites),way=roads.way(id)
    assert(route.path.some(p=>p.f===way))
    assert(roads.cell(0,side<0?-1:0).includes(way))
    assert.equal(way.lanes,3)
    assert.deepEqual(way.points.slice(0,2),survey.slice(0,2))
    assert.deepEqual(way.points.slice(-2),survey.slice(-2))
    assert.deepEqual([...f.pts],survey,'Traffic altered the survey')
    console.log('East Street 611',side<0?'in':'out','lateral clearance',sweep(roads,route,side).toFixed(2))
  }
}
