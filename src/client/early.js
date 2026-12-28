// This script ships inline so switching cities, credits and retry remain
// available while a large city's module graph is downloading or unavailable.
import {locale} from '../engine/locale.js'
import {bindDownload} from '../engine/download.js'
import {languagePicker} from './language.js'
import {pack,cityPicker,loadingError,cityText,navText as t} from './chooser.js'

const $=selector=>document.querySelector(selector)
document.documentElement.lang=locale
const city=pack.city.title
const translate=key=>key.startsWith('city:')?cityText(key.slice(5),{city}):t(key,{city})
for(const el of document.querySelectorAll('[data-i18n]'))el.textContent=translate(el.dataset.i18n)
for(const el of document.querySelectorAll('[data-i18n-label]'))el.setAttribute('aria-label',translate(el.dataset.i18nLabel))
$('#title .aux')?.prepend(languagePicker(t,'language'))
document.title='CityPatch · '+city
cityPicker()
if(pack.archive?.parts)bindDownload($('[data-map-archive]'),pack.archive,t)
if($('#atlas-title')){
  $('h1').textContent=pack.city.title
  $('.latin').textContent=city===pack.city.name?'':pack.city.name
  $('#description').textContent=pack.city.description
  $('#atlas-title').textContent=t(pack.survey?'map.survey':'map.district',{city})
}
const sources=$('#sources')
if(sources){
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-sources]'))sources.showModal()
  })
  sources.addEventListener('click',e=>{
    if(e.target!==sources)return
    const box=sources.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)sources.close()
  })
}

window.addEventListener('error',event=>{
  if(event.target?.matches?.('script[type="module"][src]')&&$('#city').disabled){
    loadingError(t('load.error',{city}))
  }
},true)

// Count completed preloads instead of advancing a timer. Once the 3D entry
// owns progress, it reports actual stages of the build up to the first frame.
const bar=$('#progress')
const linked=new Set([...document.querySelectorAll('link[rel="modulepreload"],link[rel="preload"][as="fetch"]')].filter(q=>!q.media||matchMedia(q.media).matches).map(q=>q.href))
if(bar&&linked.size&&typeof PerformanceObserver!=='undefined'){
  const count=linked.size
  const counter=new PerformanceObserver(list=>{
    if(bar.hasAttribute('data-rendering'))return counter.disconnect()
    for(const item of list.getEntries())linked.delete(item.name)
    const done=count-linked.size
    const percent=Math.round(8*done/count)
    bar.firstElementChild.textContent=t('load.stage',{done,total:count})
    bar.setAttribute('aria-valuenow',String(percent))
    bar.style.setProperty('--stage',percent+'%')
    if(!linked.size)counter.disconnect()
  })
  counter.observe({type:'resource',buffered:true})
}
