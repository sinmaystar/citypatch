import {random,spotSeed} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {sides,band,scallop} from './timber.js'
import {marketText,layers as L} from './prints.js'
import {sealTray} from './display.js'

const frame=paint(0x4b3a30,.287,L.grain,.129)
const canvas=paint(0x745a4c,.39,L.mottle,.071)
const steel=paint(0x88847c,.443,L.mottle,.565)
const yellow=paint(0xf7c233,.648,L.mottle)

function roof(g,s){
  const {w,d}=s
  const a=w+.211,b=d+.193
  for(const k of sides){
    const x=1.303*k,z=.617*k
    for(const j of sides)g.box(x,.016,j*.617,.105,2.354,.102,frame)
    g.box(x,2.271,0,.141,.119,1.71,frame)
    g.box(0,2.269,z,w*2,.114,.128,frame)
    g.quad(canvas,[k*a,2.39,-b],[k*a,2.39,b],[k*.857,2.867,.24],[k*.857,2.867,-.24])
    g.quad(canvas,[-a,2.39,b*k],[a,2.39,b*k],[.857,2.867,k*.24],[-.857,2.867,k*.24])
    for(let i=-6;i<=6;i++){
      const u=a*i/6
      g.rod([u,2.392,b*k],[.857*i/6,2.868,.24*k],.014,frame,4,.009,false)
    }
    g.rod([-a,2.365,b*k],[a,2.365,b*k],.044,steel,6,.044,false)
  }
  g.box(0,2.818,0,1.762,.092,.571,canvas)
  for(let i=0;i<4;i++){
    const f=g.batch.facade(s,i)
    const edge=i%2?a:b,span=i%2?b:a
    scallop(f,span,2.114,edge,canvas)
    if(!i)marketText(f,0,.341,2.166,edge+.015,1.748,.206)
  }
  g.box(0,2.243,-.636,1.482,.033,.077,M.led)
}

function booth(g,s){
  const {w}=s
  const rand=random(spotSeed(s.x,s.z))
  roof(g,s)
  g.box(0,-.064,.284,2*w,.981,.818,frame)
  g.box(0,.146,.694,w*2-.14,.666,.046,M.cedar)
  marketText(g,1,0,.149,.723,w*2-.147,.649)
  g.box(0,.854,.287,w*2+.092,.079,.916,yellow)
  g.box(0,.773,.734,w*2+.091,.108,.036,yellow)
  for(const a of sides)sealTray(g,a*.621,.301,rand)
  for(let i=0;i<11;i++){
    const x=i*.173-.921,h=1.896-.18*rand()
    g.rod([x,2.275,-.604],[x+.01,h,-.602],.007,M.bronze,4,.007,false)
    band(g,x,-.602,h-.17,[.016,.078,.028,.046,.011,.046,.03],i%2?M.jade:M.cedar,7)
    g.rod([x,h-.149,-.602],[x,h-.232,-.607],.009,i%3?M.ochre:M.vermilion,5,.022,false)
  }
  for(const a of sides){
    const x=a*1.196
    g.box(x,.939,.14,.113,.214,.067,frame)
    g.wall(x-.049,.978,x+.049,1.143,.181,M.vellum)
    g.wall(x-.041,1.023,x+.041,1.111,.189,M.grate,[0,0,.25,.21])
  }
}

function bins(g,s){
  g.box(0,.013,0,1.186,.097,.42,steel)
  g.box(0,1.031,0,1.186,.071,.433,steel)
  for(const k of [-1,0,1])g.box(k*.567,.074,0,.052,.969,.412,steel)
  for(const a of sides){
    const x=a*.284
    g.box(x,.096,0,.511,.697,.401,steel)
    g.box(x,.791,0,.512,.211,.204,M.carbon)
    for(const i of [0,2]){
      const f=g.batch.facade(s,i)
      const u=i?-x:x
      f.wall(u-.197,.163,u+.197,.728,.209,a<0?paint(0x23467e,.471):M.cap)
      marketText(f,a<0?2:3,u,.319,.214,.351,.082)
      f.rod([u-.091,.494,.225],[u,.652,.225],.011,M.pale,5)
      f.rod([u+.091,.494,.225],[u,.652,.225],.011,M.pale,5)
      f.box(u,.489,.225,.187,.022,.019,M.pale)
    }
  }
}

export function squareFurniture(batch,s){
  const g=batch.facade(s)
  if(s.kind==='sealBooth')return booth(g,s)
  if(s.kind==='bins')return bins(g,s)
  if(s.kind==='cone'){
    g.box(0,-.007,0,.355,.033,.355,M.vermilion)
    band(g,0,0,.019,[.159,.259,.096],M.cedar,9)
    band(g,0,0,.278,[.096,.079,.077],M.pale,9)
    band(g,0,0,.357,[.077,.172,.036],M.cedar,9)
    g.rod([0,.521,0],[0,.579,0],.046,M.vermilion,8)
    return
  }
  const {w,d}=s
  g.box(0,-.012,0,2*w,.421,2*d,M.stone)
  for(const a of sides)g.beam(0,.405,a*w,.367,0,.058,2*d,M.stone)
}
