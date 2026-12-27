import {loadSurvey} from '../../../src/engine/survey/load.js'
import habitat from '../geo/material.gz'
import distant from '../geo/distant.gz'
import {Singapore} from './data.js'
import {inflate} from '../../../src/engine/archive.js'
import {readyLandmarks} from './model-load.js'

export async function loadCity(survey){
 const sites=readyLandmarks()
 const surveys=Promise.all([inflate(distant),inflate(habitat)])
 const city=await loadSurvey(survey,(bytes,config)=>new Singapore(bytes,config))
 await Promise.all([loadSurface(city,surveys),sites])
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
