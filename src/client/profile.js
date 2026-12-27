import {openProgress} from '../engine/progress.js'

const defaults=()=>({
  coins:0,
  shake:true,follow:true,sensitivity:1,music:true,sound:true,
  quality:true,started:false,firstPerson:false
})

function restore(data){
  const result=defaults()
  for(const k of Object.keys(result))if(typeof data[k]==='boolean'&&typeof result[k]==='boolean')result[k]=data[k]
  if(Number.isSafeInteger(data.coins)&&data.coins>=0)result.coins=data.coins
  if(Number.isFinite(data.sensitivity))result.sensitivity=Math.min(3,Math.max(.1,data.sensitivity))
  return result
}

export function profile(city,storage){
  return openProgress(city,{defaults,restore,storage})
}
