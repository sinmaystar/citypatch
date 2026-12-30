import {P} from './material.js'

const signs=[-1,1]

export function workout(g,s){
  const n=g.level===2?9:5
  const pole=(x,z,h)=>{
    g.rod([x,-.065,z],[x,h,z],.065,P.indigo,n)
    g.rod([x,.012,z],[x,.148,z],.089,P.frame,n)
    g.rod([x,h-.116,z],[x,h+.024,z],.073,P.amber,n)
  }
  if(s.high){
    for(const sign of signs)pole(sign*.97,0,2.4)
    g.rod([-.97,2.275,0],[.97,2.275,0],.035,P.silver,n)
    if(g.level<2)return
    for(const sign of signs)g.rod([sign*.21,2.275,0],[sign*.43,2.275,0],.038,P.ink,n)
    return
  }
  for(const sign of signs){
    const x=sign*.313
    for(const end of signs)pole(x,end*1.019,1.292)
    g.rod([x,1.316,-1.544],[x,1.316,1.544],.042,P.amber,n)
  }
}

export function bleacherRail(g,s){
  const n=Math.ceil(s.w/1.82)
  for(let i=0;i<=n;i++)g.box(s.w*(i/n-.5),-.014,0,.064,1.076,.078,P.steel)
  for(const y of [.338,.692,1.019])g.box(0,y,0,s.w,.059,.078,P.silver)
  if(s.pickets&&g.level>0){
    const count=Math.ceil(s.w/.119)
    for(let i=1;i<count;i++)g.box(s.w*(i/count-.5),.391,0,.031,.63,.037,P.steel)
  }
}
