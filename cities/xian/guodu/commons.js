import {P,letters} from './material.js'
import {shade} from './furniture.js'

const {sin,cos}=Math

export function directory(g){
  const rows=['shiguang','luckin','bubble','ice','post','parcels']
  for(const sign of [-1,1]){
    g.box(sign*.318,0,0,.072,.894,.094,P.frame)
    g.box(sign*.318,0,0,.164,.067,.497,P.steel)
  }
  g.wall(-.422,.459,.422,1.946,.088,P.paper)
  for(let i=0;i<rows.length;i++){
    const y=1.678-i*.226
    g.wall(-.383,y,.383,y+.203,.097,i?P.jade:P.red)
    letters(g,rows[i],0,y+.032,.108,.645,.144,P.paper)
  }
}

export function pot(g){
  shade(g,0,0,.427,.427)
  g.rod([0,.016,0],[0,.509,0],.203,P.cream,9,.313)
  g.rod([0,.483,0],[0,.562,0],.336,P.iron,9,.329)
  if(g.level<2){
    g.rod([0,.538,0],[0,1.472,0],.055,P.hedge,8,.438)
    return
  }
  for(let i=0;i<16;i++){
    const a=2.39996*i,r=.238+.303*(i%8)/7
    const h=1.8-r*.924+.12*sin(i*4.1)
    const p=(u,v,y)=>[u*cos(a)-v*sin(a),y,u*sin(a)+v*cos(a)]
    const top=p(r,0,h-.216)
    const mid=p(r*.486,0,h+.032)
    for(const sign of [-1,1]){
      const ledge=p(r*.439,sign*.108,h-.142)
      const finish=i%4===0?P.brush:P.hedge
      g.quad(finish,p(.076,0,.537),ledge,mid,p(.128,0,h-.429))
      g.quad(finish,ledge,top,mid,mid)
    }
  }
}

export function noticeCase(g,s){
  const colours=[P.vermilion,P.ochre,P.jade,P.indigo]
  letters(g,'notice',0,2.699,.219,2.19,.446,P.light)
  for(let i=0;i<7;i++){
    const u=(i-3)*s.w/7
    g.wall(u-.853,.804,u+.853,2.431,.211,P.paper)
    g.wall(u-.846,2.046,u+.846,2.429,.221,colours[i%4])
    if(g.level<2)continue
    const ink=colours[(i+1)%4]
    for(let j=0;j<2;j++){
      const x=u-.668+j*.713
      g.wall(x,.913,x+.616,1.482,.229,ink)
      for(let k=0;k<4;k++){
        const y=1.523+k*.093
        g.wall(x,y,x+.528+.094*sin(i+j+k),y+.028,.227,P.steel)
      }
    }
  }
  g.box(0,.644,.163,s.w+.16,.128,.226,P.oak)
  g.box(0,2.536,.165,s.w+.16,.105,.213,P.beech)
  g.box(0,3.194,.163,s.w+.12,.123,.326,P.bronze)
}

export function drinksMachine(g,s){
  const cap=s.red?P.red:P.indigo
  g.wall(-.552,.48,.552,1.86,.506,P.slate)
  g.box(0,.374,.521,1.167,.049,.078,P.light)
  for(let i=0;i<3;i++){
    const y=.551+.427*i
    g.box(-.121,y,.542,.814,.038,.123,P.cream)
    for(let j=0;j<5;j++){
      const x=-.461+.153*j
      const c=(i+j)%3===0?P.amber:j%2?P.jade:cap
      g.rod([x,y+.021,.559],[x,y+.297,.559],.062,c,7)
      g.rod([x,y+.296,.559],[x,y+.315,.559],.056,P.silver,7)
      if(g.level===2)g.rod([x,y+.171,.559],[x,y+.21,.559],.065,P.paper,7)
    }
  }
  g.box(.426,1.127,.529,.186,.234,.063,P.screen)
  g.box(.426,.811,.529,.141,.048,.062,P.steel)
  g.box(-.041,.13,.51,.774,.193,.048,P.ink)
  letters(g,'beverages',0,1.928,.512,.72,.173,P.light)
}
