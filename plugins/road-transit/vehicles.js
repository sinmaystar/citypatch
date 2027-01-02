import {carSpec} from '../../src/models/vehicles/fleet/cars.js'

export const stalled=v=>v.damage?.power===0
export const fleetCapacity=touch=>touch?178:242
export const radius=860,ceiling=1300
export const cars=['altis','e6','camry','seal','dolphin','model3','rav4','noah'].map(carSpec)
export const bus={
  id:'bus',kind:'bus',length:10.5,width:2.5,height:3.25,track:2.04,frontZ:-2.96,rearZ:2.47,
  radius:.486,tailX:.824,tailY:.654,tailZ:5.246,headX:.824,headY:.654,headZ:-5.246
}

export const scooter={
  id:'scooter',kind:'scooter',length:1.78,width:.74,height:1.74,track:0,frontZ:-.595,rearZ:.55,
  radius:.235,tailX:.089,tailY:.59,tailZ:.813,headX:.045,headY:1.028,headZ:-.671
}

const finishes=[
  0xf6f6f4,0xecece6,0x252931,0x12171d,0x465064,0x9ca2a8,
  0xa3c5c3,0xf6f4ee,0x962833,0xcecbcc,0xd2cbbb,0x252831,
  0xeeeae1,0x555c5e,0xe9e9e4,0xf5f6f8,0x9f9e9c,0x672e31,
  0x182737,0xe5e2db,0x292e35,0x23476a,0xc1c4c7,0xedebe7
]
export function vehicle(id,rng,line,kerb){
  const sample=line?1:rng()
  const taxi=sample<.2
  const yellow=taxi&&id%3===0
  let model,paint
  if(kerb&&sample>1-kerb.bus){
    model=bus
    paint=id%2?0x188778:0xbb2450
  }else if(kerb&&sample>1-kerb.bus-kerb.scooter){
    model=scooter
    paint=[0xebac26,0x17649f,0xf0e7d7,0xc12e33,0x84bbb5][id%5]
  }else{
    model=line?bus:taxi?cars[yellow?0:1]:cars[Math.floor(rng()*cars.length)]
    paint=taxi?(yellow?0x109056:0x0a957d):finishes[Math.floor(rng()*finishes.length)]
  }
  const {width,length,height}=model
  return {
    id:'street-'+id,kind:taxi?'taxi':model.kind,model,paint,yellow,width,length,
    height:height+(taxi?.18:0),line,path:line?.path??[],i:0,s:0,end:null,
    leg:null,rank:0,f:null,frontWay:null,rearWay:null,fx:0,fz:0,rx:0,rz:0,
    p:{},front:{},rear:{},ahead:{},yaw:0,roll:0,pitch:0,spin:0,steer:0,
    speed:0,scale:.82+.28*rng(),plate:id%11,brake:false,wait:0,hold:0,
    red:Infinity,bend:0,joining:false,reverse:0,born:null,retiring:null,
    pinned:null,pinnedAt:-Infinity,
    trace:null,x0:0,x1:0,z0:0,z1:0,
    reaction:id%13*.012,pace:Infinity,scan:true,distant:false,
    doors:0,doorSound:false,served:null,next:null,depart:0
  }
}
