import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {session} from '../plugins/journal/fixture.mjs'

const {config}=JSON.parse(readFileSync(new URL('../cities/singapore/plugins/journal.json',import.meta.url),'utf8'))
const modes=[['road','drive','drive',1000],['road','cycle','cycle',250],['cloud','train','skytrain',40]]

test('Singapore keeps all nine regional routes, 41 goals and the authored airport arrival',()=>{
  assert.deepEqual(Object.fromEntries(config.walks.map(walk=>[walk.id,walk.stops.map(stop=>stop.key)])),{
    shore:['lion','clock','civic','durians','show'],
    cloud:['train','vortex','maze','orchid'],
    rooms:['hill','chijmes','raffles','tea','crown'],
    shop:['pagoda','milk','gift','print','temple'],
    flower:['kerbau','malai','campbell','sultan','books'],
    height:['fly','helix','lotus','grove','swim'],
    ridge:['duxton','ball','waves','palawan'],
    water:['fish','reef','kusu'],
    road:['drive','bandstand','racquet','punggol','cycle']
  })
  const stops=config.walks.flatMap(walk=>walk.stops)
  assert.equal(stops.length,41)
  assert.equal(new Set(stops.map(stop=>stop.key)).size,41)
  const airport=stops.find(stop=>stop.key==='train')
  assert.equal(airport.name,'樟宜机场三号航站楼')
  assert.deepEqual(airport.point,{x:11734.838,y:10.1,z:-9179.047,yaw:-1.16718,pitch:.04,raw:true})
  assert.equal(stops.find(stop=>stop.key==='reef').progress.value,'bedok-shelf')
  assert.deepEqual(stops.find(stop=>stop.key==='swim').progress.paths,[['best','SkyPark']])
})

for(const hz of [20,30,60,90,120,144,240]){
  test('Singapore ride distances persist partial trips and grant exact thresholds at '+hz+' Hz',()=>{
    for(const [id,focus,mode,target] of modes){
      const topic={drive:'driving.record',cycle:'cycling.record',skytrain:'skytrain.record'}[mode]
      const travel=session({config,records:{[topic]:{}},saved:{trip:{id,focus}}})
      const sample=metres=>travel.emit('travel.distance',{mode,metres})
      const moved=()=>travel.plugin.record().distances[mode]??0
      const stored=()=>travel.data.distances?.[mode]??0
      const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b+' for '+mode)
      const cover=metres=>{
        for(let i=0;i<hz;i++)sample(metres/hz)
        travel.frame(1)
      }
      // Premature ride notifications and player relocation cannot add any distance.
      travel.emit('travel.ride',{mode,metres:910})
      travel.player.x+=9000
      travel.frame()
      close(moved(),0)
      cover(6.9)
      travel.emit('travel.ride',{mode,metres:2000})
      close(stored(),6.9)
      cover(9)
      travel.plugin.flush()
      close(stored(),15.9)
      cover(3)
      travel.plugin.reset('arrival')
      close(stored(),18.9)
      if(target>50){
        cover(40)
        const checkpoint=stored()
        assert.ok(checkpoint>=50-1e-7&&checkpoint<=50+40/hz+1e-7)
      }
      const remainder=target-moved()
      cover(remainder)
      close(stored(),target)
      assert.equal(travel.plugin.ambientStatus(),undefined)
      const saves=travel.saves.length
      cover(1000)
      travel.plugin.flush()
      assert.equal(travel.saves.length,saves)
    }
  })
}
