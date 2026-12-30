import {soup} from './soup.js'
import {kitchen,salon} from './kitchens.js'
import {p} from './palette.js'
import {words} from './lettering.js'

function rack(g,{u,v,w,d,h},r){
  const sideways=d>w,span=sideways?d:w
  const colour=r.type==='books'?p.books:r.type==='medicine'?p.medicine:
    ['salon','tea','steamer','bake'].includes(r.type)?p.bottles:p.goods
  g.box(u,0,v,w,h,d,p.walnut)
  if(g.level<2)return
  const height=h-.13,rows=Math.round(height/(r.type==='medicine'?.247:.396))
  const edge=(sideways?w:d)*.5+.014
  const uv=[r.seed%17,0,r.seed%17+Math.round(span/(r.type==='books'?.074:.167)),rows]
  if(!sideways)g.wall(u-w/2+.047,.094,u+w/2-.047,h-.036,v+edge,colour,uv)
  else{
    const x=u-Math.sign(u)*edge
    g.quad(colour,[x,.094,v-d/2],[x,.094,v+d/2],[x,h-.036,v+d/2],[x,h-.036,v-d/2],uv)
  }
  for(let i=0;i<=rows;i++)g.box(u,.067+i*height/rows,v,w+.08,.032,d+.08,i===0?p.lead:p.plaster)
}

function eat(g,{u,v,w,d,h,kind}){
  const stool=kind==='stool'
  const tone=stool?p.red:p.plaster
  g.box(u,h-.062,v,w,.062,d,tone)
  for(const i of [-1,1])g.box(u+i*(w/2-.07),0,v,.063,h-.061,d-.115,stool?p.plum:p.wood)
  if(stool||g.level<2)return
  for(const i of [-1,1]){
    const x=u+i*.353
    g.rod([x,h,v],[x,h+.099,v],.064,p.tile,8,.118)
    g.rod([x,h+.1,v],[x,h+.103,v],.101,p.paper,8,.101)
    g.box(x,h+.097,v,.273,.013,.025,p.bamboo)
  }
  g.box(u,h,v-.23,.187,.129,.143,p.plum)
  g.box(u,h+.129,v-.23,.099,.035,.054,p.white)
}

function tub(g,x,y,z,r,h,tone){
  g.rod([x,y,z],[x,y+h,z],r,tone,8)
  g.rod([x,y+h,z],[x,y+h+.015,z],r+.01,p.chrome,8)
}

function pan(g,u,v,w,h,steamer){
  const x=u-w*.183,r=Math.min(.267,w*.212)
  tub(g,x,h,v,r+.026,.131,p.chrome)
  if(steamer){
    for(let i=0;i<3;i++)tub(g,x,h+.146+i*.127,v,r,.112,p.bamboo)
    for(let j=0;j<6;j++){
      const z=v+r*.61*Math.cos(j*1.047)
      const u=x+r*.61*Math.sin(j*1.047)
      g.rod([u,h+.527,z],[u,h+.603,z],.074,p.flour,7,.039)
    }
  }else{
    for(let i=0;i<5;i++){
      const x=u-w*.179+.132*Math.sin(i*1.257)
      const z=v+.121*Math.cos(i*1.257)
      g.rod([x,h+.146,z],[x,h+.193,z],.076,p.crust,7,.067)
    }
  }
  for(let i=0;i<3;i++){
    const x=u+w*.35,z=v+i*.181-.18
    g.rod([x,h,z],[x,h+.192,z],.06,i===2?p.plum:p.paper,6,.052)
    g.rod([x,h+.192,z],[x,h+.261,z],.052,p.wood,6,.022)
  }
}

function produce(g,{u,v,w,d,h},r){
  g.box(u,0,v,w,h-.153,d,p.wood)
  g.box(u,h-.154,v,w+.065,.156,d+.061,p.bamboo)
  if(g.level<2)return
  const n=Math.max(3,Math.round(w/.179)),m=Math.max(2,Math.round(d/.179))
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=u+w*((i+.5)/n-.5),z=v+d*((j+.5)/m-.5)
    const color=r.trade==='nuts'?[p.flour,p.walnut,p.crust]:[p.apple,p.lime,p.rind]
    const tone=color[(r.seed+Math.floor(-v)+Math.round(1.7*i/n))%3]
    const top=h+.091+.034*Math.sin(i*1.7+j*4.03)
    g.rod([x,h,z],[x,top-.001,z],.079,tone,6,.067,false)
    g.rod([x,top-.001,z],[x,top+.044,z],.067,tone,6,.012)
  }
  g.box(u,h,v,.018,.169,d,p.wood)
}

function hanging(g,{u,v,d,h}){
  g.box(u,0,v,.581,.056,d,p.lead)
  for(const dir of [-1,1])g.box(u,.053,v+dir*d*.486,.054,h-.056,.054,p.frame)
  g.box(u,h-.044,v,.044,.044,d,p.chrome)
  if(g.level<2)return
  const n=Math.round(d/.144)
  const cotton=[p.red,p.jade,p.teal,p.white,p.black,p.blue,p.plum,p.tile]
  for(let i=0;i<n;i++){
    const tone=cotton[(i*5)%cotton.length],z=v+d*((i+.5)/n-.5)
    const y=h-1.03+.153*Math.sin(i*13.48)
    g.rod([u,h,z],[u,h-.168,z],.012,p.chrome,5,.012,false)
    g.box(u,y,z,.443,h-y-.157,.084,tone)
    g.box(u,h-.469,z,.602,.278,.103,tone)
    g.box(u,h-.211,z,.165,.086,.063,p.wood)
  }
}

function chair(g,{u,v,w,d,h}){
  g.rod([u,0,v],[u,.042,v],.312,p.chrome,9,.301)
  g.rod([u,.041,v],[u,.412,v],.066,p.chrome,7)
  g.box(u,.41,v,w,.167,d,p.black)
  g.box(u+Math.sign(u)*-.298,.568,v,.155,h-.568,d,p.black)
  for(const dir of [-1,1])g.box(u,.557,v+dir*.335,.56,.164,.076,p.cast)
}

function washer(g,{u,v,w,d,h}){
  const side=-Math.sign(u),x=u+w*side*.5
  g.box(u,0,v,w,h,d,p.white)
  g.rod([x,.474,v],[x+side*.045,.474,v],.309,p.chrome,10)
  g.rod([x+side*.044,.474,v],[x+side*.057,.474,v],.237,p.glass,10)
  g.box(x,.86,v,.017,.11,d*.89,p.lead)
}

function cabinet(g,{u,v,w,d,h}){
  g.box(u,0,v,w,h,d,p.frame)
  g.wall(u-w*.46,.144,u+w*.46,h-.214,v+d*.5+.013,p.glass,[0,0,2,1])
  g.box(u-w*.32,.929,v+d*.5+.044,.042,.348,.046,p.chrome)
}

function worktop(g,item,r){
  const {u,v,w,d,h,kind}=item
  const side=v+d*.5
  g.box(u,0,v,w,h-.048,d,p.walnut)
  g.box(u,h-.048,v,w+.061,.048,d+.068,p.chrome)
  if(g.level<2)return
  const wide=r.trade==='breakfast'||r.trade==='medicine'
  words(g,r.trade,u,.286,side+.011,Math.min(w-.061,wide?1.895:1.214),.379)
  if(r.trade==='hulu')soup(g,item)
  else if(kind==='steamer'||kind==='bake')pan(g,u,v,w,h,kind==='steamer')
  else if(kind==='tea'){
    for(let i=0;i<5;i++)tub(g,u+(.17*i-.34)*w,h,v,.086,.21+(i%2)*.116,i%3?p.plum:p.jade)
  }else if(kind==='sewing'){
    g.box(u,h,v,.721,.045,.456,p.wood)
    g.box(u-.211,h+.045,v,.159,.303,.238,p.jade)
    g.box(u,h+.298,v,.565,.155,.201,p.jade)
    g.box(u+.247,h+.067,v,.024,.252,.031,p.chrome)
    tub(g,u+.413,h,v-.153,.061,.114,p.red)
  }else if(kind==='repair'){
    g.box(u,h,v,w*.51,.044,.414,p.black)
    g.box(u,h+.04,v-.183,w*.51,.332,.057,p.lead)
    g.box(u,h+.076,v-.148,w*.46,.261,.026,p.screen)
    tub(g,u+.364*w,h,v,.072,.176,p.jade)
  }else{
    g.box(u,h,v,.356,.079,.331,p.lead)
    g.box(u,h+.077,v-.056,.184,.192,.182,p.black)
    g.box(u,h+.206,v-.038,.416,.232,.076,p.lead)
    g.box(u,h+.269,v+.009,.291,.107,.019,p.screen)
  }
}

export function stock(g,r){
  for(const item of r.items){
    const {kind}=item
    if(kind==='shelf')rack(g,item,r)
    else if(kind==='table'||kind==='stool')eat(g,item)
    else if(kind==='crate'||kind==='grocer')produce(g,item,r)
    else if(kind==='chair')chair(g,item)
    else if(kind==='mirror')salon(g,item)
    else if(kind==='drum')washer(g,item)
    else if(kind==='cabinet')cabinet(g,item)
    else if(kind==='sink')kitchen(g,item,r)
    else if(kind==='hanger')hanging(g,item)
    else worktop(g,item,r)
  }
}
