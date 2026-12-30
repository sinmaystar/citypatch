import {paint} from '../heritage/finishes.js'
import {P} from '../nanshaomen/finish.js'
import {advert,entrances} from './trade-plan.js'
import {artwork} from './display.js'

const {min}=Math
const ivory=paint(0xd4cabb,.22,4,.2)
const silver=paint(0xa3a6a1,.158,19,.37)
const champagne=paint(0xb6a586,.15,19,.32)
const smoked=paint(0x385a52,.139,6,.68)
const mint=paint(0x3e625c,.087,7,.62)
const edge=paint(0xeedfb2,.97,0,.13,1)

function advertising(g,screen,arc){
  const {strip,at}=arc
  const {a,b,top,bottom}=advert
  strip(g,P.iron,a,b,bottom,top,-.653)
  strip(g,P.dark,a,b,bottom,top,.05)
  strip(g,P.zinc,a,b,top,top,.05,-.653)
  for(const j of [a,b]){
    g.quad(P.iron,at(j,bottom,.05),at(j,bottom,-.653),at(j,top,-.653),at(j,top,.05))
  }
  if(g.level>=0)for(let s=a+.36;s<b;s+=4.59){
    g.rod(at(s,21.78,-.94),at(s,top-.291,-.94),.161,P.iron,5)
    g.rod(at(s,21.78,-3.54),at(s,top-2.2,-.81),.132,P.zinc,4)
    for(let y=bottom+.73;y<top;y+=3.31)g.rod(at(s,y,-.97),at(s,y,-.639),.084,P.silver,4)
  }
  const decal=(name,start,end,low,high,d)=>strip(screen,artwork[name].p,start,end,
    low,high,d,d,artwork[name].uv)
  decal('display',a+.172,b-.172,bottom+.154,top-.179,.122)
  if(g.level<0)return
  if(g.level>0){
    decal('rim',25.04,67.41,15.34,20.17,.194)
    decal('rim',25.12,67.49,15.41,20.24,.287)
  }
  decal('gold',25.19,67.56,15.48,20.31,.377)
  decal('grocer',29.27,59.41,9.23,13.26,.185)
}

function doors(g,{at,strip},length){
  const last=length-.32
  strip(g,P.iron,0,length,-.86,.247)
  strip(g,P.glass,0,length,.247,4.72,0,0,[0,0,56,2])
  strip(g,P.granite,0,length,4.72,5.036)
  if(g.level<1)return
  for(let s=1.22;s<last;s+=1.604)g.rod(at(s,.19,.062),at(s,4.88,.062),.062,P.zinc,5)
  strip(g,P.silver,0,length,3.37,3.486,.082)
  for(const start of entrances){
    const end=start+4.42
    strip(g,P.dark,start,end,.17,3.63,.15)
    for(let i=0;i<4;i++){
      const a=start+i*1.105,b=a+1.105
      strip(g,smoked,a+.044,b-.044,.219,3.21,.175,.175,[1,0,2,1])
      strip(g,P.gold,a+.055,b-.055,1.372,1.446,.191)
      strip(g,P.zinc,a+.017,b-.017,.165,.271,.181)
      if(g.level<2)continue
      const grip=i%2?a+.12:b-.12
      g.rod(at(grip,1.02,.27),at(grip,1.79,.27),.032,P.gold)
      for(const y of [1.04,1.764])g.rod(at(grip,y,.163),at(grip,y,.27),.026,P.bronze)
    }
    strip(g,edge,start,end,3.54,3.606,.163)
    strip(g,P.iron,start-.29,end+.29,4.31,4.31,-.04,2.106)
    strip(g,P.zinc,start-.29,end+.29,4.31,4.56,2.106)
    strip(g,P.strip,start-.24,end+.24,4.29,4.34,2.125)
    for(const s of [start+.45,start+1.96,start+3.61]){
      g.rod(at(s,4.226,1.216),at(s,4.315,1.216),.135,P.light,7)
    }
    strip(g,P.iron,start-.29,end+.29,4.56,4.56,2.106,-.04)
    for(const s of [start+.11,end-.11])g.rod(at(s,4.51,1.88),at(s,5.75,.062),.044,P.iron)
  }
}

export function crescent(g,screen,site){
  const arc=site.arc
  const {strip,at,length}=arc
  doors(g,arc,length)
  strip(g,smoked,0,length,5.036,14.58,0,0,[0,3,62,6])
  strip(g,champagne,27,62.62,5.036,14.58,.087,.087,[22,0,52,4])
  strip(g,silver,0,length,14.58,20.21,.103,.103,[0,4,76,6])
  strip(g,ivory,0,length,20.21,site.podium)
  strip(g,P.granite,0,length,14.58,14.58,-.01,.106)
  strip(g,P.silver,0,length,20.21,20.21,.106,-.01)
  if(g.level>=0){
    for(const y of [14.581,20.177,21.718]){
      strip(g,P.zinc,0,length,y,y+.083,.163)
      strip(g,edge,0,length,y-.063,y,.168)
    }
    for(let s=4;s<length;s+=9.41)strip(g,P.louvre,s,s+.69,20.493,21.47,.054)
  }
  if(g.level>=1)for(const s of [2,5.6,11.65,18,23.84,26.64,63.48,69.46,75.73,81.84,88.17]){
    const right=min(s+1.857,length)
    strip(g,mint,s,right,5.12,14.5,.031,.031,[0,0,1,3])
    g.rod(at(s,5,.051),at(s,14.56,.051),.068,P.iron,5)
  }
  advertising(g,screen,arc)
}
