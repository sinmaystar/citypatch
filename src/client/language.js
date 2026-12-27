import {languageKey,languages,locale} from '../engine/locale.js'

const names=new Intl.DisplayNames([locale],{type:'language'})

export function chooseLanguage(code){
  if(!languages.includes(code)||code===locale)return
  const destination=new URL(location.href)
  destination.searchParams.delete('lang')
  try{
    localStorage.setItem(languageKey,code)
    if(localStorage.getItem(languageKey)!==code)throw Error('Storage unavailable')
  }catch{
    destination.searchParams.set('lang',code)
  }
  location.replace(destination.href)
}

export function languagePicker(t,id){
  const select=document.createElement('select')
  select.className='language-picker'
  select.id=id
  select.setAttribute('aria-label',t('language'))
  select.title=t(id==='language'?'language':'language.change')
  for(const code of languages){
    const option=document.createElement('option')
    option.value=option.lang=code
    option.textContent=new Intl.DisplayNames([code],{type:'language'}).of(code.split('-')[0])
    if(code!=='en')option.textContent=new Intl.DisplayNames([code],{type:'language'}).of(code==='zh-TW'?'zh-Hant':'zh-Hans')
    option.title=names.of(code)
    option.selected=code===locale
    select.append(option)
  }
  select.addEventListener('change',()=>chooseLanguage(select.value))
  return select
}
