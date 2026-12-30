import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Scene} from 'three'
import {installDestruction} from '../src/client/destruction.js'
import {damageWorld} from '../src/engine/damage.js'
import {V} from '../src/engine/math.js'
import {Space} from '../src/engine/space.js'
import {Survey,index} from '../src/engine/survey/data.js'
import {surveySurface} from '../src/engine/survey/surface.js'
import {Effects} from '../src/models/effects.js'
import {blocks} from '../src/models/survey/blocks.js'
import {buildingLayer} from '../src/models/survey/building-layer.js'

const dt=1/60
const columns=6,rows=4
const report=sample=>{
  const sorted=sample.slice().sort((a,b)=>a-b)
  const pick=q=>+sorted[Math.ceil(q*sample.length)-1].toFixed(4)
  return {ticks:sample.length,median:pick(.5),p95:pick(.95),max:pick(1),
    total:+sample.reduce((a,v)=>a+v,0).toFixed(2)}
}

function mainThread(start,count){
  const {user,system}=process.threadCpuUsage(start)
  const ms=(user+system)/1000
  return {ticks:count,total:+ms.toFixed(3),perTick:+(ms/count).toFixed(4)}
}

function neighbourhood(street){
  const grid={x:-256,z:-256,width:64,height:64,step:8}
  const data=new Survey(new Uint8Array(8200),{grid,projection:{}})
  data.land=()=>12
  const scene=new Scene(),root=new Group(),camera=new PerspectiveCamera()
  const tile={id:0,x:0,z:0,buildings:data.buildings}
  data.blocks.set(0,tile)
  for(let row=0;row<rows;row++){
    const z=22+row*36
    index(data.lines,{type:16,flags:0,h:11,pts:[0,z-8,213,z-8],
      left:0,right:213,top:z-8,bottom:z-8},7)
    for(let i=0;i<columns;i++){
      const x=16+i*33,h=9.3+(row+i)%3*3.1
      const b=data.obstacle([x-7,z,x+7,z,x+7,z+10,x-7,z+10],12,h)
      data.buildings.push(Object.assign(b,{x,z:z+5,type:1,name:'Block '+data.buildings.length,flags:0}))
    }
  }
  const space=new Space(surveySurface({},data)),p=street?V(16,12,-1):V(97,12,65),fx=new Effects(scene)
  const player={scene,space,p,fx,audio:{play(){}}}
  let shocks=0
  const damage=player.damage=damageWorld((...args)=>space.trace(...args),event=>service.hit(event))
  damage.register({onBlast:event=>{if(event.kind==='collapse')shocks++}})
  const service=installDestruction(player)
  const {dirty}=data.destruction
  scene.add(root)
  const redraw=()=>buildingLayer(root,data,tile,2,false,blocks)
  redraw()
  const direction=V(0,0,1)
  const origin=V()
  let peakShards=0,peakPlumes=0,peakMeshes=0,blasts=0
  const last=street?271:data.buildings.length*4
  function salvo(n){
    if(n>=last)return
    if(street){
      if(n%90)return
      const x=[16,12.2,16,19.8][n/90]
      damage.blast(n?{kind:'shell',position:V(x,13.24,21.83),radius:10.75,damage:230}
        :{kind:'frag',position:V(x,12.1,14),radius:8.7,damage:152})
      blasts++
      return
    }
    const b=data.buildings[n>>2]
    const x=b.x+[-3.8,0,3.8,1.9][n%4]
    damage.blast({kind:'bomb',position:V(x,13.24,b.top-.17),radius:21,damage:336})
    blasts++
  }
  function tick(n,attack){
    damage.step(dt)
    if(attack)salvo(n)
    service.step(dt,p)
    if(dirty.size){redraw();dirty.clear()}
    for(let j=0;j<8;j++){
      const x=p.x-64+j*17
      space.ground(x,p.z,15)
      space.trace(origin.set(x,13.47,p.z-59),direction,123,false)
    }
    fx.update(camera,dt)
    scene.updateMatrixWorld()
  }
  function run(count,attack=false){
    const costs=[],start=process.threadCpuUsage()
    let bombardment,fall
    for(let n=0;n<count;n++){
      if(attack&&n===last){
        bombardment=mainThread(start,last)
        fall=process.threadCpuUsage()
      }
      const at=performance.now()
      tick(n,attack)
      costs.push(performance.now()-at)
      if(attack&&n%3===0){
        peakShards=Math.max(peakShards,scene.getObjectByName('Airborne shards')?.count??0)
        peakPlumes=Math.max(peakPlumes,fx.plumes.live.length)
        let meshes=0
        scene.traverse(o=>{if(o.isMesh)meshes++})
        peakMeshes=Math.max(peakMeshes,meshes)
      }
    }
    const cpu=mainThread(start,count)
    const collapse=attack?mainThread(fall,count-last):undefined
    return {...report(costs),cpu,bombardment,collapse}
  }

  run(120)
  const idle=run(300)
  const attack=run(480,true)
  run(360)
  const settled=run(300)
  assert.equal(blasts,street?4:data.buildings.length*4)
  assert.equal(shocks,street?1:data.buildings.length)
  assert.equal(scene.getObjectByName('Airborne shards').count,0)
  assert(!fx.plumes.live.some(s=>s.type===3))
  assert(fx.plumes.live.length<=64)
  assert(peakShards<=180&&peakPlumes<=420)
  const road=street?14:19
  const before=space.ground(16,road)
  assert(before<11.5,"Damaged road height "+before)
  const start=p.clone()
  let away,returnedMeshes=0
  for(let cycle=0;cycle<3;cycle++){
    p.set(4500,12,-4000)
    run(6)
    assert(!scene.getObjectByName('Block 0'))
    assert(!scene.getObjectByName('Crater · broken roadbed'))
    if(cycle===0)away=run(300)
    assert.equal(fx.plumes.live.length,0)
    p.copy(start)
    run(6)
    assert(scene.getObjectByName('Block 0'))
    assert(scene.getObjectByName('Crater · broken roadbed'))
    assert.equal(space.ground(16,road),before)
    let meshes=0
    scene.traverse(o=>{if(o.isMesh)meshes++})
    if(cycle===0)returnedMeshes=meshes
    else assert.equal(meshes,returnedMeshes,'Mesh count drifted across away/return cycles')
  }
  return {buildings:data.buildings.length,blasts,shocks,
    peakShards,peakPlumes,peakMeshes,returnedMeshes,idle,attack,settled,away}
}

// Reproducible CI regression guardrails evaluated on the median of non-warmup
// runs so single-tick host jitter on shared runners does not cause flakes while
// algorithmic regressions, budget leaks, or runaway rebuilds fail loudly.
const budgets={
  street:{
    peakShards:180,peakPlumes:420,peakMeshes:64,
    idleCpuPerTick:.5,attackCpuPerTick:2.0,attackP95:8.0,
    settledCpuPerTick:.5,awayCpuPerTick:.25
  },
  district:{
    peakShards:180,peakPlumes:420,peakMeshes:360,
    idleCpuPerTick:.5,attackCpuPerTick:8.0,bombardmentPerTick:20.0,attackP95:25.0,
    settledCpuPerTick:1.0,awayCpuPerTick:.25
  }
}

function medianOf(values){
  const sorted=values.slice().sort((a,b)=>a-b)
  return sorted[Math.floor(sorted.length/2)]
}

function enforce(scenario,samples){
  const limit=budgets[scenario]
  const measured={
    peakShards:Math.max(...samples.map(s=>s.peakShards)),
    peakPlumes:Math.max(...samples.map(s=>s.peakPlumes)),
    peakMeshes:Math.max(...samples.map(s=>s.peakMeshes)),
    idleCpuPerTick:medianOf(samples.map(s=>s.idle.cpu.perTick)),
    attackCpuPerTick:medianOf(samples.map(s=>s.attack.cpu.perTick)),
    attackP95:medianOf(samples.map(s=>s.attack.p95)),
    settledCpuPerTick:medianOf(samples.map(s=>s.settled.cpu.perTick)),
    awayCpuPerTick:medianOf(samples.map(s=>s.away.cpu.perTick)),
    ...(limit.bombardmentPerTick!==undefined?{
      bombardmentPerTick:medianOf(samples.map(s=>s.attack.bombardment.perTick))
    }:{})
  }
  for(const [metric,maxAllowed] of Object.entries(limit)){
    assert(measured[metric]<=maxAllowed,
      `${scenario} regression in ${metric}: ${measured[metric]} > ${maxAllowed} (${JSON.stringify(measured)})`)
  }
  console.log(JSON.stringify({scenario,check:'pass',measured,limit}))
}

if(import.meta.main){
  const flags=new Set(process.argv.slice(2).filter(arg=>arg.startsWith('--')))
  const args=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
  const check=flags.has('--check')
  const rounds=Number(args[0]??(check?3:5))
  const requested=args[1]??(check?'all':'district')
  const scenarios=requested==='all'?['street','district']:[requested]
  assert(scenarios.every(s=>['street','district'].includes(s)))
  assert(Number.isInteger(rounds)&&rounds>0)
  console.log('Elapsed ms per 1/60 s tick. CPU, bombardment and collapse measure only main thread ms. Includes Three.js geometry and transforms. No WebGL draw.')
  for(const scenario of scenarios){
    const measured=[]
    for(let run=0;run<=rounds;run++){
      const result={scenario,run,warmup:run===0,...neighbourhood(scenario==='street')}
      console.log(JSON.stringify(result))
      if(run>0)measured.push(result)
    }
    if(check)enforce(scenario,measured)
  }
}
