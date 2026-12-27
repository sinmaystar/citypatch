// The hardware follows Event Plaza. Lighting, cue order and the moving
// water patterns are original. Time of day gates the live performance.
import * as T from 'three'
import {projections} from './spectra-light.js'
import {spray} from './spectra-water.js'
import {X,Z} from './spectra-plan.js'
const {sin,floor,hypot}=Math
const {smoothstep:S}=T.MathUtils
const palette=[
   [0x1369fb,0x9c36eb,0x1de2e6],[0x795aff,0x11b4f9,0xeb54a8],
   [0xd44593,0xff7945,0x8158ea],[0xfb8d2d,0xd64145,0xf1cd7b],
   [0x14b593,0x258be9,0x6dcbfe],[0x2683db,0x9a40f4,0xf79bd9],
   [0xc82a72,0x7732f7,0xb3226c],[0x2370f0,0x14ddd2,0xcba24f]
].map(row=>row.map(c=>new T.Color(c)))
const u=v=>({value:v})
export function lightShow(venue,sg){
 const {stage,light}=venue,house=venue.prepare()
 const rig=new T.Group();rig.name='Marina Bay / after dusk';stage.add(rig)
 const uniforms={timeF:u(0),densityF:u(1),gainF:u(1),actF:u(0),keyF:u(new T.Color()),wingF:u(new T.Color()),toneF:u(new T.Color())}
 const water=spray(rig,sg,uniforms)
 projections(rig,uniforms)
 function update(state,clock,d){
    rig.visible=state.active&&d<3044
    if(!rig.visible){
      light.key.setRGB(.153,.142,.106)
      light.wings.copy(light.key)
      return
    }
    stage.visible=true
    const t=clock
    const cue=state.elapsed*palette.length/state.duration,k=floor(cue)%palette.length
    const next=palette[(k+1)%palette.length]
    const transition=S(cue-k,.68,.998)
    const brightness=state.strength*(1.156+.048*sin(t*.84)+.117*sin(t*.316))
    uniforms.timeF.value=t
    uniforms.gainF.value=brightness
    uniforms.actF.value=.5+.5*sin(.571*t)
    for(const [i,l] of [uniforms.keyF,uniforms.wingF,uniforms.toneF].entries())l.value.copy(palette[k][i]).lerp(next[i],transition)
    const thin=1-.854*S(d,260,1260)
    water.plume.geometry.instanceCount=floor(water.total*thin)
    uniforms.densityF.value=.971/Math.pow(thin,.748)
    light.key.copy(uniforms.keyF.value).multiplyScalar(brightness)
    light.wings.copy(uniforms.wingF.value).multiplyScalar(brightness)
    house.prism.material.emissive.copy(uniforms.keyF.value).lerp(uniforms.toneF.value,.3+.252*sin(t*1.4)).multiplyScalar(1.271*brightness)
    house.lenses.material.emissive.copy(uniforms.wingF.value).multiplyScalar(1.543*brightness)
 }
 return {update(frame,time,{x,y,z}){
   update(frame,time,hypot(x-X,z-Z,y*.611))
 },rig,uniforms,dispose(){
   rig.removeFromParent()
   rig.traverse(node=>{node.geometry?.dispose();node.material?.dispose()})
   light.key.setRGB(.153,.142,.106)
   light.wings.copy(light.key)
 }}
}
