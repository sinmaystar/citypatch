import {p} from './palette.js'
import {board,bladeWords,words} from './lettering.js'

const signs={
  breakfast:['innTall',1.096,2.89,4.856,.716,1.284],hotpot:['hotpotTall',.94,3.29,4.21,.1],
  market:['hotel',1.33,3.53,5.65,.32],stay:['roomsTall',.89,3.06,5.12,.12],
  rice:['meals',1.16,2.62,4.38,.089],phone:['roomsTall',1.12,3.29,4.61,.13]
}

function blade(g,s,[key,w,h,y,t,reach=.31],z){
  const x=(t-.5)*s.w,v=z+w/2+reach
  g.box(x,y,v,.171,h,w,board(key))
  for(const dir of [-1,1])bladeWords(g,key,x+dir*.099,y+.04,v,w-.035,h-.08,dir)
  for(const a of [y-.067,y+h]){
    g.box(x,a,z+(w+reach)*.5,.098,.071,w+reach+.091,p.steel)
    g.box(x,a,z+.048,.237,.235,.124,p.lead)
    g.rod([x,a+.02,z+reach+.423],[x,a+.308,z+.112],.023,p.steel,5,.023,false)
  }
  if(s.trade==='breakfast'){
    g.box(x,y-.727,v,.184,.686,w+.238,board('internet'))
    for(const i of [1,-1])bladeWords(g,'internet',x+.099*i,y-.703,v,w+.191,.629,i,false)
  }
}

function awning(g,a,z,tone,reach){
  const edge=z+reach
  const panels=8
  const outer=i=>2.72-.17*Math.sin(Math.PI*i/panels)+.035*Math.cos(3.16*i)
  for(let i=0;i<panels;i++){
    const l=2*a*i/panels-a,r=l+2*a/panels
    const u=outer(i),v=outer(i+1)
    g.quad(tone,[l,u,edge],[r,v,edge],[r,2.892,z],[l,2.892,z])
    g.quad(tone,[l,u-.167,edge],[r,v-.167,edge],
      [r,v,edge],[l,u,edge])
    g.beam(l,u-.159,r,v-.159,edge+.009,.019,.033,p.paper)
  }
  for(const x of [-a,a]){
    g.rod([x,2.153,z+.067],[x,2.735,edge+.003],.019,p.steel,5,.019,false)
    g.rod([x,2.946,z+.067],[x,2.711,edge+.003],.024,p.frame,5,.024,false)
  }
}

export function storefront(g,s){
  const a=s.w*.5,z=s.d*.5
  const tone=board(s.trade)
  const base=2.697+(s.seed%5)*.063,h=.823+(s.seed%3)*.176
  const depth=.322+.054*(s.seed%4)
  g.box(0,base,z+depth*.5,s.w-.059,h,depth,tone)
  const width=Math.min(s.w-.283,s.trade==='breakfast'?6.12:3.56)
  words(g,s.trade,0,base+.044,z+depth+.011,width,h-.08)
  if(g.level<1)return
  for(const y of [base-.058,base+h])g.box(0,y,z+depth*.5,s.w-.061,.061,depth+.071,p.frame)
  g.box(0,base-.101,z+depth-.112,2.061,.056,.067,p.strip)
  for(const x of [-a+.131,a-.131])g.box(x,-.35,z+.099,.232,base+.35,.209,p.stone)
  if(s.street&&signs[s.trade])blade(g,s,signs[s.trade],z)
  if(s.street&&['market','buns','tea','fruit','pharmacy','barber','clothing','hulu','pickle'].includes(s.trade)){
    awning(g,a-.122,z,s.trade==='market'||s.trade==='barber'?p.shadeCloth:tone,s.kind==='south'?1.216:1.489)
  }
}
