// Attribute sidecar for the exact same way and node order as the city.
// No duplicate geometry. Keep the directional data shared across traffic,
// junctions, and the tiled asphalt shader.
import dividers from '../art/sg-street-markings/dividers.json' with {type:'json'}
import data from '../art/sg-street-markings/lanes.json' with {type:'json'}
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
const {min,max,floor}=Math
let bytes,turns,kerbs
const count=data.ways
export function installLaneSurvey(sg){
 if(sg.laneSurvey||sg.ways?.length!==count||sg.points?.length!==data.points)return
 if(!bytes){
   kerbs=gunzipSync(Uint8Array.from(atob(dividers.bytes),q=>q.charCodeAt(0)))
   bytes=gunzipSync(Uint8Array.from(atob(data.bytes),q=>q.charCodeAt(0)))
   turns=new Uint16Array(bytes.buffer,bytes.byteOffset,count*2)
 }
 for(let i=0;i<count;i++)if(sg.ways[i].type<=18){
    const f=sg.ways[i]
    f.laneKey=i
    if(kerbs[i])f.kerbShift=kerbs[i]/32
 }
 for(let i=0;i<data.points;i++)if(bytes[count*8+i])sg.points[i].crossMark=bytes[count*8+i]
 sg.laneSurvey=true
}
export const postedSpeed=f=>f?.laneKey!=null?bytes[count*4+f.laneKey]/3.6:0
export const busLane=f=>f?.laneKey!=null?bytes[count*7+f.laneKey]:0
// The game simulates a weekday, with the local solar clock shared by the
// HUD, lane scheme and lighting. There is no holiday calendar in a save.
export function busHours(rule,hour=15.35){
 if(!(rule&3))return false
 return rule&2?hour>=7.5&&hour<23:hour>=7.5&&hour<9.5||hour>=17&&hour<20
}
export function reservedLane(edge,hour){
 const f=edge.f,rule=busLane(f)
 if(!rule||edge.step<0&&!(rule&4)||!busHours(rule,hour))return false
 if(directionCount(f,edge.step>0)<2)return false
 // Private traffic can enter a broken part of the line to turn left.
 // Only relax this rule for a surveyed turn-only left lane.
 const turn=turnLanes(f,edge.step>0)[0]
 if(turn&&!(turn&1)&&(turn&10)&&edge.length<=52)return false
 return true
}
export const turnLanes=(f,forward=true)=>f?.laneKey!=null?data.arrows[turns[f.laneKey+(forward?0:count)]]:data.arrows[0]
export const roadClass=f=>f?.laneKey==null?0:bytes[count*6+f.laneKey]>>4
export function laneCount(f){
 if(f.type===19)return 1
 const given=f.laneKey==null?0:bytes[count*6+f.laneKey]&15
 // Some OSM widths include shoulders, others describe one carriageway
 // while counting both. Reject widths that cannot physically fit tyres.
 return given>=1&&given<=8&&f.h/given>=2.52&&f.h/given<=5.16?given:max(1,floor(f.h*.306+.34))
}
export function directionCount(f,forward=true){
 const n=laneCount(f)
 if(f.flags&4)return n
 if(f.laneKey!=null){
   const fields=bytes[count*5+f.laneKey],a=fields&15,b=fields>>4
   if(a&&b&&a+b===n)return forward?a:b
 }
 return max(1,floor(n/2))
}
export function acceptsTurn(code,change,along){
 if(!code)return true
 if(along>.916){
    if(code&1)return true
    return change<-.146?!!(code&40):change>.146?!!(code&80):false
 }
 return change<0?!!(code&42):!!(code&84)
}

