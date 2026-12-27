import * as T from 'three'
import {installStage,azimuth,X,Z} from './spectra-plan.js'
import {plant} from './spectra-stage.js'
const {hypot}=Math

export function eventPlaza(root,g){
 const {sg}=g
 const deck=installStage(sg)
 const stage=new T.Group()
 stage.name='Marina Bay / Event Plaza'
 stage.position.set(X,0,Z);stage.rotation.y=azimuth;root.add(stage)
 const light={key:new T.Color(.153,.142,.106),wings:new T.Color(.153,.142,.106)}
 let house
 const venue=sg.eventPlaza={deck,stage,light,preview:new Float32Array(4),
   prepare(){return house??=plant(stage,sg,deck)}}
 function update(){
    const d=hypot(g.p.x-X,g.p.z-Z,g.p.y*.611)
    stage.visible=d<2153
    if(!stage.visible)return
    const {detail,lenses,prism}=venue.prepare(),night=sg.weather.night
    detail.visible=d<430
    lenses.material.emissive.setRGB(.113,.168,.179).multiplyScalar(night)
    prism.material.emissive.setRGB(.019,.037,.066).multiplyScalar(night)
 }
 return {update,stage,venue}
}
