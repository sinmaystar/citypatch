import {contact} from './contact.js'
import {p} from './palette.js'
import {board,words} from './lettering.js'

const sides=[-1,1]
const lower={drinks:'iced',skewers:'pancake',cold:'meal'}

function thermos(g,x,y,z,r,h,tone){
  g.rod([x,y,z],[x,y+h,z],r,tone,7,r*.97)
  g.rod([x,y+h,z],[x,y+h+.048,z],r*.95,p.frame,7,r*.71)
}

function drinks(g,a){
  const y=.93
  for(let i=0;i<2;i++){
    const x=a-.288-.341*i
    g.box(x,y,-.08,.321,.123,.38,p.white)
    g.box(x,y+.123,-.08,.281,.363,.356,i?p.apple:p.rind)
    g.box(x,y+.486,-.08,.301,.044,.369,p.frame)
    g.box(x,y+.182,.127,.046,.083,.085,p.black)
  }
  thermos(g,.013,y,-.175,.143,.392,p.jade)
  for(let i=0;i<9;i++){
    const x=-a+.118+.164*(i%4),z=-.244+Math.floor(i/4)*.167
    const h=.246+.058*Math.cos(i*2.01)
    g.rod([x,y,z],[x,y+h,z],.062,[p.plum,p.rind,p.black][i%3],6,.069,false)
    g.rod([x,y+h,z],[x,y+h+.105,z],.069,p.red,6,.026)
    g.rod([x,y+.082,z],[x,y+.181,z],.068,p.paper,6,.069,false)
  }
  g.box(-a+.39,y,.209,.673,.148,.275,p.lead)
  g.box(-a+.39,y+.145,.209,.702,.028,.304,p.chrome)
  for(let i=0;i<7;i++){
    const x=-a+.109+.096*i,z=.212+.074*Math.sin(i*2.29)
    const end=x+(i-3)*.027,h=1.53+.114*Math.sin(i*3.27)
    g.rod([x,1.07,z],[end,h,z],.006,p.bamboo,4,.006,false)
    for(let j=0;j<5;j++){
      const r=end+(x-end)*.151*j,y=h-.077*j
      g.rod([r,y-.064,z],[r,y-.023,z],.028,p.apple,6,.041,false)
      g.rod([r,y-.023,z],[r,y+.005,z],.041,p.apple,6,.016)
    }
  }
}

function pan(g,x,z,r){
  g.rod([x,.94,z],[x,1.063,z],r*.84,p.cast,10,r,false)
  g.rod([x,1.055,z],[x,1.072,z],r,p.chrome,10,r)
  g.rod([x,1.072,z],[x,1.078,z],r-.018,p.walnut,10)
}

function griddle(g,a,trade){
  const x=-a*.49
  g.box(x,.93,0,.674,.078,.674,p.lead)
  pan(g,x,0,.317)
  if(trade==='skewers'){
    for(let i=-3;i<=3;i++){
      const u=x+i*.071
      g.rod([u,1.091,-.361],[u,1.123,.216],.009,p.bamboo,4,.009,false)
      for(let j=-1;j<=1;j++)g.box(u,1.086,j*.098,.047,.058,.081,j===0?p.lime:p.crust)
    }
    g.box(a-.341,.93,-.16,.486,.128,.312,p.chrome)
    for(let i=-4;i<=4;i++){
      const u=a-.337+i*.043
      g.rod([u,1.052,-.16],[u+i*.031,1.441,-.127],.019,i%2?p.flour:p.crust,5,.026)
    }
  }else{
    for(const i of [0,1,2,3]){
      const u=x+(i<2?-.13:.13),v=i%2?-.123:.123
      g.rod([u,1.078,v],[u,1.139,v],.109,p.flour,8,.092)
    }
    thermos(g,a-.32,.93,-.08,.201,.299,p.chrome)
    for(let i=0;i<4;i++){
      const y=1.152+i*.129
      g.rod([.124,.93+i*.129,.051],[.124,y-.105,.051],.181,p.bamboo,9)
    }
  }
  for(const [i,tone] of [p.red,p.flour,p.apple].entries()){
    const u=a-.131-i*.146
    g.rod([u,.93,.267],[u,1.131,.267],.063,tone,6,.063,false)
    g.rod([u,1.131,.267],[u,1.205,.267],.063,p.white,6,.011)
  }
}

function trays(g,a,trade){
  for(let i=0;i<3;i++){
    const u=(i-1)*(a*.623),fruit=trade==='fruit'
    g.box(u,.93,-.03,a*.582,.144,.652,fruit?p.wood:p.frame)
    for(let k=0;k<4;k++)for(let j=-1;j<=1;j++){
      const x=u+j*a*.159+.038*Math.sin(k*2.45),z=.174-.135*k
      const color=fruit?[p.rind,p.lime,p.apple][i]:[p.crust,p.flour,p.walnut][(i+k)%3]
      g.rod([x,1.071,z],[x,1.155+.026*Math.sin(i+j*k),z],.078,color,5,.051)
    }
  }
}

function bowls(g,a,trade){
  thermos(g,-a*.54,.93,-.047,.271,.337,p.chrome)
  thermos(g,.065,.93,-.12,.203,.232,p.lead)
  const steaming=trade==='hot'
  for(let i=0;i<3;i++){
    const x=.44,y=.93+i*.109
    g.rod([x,y,-.12],[x,y+.121,-.12],.142,steaming?p.bamboo:p.white,8,.169)
  }
  for(let i=0;i<4;i++){
    const x=a-.131-i*.231
    g.rod([x,.93,.229],[x,1.035,.229],.083,p.white,7,.112)
    g.rod([x,1.035,.229],[x,1.051,.229],.098,[p.crust,p.lime,p.plum,p.flour][i],7,.082)
  }
}

function pendant(g,a){
  const x=-a+.068
  g.rod([x,.797,.217],[x,2.456,.217],.028,p.lead,6)
  g.rod([x,2.431,.211],[x-.221,2.509,.967],.024,p.steel,5)
  g.rod([x,2.032,.217],[x-.151,2.466,.761],.017,p.lead,5,.017,false)
  for(const [u,v,h] of [[x-.209,.929,1.916],[x-.155,.731,2.006]]){
    g.rod([u,2.504,v],[u,h+.139,v],.008,p.cable,4,.008,false)
    g.rod([u,h+.136,v],[u,h+.196,v],.046,p.steel,7)
    g.rod([u,h+.147,v],[u,h+.04,v],.041,p.globe,7,.084)
    g.rod([u,h+.04,v],[u,h-.05,v],.084,p.globe,7,.032)
  }
}

export function cart(batch,s){
  const g=batch.facade(s),a=s.w/2,tone=board(s.trade)
  g.box(0,.239,0,s.w-.06,.623,.801,tone)
  g.box(0,.852,0,s.w,.078,s.d,p.chrome)
  const full=s.trade==='drinks'||s.trade==='skewers'||s.trade==='cold'
  if(g.level<1){
    g.box(0,1.938,0,s.w,.223,1.014,tone)
    for(const x of [-a+.121,a-.121]){
      g.box(x,-.038,0,.159,.341,.699,p.cast)
      g.box(x,.91,0,.058,1.114,.057,p.lead)
    }
    return
  }
  contact(g,p.asphalt,0,0,s.w-.096,s.d-.029,0,.201)
  const axle=a-(s.trade==='drinks'?.349:.173)
  for(const x of [-axle,axle]){
    for(const z of [-.339,.339]){
      const v=z+Math.sign(z)*.046
      g.rod([x,.117,z-.04],[x,.117,z+.04],.134,p.black,10)
      g.rod([x,.117,z],[x,.117,v],.085,p.lead,8)
      g.rod([x,.117,v],[x,.117,1.033*v],.036,p.frame,6)
      g.box(x,.122,z,.081,.216,.112,p.cast)
    }
  }
  for(const x of [-a+.082,a-.082]){
    g.box(x,.93,-.359,.041,1.031,.042,p.chrome)
    g.box(x,.93,.351,.034,1.048,.035,p.frame)
    g.box(x,.863,.02,.067,.059,.94,p.frame)
    g.box(x,1.936,.01,.061,.061,1.003,p.steel)
  }
  g.box(0,.171,0,s.w-.257,.11,.574,p.steel)
  g.box(0,1.973,0,s.w+.059,.082,1.142,full?p.paper:tone)
  if(full){
    const h=s.trade==='drinks'?1.661:1.799
    g.box(0,h,.54,s.w+.039,.334,.115,tone)
    words(g,s.trade,0,h+.013,.608,s.w,.315)
    g.box(0,h-.025,.548,s.w+.056,.037,.113,p.chrome)
  }else words(g,s.trade,0,.358,.414,Math.min(s.w-.17,1.28),.361)
  g.box(0,1.914,.106,1.064,.059,.076,p.strip)
  g.box(0,.24,.413,s.w-.018,.069,.053,p.frame)
  if(g.level<2)return
  for(const side of sides){
    const x=side*(a-.27)
    g.box(side*a*.49,.331,.408,a-.093,.45,.041,s.seed%3?tone:p.lead)
    if(!full)g.box(side*.097,.637,.451,.061,.038,.062,p.chrome)
    g.box(side*(a-.052),.23,.424,.041,.632,.048,p.chrome)
    g.quad(p.cover,[side*a,.917,.411],[side*a,.917,-.404],[side*a,1.969,-.404],[side*a,1.969,.411])
    g.rod([x,1.97,.063],[x,1.749,.073],.013,p.steel,4,.013,false)
    g.rod([x,1.75,.073],[x,1.662,.073],.066,p.strip,7,.04)
  }
  g.wall(-a,.919,a,1.968,.441,p.cover)
  g.wall(-a,.919,a,1.968,-.409,p.cover)
  if(full){
    pendant(g,a)
    g.box(0,.298,.437,s.w-.213,.511,.036,tone)
    words(g,lower[s.trade],0,.351,.463,s.w-.29,.377)
  }
  if(s.trade==='drinks')drinks(g,a)
  else if(['hot','cold'].includes(s.trade))bowls(g,a,s.trade)
  else if(['fruit','donut','nuts'].includes(s.trade))trays(g,a,s.trade)
  else griddle(g,a,s.trade)
}
