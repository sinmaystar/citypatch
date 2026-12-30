import {P,label} from './finish.js'

const palette={
  service:'stone',pharmacy:'jade',ibis:'red',daily:'tea',inn:'amber',medical:'jade',health:'turquoise',mobile:'ocean',tel:'navy',
  oppo:'tea',fresh:'turquoise',miniso:'red',mcd:'red',seven:'jade',shop:'tea',work:'dark',supply:'navy',
  mall:'slate',market:'red',cinema:'navy',pizza:'wine',star:'tea',burger:'copper',
  phone:'ocean',sub:'jade',jewels:'wine',tea:'wine',watsons:'turquoise',shoes:'dark',
  coffee:'bronze',cafe:'tea',fish:'red',dining:'copper',bread:'walnut',clothes:'navy',
  fashion:'stone',noodle:'red',flats:'slate',hotel:'bronze',
  taixi:'copper',hans:'dark',snacks:'red',teaHouse:'tea',bakery:'bronze',dumplings:'copper',bags:'bronze',
  phones:'navy',optics:'dark',drinks:'tea',sweets:'wine',accessories:'navy',travel:'turquoise',retail:'slate',food:'red'
}

const drinks=new Set(['star','tea','coffee','cafe','teaHouse','drinks'])
const meals=new Set(['pizza','burger','sub','fish','dining','bread','noodle','taixi','snacks','bakery','sweets','dumplings','mcd'])
const fashion=new Set(['clothes','fashion','shoes','hans'])

function showcase(g,x,a,name,accent){
  const drink=drinks.has(name),meal=meals.has(name)
  const lobby=['hotel','flats','food','retail','cinema','travel','ibis','inn','work','service'].includes(name)
  const goods=[P.paper,P.red,P.gold,P.tea,P.zinc,P.bronze]
  g.wall(x-a,0,x+a,3.11,.112,P.black)
  g.wall(x-a,.437,x+a,2.64,.129,drink||meal?P.walnut:P.stone)
  g.box(x,0,.516,2*a,.43,.842,P.slate)
  g.box(x,.416,.516,2*a,.037,.883,P.zinc)
  g.box(x,2.72,.516,2*a,.41,.837,accent)
  g.wall(x-a+.07,2.746,x+a-.07,3.066,.952,P.glass,[0,0,3,1])
  g.box(x,2.679,.595,a*1.65,.059,.104,P.light)
  if(lobby){
    g.wall(x-a,.441,x+a,2.676,.344,P.glass,[0,0,Math.ceil(a),1])
    g.wall(x-a*.58,.673,x+a*.58,2.431,.391,P.stone)
    label(g,name,x,1.481,.407,a*.95,.381,P.gold)
    label(g,'welcome',x,1.195,.407,a*.91,.201,P.letter)
    for(const side of [-1,1])g.box(x+side*(a*.591),.679,.399,.036,1.748,.028,P.light)
  }else if(drink||meal){
    g.box(x,.43,.438,a*1.91,.56,.564,P.oak)
    g.box(x,.979,.46,a*1.95,.062,.6,P.cream)
    g.wall(x-a*.86,1.37,x+a*.86,2.47,.184,P.dark)
    label(g,x>0?'pickup':'order',x,2.036,.215,a*1.42,.381,P.paper)
    label(g,drink?'drinks':'handmade',x,1.675,.215,a*1.48,.246,P.cream)
    g.wall(x-a*.49,1.559,x+a*.49,1.578,.211,P.gold)
    if(drink)for(let j=0;j<4;j++){
      const cx=x+.226*(j-1.5)
      g.rod([cx,1.035,.513],[cx,1.225,.513],.064,j%3===0?accent:P.paper,6,.084)
    }
    if(meal)for(let j=0;j<3;j++){
      const cx=x+.442*(j-1)
      g.rod([cx,1.035,.513],[cx,1.17,.513],.11,P.cream,8,.176)
      g.rod([cx,1.168,.513],[cx,1.183,.513],.158,j%2?P.gold:P.amber,7)
    }
  }else if(fashion.has(name)){
    g.box(x,2.392,.523,a*1.8,.039,.055,P.bronze)
    for(let j=-1;j<=1;j++){
      const cx=x+a*j*.542
      const cloth=goods[j+1]
      g.box(cx,2.233,.532,.039,.171,.045,P.gold)
      g.quad(cloth,[cx-.22,.932,.54],[cx+.22,.932,.54],[cx+.171,2.22,.54],[cx-.171,2.22,.54])
      for(const dir of [-1,1])g.beam(cx+.13*dir,2.004,cx+.32*dir,1.77,.54,.191,.086,cloth)
    }
  }else{
    for(let i=0;i<4;i++){
      const y=.57+i*.495
      g.box(x,y,.465,2*a-.08,.052,.496,P.silver)
      for(let j=0;j<6;j++){
        const u=x+a*(j-2.5)*.288,p=goods[(i*3+j)%goods.length]
        g.wall(u-.109,y+.051,u+.109,y+.302+(j%3)*.051,.58,p)
      }
    }
  }
  g.box(x-a,.007,.883,.087,2.91,.133,P.iron)
  g.box(x+a,.007,.883,.087,2.91,.133,P.iron)
  g.box(x,.353,.932,.049,2.454,.059,P.iron)
}

export function shop(batch,s){
  const {w,name}=s,a=w/2
  const g=batch.facade(s)
  const accent=P[palette[name]]
  if(g.level<2){
    g.wall(-a,0,a,3.16,.854,P.glass,[0,0,Math.round(w/1.28),1])
    g.wall(-a,3.15,a,4.6,1.136,accent)
    label(g,name,0,3.276,1.163,w-.44,1.18,name==='jewels'?P.gold:P.label)
    if(g.level===1)g.wall(-a,3.05,a,3.13,1.17,P.strip)
    return
  }
  g.box(0,3.15,.527,w-.018,1.45,1.218,accent)
  label(g,name,0,3.276,1.163,w-.44,1.18,name==='jewels'?P.gold:P.label)
  g.wall(-a,-.46,a,3.16,.087,P.dark)
  g.wall(-.946,.026,.946,2.684,.109,P.glass,[0,0,2,1])
  for(const dir of [-1,1]){
    const x=dir*(a+1.04)/2,b=(a-1.04)/2
    showcase(g,x,b-.093,name,accent)
    g.box(dir*(a-.072),-.42,.511,.144,5.049,1.096,P.stone)
    g.box(dir*1.009,-.37,.526,.113,3.52,.95,P.iron)
    g.box(dir*.193,.735,.162,.047,.955,.064,P.gold)
    label(g,dir===1?'push':'pull',dir*.194,1.734,.161,.194,.194,P.paper)
  }
  g.box(0,3.08,.721,w-.144,.115,1.576,P.zinc)
  g.box(0,3.063,1.49,w-.144,.061,.059,P.strip)
  g.box(0,4.581,.614,w-.084,.089,1.318,P.silver)
  g.box(0,2.669,.173,2.061,.441,.151,P.slate)
  label(g,'welcome',0,2.726,.258,1.44,.313,P.letter)
  g.box(0,.016,.118,.067,2.683,.059,P.dark)
  g.box(0,3.034,.719,.748,.054,.155,P.light)
  label(g,'hours',-.572,1.343,.158,.649,.116,P.letter)
  label(g,'open',-.572,1.486,.158,.642,.22,P.led)
}

export function placard(batch,s){
  const g=batch.facade(s)
  const a=s.w/2
  g.box(0,0,0,s.w,s.h,.374,P[s.colour])
  label(g,s.name,0,.11,.214,s.w-.31,s.h-.22,s.ink?P[s.ink]:P.label)
  if(g.level>0){
    g.box(0,s.h-.024,.026,s.w+.115,.086,.481,P.bronze)
    g.box(0,-.043,.04,s.w+.079,.063,.469,P.zinc)
    for(const x of [-a+.063,a-.063])g.wall(x-.04,.028,x+.04,s.h-.035,.203,P.gold)
  }
}
