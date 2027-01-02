import {SurveyHUD} from './survey-hud.js'
import {launch} from './launch.js'
import {WebGLRenderer} from 'three'
import {pack,navText} from './chooser.js'
import {World} from './world.js'
import {controls} from './controls.js'
import {drawingRatio,surfaceOptions} from '../engine/display.js'
import {fixedLoop,playerTicks} from '../engine/loop.js'

const $=selector=>document.querySelector(selector)

async function boot(makeSurvey){
  const touch=matchMedia('(pointer:coarse)').matches
  document.body.classList.toggle('touch',touch)
  const canvas=$('#world'),hud=$('#hud'),title=$('#title')
  const {software,compact,settings}=surfaceOptions()
  if(compact)canvas.dataset.compact=''
  if(software)canvas.dataset.rasterizer='software'
  const renderer=new WebGLRenderer({canvas,...settings})
  const survey=pack.survey?await makeSurvey(pack):null
  const g=new World(pack,renderer,touch,software,survey)
  g.compact=compact
  g.hud=new SurveyHUD(hud)
  const input={keys:new Set(),taps:new Set(),mx:0,mz:0,dx:0,dy:0}
  const resolution=software&&survey?.sampling?{native:false,resize}:null
  g.events={resize,atTitle:()=>!title.hidden}
  function resize(){
    const economy=survey?.sampling&&!software&&!g.save.quality
    const pixels=economy?1100000:touch?1600000:3900000
    const ratio=Math.min(devicePixelRatio,Math.sqrt(pixels/(innerWidth*innerHeight)),economy?1:2)
    renderer.setPixelRatio(drawingRatio(innerWidth,innerHeight,ratio,software&&!resolution?.native,compact&&!resolution?.native))
    renderer.setSize(innerWidth,innerHeight,false)
    g.camera.aspect=innerWidth/innerHeight
    g.hud.resize()
    if(survey?.sampling){
      const high=resolution?.native??g.save.quality
      g.light.detail?.(high)
      g.terrain?.detail?.(high)
    }
    if(g.places&&!g.active)g.present(0)
  }
  resize()
  await g.load()
  const loop=fixedLoop({
    active:()=>g.active,catchUp:software?.2:.1,
    tick:playerTicks(input,(dt,controls)=>g.tick(dt,controls)),
    render(){g.present(1/60);ui.draw()}
  })
  const ui=controls(g,loop,input,{preferences:{resolution,detail:!!survey?.sampling&&!software}})
  window.addEventListener('pagehide',event=>{g.plugins.flush();if(!event.persisted){ui.dispose();g.plugins.dispose()}})
  window.addEventListener('resize',resize)
  loop.start()
  $('#city').textContent=navText('tools.explore',{city:pack.city.title})
  $('#city').disabled=false
  return loop
}

export function start(makeSurvey){
  return launch(()=>boot(makeSurvey))
}
