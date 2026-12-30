import {P,letters} from './material.js'
import {shade} from './furniture.js'

const coffees=['espresso','coldBrew']
const menus={luckin:coffees,lucky:coffees,bubble:['milkTea','jasmine'],ice:['cone','lemonade'],post:['postage','postalCode']}

function pointOfSale(g,x){
  g.box(x,1.02,.037,.47,.081,.281,P.iron)
  g.box(x,1.092,.047,.079,.277,.105,P.silver)
  g.box(x,1.254,.058,.471,.271,.066,P.iron)
  g.box(x,1.284,.096,.401,.202,.028,P.screen)
  g.box(x-.528,1.021,-.061,.271,.151,.287,P.cream)
  g.box(x-.528,1.159,-.019,.169,.076,.041,P.paper)
}

function drinks(g,s){
  const r=s.w/2,d=s.depth,compact=s.w<8
  const ice=s.business==='ice',tea=s.business==='bubble'
  g.box(0,.017,-d+1.11,s.w-.78,.932,1.731,P.steel)
  g.box(0,.949,-d+1.11,s.w-.689,.074,1.746,P.silver)
  g.box(0,1.431,-d+.461,s.w-.84,.032,.528,P.walnut)
  g.box(0,1.987,-d+.46,s.w-.84,.037,.524,P.walnut)
  for(const side of [-1,1]){
    const x=side*(r-(compact?.849:1.14)),span=compact?1.21:1.574
    g.box(x,.055,-1.327,span,2.67,1.36,P.steel)
    g.wall(x-span*.45,.23,x+span*.45,2.626,-.623,P.clear,[0,0,2,3])
    g.box(x,2.557,-.608,span-.093,.218,.138,P[s.trim])
  }
  const x=1.17,z=-d+1.17
  g.box(x,1.023,z,1.861,.557,.81,ice?P.white:P.iron)
  g.box(x,1.58,z,1.896,.138,.862,P.silver)
  if(g.level<2)return
  for(let i=0;i<4;i++){
    const u=x-.71+i*.478
    g.box(u,1.408,z+.447,.241,.084,.146,P.steel)
    g.rod([u,1.408,z+.47],[u,1.241,z+.487],.031,P.silver,7)
    g.box(u,1.124,z+.54,.341,.049,.213,P.silver)
  }
  for(let i=0;i<13;i++){
    const u=(i-6)*Math.min(.618,(s.w-.91)/12),y=!compact&&i%3===0?2.024:1.463
    g.box(u,y,-d+.486,.308,.441,.275,i%2===0?P[s.trim]:P.ochre)
    g.box(u,y+.134,-d+.332,.239,.116,.037,P.paper)
  }
  for(let j=0;j<7;j++){
    const x=1.46+j*.268,z=.127-.19*(j%2)
    g.rod([x,1.021,z],[x,1.197,z],.057,P.paper,8,.081)
    g.rod([x,1.166,z],[x,1.213,z],.083,P[s.trim],8)
    g.rod([x,1.214,z],[x,1.241,z],.088,P.white,8)
    if(ice){
      for(let i=0;i<3;i++)g.rod([x,1.24+i*.038,z],[x,1.283+i*.038,z],.08-i*.025,P.cream,8,.067-i*.024)
    }else if(tea)g.rod([x,1.209,z],[x+.043,1.334,z],.012,P.red,5)
  }
}

function postal(g,s){
  g.box(0,.032,-s.depth+1,s.w-.83,2.342,1.32,P.walnut)
  for(let i=0;i<11;i++){
    const x=(i-5)*.836
    for(let j=0;j<4;j++){
      const w=.416+.052*((i+j)%5)
      g.box(x,.094+j*.562,-s.depth+1.638,w,.472,.377,i%3===0?P.cream:P.ochre)
      g.box(x,.189+j*.562,-s.depth+1.849,.173,.097,.05,P.white)
    }
  }
  for(const sign of [-1,1]){
    const x=sign*2.978
    g.box(x,1.027,0,.617,.031,.341,P.beech)
    g.box(x,1.058,0,.356,.017,.246,P.paper)
    g.box(x,1.079,0,.021,.012,.174,P.ink)
    g.box(x,1.947,.272,1.318,.416,.126,P.jade)
    letters(g,sign<0?'mail':'collect',x,2.018,.352,.94,.238,P.light)
    g.box(x,2.363,.237,.063,.773,.074,P.steel)
  }
}

export function campusKiosk(g,s){
  const r=s.w/2
  const post=s.business==='post'
  shade(g,0,0,s.w-.09,1.121)
  g.box(0,.16,.466,s.w-.391,.051,.044,P.brass)
  g.box(0,.823,.466,s.w-.391,.047,.044,P.brass)
  letters(g,s.business,0,3.164,.443,post?3.06:2.732,.643,P.light)
  if(!post){
    letters(g,'order',-1.892,.339,.494,.826,.369,P.paper)
    letters(g,'pickup',2.49,.339,.494,.848,.369,P.paper)
  }
  if(g.level<1)return
  pointOfSale(g,-1.889)
  g.box(0,3.012,.22,s.w-.489,.061,.169,P.light)
  for(const sign of [-1,1]){
    const x=sign*(s.w<8?1.145:r-1.64),menu=s.w<8?2.076:2.467
    g.box(x,2.16,-s.depth+.381,menu,.778,.176,P.ink)
    letters(g,menus[s.business][sign<0?0:1],x,2.332,-s.depth+.481,menu-.294,.372,P.glow)
    const lamp=sign*(r-1.64)
    g.rod([lamp,2.771,-.62],[lamp,3.884,-.62],.022,P.iron,5)
    g.rod([lamp,2.618,-.62],[lamp,2.824,-.62],.291,P[s.trim],10,.089)
    g.rod([lamp,2.587,-.62],[lamp,2.618,-.62],.286,P.glow,10)
  }
  if(post)postal(g,s)
  else drinks(g,s)
}
