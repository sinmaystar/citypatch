import {P,letters} from './material.js'
import {shade} from './furniture.js'

const sides=[-1,1]

export function lounge(g,s){
  const {w,d}=s
  const x=-6957.2-s.x,z=13675.79-s.z
  g.box(x,4.224,-d/2-8.99,12.53,.053,17.88,P.sand)
  for(const side of sides){
    g.box(x+side*3.35,4.172,-d/2-8.98,.164,.057,17.25,P.light)
    g.box(w/2+10.31,4.166,z+side*3.049,20.37,.079,.175,P.light)
  }
  for(let i=-3;i<=3;i++){
    const u=i*6.37
    g.box(u,4.127,0,.061,.157,d-.24,P.steel)
    for(let j=-4;j<=4;j++){
      const v=j*5.42
      g.box(u-.329,4.104,v,.267,.118,3.139,P.glow)
      if(!i)g.box(0,4.176,v,w,.104,.101,P.rail)
    }
  }
  for(const [x,,z] of s.blocks){
    shade(g,x,z,.92,.92)
    g.box(x,.021,z,.931,.171,.931,P.bronze)
    g.box(x,.192,z,.855,.82,.855,P.buff)
    g.box(x,2.831,z,.847,.102,.847,P.ochre)
    g.box(x,3.914,z,1.135,.281,1.135,P.facing)
    if(g.level<2)continue
    for(const side of sides)g.box(x,1.438,z+side*.418,.398,.517,.071,P.jade)
  }
}

export function direction(g,s){
  for(const sign of sides)g.box(sign*s.w*.327,3.562,0,.033,.78,.033,P.steel)
  letters(g,s.word,0,2.991,.094,s.w*.799,.479,P.light)
  letters(g.batch.facade(s,2),'shiguang',0,2.992,.094,s.w*.624,.456,P.light)
  g.box(0,2.848,0,s.w,.032,.153,P.steel)
}

export function outlet(g,s){
  g.wall(-6.51,1.091,6.51,3.418,.321,P.curtain,[0,0,9,2])
  g.box(0,3.418,.183,13.12,.822,.384,P.red)
  letters(g,'supermarket',0,3.522,.416,4.41,.636,P.light)
  for(const sign of sides){
    const x=sign*2.18
    g.box(x,1.07,.384,.078,2.39,.162,P.silver)
    g.box(sign*.17,1.806,.384,.051,.731,.096,P.brass)
  }
  if(g.level<2)return
  for(let i=0;i<4;i++)g.box(.34,1.08+i*.071,.574,.51,.045,.231,P.iron)
}

export function islandSeat(g){
  shade(g,0,0,1.32,4.69)
  g.box(0,.737,0,1.328,.062,4.765,P.beech)
  for(const sign of sides){
    const x=sign*1.11
    g.box(x,.397,0,.46,.071,4.62,P.beech)
    for(const v of [-1.76,0,1.76])g.box(x,0,v,.389,.421,.09,P.frame)
    g.box(0,.799,1.935*sign,.261,.151,.161,P.paper)
    if(g.level<2)continue
    const z=sign*1.318
    g.box(.319,.799,z,.378,.049,.266,P.indigo)
    g.box(.319,.848,z,.362,.035,.266,P.cream)
    g.rod([-.386,.799,z],[-.386,.944,z],.062,P.jade,8,.082)
    g.rod([-.386,.944,z],[-.386,.972,z],.087,P.white,8)
  }
}

export function lockers(g){
  letters(g,'parcels',0,2.18,.128,2.65,.342,P.light)
  g.box(0,1.033,.079,.622,.895,.117,P.ink)
  g.box(0,1.443,.162,.459,.338,.071,P.screen)
  for(const sign of sides){
    for(let i=0;i<8;i++){
      const x=sign*(.695+i*.598)
      for(let j=0;j<5;j++){
        const y=.058+j*.406
        g.wall(x-.289,y,x+.289,y+.395,.039,j===4&&i%3===1?P.amber:P.cream)
        if(g.level===2)g.box(x-.218,y+.282,.056,.061,.018,.042,P.steel)
      }
    }
  }
}
