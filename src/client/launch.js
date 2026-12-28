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
  let failed=false,loop
  const canvas=document.getElementById('world')
  function stop(message){
    if(failed)return
    failed=true
    loop?.stop()
    attempt?.clear()
    document.getElementById('city').disabled=true
    loadingError(t(message))
  }
  function fail(error){
    if(failed)return
    stop('error.boot')
    console.error(error)
  }
  canvas.addEventListener('webglcontextlost',()=>stop('error.context'),{once:true})
  try{
    loop=await boot({fail,get failed(){return failed}})
    if(failed){
      loop?.stop()
      document.getElementById('city').disabled=true
    }else if(attempt)setTimeout(attempt.clear,12000)
  }catch(error){
    fail(error)
  }
}
