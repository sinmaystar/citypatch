import {SurveyHUD} from './survey-hud.js'
import {t as msg} from '../engine/messages.js'
import {WebGLRenderer} from 'three'
import {pack,loadingError,navText} from './chooser.js'
import {World} from './world.js'
import {controls} from './controls.js'
import {drawingRatio,surfaceOptions} from '../engine/display.js'
import {fixedLoop} from '../engine/loop.js'

const $=selector=>document.querySelector(selector)

async function boot(makeSurvey){
  const touch=matchMedia('(pointer:coarse)').matches
  document.body.classList.toggle('touch',touch)
  const canvas=$('#world'),hud=$('#hud')
  const {software,settings}=surfaceOptions()
  if(software)canvas.dataset.rasterizer='software'
  const renderer=new WebGLRenderer({canvas,...settings})
  const survey=pack.survey?await makeSurvey(pack):null
  const g=new World(pack,renderer,touch,software,survey)
  g.hud=new SurveyHUD(hud)
  const input={keys:new Set(),taps:new Set(),mx:0,mz:0,dx:0,dy:0}
  const resolution=software&&survey?.sampling?{native:false,resize}:null
  g.events={resize}
  function resize(){
    const economy=survey?.sampling&&!software&&!g.save.quality
    const pixels=economy?1100000:touch?1600000:3900000
    const ratio=Math.min(devicePixelRatio,Math.sqrt(pixels/(innerWidth*innerHeight)),economy?1:2)
    renderer.setPixelRatio(drawingRatio(innerWidth,innerHeight,ratio,software&&!resolution?.native))
    renderer.setSize(innerWidth,innerHeight,false)
    g.camera.aspect=innerWidth/innerHeight
    g.hud.resize()
    if(survey?.sampling){
      const high=resolution?.native??g.save.quality
      g.light.detail?.(high)
      g.terrain?.detail?.(high)
    }
    if(g.places&&!g.active){
      if(!$('#title').hidden)welcome()
      else g.present(0)
    }
  }
  function welcome(){
    g.present(0)
    g.hero.visible=false
    g.paint()
  }
  resize()
  await g.load()
  welcome()
  const loop=fixedLoop({
    active:()=>g.active,catchUp:software?.2:.1,
    tick(dt){g.tick(dt,input);input.taps.clear();input.dx=input.dy=0},
    render(){g.present(1/60);ui.draw()}
  })
  const ui=controls(g,loop,input,{preferences:{resolution,detail:!!survey?.sampling&&!software}})
  window.addEventListener('pagehide',event=>{g.plugins.flush();if(!event.persisted){ui.dispose();g.plugins.dispose()}})
  window.addEventListener('resize',resize)
  loop.start()
  $('#city').textContent=navText('tools.explore',{city:pack.city.title})
  $('#city').disabled=false
}

export function start(makeSurvey){
  boot(makeSurvey).catch(error=>{
    console.error(error)
    loadingError(msg('error.boot'))
  })
}
