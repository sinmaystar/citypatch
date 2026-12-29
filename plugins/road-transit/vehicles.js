import {carSpec} from '../../src/models/vehicles/fleet/cars.js'

export const cars=['altis','e6','camry','seal','dolphin','model3','rav4','noah'].map(carSpec)
export const bus={
  id:'bus',length:10.5,width:2.5,height:3.25,track:2.04,frontZ:-2.96,rearZ:2.47,
  radius:.486,tailX:1.07,tailZ:5.24,headX:.94,headY:.71,headZ:-5.24
}

const finishes=[0xf4f7f5,0xe9e9e7,0x252931,0x12171d,0x44546a,0x9ca2a8,0xa3c5c3,0xf6f4ee,0x962833,0x22537e,0xd2cbbb]
export function vehicle(id,rng,line){
  const taxi=!line&&rng()<.2
  const model=line?bus:taxi?cars[1]:cars[Math.floor(rng()*cars.length)]
  const paint=taxi?0x009b79:finishes[Math.floor(rng()*finishes.length)]
  const {width,length,height}=model
  return {
    id:'street-'+id,kind:line?'bus':taxi?'taxi':model.kind,model,paint,width,length,
    height:height+(taxi?.18:0),line,path:line?.path??[],i:0,s:0,
    p:{},front:{},rear:{},ahead:{},yaw:0,roll:0,pitch:0,spin:0,steer:0,
    speed:0,scale:.82+.28*rng(),plate:id%11,brake:false,wait:0,hold:0,
    doors:0,served:null,next:null,depart:0
  }
}
