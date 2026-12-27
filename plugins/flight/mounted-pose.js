import {MathUtils} from 'three'
import {railCrossing} from '../../src/models/mounts/rail.js'

const {smoothstep:S}=MathUtils
const {sin,PI}=Math

// The heel clears the coaming before the pilot drops into the seat.
export function crossCoaming({position,rotation,scale},{start,progress:r,facing,seatScale}){
 const rise=S(r,.087,.471),drop=S(r,.579,.966)
 const clear=S(r,.135,.7),inside=S(r,.339,.737),orient=S(r,.045,.578)
 const height=1.721,side=start.x<0?-1:1
 const x=start.x*(1-clear)+side*.283*sin(PI*clear)
 position.set(x,start.y+(height-start.y)*rise-height*drop,
    start.z*(1-S(r,.107,.556))-.131*sin(PI*inside))
 rotation.set(0,facing*(1-orient)+side*.317*sin(PI*orient),0)
 scale.setScalar(1+(1/seatScale-1)*(1-S(r,.433,.919)))
}

const transition=Object.freeze(railCrossing({
 duration:.93,reach:Math.sqrt(96),transform:crossCoaming,sample:pose=>pose.boarding
}))

export function pilotPose(controls,position,boarding,outfit){
 return {
   position,speed:0,boarding,transition,outfit,contacts:controls,equipment:{boostOnCrossing:true},
   posture({pelvis,body,head,breath}){
     pelvis.position.z=.026
     body.rotation.set(.109+controls.force*.029-.054*controls.load,-.061*controls.turn+.069*controls.look,-.043*controls.roll)
     head.rotation.set(-body.rotation.x*.82+.072*controls.lift-.091*controls.load-.035+.009*breath,
       -.363*controls.turn+.454*controls.look,.204*controls.roll)
   }
 }
}
