import {loadSurvey} from '../../../src/engine/survey/load.js'
import habitat from '../geo/material.gz'
import distant from '../geo/distant.gz'
import {Singapore} from './data.js'
import {inflate} from '../../../src/engine/archive.js'
import {readyDistances} from '../travel/guidance.js'
import {readyFootpaths} from '../world/footpath.js'
import {readyLandmarks,retryable} from './model-load.js'

export async function loadCity(survey,waitForRetry){
 // Retain completed and in-flight packets only for this boot attempt.
 const tasks=[
   ()=>loadSurvey(survey,(bytes,config)=>new Singapore(bytes,config)),
   ()=>inflate(distant),()=>inflate(habitat),
   readyLandmarks,readyDistances,readyFootpaths
 ].map(retryable)
 for(;;){
   let results
   try{results=await Promise.all(tasks.map(load=>load()))}
   catch(error){
     if(!waitForRetry)throw error
     await waitForRetry(error)
     continue
   }
   const [city,a,b]=results
   await loadSurface(city,[a,b])
   return city
 }
}
export async function loadSurface(sg,surveys){
 if(sg.foliage)return
 const [a,b]=await (surveys??Promise.all([inflate(distant),inflate(habitat)]))
 sg.foliage=new Uint8Array(b)
 const atlas=new Uint8Array(a)
 const split=atlas.length/2
 sg.aerial=atlas.subarray(0,split);sg.occlusion=atlas.subarray(split)
}
