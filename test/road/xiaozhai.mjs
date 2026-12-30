import assert from 'node:assert/strict'
import {layer} from '../../cities/xian/layers/urban-roads.js'
import {busRoute,locate,nearest,roadGraph,sample} from '../../plugins/road-transit/lanes.js'
import {traffic,overlap} from '../../plugins/road-transit/flow.js'
import {cars,vehicle} from '../../plugins/road-transit/vehicles.js'
import settings from '../../cities/xian/plugins/road-transit.json' with {type:'json'}

export function xiaozhai(data){
  const weather={hour:1.5},map=layer({data,weather})
  const lines=settings.config.lines.map(line=>busRoute(map,line,settings.sites))
  const south=lines.find(l=>l.id==='south').path
  // The coach has to be in the inside lane before starting the left
  // turn. At the previous block it should still be beside the kerb.
  for(const [x,z] of [[-105,3798],[-96,4043],[-37,4070]]){
    const {s}=nearest(south,{x,z})
    const q=sample(south,s)
    assert.ok(Math.hypot(q.x-x,q.z-z)<1.4,'Y1 at '+x+', '+z)
  }

  // A northbound Y1 folding into the kerb lane used to pin the car
  // beside it. Sample the full coach, including the rear overhang.
  const north=lines.find(l=>l.id==='north')
  const bus=vehicle(1,()=>.5,north)
  const corner=nearest(north.path,{x:-66.55,z:4048.025}).s
  const through=4053.375-Math.max(...cars.map(c=>c.width))/2
  for(bus.s=corner-16;bus.s<corner+19;bus.s+=.2){
    locate(map,bus)
    for(const side of [-1,1])for(let along=-bus.length/2;along<=bus.length/2;along+=.25){
      const x=bus.p.x+bus.fx*along+side*bus.rx*bus.width/2
      const z=bus.p.z+bus.fz*along+side*bus.rz*bus.width/2
      assert(z<through-.08,'the rear swung into the adjacent through lane')
      assert(x<=-66.5||z>=4047.975,'Y1 cut across the pavement')
    }
  }

  const player={x:-129.67,z:4064.26,y:423.57}
  const ctx={time:0,player,vehicles:{nearby:()=>[]},physics:{bystanders:()=>[]},
    terrain:{land:(x,z)=>data.land(x,z),inside(x,z){
      const f=data.inside(x,z)
      if(f)return {base:data.base(f),h:f.h}
    }}}
  const nearby=sim=>sim.vehicles.filter(v=>Math.hypot(v.p.x+87,v.p.z-4060)<110).length
  const night=traffic(ctx,map,lines,242)
  night.step(0)
  weather.hour=15
  // A rider heading for the second ring road needs to turn before the
  // flyover. Starting past the turn once trapped the northbound Y1.
  const graph=roadGraph(map),rng=()=>.5
  for(const z of [3960,3670]){
    const seed=graph.seeds({x:-74,z},32,rng,0,map.demand())
      .find(q=>q.leg.f.name==='长安中路'&&q.rank===0&&q.leg.fz<-.99)
    const rider=vehicle(1,()=>.75,null,seed.rate.kerb)
    assert.equal(rider.kind,'scooter')
    const starts=graph.start(rider,seed,rng)
    if(z===3960)assert(starts,'no surface route from Xiaozhai')
    if(!starts)continue
    graph.extend(rider,rng,1000)
    assert.equal(rider.end,null,'rider parked on the approach to the flyover')
    assert(rider.path.every(q=>q.f.type===17&&!q.f.bridge&&!q.f.ring))
  }

  const sim=traffic(ctx,map,lines,242)
  sim.step(0)
  assert.ok(nearby(sim)>2*nearby(night),'market approaches should thin out overnight')
  // At this phase Xiaozhai Road is red, including the very first frame.
  for(const v of sim.vehicles){
    if(Math.abs(v.fx)<.9||v.p.z<=4045.625||v.p.z>=4074.625)continue
    const nose=v.p.x+v.fx*v.length/2
    assert.ok(nose<=-110.6||nose>=-64.15,'a vehicle started beyond the red light')
  }
  const periods=[new Set(),new Set()]
  const coaches=new Set(),taxi=new Set(),riders=new Set()
  let standing=0
  for(let i=0;i<72*20;i++){
    ctx.time=i/20
    if(i)sim.step(.05)
    // Use the measured stop lines, independent of the controller.
    const crossing=sim.vehicles.filter(({p})=>p.x> -110.6&&p.x< -64.15&&p.z>4045.625&&p.z<4074.625)
    for(let j=0;j<crossing.length;j++){
      const v=crossing[j]
      for(let k=0;k<j;k++)assert.ok(!overlap(v,crossing[k]),'overlap at '+ctx.time)
      standing=Math.max(standing,v.wait)
      if(v.speed<=1)continue
      periods[+(ctx.time>=36)].add(v.id)
      if(v.kind==='taxi')taxi.add(v.id)
      if(v.kind==='bus')coaches.add(v.id)
      if(v.kind==='scooter'){
        riders.add(v.id)
        assert(v.speed<=15/3.6)
        assert(v.rank===0&&v.f.type===17&&!v.f.ring&&!v.f.bridge)
      }
    }
  }
  assert.ok(standing<10,'blocked the crossing for '+standing+' seconds')
  assert.ok(periods.every(cars=>cars.size>=35),'no second wave of traffic')
  assert.ok(taxi.size>=5&&coaches.size>=1,'missing taxis or coaches')
  assert.ok(riders.size>=1,'no riders reached the junction')
  console.log('Xiaozhai moving vehicles per signal cycle',periods.map(x=>x.size))
}
