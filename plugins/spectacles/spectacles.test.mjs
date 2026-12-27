import test from 'node:test'
import assert from 'node:assert/strict'
import {mountPlugins} from '../../src/engine/plugins.js'
import {resolvePlan} from '../../tools/plugins/registry.mjs'
import {create} from './index.js'
import {translator} from '../../src/engine/locale.js'
import zh from './locales/zh-CN.json' with {type:'json'}
import {preset,sample} from './program.js'

const t=translator('plugin:spectacles',{'zh-CN':zh},'zh-CN')

const slots=[
  {hour:19.5,label:'19:30'},{hour:20,label:'20:00'},{hour:21,label:'21:00'},{hour:22,label:'22:00'}
]
const show={
  site:'evening',audience:{floor:5,tolerance:.34,inner:10,outer:34,facing:.751},
  aim:{x:5,y:19,z:-15,maxPitch:.719},slots,duration:240,leadIn:9,
  prompt:'在 {time} 看雨秀',notice:'雨秀亮灯',photoHint:true
}
const desk={
  site:'desk',position:{x:6,y:5,z:10},radius:3.21,tolerance:1.06,
  stage:{x:0,y:5,z:0},resetRadius:186,cues:['收灯','海潮','落日','紫夜']
}
const site={id:'evening',name:'雨秀',label:'等候雨秀',x:5,y:5,z:10}
const deskSite={id:'desk',name:'剧场',label:'灯光彩排',...desk.position}

function fixture({config={waits:[show]},touch=false,photo=true,clock=true,quay}={}){
  const player={x:5,y:5,z:10,yaw:0,pitch:0,grounded:true,seated:false}
  const changes={notes:[],sounds:[],cues:[],frames:[],reads:[],hour:16,other:0,walks:0,programs:[]}
  const weather=()=>({hour:changes.hour})
  const time=clock?{set({hour}){if(clock==='refuse')return false;changes.hour=hour;return true}}:undefined
  function open({id},focus,available){
    if(id==='other')return {api:{enter(){changes.other++}}}
    return {api:create({
      t,config,player,touch,focus,time:37,weather,clock:time,sites:[site,deskSite],
      get available(){return available()},
      avatar:{pose(patch){assert(focus.owns);Object.assign(player,patch)}},
      notify:note=>changes.notes.push(note),
      sound:key=>changes.sounds.push(key),
      events:{on(){},query(...args){changes.reads.push(args);if(photo)return {count:0}}},
      layers:{'show-rigs':{attach:()=>({quay:()=>quay,lights:{setCue(...args){changes.cues.push(args)}},frame:frame=>changes.programs.push(frame)})}}
    })}
  }
  const host=mountPlugins([{id:'spectacles'},{id:'other',priority:-1}],open,{
    allowed:()=>!player.down,
    acquire:()=>reason=>changes.frames.push(reason)
  })
  function tick(key){
    host.tick(1/60,{keys:new Set(key?[key]:[]),taps:new Set(key?[key]:[])},()=>changes.walks++)
  }
  return {host,player,changes,tick}
}

test('scheduled waiting skips an active show, preserves framing and releases control',()=>{
  const {host,player,changes,tick}=fixture()
  const cases=[
    [16,19.5025,'19:30'],[19.68,20.0025,'20:00'],[20.74,21.0025,'21:00'],
    [21.826,22.0025,'22:00'],[23.419,19.5025,'19:30']
  ]
  for(const [before,after,label] of cases){
    changes.hour=before
    player.x=8
    assert.equal(host.near()?.text,'在 '+label+' 看雨秀')
    tick('KeyE')
    assert.equal(changes.hour,after)
    assert.equal(host.id,'spectacles')
    assert.equal(player.yaw,Math.atan2(-3,25))
    assert.equal(player.face,player.yaw)
    assert.equal(player.pitch,Math.atan2(12.35,Math.hypot(3,25)))
    assert.equal(changes.notes.at(-1),'雨秀亮灯   C 取景  J 拍摄')
    assert.deepEqual(changes.reads.at(-1),['photography.record',{summary:true}])
    tick()
    assert.equal(host.id,undefined)
    assert.equal(changes.frames.at(-1),'leave')
    assert.equal(host.near(),undefined)
    tick('KeyW')
  }
  assert.equal(changes.walks,cases.length)
  assert.equal(changes.other,0)
  assert.deepEqual(host.destinations[0],{...site,id:'plugin-spectacles-evening',raw:true,plugin:'spectacles'})
})

test('waiting requires a usable location, clock and unoccupied avatar',()=>{
  const {host,changes,player,tick}=fixture({touch:true})
  player.yaw=Math.PI
  assert.equal(host.near(),undefined)
  player.yaw=0
  player.grounded=false
  assert.equal(host.near(),undefined)
  player.grounded=true
  player.seated=true
  assert.equal(host.near(),undefined)
  player.seated=false
  player.down=true
  assert.equal(host.near(),undefined)
  player.down=false
  player.y=6
  assert.equal(host.near(),undefined)
  player.y=5
  tick('KeyE')
  assert.equal(changes.notes.at(-1),'雨秀亮灯   点相机取景')
  assert.equal(fixture({clock:false}).host.near(),undefined)
  const noCamera=fixture({photo:false})
  noCamera.tick('KeyE')
  assert.equal(noCamera.changes.notes.at(-1),'雨秀亮灯')
})

test('quay geometry limits the offer to the dry audience section',()=>{
  const quay={local:(x,z)=>({u:x,v:z}),water:()=>7,bank:()=>11}
  const audience={floor:5,tolerance:.689,halfWidth:43,bankMargin:.467}
  const target={...show,rig:'quay',audience,aim:{x:0,z:0,pitch:.093},photoHint:false}
  const {host,changes,player,tick}=fixture({config:{waits:[target]},quay})
  assert.equal(typeof host.near()?.fn,'function')
  player.z=6.9
  assert.equal(host.near(),undefined)
  player.z=11.468
  assert.equal(host.near(),undefined)
  player.z=11.46
  tick('KeyE')
  tick()
  assert.equal(player.pitch,.093)
  assert.equal(changes.hour,19.5025)
})

test('desk cycles all lighting cues without taking movement ownership and resets away from the stage',()=>{
  const {host,player,changes,tick}=fixture({config:{desk},photo:false})
  const expected=['启动灯光彩排','切换至落日','切换至紫夜','切换至收灯']
  for(const [i,text] of expected.entries()){
    assert.equal(host.near()?.text,'调光台  ·  '+text)
    tick('KeyE')
    assert.equal(host.id,undefined)
    assert.equal(host.states.spectacles.cue,(i+1)%4)
    assert.equal(changes.sounds.at(-1),'select')
    assert.equal(changes.notes.at(-1),'模拟彩排  ·  '+desk.cues[(i+1)%4])
    assert.deepEqual(changes.cues.at(-1),[(i+1)%4,37])
  }
  tick('KeyE')
  player.x=187
  tick('KeyW')
  assert.equal(host.states.spectacles.cue,0)
  assert.deepEqual(changes.cues.at(-1),[0])
  assert.equal(host.near(),undefined)
  player.x=5
  tick('KeyE')
  host.reset('arrival')
  assert.equal(host.states.spectacles.cue,0,'Travel can happen before an idle frame')
  tick('KeyE')
  host.dispose()
  assert.deepEqual(changes.cues.at(-1),[0])
})

test('the build diagnoses missing arrival markers, overlapping slots and missing art layers',()=>{
  function plan(config,sites,layers=new Set()){
    return resolvePlan([{id:'spectacles',enabled:true,config,sites}],{
      city:'fixture',layers,available:new Set(['weather','clock','avatar','sound','events'])
    })
  }
  assert.deepEqual(plan({waits:[show]},[site]).map(p=>p.id),['spectacles'])
  assert.throws(()=>plan({waits:[{...show,prompt:'Watch the show'}]},[site]),/waits\/0\/prompt.*\{time\}/)
  assert.throws(()=>plan({waits:[show]},[]),/fixture\/plugins\/spectacles\.json.*waits\/0\/site.*missing arrival/)
  const overlaps=[{hour:19.5,label:'19:30'},{hour:19.51,label:'19:31'}]
  assert.throws(()=>plan({waits:[{...show,slots:overlaps}]},[site]),/waits\/0\/slots\/0.*overlap/)
  assert.throws(()=>plan({desk},[deskSite]),/config\/desk.*show-rigs/)
  assert.doesNotThrow(()=>plan({desk},[deskSite],new Set(['show-rigs'])))
})


test('one configured slot drives elapsed time, exposure, strength and the player preset',()=>{
  const anchor={...show,rig:'curtain',fadeIn:8,fadeOut:9,photoWindow:[7.5,9]}
  const config={waits:[anchor],showtime:{site:'evening',slot:1,offset:60}}
  const {host,changes}=fixture({config})
  assert.equal(preset(config),20+1/60)
  const cases=[
    [19.4,false,0,0],
    [19.5,true,0,0],
    [19.5+1/3600,true,.04296875,0],
    [preset(config),true,1,1],
    [20+232/3600,true,.965706447,0],
    [20+240/3600,false,0,0]
  ]
  for(const [hour,active,strength,exposure] of cases){
    changes.hour=hour
    host.beforeRender()
    const state=changes.programs.at(-1).curtain
    assert.equal(state.active,active)
    assert(Math.abs(state.strength-strength)<1e-8)
    assert.equal(state.exposure,exposure)
  }
  const retuned={...anchor,slots:[{hour:18,label:'18:00'},{hour:18.5,label:'18:30'}]}
  assert.equal(preset({...config,waits:[retuned]}),18.5+1/60)
  assert.equal(sample(20+1/60,retuned).active,false)
})

test('a refused clock jump cannot claim a show started or turn the player',()=>{
  const {host,changes,player,tick}=fixture({clock:'refuse'})
  const before={...player}
  tick('KeyE')
  assert.equal(host.id,undefined)
  assert.deepEqual(player,before)
  assert.equal(changes.hour,16)
  assert.deepEqual(changes.notes,[])
  assert.deepEqual(changes.frames,['cancel'])
})
