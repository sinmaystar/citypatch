import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Group,Vector4} from 'three'
import edition from '../cities/singapore/plugins/spectacles.json' with {type:'json'}
import quays from '../cities/singapore/geo/quays.json' with {type:'json'}
import {layer} from '../cities/singapore/layers/show-rigs.js'
import {eventPlaza} from '../cities/singapore/places/bay/spectra.js'
import {mountProjection} from '../cities/singapore/places/resort/rain-projection.js'
import {waterFinish,roomLighting} from '../cities/singapore/places/resort/water-finish.js'
import {create} from '../plugins/spectacles/index.js'
import {translator} from '../src/engine/locale.js'
import zh from '../plugins/spectacles/locales/zh-CN.json' with {type:'json'}

const t=translator('plugin:spectacles',{'zh-CN':zh},'zh-CN')

function story(){
  const weather={hour:16,night:1},scene={quays,weather,obstacle:()=>({})}
  const player={grounded:true},notes=[]
  const corridor=new Group()
  const {venue}=eventPlaza(corridor,{sg:scene,p:player})
  const lens=()=>({material:{emissive:new Color()}})
  venue.prepare=()=>({prism:lens(),lenses:lens()})
  const site=new Group()
  site.position.set(-2921,2,-1610)
  scene.durians={site,cue:new Vector4(),patrons:[]}
  const clock={set({hour}){weather.hour=hour;return true}}
  let engaged=false,time=17
  const focus={start(args){engaged=true;plugin.enter(args)},end(){engaged=false}}
  const plugin=create({
    ...edition,t,player,focus,get time(){return time},weather:()=>weather,clock,
    get available(){return !engaged},
    layers:{'show-rigs':layer(scene,{onDispose(){}})},
    avatar:{pose(pose){Object.assign(player,pose)}},
    events:{on(){},query:()=>({})},sound(){},notify:note=>notes.push(note)
  })
  function visit(id,hour){
    Object.assign(player,edition.sites.find(site=>site.id===id))
    weather.hour=hour
  }
  function wait(label){
    const prompt=plugin.near()
    assert.equal(prompt?.text,label)
    prompt.fn()
    plugin.update()
    plugin.beforeRender()
  }
  return {plugin,weather,outdoor:scene.durians.lighting,spectra:scene.spectra,player,visit,wait,notes,
    get projection(){return waterFinish(scene).current.uniforms.projectionGain.value},
    frame(at=time){time=at;plugin.beforeRender()}}

}

test('the orchid waiting prompt and the projection agree at every show start and end',()=>{
  const run=story(),{plugin,weather,player,visit,wait,notes,frame}=run
  const hour=19.5
  visit('orchid-rain',16)
  wait('19:30 看雨漩涡灯光秀')
  assert.equal(weather.hour,19.5025)
  assert.equal(player.yaw,.40363358022472284)
  assert.equal(player.pitch,.37009408848560943)
  assert.match(notes.at(-1),/兰花雨.*C 取景/)
  assert.equal(run.projection,1)
  assert.equal(plugin.near(),undefined)
  for(const hour of [19.5,20,21,22]){
    visit('orchid-rain',hour+.005)
    frame()
    assert.equal(run.projection,1)
    assert.equal(plugin.near(),undefined)
    weather.hour+=.071
    frame()
    assert.equal(run.projection,0)
    assert.match(plugin.near()?.text,/看雨漩涡灯光秀$/)
  }
  weather.hour=23.419
  wait('19:30 看雨漩涡灯光秀')
  assert.equal(weather.hour,hour+9/3600)
})

test('the exact Marina Bay arrival marker sits on the playable deck',()=>{
  const {plugin,weather,spectra,player,visit,wait,frame}=story()
  visit('bay-fountain',16)
  wait('20 时看水幕')
  assert.equal(weather.hour,20.003)
  assert.equal(player.pitch,.093)
  assert(spectra.time>10)
  assert.equal(plugin.near(),undefined)
  for(const hour of [20,21,22]){
    weather.hour=hour+.25
    frame()
    assert.equal(spectra.time,-1)
    const next=hour===22?20:hour+1
    wait(next+' 时看水幕')
    assert(spectra.time>10)
  }
})

test('the Esplanade rig receives the same cue sequence and fades the last colour when switched off',()=>{
  const {plugin,outdoor,player,visit,frame}=story()
  visit('outdoor-stage',16)
  const prompts=['启动灯光彩排','切换至落日','切换至紫夜','切换至收灯']
  for(const [i,label] of prompts.entries()){
    const offer=plugin.near()
    assert.equal(offer?.text,'调光台  ·  '+label)
    offer.fn()
    frame(17+i)
    assert.equal(plugin.state.cue,(i+1)%4)
    assert.equal(outdoor.cue.x,Math.min(3,i+1))
  }
  for(let i=0;i<30;i++)frame(20.1+i*.1)
  assert.equal(outdoor.cue.x,0)
  assert(outdoor.active<.006)
  plugin.near().fn()
  player.x=-3200
  plugin.idle()
  assert.equal(plugin.state.cue,0)
})

test('the dome and falling sheet share one live lamp dimmer and remove it together',()=>{
  const scene={},slot=waterFinish(scene)
  const shader={fragmentShader:'/* room lamps */\nvoid main(){ /* room bounce */ }',uniforms:{},needsUpdate:false}
  const refresh=roomLighting(shader)
  const cleanup=[]
  const set=mountProjection(scene,fn=>cleanup.push(fn))
  refresh(slot.current)
  assert.ok(shader.needsUpdate)
  shader.needsUpdate=false
  assert.ok(shader.fragmentShader.includes('uniform float projectionGain;'))
  for(const strength of [0,.55,1,.083,0]){
    set(strength)
    refresh(slot.current)
    assert.equal(shader.uniforms.projectionGain.value,strength)
    assert.equal(shader.needsUpdate,false,'dimming a live show must not recompile the frame')
  }
  for(const remove of cleanup)remove()
  refresh(slot.current)
  assert.ok(shader.needsUpdate)
  assert.equal(shader.uniforms.projectionGain,undefined)
  assert.equal(shader.fragmentShader.includes('projectionGain'),false)
})
