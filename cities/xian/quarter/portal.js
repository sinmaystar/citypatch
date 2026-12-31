import {M,paint} from '../heritage/finishes.js'
import {roof} from '../heritage/roof.js'
import text from './trades.json' with {type:'json'}
import {tablet,paper} from './print.js'

const umber=paint(0x59281d,.49,3,.29),cinnabar=paint(0x76221d,.47,3,.13)
const sky=paint(0x354898,.94,0,.32),brick=paint(0xa6a5a1,.41,1,.1)
const ochre=paint(0xd49b44,.92,0,.41),olive=paint(0x466837,.72)
const glass=paint(0x241b1b,.18,0,.38),indigo=paint(0x2b3364,.65)
const coral=paint(0xd93020,.74,0,.14),linen=paint(0xdddbc9,.61)

function rail(g,x,y,w,h,z){
  g.wall(x-w,y,x+w,y+h,z,glass)
  for(const u of [-w,w])g.box(x+u,y-.071,z+.046,.051,h+.14,.079,umber)
  for(const b of [y,y+h])g.box(x,b-.031,z+.046,w*2+.096,.062,.079,umber)
  if(g.level===2){
    for(const u of [-w+.017,w-.017])g.box(x+u,y+.013,z+.042,.012,h-.026,.022,ochre)
    g.wall(x-w*.6,y+.069,x+w*.6,y+h-.069,z+.019,paint(0x9d7a5e,.34,15))
  }
}

function crossing(g,d){
  const point=(t,n)=>[
    (t-.5)*10.41,
    4.151+.47*t-(.73+.041*n)*4*t*(1-t)+.043*Math.sin(t*7+n*3),
    d+.53+t*.361+.042*n
  ]
  for(let n=0;n<6;n++){
    const r=n?.014:.038
    for(let j=0;j<12;j++){
      g.rod(point(j/12,n),point((j+1)/12,n),r,M.ink,4,r,false)
      if(n===5)g.rod(point(j/12,0),point(j/12,n),.016,linen,4,.016,false)
    }
  }
  for(let n=0;n<3;n++){
    const a=[3.55+n*.1,3.119+n*.147,d+.757]
    g.rod(point(.93,n),a,.011,M.ink,4,.011,false)
    g.rod(a,[4.81,2.963,-1.46],.011,M.ink,4,.011,false)
  }
  const x=3.96,y=3.384,z=d+1.192
  g.rod([4.47,3.794,d],[x,y,z-.079],.048,M.metal,6)
  g.rod([x,y,z-.093],[x,y,z],.402,linen,24)
  g.rod([x,y,z],[x,y,z+.013],.389,coral,24)
  g.rod([x,y,z+.013],[x,y,z+.022],.308,indigo,24)
  g.beam(x-.262,y+.164,x+.262,y-.164,z+.027,.064,.013,coral)
  g.beam(x-.164,y-.262,x+.164,y+.262,z+.027,.064,.013,coral)
}

function lintel(front,t,d){
  const trim=paint(0xffffff,.92,paper.diamond,.13)
  for(const x of [-4.06,-2.22,2.22,4.06]){
    front.box(x,3.416,d+.113,.167,2.824,.207,umber)
  }
  front.box(0,3.53,d+.083,8.62,.248,.211,cinnabar)
  t.wall(-4.31,3.534,4.31,3.773,d+.192,trim,[0,-.489,3.72,-.341])
  front.box(0,5.65,d+.073,8.64,.403,.245,cinnabar)
  t.wall(-4.32,5.666,4.32,5.951,d+.201,trim,[0,-.217,5,-.007])
  t.wall(-4.32,5.951,4.32,6.026,d+.201,trim,[0,-.319,4,-.233])
  for(const x of [-2.22,2.22]){
    front.box(x,5.679,d+.183,.293,.289,.106,olive)
    for(const side of [-1,1]){
      front.box(x+.065*side,5.79,d+.241,.089,.062,.021,sky)
      front.box(x-.031,5.79+.067*side,d+.241,.061,.087,.021,sky)
    }
    front.box(x,3.39,d+.136,.253,.067,.222,ochre)
    front.box(x,3.184,d+.136,.219,.213,.219,sky)
    front.box(x,3.212,d+.249,.168,.161,.011,indigo)
    front.box(x,3.159,d+.136,.221,.029,.219,linen)
  }
}

export function arch(batch,letters,site,lights){
  const {w,d}=site
  const g=batch.facade(site),t=letters.facade(site)
  g.box(0,3.62,0,2*w,2.56,2*d,cinnabar)
  for(const side of [-1,1]){
    const x=4.949*side
    g.box(x,3.132,0,1.052,3.518,d*2+.235,brick)
    if(g.level>0){
      g.box(x,3.102,0,1.129,.122,d*2+.307,umber)
      g.box(x,6.361,0,1.087,.118,d*2+.32,M.coping)
      for(const v of [-1.49,1.49]){
        g.box(x,3.068,v,.724,.099,.262,M.brocade)
        g.box(x,3.14,v,.947,.227,.329,umber)
      }
    }
  }
  g.box(0,6.7,0,4.18,1.56,2.07,umber)
  roof(batch,site,{w:w+1.23,d:2.2,eave:6.47,rise:.86,run:2.19,kick:.127})
  roof(batch,site,{w:2.54,d:1.58,eave:8.27,rise:.69,run:1.56,kick:.17})
  if(g.level<0)return
  const sign=paint(0xffffff,1.09,tablet(text.gate).layer,.26)
  t.floor(-4.31,1.621,4.31,-1.621,3.614,paint(0xcbdfff,1.48,paper.diamond,.15),[0,0,1,.5])
  if(g.level===2)for(const x of [-1.024,1.024]){
    g.rod([x,3.59,0],[x,3.615,0],.193,umber,16)
    g.rod([x,3.578,0],[x,3.595,0],.167,linen,16)
  }
  for(const i of [0,2]){
    const front=batch.facade(site,i),panel=letters.facade(site,i)
    lintel(front,panel,d)
    for(let j=0;j<8;j++)rail(front,(j-3.5)*.44,7.345,.164,.561,1.064)
    for(const x of [-3.39,-2.99,2.99,3.39])rail(front,x,4.24,.151,.638,d+.021)
    front.box(0,3.812,d+.156,4.178,1.846,.242,umber)
    panel.wall(-2.056,3.863,2.056,5.614,d+.283,sign)
    if(g.level<2)continue
    for(let j=-17;j<=17;j++){
      const x=j*.246
      front.rod([x,6.11,d-.05],[x,6.173,d+.491],.064,j%2?sky:olive,6,.062,false)
      front.rod([x,6.172,d+.484],[x,6.175,d+.498],.029,linen,6)
    }
    if(!i)crossing(front,d)
  }
  lights.push({x:site.x,z:site.z,y:site.y,r:6.1,k:0,gain:.81})
}
