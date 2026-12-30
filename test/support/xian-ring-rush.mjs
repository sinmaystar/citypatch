import assert from 'node:assert/strict'
import {layer} from '../../cities/xian/layers/urban-roads.js'
import {busRoute} from '../../plugins/road-transit/lanes.js'
import {traffic,overlap} from '../../plugins/road-transit/flow.js'
import settings from '../../cities/xian/plugins/road-transit.json' with {type:'json'}

export function ringTraffic(data){
  const weather={hour:18.25},roads=layer({data,weather})
  const routes=settings.config.lines.map(line=>busRoute(roads,line,settings.sites))
  const player={x:-172.35,y:441.24,z:42.2}
  const ctx={time:0,player,vehicles:{nearby(){return []}},physics:{bystanders(){return []}},
    terrain:{land:(x,z)=>data.land(x,z),inside(x,z){
      const f=data.inside(x,z)
      if(f)return {base:data.base(f),h:f.h}
    }}
  }
  function start(hour){
    weather.hour=hour
    ctx.time=0
    const sim=traffic(ctx,roads,routes,242)
    sim.step(0)
    return sim
  }
  const night=start(1.25),rush=start(18.25)
  const ring=sim=>sim.vehicles.filter(v=>v.f.ring)
  const count=ring(rush).length,late=ring(night).length
  assert.ok(late>=6&&count>=1.58*late,'Rush hour and night circulation')
  const cars=new Map()
  for(let i=1;i<=426;i++){
    ctx.time=i*.05
    rush.step(.05)
    const circle=ring(rush)
    assert.ok(circle.filter(v=>v.speed>1).length>=8,'Roundabout blocked at '+ctx.time)
    for(const v of circle){
      const distance=cars.get(v)??0
      cars.set(v,distance+v.speed*.05)
    }
    if(i%10)continue
    const queue=rush.vehicles.slice().sort((a,b)=>a.p.x-b.p.x)
    for(let j=0;j<queue.length;j++){
      const v=queue[j]
      for(let k=j+1;k<queue.length&&queue[k].p.x-v.p.x<13;k++){
        assert.ok(!overlap(v,queue[k]),'Traffic conflict near the hotel at '+ctx.time)
      }
    }
  }
  assert.ok([...cars.values()].filter(d=>d>75).length>16,'No through traffic on the ring')
  // Change time at a refresh boundary. Existing vehicles, including the
  // passenger service, should continue driving instead of despawning.
  const before=ring(rush)
  weather.hour=1.25
  for(let i=0;i<54;i++){
    ctx.time+=.05
    rush.step(.05)
  }
  assert.ok(before.every(v=>rush.vehicles.includes(v)))
  console.log('Moving around the Bell Tower, evening and night',count,late)
}
