import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {PerspectiveCamera} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import settings from '../cities/xian/plugins/road-transit.json' with {type:'json'}
import {layer} from '../cities/xian/layers/urban-roads.js'
import {pedestrians} from '../cities/xian/life/flow.js'
import {create} from '../plugins/road-transit/index.js'
import {eastApproach} from './support/xian-east-apron.mjs'
import {ringTraffic} from './support/xian-ring-rush.mjs'
import {xiaozhai} from './road/xiaozhai.mjs'
import {overlap} from '../plugins/road-transit/flow.js'
import {fleetView} from '../plugins/road-transit/models/visibility.js'

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const {data}=layoutSurface(bytes,survey)
const roads=layer({data}),dt=1/60

function body(v){
  const fx=Math.sin(v.yaw),fz=-Math.cos(v.yaw)
  return {...v,p:v.position,fx,fz,rx:-fz,rz:fx}
}

function watch(player,touch){
  const camera=new PerspectiveCamera(45,16/9,.1,3200)
  camera.position.set(player.x,player.y+1.57,player.z)
  camera.lookAt(-62,415,240)
  const view=fleetView()
  const walkers=pedestrians(data,touch)
  const ctx={
    ...settings,layers:{'urban-roads':roads},player,touch,time:0,available:true,
    stage:{resolution:{width:960,height:540},quality:true},camera:{view:camera},
    vehicles:{nearby:()=>[]},
    physics:{bystanders:(x,z,r)=>data.life.walkers.filter(a=>(a.x-x)**2+(a.z-z)**2<=r*r)},
    terrain:{land:(x,z)=>data.land(x,z),inside(x,z){
      const f=data.inside(x,z)
      if(f)return {base:data.base(f),h:f.h}
    }},
    save:{read:()=>({})},sound(){}
  }
  const plugin=create(ctx)
  walkers.update(0,player,16,0)
  plugin.beforeRender()
  view.begin(ctx,player,null,0)
  const positions=new Map(),counts=[]
  for(let frame=0;frame<9/dt;frame++){
    ctx.time+=dt
    walkers.update(ctx.time,player,16,0)
    plugin.idle(dt)
    const cars=plugin.bodies(player.x,player.z,900)
    const avenue=[0,0,0]
    for(const v of cars){
      const {x,y,z}=v.position
      const last=positions.get(v.id)
      if(last)assert.ok(Math.hypot(x-last.x,z-last.z)<23*dt,'Car jumped between frames')
      positions.set(v.id,v.position)
      if(z<85||z>690||x< -80||x> -42)continue
      assert.ok(Math.abs(y-data.grade(x,z))<.22,'Car left the carriageway')
      const d=(x-player.x)**2+(y-player.y)**2+(z-player.z)**2
      if(v.speed>1&&view.level(body(v),d)>=0)avenue[z<160?0:z<340?1:2]++
    }
    counts.push(avenue)
    if(frame%5===0){
      const fleet=cars.map(body).sort((a,b)=>a.p.x-b.p.x)
      for(const [i,a] of fleet.entries()){
        for(let j=i+1;j<fleet.length&&fleet[j].p.x-a.p.x<12;j++){
          assert.ok(!overlap(a,fleet[j]),'Two cars occupy the same space')
        }
      }
    }
  }
  const mean=counts[0].map((_,i)=>counts.reduce((n,row)=>n+row[i],0)/counts.length)
  assert.ok(mean[0]>1&&mean[1]>3&&mean[2]>3,'Moving traffic stops halfway down South Street')
  console.log(touch?'Touch':'Desktop',player.y,'m, moving traffic along South Street',mean.map(n=>n.toFixed(1)))
  ctx.player={...player,y:player.y+1500}
  plugin.idle(dt)
  assert.equal(plugin.bodies(player.x,player.z,900).length,0)
  ctx.player=player
  plugin.idle(dt)
  assert(plugin.bodies(player.x,player.z,150).length>0)
  plugin.reset()
  assert.equal(plugin.bodies(player.x,player.z,900).length,0)
  plugin.dispose()
}

for(const touch of [false,true])watch({x:-60.2,y:431.506,z:7.63},touch)
watch({x:-102,y:790,z:-89},false)
eastApproach(data)
ringTraffic(data)
xiaozhai(data)
