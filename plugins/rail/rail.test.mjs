import test from 'node:test'
import {networkOf} from './network.js'
import assert from 'node:assert/strict'
import {canvasContext,harness,installCanvas} from './sdk-fixture.mjs'

installCanvas()

const gate=(z,ref='main',x=0)=>({x,y:0,z,yaw:Math.PI,ref})
function testLayer(){
  const make=(id,offset,stops)=>({
    id,name:id,english:id,color:0x35a1a2,count:2,span:28.6,length:1200,tunnels:[[-100,1400]],
    sub:true,layer:id==='X'?6:7,
    stations:stops.map(([code,transfer],index)=>{
      const d=index*600
      const entrance=gate(d,'main',offset)
      return {code,transfer,name:code,zh:code,index,d,x:offset,y:-8,z:d,fx:0,fz:1,rx:-1,rz:0,
        yaw:Math.PI,edge:5.5,deck:5.5,sub:true,side:false,entrance,
        gates:[entrance,gate(d,'east',offset+22)]}
    }),
    sample(d,side,out){return Object.assign(out,{x:offset-side*7.22,y:-9.132,z:d,fx:0,fz:1,rx:-1,rz:0,yaw:Math.PI,pitch:0})}
  })
  const lines=[make('X',0,[['X1'],['X2','Y1'],['X3']]),make('Y',120,[['Y1','X2'],['Y2'],['Y3']])]
  return {
    lines,
    cast(){},guest:(style,seed,role)=>({style,seed,role})
  }
}

test('geometry alone selects on-grade entrances and walkable side platforms',()=>{
  const layer=testLayer()
  const station=layer.lines[0].stations[0]
  Object.assign(station,{sub:false,side:true,halfLength:12,deck:10})
  station.gates[1].shared=true
  const {entry,platform}=networkOf(layer,{})
  assert.deepEqual(entry(gate(0)),{code:'X1',gate:'main'})
  assert.equal(entry({...gate(0),y:3.15}),undefined)
  assert.equal(entry(station.gates[1]),undefined)
  const p={x:7,y:-8,z:10}
  assert.equal(platform(p),'X1')
  for(const offset of [{x:4.5},{x:11},{y:-7},{z:12.01}])assert.equal(platform({...p,...offset}),undefined)
})

test('rail takes focus at a declared gate and restores the street after a real ride',()=>{
  const layer=testLayer(),h=harness(layer,{}, {audio:true})
  const {plugin,player,camera,saved,effects,voices,lights}=h
  h.available(false)
  assert.equal(plugin.near(),undefined)
  h.available(true)
  h.place(gate(0))
  assert.match(plugin.near().text,/进站 · X1/)
  h.tap()
  assert.equal(plugin.near(),undefined)
  h.run(15)
  assert.equal(plugin.state.phase,'platform')
  assert.equal(camera.layers.mask,(1<<5)|(1<<6))
  assert.equal(player.visible,false)
  assert.deepEqual([...lights],[5])
  h.board()
  plugin.audio(true)
  assert.equal(voices.length,6)
  assert.deepEqual(plugin.audio(false),{ambience:0})
  assert.ok(voices.every(voice=>voice.gain.value===0))
  assert.equal(plugin.buttons.Space,'坐下')
  const before=camera.position.y
  h.tap('Space')
  assert.equal(plugin.buttons.Space,'起身')
  assert.ok(camera.position.y<before-.3)
  h.tap('Space')
  assert.equal(plugin.buttons.Space,'坐下')
  const text=[]
  plugin.draw(canvasContext(text),800,540)
  assert.ok(text.includes('X1'))
  assert.ok(text.some(s=>s.includes('下一站 X2')))
  h.run(425)
  assert.ok(plugin.state.speed>0)
  assert.equal(plugin.state.doors,0)
  assert.match(plugin.near().text,/到下一站 · X2/)
  h.tap();h.run(25)
  assert.equal(plugin.state.station,'X2')
  assert.equal(player.y,-8)
  assert.ok(saved.metres>0&&saved.metres<100,'the shortcut does not earn the skipped span')
  assert.equal(saved.rides,1)
  const trip=effects.find(e=>e.topic==='travel.ride')
  assert.deepEqual(trip.value,{mode:'rail',metres:saved.metres,station:'X2'})
  assert.ok(effects.some(e=>e.topic==='travel.distance'&&e.value.metres>0))
  h.tap('Space')
  assert.equal(plugin.state,null)
  assert.equal(player.visible,true)
  assert.equal(player.y,0)
  assert.equal(player.z,600)
  assert.equal(camera.layers.mask,1)
  assert.equal(lights.size,0)
  assert.equal(plugin.buttons,undefined)
  assert.equal(harness(layer,{}, {storage:saved}).plugin.summary(),'乘轨道列车 1 次')
  assert.equal(harness(layer).plugin.summary(),'')
  plugin.dispose()
  assert.equal(h.objects.size,0)
})

test('touch opens the selected gate and exposes its other exit',()=>{
  const {plugin,player,place,tap,run,notices}=harness(testLayer(),{exits:{X3:['main','east']}},{touch:true})
  place(gate(1200,'east',22));tap();run(11)
  assert.equal(plugin.state.terminal,'east')
  assert.equal(plugin.buttons.KeyR,'换出口')
  assert.equal(plugin.buttons.Space,'去east')
  tap('KeyR')
  assert.equal(plugin.buttons.Space,'去main')
  assert.match(plugin.status(),/已选 main/)
  assert.deepEqual(notices,[],'Platform announcements are already visible in the rail overlay')
  tap('Space')
  assert.equal(player.x,0)
  assert.equal(player.z,1200)
  assert.match(notices.at(-1),/出站/)
})

test('the atlas publishes station rows, a mixed-line itinerary and separate route cancellation',()=>{
  const h=harness(testLayer()),{atlas}=h.plugin
  const first=atlas.rows.find(row=>row.code==='X1')
  const end=atlas.rows.find(row=>row.code==='Y3')
  h.place(first)
  const route=atlas.plan(end)
  assert.equal(route.count,3)
  assert.equal(route.scope.at(-1).z,1200)
  assert.equal(end.tint,'#35a1a2')
  atlas.start(end,route)
  assert.equal(h.ctx.navigation.waypoint.code,'X1')
  assert.equal(atlas.current.code,'Y3')
  h.tap();h.run(12)
  assert.equal(h.ctx.navigation.waypoint.code,'X2')
  assert.equal(h.effects.filter(e=>e.mark).at(-1).options.route,false)
  assert.equal(atlas.active,true)
  atlas.clear()
  assert.equal(atlas.current,undefined)
  h.ctx.focus.end('reset')
  assert.equal(atlas.active,false)
})

test('city exit configuration failures identify the invalid station or gate',()=>{
  assert.throws(()=>harness(testLayer(),{exits:{X3:['main','west']}}),/rail.config.exits.X3 names unknown gate west/)
  assert.throws(()=>harness(testLayer(),{branches:{Y:{firstLoop:'Y1',lastBranch:'Y2'}}}),/rail.config.branches.Y names a line without a loop/)
})

test('the selected branch and loop publish the next train and rotate to its actual calls',()=>{
  const layer=testLayer(),line=layer.lines[0]
  const extra={...line.stations.at(-1),code:'X4',name:'X4',zh:'X4',index:3,d:1800,z:1800}
  line.stations.push(extra)
  Object.assign(line,{loopStart:600,loopEnd:2450,length:2450})
  const config={branches:{X:{firstLoop:'X2',lastBranch:'X3'}}}
  const h=harness(layer,config),{plugin}=h
  h.place(gate(600));h.tap();h.run(15)
  h.tap('KeyV')
  assert.equal(plugin.state.dir,-1)
  assert.equal(plugin.state.loop,false)
  assert.match(plugin.status(),/下一站 X1/)
  assert.match(plugin.status(),/列车 (?:\d+) 秒后到站|列车已到站/)
  h.tap('KeyF')
  assert.equal(plugin.state.loop,true)
  assert.match(plugin.status(),/下一站 X4/)
  const text=[]
  plugin.draw(canvasContext(text),800,540)
  assert.ok(text.includes('X4'))
  h.board()
  assert.equal(plugin.state.nextStation,'X4')
  assert.throws(()=>harness(layer,{branches:{X:{firstLoop:'X1',lastBranch:'X3'}}}),/firstLoop does not meet the mapped loop/)
})

test('long names remain on the route panel at both ends of the stop strip',()=>{
  const layer=testLayer(),stops=layer.lines[0].stations
  stops.push({...stops.at(-1),code:'X4',index:3,d:1800})
  for(const q of stops)q.zh='International Airport Terminal '+q.code
  for(const [width,count] of [[320,2],[412,3],[680,3],[960,4]]){
    const h=harness(layer,{}, {touch:width<700})
    h.place(gate(0));h.tap();h.run(15)
    const c=canvasContext()
    let panel
    const calls=[]
    c.roundRect=(x,y,w)=>{panel??={left:x,right:x+w}}
    c.fillText=(label,x,y,limit)=>{
      if(c.textAlign!=='center'||!stops.some(q=>q.zh===label))return
      const r=Math.min(c.measureText(label).width,limit)/2
      assert(x-r>=panel.left&&x+r<=panel.right,label+' at '+width)
      calls.push(label)
    }
    h.plugin.draw(c,width,540)
    assert.deepEqual(calls,stops.slice(0,count).map(q=>q.zh))
    h.plugin.dispose()
  }
})
