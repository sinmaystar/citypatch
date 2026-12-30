import {p} from './palette.js'
import {words} from './lettering.js'

const menus={hulu:'stew',wheats:'spicy',breakfast:'soy',buns:'soy',dumplings:'sour',rice:'pots',hotpot:'pots',noodles:'sour'}

export function kitchen(g,{u,v,w,d,h},r){
  const z=v-d/2
  g.box(u,0,v,w,h,d,p.tile)
  g.box(u,h,v,w+.03,.031,d+.032,p.chrome)
  const x=u-w*.34
  g.box(x,h+.009,v,.801,.033,.521,p.chrome)
  g.box(x,h+.042,v,.68,.005,.364,p.lead)
  g.box(x,h,v-.209,.033,.292,.05,p.chrome)
  g.box(x,h+.258,v-.111,.033,.033,.214,p.chrome)
  const hood=u+w*.27
  g.box(hood,2.187,z+.364,2.017,.169,.78,p.lead)
  g.box(hood,2.355,z+.308,1.384,.261,.56,p.frame)
  g.box(hood,2.613,z+.208,.512,.66,.338,p.lead)
  g.box(hood,2.135,z+.591,1.601,.054,.084,p.strip)
  for(const side of [-1,1]){
    const x=hood+side*.445
    g.box(x,h+.03,v,.701,.088,.613,p.cast)
    g.rod([x,h+.118,v],[x,h+.346,v],.142,p.black,9,.32)
    g.rod([x,h+.346,v],[x,h+.371,v],.325,p.lead,9,.329)
    g.box(x,h+.347,v-.19,.055,.108,.057,p.black)
    g.box(x,h+.43,v-.211,.229,.023,.045,p.black)
    g.box(x,h-.362,v+d*.5,.642,.292,.066,p.steel)
    for(const k of [-1,1])g.box(x+k*.191,h-.244,v+d*.5+.049,.082,.082,.074,p.red)
  }
  for(let j=0;j<8;j++){
    const x=u-w*.207+.166*j
    const y=h+.034
    g.rod([x,y,v],[x,y+.216,v],.072,j%3?p.plum:p.paper,6)
    g.rod([x,y+.216,v],[x,y+.293,v],.064,j%2?p.yellow:p.red,6,.031)
  }
  g.box(u-w*.092,1.741,z+.112,w*.282,.039,.221,p.walnut)
  for(const x of [u-w*.21,u+w*.019]){
    g.box(x,1.622,z+.046,.048,.137,.24,p.lead)
  }
  for(let j=0;j<5;j++){
    const x=u-w*.206+j*.302
    g.rod([x,1.78,z+.116],[x,1.907,z+.116],.084,p.teal,7,.112)
    g.rod([x,1.907,z+.116],[x,1.933,z+.116],.114,p.chrome,7)
  }
  const center=u-w*.208
  g.box(center,2.254,z+.024,2.844,.574,.216,p.rust)
  words(g,menus[r.trade]??'meals',center,2.276,z+.145,2.745,.523)
}

export function salon(g,{u,v,w,d,h}){
  const side=-Math.sign(u),x=u+side*(w*.5-.038),r=d*.413
  g.box(u,0,v,w,h*.402,d,p.wood)
  g.box(u,h*.4,v,w+.112,.071,d+.023,p.frame)
  g.box(u,h*.465,v,w*.573,h*.525,d*.869,p.chrome)
  g.quad(p.mirror,[x,1.046,v-r],[x,1.046,v+r],[x,2.094,v+r],[x,2.094,v-r])
  for(const dir of [-1,1]){
    g.box(x,1.006,v+dir*(r+.024),.039,1.134,.053,p.strip)
    g.rod([x,.941,v+dir*.43],[x,1.126,v+dir*.43],.057,dir<0?p.teal:p.paper,6)
  }
}
