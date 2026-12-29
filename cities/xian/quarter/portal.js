import {M,paint} from '../heritage/finishes.js'
import {roof} from '../heritage/roof.js'
import text from './trades.json' with {type:'json'}
import {tablet,paper} from './print.js'

const umber=paint(0x593326,.89,3,.29),cinnabar=paint(0x922e19,.95,0,.13)
const sky=paint(0x314672,1.3,0,.32),beige=paint(0xd4c6ac,.63,1,.1)

function rail(g,x,y,w,h,z){
  g.wall(x-w,y,x+w,y+h,z,M.glass)
  for(const u of [-w,w])g.box(x+u,y-.071,z+.046,.061,h+.14,.079,umber)
  for(const b of [y,y+h])g.box(x,b-.039,z+.046,w*2+.096,.078,.079,umber)
  if(g.level===2){
    for(const u of [-w+.057,w-.057])g.box(x+u,y+.025,z+.052,.021,h-.042,.022,M.bronze)
    g.wall(x-w+.08,y+.08,x+w-.08,y+h-.08,z+.019,M.lattice)
  }
}

export function arch(batch,letters,site,lights){
  const {w,d}=site
  const g=batch.facade(site),t=letters.facade(site)
  g.box(0,3.62,0,2*w,2.56,2*d,cinnabar)
  for(const side of [-1,1]){
    const x=4.949*side
    g.box(x,3.132,0,1.052,3.518,d*2+.235,beige)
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
  roof(batch,site,{w:w+1.23,d:2.2,eave:6.47,rise:.86,run:2.19,kick:.37})
  roof(batch,site,{w:2.54,d:1.58,eave:8.27,rise:.69,run:1.56,kick:.33,glazed:true})
  if(g.level<0)return
  const sign=tablet(text.gate)
  t.floor(-3.99,1.621,3.99,-1.621,3.614,paint(0xffffff,.93,paper.diamond,.28),[0,0,1,.5])
  for(const i of [0,2]){
    const front=batch.facade(site,i)
    for(const x of [-3.04,-2.3,0,2.3,3.04]){
      front.box(x,3.53,d+.051,.118,2.71,.156,umber)
    }
    front.box(0,3.53,d+.083,8.19,.248,.211,M.brocade)
    front.box(0,5.65,d+.073,8.2,.365,.245,M.red)
    front.wall(-4.09,5.686,4.09,5.997,d+.202,M.beam,[0,0,4,1])
    front.wall(-4,5.48,4,5.61,d+.115,M.scroll,[0,0,10,1])
    for(let j=0;j<4;j++)rail(front,(j-1.5)*.887,7.364,.393,.548,1.064)
    for(const x of [-3.65,-3.27,3.27,3.65])rail(front,x,4.24,.12,.55,d+.021)
    front.box(0,3.914,d+.156,4.58,1.637,.242,umber)
    letters.facade(site,i).wall(-2.245,3.967,2.245,5.51,d+.283,sign)
    if(g.level<2)continue
    for(let j=-17;j<=17;j++){
      const x=j*.246
      front.rod([x,6.11,d-.05],[x,6.173,d+.491],.064,j%2?sky:M.red,6,.062,false)
      front.rod([x,6.172,d+.484],[x,6.175,d+.498],.048,M.gilt,6)
    }
    for(const side of [-1,1]){
      const x=side*2.35
      front.box(x,3.23,d-.25,.154,.463,.14,sky)
      front.box(x,3.51,d-.25,.231,.057,.194,M.gilt)
      front.box(x,3.655,d+.15,.48,.105,.171,M.gilt)
    }
    for(const t of [-1,1])front.box(t*3.987,3.62,0,.184,.09,3.55,umber)
    if(!i){
      for(let n=0;n<4;n++){
        let prev
        for(let j=0;j<=10;j++){
          const pt=[(j-5)*.91,4.265-.482*Math.sin(j*.294)-.081*n+.024*Math.sin(j*(1+n)),2.24+.052*n]
          if(j)front.rod(prev,pt,n?.019:.041,M.ink,4,n?.019:.041,false)
          prev=pt
        }
      }
      front.rod([3.38,3.77,d],[3.38,3.51,d+.91],.034,M.metal,5)
      front.rod([3.38,3.51,d+.91],[3.38,3.51,d+1.01],.269,cinnabar,18)
      front.rod([3.38,3.51,d+1.01],[3.38,3.51,d+1.019],.229,sky,18)
      front.beam(3.208,3.65,3.552,3.307,d+1.026,.057,.013,cinnabar)
      front.beam(3.208,3.307,3.552,3.65,d+1.026,.057,.013,cinnabar)
    }
  }
  lights.push({x:site.x,z:site.z,y:site.y,r:6.1,k:0,gain:1.13})
}
