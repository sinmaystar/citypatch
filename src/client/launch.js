import {handheld} from '../engine/display.js'
import {t} from '../engine/messages.js'
import {loadingError,pack} from './chooser.js'

// A WebKit content-process termination runs no JS exception handler. Record
// only in this tab and only while the first frames are at risk. Ordinary
// navigation (including manual reload), a retry, and a stable frame clear it.
// Storage can be unavailable in embedded browsers and private tabs.
export function startAttempt(city,tab=window,now=Date.now()){
  const key='citypatch:starting:'+city
  const clear=()=>{
    try{tab.sessionStorage.removeItem(key)}catch{}
  }
  try{
    const last=Number(tab.sessionStorage.getItem(key))
    if(last>0&&last<=now&&now-last<120000){
      clear()
      return {interrupted:true,clear}
    }
    tab.sessionStorage.setItem(key,String(now))
    tab.addEventListener('pagehide',clear,{once:true})
  }catch{}
  return {interrupted:false,clear}
}

export async function launch(boot){
  const attempt=handheld(navigator)?startAttempt(pack.city.id):null
  if(attempt?.interrupted){
    loadingError(t('error.interrupted'))
    return
  }
  let lost=false,loop
  const canvas=document.getElementById('world')
  function stop(){
    if(lost)return
    lost=true
    loop?.stop()
    attempt?.clear()
    document.getElementById('city').disabled=true
    loadingError(t('error.context'))
  }
  canvas.addEventListener('webglcontextlost',stop,{once:true})
  try{
    loop=await boot()
    if(lost){
      loop?.stop()
      document.getElementById('city').disabled=true
    }else if(attempt)setTimeout(attempt.clear,12000)
  }catch(error){
    attempt?.clear()
    if(!lost)loadingError(t('error.boot'))
    console.error(error)
  }
}
