import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {lantern,turned,spill} from './carpentry.js'
import {roofcraft} from './roofcraft.js'
import {colonnade} from './woodscreen.js'

const {PI,cos,sin}=Math
const gold=paint(0xc58943,.713,0,.521)
const dark=paint(0x442b21,.214,10,.33)
const lacquer=paint(0x67372b,.314,10,.489)
const cloth=paint(0x926345,.361,0,.209)
const china=paint(0xc9c8b4,.239,0,.412)
const celadon=paint(0x839a86,.32,0,.523)
const tea=paint(0xa66b21,.367,0,.638)
const pastry=paint(0xd4a25d,.486,0,.29)
const seasoning=paint(0x693414,.217)
const seat=paint(0x6c2120,.502,10,.173)
const shade=paint(0xae773e,.411,12,.113)
const sides=[-1,1]

function pot(g){
  turned(g,0,.967,0,[[0,.094],[.032,.122],[.127,.166],[.209,.131],[.246,.093]],celadon,12)
  turned(g,0,1.202,0,[[0,.117],[.026,.107],[.049,.042],[.091,.031],[.093,.004]],china,10)
  g.rod([.126,1.096,0],[.239,1.132,0],.063,celadon,6,.041,false)
  g.rod([.239,1.132,0],[.287,1.222,0],.041,celadon,6,.032,false)
  const a=[-.12,1.061,0],b=[-.25,1.102,0],c=[-.246,1.219,0]
  g.rod(a,b,.023,celadon,5,.026,false)
  g.rod(b,c,.026,celadon,5,.029,false)
  g.rod(c,[-.111,1.148,0],.029,celadon,5,.027,false)
}

function service(g){
  const offset=1.263
  g.box(0,.337,0,.474,.081,.478,dark)
  if(g.level===2){
    g.box(0,.411,0,.416,.067,.443,seat)
    for(const s of sides){
      g.box(s*.169,0,-.167,.063,.368,.063,dark)
      g.box(s*.186,0,.181,.073,.938,.073,dark)
    }
    g.box(0,.479,.184,.221,.411,.06,lacquer)
    g.box(0,.909,.18,.516,.078,.09,dark)
    g.wall(-.103,.536,.103,.776,.145,shade)
    turned(g,0,.874,.77-offset,[[0,.114],[.039,.157],[.052,.144],[.041,.004]],china,8)
    turned(g,0,.913,.77-offset,[[0,.069],[.033,.089],[.069,.067],[.079,.018]],pastry,8)
    g.rod([0,.991,.77-offset],[0,.998,.77-offset],.021,seasoning,6)
    turned(g,-.187,.874,.616-offset,[[0,.047],[.074,.068],[.094,.071]],china,7)
    g.rod([-.187,.959,.616-offset],[-.187,.967,.616-offset],.057,tea,7,.058)
    for(const x of [.192,.214])g.box(x,.879,.742-offset,.011,.013,.283,dark)
  }else{
    g.box(0,.418,.154,.437,.516,.079,dark)
    g.box(0,0,0,.357,.331,.354,lacquer)
  }
}

// Each table has a rotating centre tray. A light hangs low over the
// crockery but clear of the four circulation aisles.
function banquet(batch,p,u,v,inner){
  const site={x:p.x+u,z:p.z+v,y:p.y,angle:0}
  const g=batch.facade(site)
  const n=g.level===2?20:9
  g.rod([0,.77,0],[0,.87,0],.977,lacquer,n,.981)
  turned(g,0,0,0,[[0,.41],[.103,.412],[.267,.26],[.639,.171],[.769,.469]],dark,8)
  g.box(0,3.876,0,.054,1.472,.054,P.ink)
  lantern(g,0,3.457,0,.591,inner)
  if(g.level<1)return
  g.rod([0,.869,0],[0,.879,0],.974,cloth,n,.972)
  turned(g,0,.882,0,[[0,.326],[.044,.333],[.063,.493],[.084,.491]],gold,n)
  g.rod([0,.953,0],[0,.972,0],.479,lacquer,n,.478)
  const count=inner?6:8
  for(let j=0;j<count;j++){
    const a=2*PI*j/count+(inner?PI/6:PI/8)
    const x=site.x-1.263*sin(a),z=site.z+1.263*cos(a)
    service(batch.facade({x,z,y:p.y,angle:a}))
  }
  if(g.level===2){
    pot(g)
    turned(g,0,4.22,0,[[0,.447],[.073,.521],[.168,.127]],lacquer,8)
    for(let i=0;i<8;i++){
      const a=PI*i/4
      g.rod([0,3.947,0],[.474*cos(a),4.267,.474*sin(a)],.036,lacquer,4,.041,false)
    }
    spill(g,0,0,5.647,.514)
  }
}

export function changguan(batch,p){
  const g=batch.facade(p)
  colonnade(batch,{...p,...p.colonnade})
  roofcraft(batch,p,19.074,10.529,5.983,10.562,8.773,0,1.019)
  if(g.level<0)return
  g.floor(-14.739,-6.437,14.739,6.437,p.ceiling,P.soffit,[0,0,13,6])
  for(const s of sides){
    g.box(0,4.866,3.312*s,28.943,.472,.298,dark)
    g.box(0,4.814,3.312*s,28.943,.071,.334,shade)
    if(g.level===0)continue
    for(const u of [-12.934,-7.78,-2.631,2.631,7.78,12.934]){
      g.box(u,4.792,3.187*s,.269,.526,6.674,lacquer)
      const h=4.713
      g.box(u,h,3.318*s,.581,.159,.584,gold)
    }
  }
  for(const table of p.tables)banquet(batch,p,...table)
}
