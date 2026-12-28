import {loadSurvey} from '../../../src/engine/survey/load.js'
import habitat from '../geo/material.gz'
import distant from '../geo/distant.gz'
import {Singapore} from './data.js'
import {inflate} from '../../../src/engine/archive.js'
import {readyDistances} from '../travel/guidance.js'
import {readyFootpaths} from '../world/footpath.js'
import {readyLandmarks,download} from './model-load.js'

export async function loadCity(survey,{compact=false,waitForRetry}={}){
 const small=compact&&typeof __PORTABLE__!=='undefined'&&__PORTABLE__
 const [city,surface,cover]=await Promise.all([
   ()=>loadSurvey(survey,(bytes,config)=>new Singapore(bytes,config)),
   ()=>inflate(small?small.surface:distant),
   ()=>small?null:inflate(habitat),
   readyLandmarks,readyDistances,readyFootpaths
 ].map(load=>download(load,waitForRetry)))
 city.compact=compact
 if(small){
   const cells=surface.byteLength/3
   city.surfaceStride=small.stride
   city.foliage=new Uint8Array(surface,0,cells)
   city.aerial=new Uint8Array(surface,cells,cells)
   city.occlusion=new Uint8Array(surface,cells*2,cells)
 }else await loadSurface(city,[surface,cover])
 return city
}
export async function loadSurface(sg,surveys){
 if(sg.foliage)return
 const [a,b]=await (surveys??Promise.all([inflate(distant),inflate(habitat)]))
 sg.foliage=new Uint8Array(b)
 const atlas=new Uint8Array(a)
 const split=atlas.length/2
 sg.aerial=atlas.subarray(0,split);sg.occlusion=atlas.subarray(split)
}
