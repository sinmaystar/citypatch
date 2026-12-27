import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group} from 'three'
import {surveyRoads} from '../fixtures/traffic-survey.mjs'
import {buildIcons} from '../../cities/singapore/places/buildings/index.js'
import {callPosition} from '../../cities/singapore/streets/crossing.js'
import {weatherUniforms} from '../../cities/singapore/render/weather.js'

const {sg,road}=surveyRoads({airport:true,setup:survey=>buildIcons(new Group(),survey)})
const delfi=3990
const first={x:-3511,z:-2148},last={x:-3327,z:-2064}

test('survey ways and spatial cells cannot change the city geometry',()=>{
 const raw=sg.ways[98072],way=road.way(98072)
 assert.notEqual(way,raw,'way() must not publish the source object')
 const i=Math.floor(way.x/64),j=Math.floor(way.z/64),rows=road.waysInCell(i,j)
 assert.notEqual(rows,sg.lines.get(i+j*4096))
 assert.ok(rows.includes(way))
 assert.equal(Reflect.set(rows,0,undefined),false)
 assert.equal(Reflect.set(way,'h',0),false)
 assert.equal(Reflect.set(way.pts,0,0),false)
 assert.equal(way.pts.buffer,undefined)
 const [x,z]=way.pts
 assert.equal(road.roadY(way,x,z),sg.roadY(raw,x,z))
 assert.throws(()=>road.roadY({...way},x,z),/Expected a way from this street network/)
 assert.ok(!Object.hasOwn(way,'civicY'))
 const hit=road.street(x,z,30),native=sg.road(x,z,30)
 assert.deepEqual(hit.f.pts,Array.from(native.f.pts))
 assert.equal(Reflect.set(hit,'f',null),false)
 assert.equal(Reflect.set(road.turnLanes(way),0,99),false)
 const pos={x:12035.673722267771,y:10.1,z:-9526.499951388289}
 const kerb=road.kerb(pos,way)
 assert.equal(kerb?.y,10.213,'Terminal 1 kerb lookup must resolve the native way')
 assert.equal(Reflect.set(kerb,'y',0),false)
})

test('timetable, platforms and signal views cannot edit city fixtures',()=>{
 const stop=road.stop(delfi),raw=sg.points[delfi]
 assert.equal(stop.bus.code,'09169')
 assert.notEqual(stop,raw,'stop() must not publish the source object')
 assert.ok(road.stopPoints(stop.x,stop.z).includes(stop))
 const shelter=road.platforms(stop.x,stop.z).find(q=>q.pt===stop)
 assert.ok(shelter)
 assert.ok(road.waysInCell(Math.floor(stop.x/64),Math.floor(stop.z/64)).includes(shelter.f))
 assert.equal(Reflect.set(shelter,'y',0),false)
 assert.equal(Reflect.set(shelter[1],0,0),false)
 assert.equal(Reflect.set(stop.bus.refs,0,'fake'),false)
 const service=road.services.find(row=>row[4].includes(delfi))
 assert.ok(service)
 assert.equal(Reflect.set(service[3],0,0),false)
 assert.equal(Reflect.set(service[4],0,0),false)
 const signals=road.signals(first.x,first.z)
 const signal=signals[0]
 assert.ok(signal.primary&&signal.chain)
 assert.equal(Reflect.set(signal.primary,'x',0),false)
 assert.equal(Reflect.set(signals,0,null),false)
 assert.equal(Reflect.set(signal.chain,0,null),false)
 for(const way of signal.chain)assert.ok(Object.isFrozen(way))
 road.crossingIndicator(signal.primary)
 try{
   const {x,z}=signal.primary
   assert.deepEqual(callPosition.value.toArray(),[x,z])
   road.crossingIndicator({x:0,z:0})
   assert.deepEqual(callPosition.value.toArray(),[x,z],'Only a surveyed crossing button can move the indicator')
 }finally{road.crossingIndicator()}
 assert.deepEqual(callPosition.value.toArray(),[1e6,1e6])
})

test('the directed graph keeps its native state private',()=>{
 const graph=road.topology()
 assert.ok(graph)
 assert.notEqual(typeof graph.spans.set,'function','the plugin must not receive the city’s writable spans map')
 const route=graph.route(first,last)
 assert.ok(route?.edges.length>4)
 assert.equal(Reflect.set(route.pts,0,0),false)
 const [approach,next]=route.edges
 assert.equal(approach.end,next.start)
 assert.equal(Reflect.set(approach.start,'x',0),false)
 assert.equal(Reflect.set(approach,'step',0),false)
 assert.equal(Reflect.set(approach.end.next,0,null),false)
 assert.ok(graph.spans(approach.f).some(row=>row.forward===approach||row.reverse===approach))
 assert.throws(()=>graph.outgoing({...approach}),/Expected an edge from this street network/)
 const continued=graph.route(approach.end,last,{kind:'taxi',approach,before:[{e:approach}]})
 assert.equal(continued?.edges[0].start,approach.end)
 assert.ok(graph.outgoing(approach).includes(continued.edges[0]))
})

test('published graph keeps signed turns and repaired observations connected',()=>{
 const graph=road.topology()
 const spans=id=>graph.spans(road.way(id))
 const prior=spans(112228).at(-1).forward
 const median=spans(112223).at(-1).forward
 const exit=spans(112226)[0].forward
 assert.ok(graph.marked(median))
 assert.equal(median.end,exit.start)
 assert.equal(graph.restricted([{e:prior}], 'saloon',median,exit),true)
 assert.equal(graph.restricted([], 'saloon',median,exit),false)
 const linked=spans(144644).flatMap(row=>[row.forward,row.reverse]).find(e=>e&&graph.linked(e))
 const out=graph.outgoing(linked)
 const entry=out.find(e=>e.f===road.way(144678))
 assert.ok(entry?.entry)
 assert.equal(entry.start,linked.end)
 assert.equal(Reflect.set(out,0,null),false)
 assert.equal(Reflect.set(entry,'first',0),false)
})

test('traffic receives independent fleet geometry and read-only weather scalars',()=>{
 const {assets}=road,coach=assets.models[0]
 assert.equal(Reflect.set(coach.saloon[0],0,0),false)
 assert.equal(Reflect.set(assets.models,0,null),false)
 const first=assets.geometry(coach,0),second=assets.geometry(coach,0)
 const a=first.getAttribute('position').array,b=second.getAttribute('position').array
 const x=b[0]
 a[0]=x+12
 assert.equal(b[0],x)
 first.dispose();second.dispose()
 const cityNight=weatherUniforms(sg).sgNight
 const pluginNight=assets.weatherUniforms.sgNight
 assert.notEqual(pluginNight,cityNight)
 assert.equal(pluginNight.value,cityNight.value)
 assert.equal(Reflect.set(pluginNight,'value',.5),false)
})
