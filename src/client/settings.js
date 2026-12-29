import {t} from '../engine/messages.js'
import {languagePicker} from './language.js'
import {navText} from './chooser.js'
import {panel} from './field-guide.js'

function row(parent,tag,text){
  const element=document.createElement(tag)
  element.textContent=text
  parent.append(element)
  return element
}

export function settingsMenu(g,{soundIcon,music=false,detail=false,resolution}={}){
  function build(el){
    const save=g.save
    const language=row(el,'label',navText('language'))
    language.className='setting'
    language.append(languagePicker(navText,'settings-language'))
    row(el,'p',navText('language.restart')).className='settings-note'

    function toggle(key,name,state=save,apply){
      const line=row(el,'div',name)
      line.className='setting'
      const button=row(line,'button','')
      button.type='button'
      button.dataset.opt=key
      button.setAttribute('aria-label',name)
      function draw(){
        button.setAttribute('aria-pressed',String(state[key]))
        button.textContent=t(state[key]?'settings.on':'settings.off')
      }
      button.onclick=()=>{
        state[key]=!state[key]
        if(apply){
          apply()
          draw()
          return
        }
        if(key==='sound'||key==='music'){
          g.audio.active=save.sound
          g.audio.score=save.music
          g.audio.start()
          g.audio.apply?.()
          soundIcon?.()
        }
        g.persist()
        if(key==='quality')g.events.resize()
        draw()
      }
      draw()
    }
    toggle('sound',t('settings.sound'))
    if(music)toggle('music',t('settings.music'))
    toggle('shake',t('settings.shake'))
    if(g.plugins.preferences.has('follow'))toggle('follow',t('settings.follow'))
    if(detail&&!g.software)toggle('quality',t('settings.quality'))
    if(resolution){
      toggle('native',t('settings.native'),resolution,resolution.resize)
      row(el,'p',t('settings.nativeWarning')).className='settings-note'
    }

    const line=row(el,'label',t('settings.sensitivity'))
    line.className='setting sensitivity'
    const value=row(line,'b','')
    value.id='sens'
    const slider=document.createElement('input')
    Object.assign(slider,{type:'range',min:'.3',max:'2.4',step:'.1',value:save.sensitivity})
    const show=()=>value.textContent=t.number(save.sensitivity,{minimumFractionDigits:1,maximumFractionDigits:1})
    show()
    slider.oninput=()=>{
      save.sensitivity=slider.valueAsNumber
      show()
      g.persist()
    }
    line.append(slider)
    if(detail)row(el,'p',t(g.software?'settings.software':'settings.performance'))
    row(el,'p',t(g.touch?'settings.pauseTouch':'settings.pause'))
  }
  return {id:'settings',label:t('settings.title'),order:320,mount:panel(t('settings.heading'),build)}
}
