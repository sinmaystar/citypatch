import {locale,translator} from '../engine/locale.js'
import {localizePack} from '../engine/city-text.js'
import {languagePicker} from './language.js'

export const pack=typeof document!=='undefined'&&document.querySelector('#city-pack')?
  JSON.parse(document.querySelector('#city-pack').textContent):null

export const cityText=pack&&localizePack(pack)
export const navText=pack&&translator('navigation',pack.navigation)
const t=navText

function element(tag,parent,text){
  const child=document.createElement(tag)
  if(text)child.textContent=text
  parent.append(child)
  return child
}

function creditLink(row,title,url){
  const link=element('a',row,title)
  link.href=url
  link.target='_blank'
  link.rel='noopener noreferrer'
}

function cityCredits(parent){
  element('p',parent,pack.city.source+' · '+pack.city.author)
  const licenses={
    'CC-BY-4.0':'https://creativecommons.org/licenses/by/4.0/',
    'CC0-1.0':'https://creativecommons.org/publicdomain/zero/1.0/'
  }
  for(const item of Object.values(pack.library)){
    const row=element('p',parent,item.name+' · '+item.author+' · ')
    row.dataset.modelCredit=item.id
    if(licenses[item.rights])creditLink(row,item.rights,licenses[item.rights])
    else element('span',row,t('city.original'))
    if(item.reference)creditLink(row,' · '+t(item.rights==='original'?'city.reference':'city.work'),item.reference)
    if(item.changes)element('span',row,' · '+item.changes)
  }
  if(pack.notices){
    element('h3',parent,t('city.software'))
    const text=element('pre',parent,pack.notices)
    text.className='runtime-notices'
    text.lang='en'
    text.translate=false
  }
}

export function cityPicker(){
  const controls=document.querySelectorAll('[data-cities]')
  if(!pack)return
  if(pack.privateMode){
    const mark=element('div',document.body,t('city.private'))
    mark.className='citypatch-preview'
  }
  const about=document.querySelector('[data-model-credits]')
  if(about)cityCredits(about)
  const single=pack.cities.length<2
  if(pack.offline&&about)return
  const dialog=element('dialog',document.body)
  dialog.id='cities'
  dialog.setAttribute('aria-labelledby','cities-heading')
  const header=element('header',dialog)
  const close=element('button',header,'×')
  close.dataset.action='close-cities'
  close.setAttribute('aria-label',t('city.close'))
  close.autofocus=true
  close.onclick=()=>dialog.close()
  element('small',header,'CityPatch')
  element('h2',header,t(single?'city.info':'city.switch')).id='cities-heading'
  if(!single)element('p',header,t('city.tip'))
  const links=element('nav',dialog)
  links.setAttribute('aria-label',t('city.heading'))
  for(const c of pack.cities){
    const current=c.id===pack.city.id
    const row=element(current||!c.url?'div':'a',links)
    row.dataset.availability=c.status
    row.dataset.city=c.id
    if(current)row.setAttribute('aria-current','page')
    else if(c.url){
      const target=new URL(c.url,location.href)
      if(new URLSearchParams(location.search).has('lang'))target.searchParams.set('lang',locale)
      row.href=target.pathname+target.search
      row.dataset.cityId=c.id
    }
    else row.setAttribute('aria-disabled','true')
    const title=element('strong',row,c.title)
    if(c.title!==c.name)element('span',title,c.name)
    if(c.status==='preview')element('em',title,t('city.preview'))
    element('p',row,c.description)
    element('b',row,!c.url?t('city.pending'):current?t('city.current'):'↗')
  }
  const pref=element('label',dialog,t('language'))
  pref.className='language-setting'
  pref.append(languagePicker(t,'city-language'))
  element('p',dialog,t('language.restart'))
  const archive=document.getElementById('map-data')
  if(archive){
    archive.hidden=false
    dialog.append(archive)
    for(const link of document.querySelectorAll('[data-survey-credit]')){
      link.onclick=event=>{
        if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
        event.preventDefault()
        dialog.showModal()
        archive.querySelector('a').focus()
        archive.scrollIntoView({block:'center'})
      }
    }
  }
  const credits=element('details',dialog)
  element('summary',credits,t('city.credits'))
  cityCredits(credits)
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const b=dialog.getBoundingClientRect()
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
  })
  const tray=document.querySelector('#title .wordmark, #title .welcome')
  const previews=pack.cities.filter(c=>c.status==='preview').map(c=>c.title)
  const pending=pack.cities.filter(c=>!c.url).map(c=>c.title)
  if(tray&&(previews.length||pending.length)){
    const more=element('button',tray)
    more.id='city-line'
    if(previews.length)element('span',more,t('city.previewList',{names:t.list(previews)}))
    if(pending.length)element('span',more,t('city.pendingList',{names:t.list(pending)}))
    more.onclick=()=>dialog.showModal()
  }
  for(const button of controls){
    if(single)button.textContent=t('city.info')
    button.hidden=false
    button.onclick=()=>dialog.showModal()
  }
  return dialog
}

export function loadingError(message,resume){
  const output=document.getElementById('error')
  output.setAttribute('role','alert')
  document.getElementById('title')?.classList.add('load-failed')
  output.replaceChildren()
  element('strong',output,'CityPatch')
  element('p',output,message)
  const buttons=element('div',output)
  const retry=element('button',buttons,t('load.retry'))
  retry.dataset.action='retry'
  retry.onclick=()=>{
    if(!resume)return location.reload()
    output.hidden=true
    output.replaceChildren()
    document.getElementById('title')?.classList.remove('load-failed')
    resume()
  }
  const cities=document.getElementById('cities')
  if(cities){
    const other=element('button',buttons,t(pack.cities.length>1?'city.switch':'city.info'))
    other.dataset.action='choose'
    other.onclick=()=>cities.showModal()
  }
  output.hidden=false
  if(!document.querySelector('dialog[open]'))retry.focus()
}
