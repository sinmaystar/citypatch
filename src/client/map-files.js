import {locale,translator} from '../engine/locale.js'
import {languagePicker} from './language.js'

const tables=JSON.parse(document.querySelector('#labels').textContent)
const t=translator('archive',tables)
document.documentElement.lang=locale
document.querySelector('header').append(languagePicker(t,'language'))
for(const element of document.querySelectorAll('[data-copy]')){
  const {copy,bytes}=element.dataset
  element.textContent=t(copy,{size:Number(bytes)})
}
document.title='CityPatch · '+document.querySelector('h1').textContent
if(new URLSearchParams(location.search).has('lang')){
  const link=document.querySelector('a[rel=home]')
  const url=new URL(link.href)
  url.searchParams.set('lang',locale)
  link.href=url.href
}
