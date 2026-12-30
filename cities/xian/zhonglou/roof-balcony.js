import {turn,tablet} from './architecture.js'
import {paint,P} from './material.js'
import {liftDoor} from './viewing-deck.js'

const metal=paint(0x4c504d,.14,0,.512)
const topRail=paint(0x9a886a,.29,0,.67)
const decking=paint(0x998779,.14,0,.184,4)
const iron=paint(0x2b3536,.15,0,.42)
const bronze=paint(0xa79676,.35,0,.67)

function rail(m,g,a,b,y){
  const span=b-a,mid=.5*(a+b)
  m.box(mid,y,0,span,.139,.125,metal)
  m.box(mid,y+1.067,0,span+.016,.062,.105,topRail)
  if(m.level<1)return
  const bays=Math.max(1,Math.round(span/1.3)),w=span/bays
  for(let k=0;k<bays;k++){
    const x=a+k*w
    m.box(x+.03,y+.121,0,.052,.96,.08,metal)
    m.box(x+.03,y+.136,0,.085,.113,.102,bronze)
    if(g)g.wall(x+.06,y+.177,x+w-.019,y+1.07,0,P.fixture)
    for(const dir of [-1,1]){
      m.box(x+.082,y+.274+.612*(dir+1)/2,.003,.067,.064,.082,bronze)
    }
  }
  m.box(mid,y+.139,0,span,.028,.093,P.strip)
  m.box(mid,y+1.029,0,span,.049,.085,metal)
}

export function balcony(m,g,{deck,steps,lights,plinths}){
  const {PI}=Math
  const door=turn(m,40.923,-11.41,-PI/2)
  liftDoor(door,deck,'hotelDown',0)
  const last=steps.at(-1)
  for(const [i,{a,b,top:y}] of steps.entries()){
    const d=b-a
    const mid=(a+b)*.5
    const base=deck-.171
    m.box(mid,base,-11.52,d,y-base-.003,7.86,P.granite)
    m.floor(a,-15.45,b,-7.59,y,decking)
    if(i!==0){
      m.floor(a+.013,-15.44,a+.057,-7.6,y+.005,bronze)
      m.box(a-.008,y-.043,-11.52,.023,.028,7.6,P.strip)
    }
    for(const v of [-7.641,-15.399]){
      rail(turn(m,0,v),g&&turn(g,0,v),a,b,y)
    }
  }
  rail(turn(m,last.b-.076,-11.52,PI/2),g&&turn(g,last.b-.076,-11.52,PI/2),-3.91,3.91,last.top)
  if(m.level<1)return
  for(const {u,v,y} of lights){
    m.box(u,y,v,.16,.327,.16,iron)
    m.box(u,y+.326,v,.14,.159,.14,P.lamp)
    m.box(u,y+.485,v,.17,.032,.17,bronze)
  }
  const sign=turn(m,56.121,-11.52,PI/2)
  sign.box(0,last.top+.258,0,2.62,.744,.043,iron)
  tablet(sign,'hotelRoof',0,last.top+.568,.029,2.32,.316,0xf3ce84,1.68)
  tablet(sign,'hotelSafety',0,last.top+.367,.028,1.81,.159,0xf2eee2,1.21)
  for(const v of plinths)m.box(41.32,deck,v,.842,.15,1.182,P.ash)
}
