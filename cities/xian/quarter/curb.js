import {paper} from './print.js'
import {paint} from '../heritage/finishes.js'

const dark=paint(0x282726,.11,0,.19)
const steel=paint(0xb5b5aa,.42,0,.87)
const housing=paint(0x575448,.23,0,.56)
const blue=paint(0x315775,.16,0,.47)
const red=paint(0x923626,.16,0,.47)
const pale=paint(0xc6afa1,.27)
const wood=paint(0x97642d,.31)
const brass=paint(0xad8f58,.28,0,.63)
const bulb=paint(0xffefce,4.37,0,.19)
const {sin,cos,PI}=Math

export function pit(batch,s){
  const g=batch.facade(s)
  for(const side of [-1,1]){
    g.box(side*.79,-.087,0,.129,.16,1.684,housing)
    g.box(0,-.089,.78*side,1.49,.163,.147,housing)
  }
  g.floor(-.739,-.739,.739,.739,.021,dark)
  if(g.level<2)return
  if(s.seed%3===1){
    const v=.56
    g.box(.568,.015,v,.244,1.19,.263,housing)
    g.box(.568,1.206,v,.29,.684,.383,steel)
    g.box(.568,1.901,v,.315,.046,.398,dark)
    for(let i=0;i<5;i++)g.box(.572,1.31+i*.054,.756,.153,.019,.014,housing)
  }else if(s.seed%4===2){
    g.rod([0,.056,0],[0,1.258,0],s.h*.023,pale,8,s.h*.019,false)
  }
  for(const v of [-.62,-.5,.5,.62])g.box(0,.026,v,1.48,.023,.046,housing)
}

function wheel(g,x,z,r){
  g.rod([x,r,z-.041],[x,r,z+.041],r,dark,14)
  for(const side of [-1,1]){
    const v=z+side*.044
    g.rod([x,r,v],[x,r,v+.008*side],r*.739,steel,14)
    g.rod([x,r,v],[x,r,v+.017*side],r*.652,housing,12)
    for(let i=0;i<6;i++){
      const a=i*PI/3
      g.rod([x,r,z+.068*side],[x+cos(a)*r*.71,r+sin(a)*r*.71,z+.069*side],.014,steel,4,.014,false)
    }
  }
}

export function cargo(batch,s){
  const g=batch.facade(s)
  const p=s.seed%4?red:blue
  g.box(-.464,.401,0,1.465,.128,1.008,p)
  g.box(.39,.272,0,.985,.09,.409,p)
  g.box(.297,.361,0,.396,.378,.371,p)
  g.box(.297,.733,0,.487,.112,.481,dark)
  g.box(.386,.406,0,1.016,.079,.631,housing)
  for(const x of [-1.16,.19])g.box(x,.504,0,.066,.496,.975,p)
  for(const z of [-.452,.452]){
    g.box(-.468,.495,z,1.44,.429,.051,p)
    if(g.level===2)for(const y of [.536,.887])g.box(-.464,y,z,1.53,.044,.093,p)
    wheel(g,-.537,z,.254)
  }
  wheel(g,1.027,0,.291)
  for(const z of [-.078,.078])g.rod([1.027,.297,z],[.793,1.153,z],.041,p)
  g.rod([.791,1.134,-.37],[.791,1.134,.37],.028,dark)
  g.box(.923,1.001,0,.153,.092,.235,bulb)
  if(g.level<2)return
  g.rod([-.537,.267,-.469],[-.537,.267,.469],.072,steel,6)
  g.box(-1.209,.497,0,.04,.148,.312,brass)
  for(const z of [-.336,.336]){
    g.box(-1.211,.515,z,.045,.073,.135,red)
    g.rod([.79,1.13,z],[.875,1.348,z],.013,dark)
    g.box(.884,1.357,z,.026,.099,.121,housing)
    g.box(.872,1.357,z,.017,.079,.098,steel)
  }
  if(s.seed%2){
    for(let j=0;j<3;j++){
      const x=-.752+j*.31
      const y=.71+(s.seed+j)%3*.082
      g.box(x,y,0,.536,.426,.671,j%2?wood:brass)
      g.box(x,y+.428,0,.052,.016,.667,pale)
    }
  }
}

export function hardware(batch,s,lights){
  const g=batch.facade(s)
  g.rod([0,-.117,0],[0,5.241,0],.088,dark,7,.065,false)
  g.rod([0,-.057,0],[0,.459,0],.163,housing,7,.132)
  g.box(0,4.63,0,1.471,.088,.104,dark)
  g.rod([0,5.23,0],[0,5.537,0],.077,brass,6,.026)
  const glass=paint(0xffefcd,1.981,paper.canvas,.19)
  for(const side of [-1,1]){
    const x=.666*side
    g.rod([x,4.683,0],[x,5.107,0],.143,glass,6,.226)
    g.rod([x,5.087,0],[x,5.271,0],.275,dark,6,.042)
    if(g.level<2)continue
    g.rod([0,4.124,0],[x,4.651,0],.041,housing,5,.037,false)
    g.rod([x,4.688,0],[x,4.787,0],.175,dark,6,.173,false)
    for(const dir of [-1,1]){
      g.rod([x+.136*dir,4.731,.076],[x+.185*dir,5.095,.099],.014,dark,4,.014,false)
    }
  }
  if(s.plate>=0){
    const p=paint(0xffffff,.577,paper.street+s.plate,.28)
    g.box(0,2.823,.117,1.629,.556,.087,steel)
    g.wall(-.804,2.838,.804,3.362,.167,p)
  }
  lights.push({x:s.x,y:s.y,z:s.z,r:7.51,k:0,gain:.689})
}

export function drain(batch,s){
  const g=batch.facade(s)
  const y=.011
  g.rod([0,-.026,0],[0,y,0],.365,dark,18)
  g.rod([0,y,0],[0,y+.005,0],.324,housing,18)
  for(let j=-3;j<=3;j++){
    const z=j*.073
    const width=2*Math.sqrt(.267**2-z*z)
    g.floor(-width*.5,z-.013,width*.5,z+.013,y+.009,dark)
  }
  for(const side of [-1,1])g.box(.214*side,y+.005,0,.042,.007,.274,housing)
}
