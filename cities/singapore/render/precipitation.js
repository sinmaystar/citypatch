import {weatherUniforms} from './weather.js'
import {underCover} from '../world/shelter.js'
import {rain} from '../../../src/models/atmosphere/rain.js'

export function precipitation(g,fields){
 const draw=rain(g.scene,{...fields,...weatherUniforms(g.sg)},underCover)
 return ()=>{
    const enabled=g.camera.position.y<1480&&g.plugins?.current?.weatherEffects!==false
    draw(g.camera,g.renderer.domElement.height,enabled?g.sg.weather?.rain||0:0)
 }
}
