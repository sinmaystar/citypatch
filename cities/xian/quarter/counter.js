import {paint as finish} from '../heritage/finishes.js'
import {random} from '../../../src/engine/sampling.js'
import {produce} from './produce.js'

// Stock and tools are put away with the traders. Layer zero has no print.
const paint=(color,light,layer,gloss)=>finish(color,light,layer,gloss,3)
const steel=paint(0xb4ae9e,.48,0,.86),rim=paint(0xd9d8ce,.76,0,.88)
const iron=paint(0x454038,.23,0,.42),rubber=paint(0x242523,.11)
const white=paint(0xeee8db,.75,0,.49),pale=paint(0xffefce,.89)
const bamboo=paint(0xd89648,.57,0,.14),reed=paint(0xc1a071,.39)
const oak=paint(0x98552d,.52),copper=paint(0xb97533,.49,0,.65)
const herb=paint(0x709142,.73),meal=paint(0xb15723,.42),ember=paint(0xd8460d,2.74)
const cherry=paint(0xb12413,.67),orange=paint(0xda731a,.82)
const cyan=paint(0x235845,.64,0,.38),blue=paint(0x314466,.81,0,.18)
const willow=paint(0xe3b576,.594),ceramic=paint(0x50758a,.535)
const scallion=paint(0x90ad4c,.676,0,.29),chili=paint(0xd44e1c,.82,0,.57)

function disc(g,x,z,y,r,p,n=10){
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n
    g.quad(p,[x,y,z],[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x,y,z])
  }
}

function pot(g,x,z,y,r,h,p,food){
  g.rod([x,y,z],[x,y+h,z],r*.91,p,12,r,false)
  g.rod([x,y+h-.019,z],[x,y+h,z],r*1.047,rim,12,r*1.047,false)
  g.rod([x,y+h-.034,z],[x,y+h-.019,z],r*1.047,iron,12,r*1.047,false)
  g.rod([x,y+.003,z],[x,y+.023,z],r*.946,steel,12,r*.952,false)
  disc(g,x,z,y+h-.023,r*.97,food,12)
  for(const k of [-1,1])g.box(x+k*r*1.06,y+h*.56,z,r*.23,.024,r*.44,iron)
}

function bowls(g,x,z,rand){
  for(let i=0;i<5;i++){
    const y=.992+i*.037
    const a=x+.008*(rand()-.5)
    g.rod([a,y,z],[a,y+.043,z],.057,white,11,.091,false)
    g.rod([a,y+.04,z],[a,y+.086,z],.091,white,11,.118,false)
    g.rod([a,y+.078,z],[a,y+.087,z],.116,ceramic,11,.122,false)
    g.rod([a,y+.087,z],[a,y+.098,z],.122,white,11,.124,false)
    if(i===4){
      g.rod([a,y+.028,z],[a,y+.098,z],.054,white,11,.118,false)
      disc(g,a,z,y+.03,.069,white,11)
    }
  }
}

function garnish(g,u,z,rand){
  const x=u+.131
  for(let i=0;i<20;i++){
    const a=rand()*6.283,r=rand()*.128
    const h=1.081+rand()*.012
    const b=i%2===0
    g.box(x+(b?.322:0)+r*Math.cos(a),h,z+.091+r*Math.sin(a),.014+rand()*.022,
      .008,.019,b?(i%4?cherry:chili):(i%3?scallion:herb))
  }
  for(const s of [0,.318]){
    const a=x+s+.061
    g.rod([a,1.083,z+.077],[a+.044,1.202,z+.185],.011,rim,5,.011,false)
  }
}

function grill(g,u,z,w){
  g.box(u,.996,z,w*1.23,.162,.447,iron)
  g.box(u,1.159,z,w*1.17,.012,.32,ember)
  const n=Math.round(w*9)
  for(let i=0;i<n;i++){
    const x=u+(i-(n-1)/2)*.116
    g.rod([x-.031,1.189,z-.349],[x+.014,1.193,z+.197],.009,reed,4,.009,false)
    for(let j=-1;j<=1;j++){
      const c=j===0&&i%3?bamboo:(i+j)%2?meal:oak
      g.rod([x-.017+j*.009,1.193,z+j*.092-.049],[x-.008+j*.009,1.194,z+j*.092+.045],
        .044,c,5,j===0?.051:.032,false)
    }
  }
  for(const d of [-1,1])g.box(u,1.122,z+d*.21,w*1.23,.054,.038,steel)
}

function basket(g,x,z,n,buns){
  const y=.991+n*.108
  for(let i=0;i<n;i++){
    const b=.991+i*.108
    g.rod([x,b,z],[x,b+.106,z],.229,i%2?willow:bamboo,14,.226,false)
    g.rod([x,b+.085,z],[x,b+.103,z],.23,reed,14,.23,false)
    g.rod([x,b+.001,z],[x,b+.013,z],.23,oak,14,.23,false)
    const a=x+.116*Math.sin(i)
    g.box(a,b+.026,z+.221,.039,.049,.019,reed)
  }
  disc(g,x,z,y-.032,.22,oak)
  if(!buns){
    g.rod([x,y,z],[x,y+.057,z],.238,reed,10,.134,false)
    disc(g,x,z,y+.058,.134,bamboo)
    for(let j=-2;j<=2;j++)g.box(x+j*.04,y+.059,z,.014,.007,.16,reed)
    g.box(x,y+.064,z,.097,.034,.03,oak)
    return
  }
  for(let i=0;i<7;i++){
    const t=i*Math.PI/3,a=x+(i?.143*Math.cos(t):0),b=z+(i?.143*Math.sin(t):0)
    g.rod([a,y-.033,b],[a,y+.002,b],.047,pale,8,.068,false)
    g.rod([a,y+.002,b],[a,y+.034,b],.068,pale,8,.045,false)
    g.rod([a,y+.033,b],[a,y+.052,b],.047,white,8,.014,false)
  }
}

function skillet(g,x,z){
  g.rod([x,.996,z],[x,1.083,z],.288,steel,16,.294,false)
  g.rod([x,1.081,z],[x,1.139,z],.303,iron,16,.331,false)
  g.rod([x,1.137,z],[x,1.156,z],.337,steel,16,.336,false)
  disc(g,x,z,1.123,.319,rubber,16)
  for(let i=0;i<17;i++){
    const t=i*(i<6?1.047:Math.PI*2/11),r=i<6?.122:.235
    const a=x+r*Math.cos(t),b=z+r*Math.sin(t)
    g.rod([a,1.124,b],[a,1.149,b],.052,copper,7,.054,false)
    g.rod([a,1.149,b],[a,1.189,b],.058,pale,7,.037,false)
    g.rod([a,1.189,b],[a,1.208,b],.038,i%3?pale:willow,7,.014)
    if(i%4===0)g.box(a,1.203,b,.026,.004,.012,scallion)
  }
  g.box(x-.01,1.143,z,.107,.011,.067,rim)
  g.rod([x-.056,1.148,z],[x-.214,1.288,z-.111],.012,steel,5)
  g.rod([x-.214,1.288,z-.111],[x-.313,1.367,z-.168],.026,oak,6)
}

function press(g,x,z){
  g.rod([x,.992,z],[x,1.07,z],.157,rubber,10)
  g.rod([x,1.07,z],[x,1.28,z],.142,cherry,10,.153,false)
  g.rod([x,1.28,z],[x,1.311,z],.158,rim,10)
  g.rod([x,1.31,z],[x,1.61,z],.12,orange,10,.154,false)
  g.rod([x,1.61,z],[x,1.636,z],.16,rubber,10)
  g.box(x+.171,1.4,z,.041,.17,.044,rim)
  for(const h of [1.375,1.57])g.box(x+.144,h,z,.093,.035,.04,rim)
}

function tools(g,x,z){
  g.rod([x,.99,z],[x,1.182,z],.074,steel,8,.079,false)
  for(let n=-2;n<=2;n++){
    g.rod([x+.014*n,1.134,z],[x+.062*n,1.333+Math.sin(n)*.036,z+n*.008],
      .014,n%2?reed:iron,4,.011,false)
  }
  const u=x+.093
  g.rod([u,1,z+.158],[u,1.157,z+.158],.05,cherry,7,.051,false)
  g.rod([u,1.157,z+.158],[u,1.216,z+.158],.051,rim,7,.023,false)
  g.rod([u,1.216,z+.158],[u,1.25,z+.158],.023,cyan,7,.022,false)
}

function rack(g,x,z,w,kind){
  for(let k=0;k<5;k++){
    const a=x+(k-2)*.284
    g.box(a,1,z,.234,.076,.12,k%2?copper:oak)
    g.box(a,1.076,z,.215,.12,.108,k%3?blue:cherry)
    for(let n=0;n<3;n++)g.box(a,1.16-n*.026,z+.057,.192,.009,.008,pale)
    const p=k%2?cherry:orange
    if(kind==='craft'){
      g.rod([a,2.29,z],[a,1.826,z],.009,reed,4,.009,false)
      g.rod([a,1.826,z],[a,1.697,z],.055,p,6,.106,false)
      g.rod([a,1.697,z],[a,1.618,z],.106,p,6,.011,false)
      g.rod([a,1.618,z],[a,1.5,z],.009,bamboo,4,.016,false)
    }
  }
  if(kind==='craft'){
    for(const side of [-1,1])g.box(x+side*w*.82,.99,z,.031,1.307,.031,iron)
    g.box(x,2.29,z,w*1.69,.039,.055,oak)
  }
}

function drinks(g,x,z,juice){
  g.box(x,.991,z,.667,.038,.531,steel)
  for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
    const a=x+(i+.5*j-1.5)*.143,b=1.029+.197*j
    g.rod([a,b,z],[a,b+.183,z],.048,juice,7,.064,false)
    g.rod([a,b+.183,z],[a,b+.197,z],.069,white,7,.064)
  }
  for(let i=-1;i<=1;i++){
    const a=x+i*.146
    g.rod([a,1.029,z+.159],[a,1.213,z+.159],.048,juice,7,.064,false)
    g.rod([a,1.213,z+.159],[a,1.227,z+.159],.069,white,7,.064)
    g.rod([a,1.227,z+.159],[a-.019,1.31,z+.158],.006,i?chili:cyan,4,.006,false)
  }
}

function stockpot(g,x,z){
  g.box(x,.995,z,.479,.084,.487,iron)
  g.rod([x,1.081,z],[x,1.394,z],.198,steel,13,.215,false)
  g.rod([x,1.394,z],[x,1.421,z],.219,rim,13,.209,false)
  g.rod([x,1.419,z],[x,1.467,z],.21,steel,13,.151)
  g.box(x,1.464,z,.108,.039,.049,rubber)
  for(const k of [-1,1])g.box(x+k*.24,1.327,z,.091,.023,.143,iron)
}

function sticks(g,x,z){
  g.rod([x,.991,z],[x,1.122,z],.058,white,8,.065,false)
  for(let i=0;i<15;i++){
    const a=Math.sin(i*2.39),b=Math.cos(i*2.39)
    g.rod([x+.027*a,1.066,z+.027*b],[x+.057*a,1.224+.017*a,z+.056*b],.006,reed,3,.005,false)
  }
}

function mirrorCakes(g,u,z){
  const rice=paint(0xf6cb1f,.86,0,.18),jam=paint(0x9f3117,.56,0,.57)
  g.rod([u,.99,z],[u,1.047,z],.243,steel,14,.217,false)
  g.rod([u,1.044,z],[u,1.061,z],.308,rim,16)
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    if(i*i+j*j>12)continue
    const x=u+.053*i,v=z-.066+.053*j,h=1.229+.009*Math.sin(i+3*j)
    g.box(x,1.061,v,.051,h-1.061,.051,rice)
    g.rod([x,h,v],[x,h+.013,v],.026,jam,6,.024)
  }
  for(let i=-3;i<=3;i++){
    const x=u+i*.053
    g.box(x,1.062,z+.185,.049,.047,.154,rice)
    g.box(x,1.063,z+.269,.047,.044,.014,jam)
    g.rod([x,1.085,z+.272],[x-.018,1.088,z+.374],.006,bamboo,3,.006,false)
  }
  const a=u-.708,b=z-.124
  g.rod([a,.992,b],[a,1.243,b],.157,white,11,.192,false)
  g.rod([a,1.243,b],[a,1.289,b],.194,rubber,11,.162)
  g.box(a,1.288,b,.145,.036,.044,iron)
  sticks(g,u-.381,z+.065)
  sticks(g,u+.402,z+.224)
  stockpot(g,u+.726,z-.062)
  for(let i=0;i<4;i++){
    const x=u-1.007+.129*i,v=z+.203-.029*(i%2)
    g.rod([x,.991,v],[x,1.166,v],.047,copper,8,.056,false)
    g.rod([x,1.166,v],[x,1.18,v],.058,white,8,.054)
  }
}

function sideDishes(g,u,z,w,kind){
  if(kind==='juice'){
    drinks(g,u-1.679,z,cherry)
    drinks(g,u+1.046,z,orange)
    return
  }
  const x=u-w+.5
  g.box(x,.993,z,.693,.078,.578,steel)
  g.box(x,1.067,z,.665,.008,.538,meal)
  for(let i=0;i<12;i++){
    const a=x+(i%6-2.5)*.104,h=1.113+.076*Math.floor(i/6)
    g.rod([a-.037,h,z-.341],[a+.031,h,z+.257],.009,bamboo,4,.009,false)
    for(let j=-1;j<=1;j++){
      g.rod([a+j*.013-.013,h,z+j*.134-.059],[a+j*.013,h,z+j*.134+.059],
        .049,(i+j)%3?oak:copper,5,.037,false)
    }
  }
  for(const i of [-1,1]){
    pot(g,u+w-.537,z+i*.139,.993,.121,.14,white,i<0?herb:chili)
  }
}

export function goods(batch,s){
  const {u,d,half:w}=s.counter
  const g=batch.facade(s)
  const z=d-.416,k=s.kind,rand=random(s.seed)
  if(s.dish===10&&w>1.087)return mirrorCakes(g,u,z)
  if(s.dish===16&&w>1.061){
    drinks(g,u-.669,z,copper)
    drinks(g,u+.006,z,orange)
    stockpot(g,u+.715,z)
    return
  }
  if(k==='grill')grill(g,u,z,w)
  else if(k==='steam'){
    if(s.dish===14)skillet(g,u-.322,z)
    else basket(g,u-.297,z,2,true)
    basket(g,u+.287,z,3+s.seed%3,false)
  }else if(k==='fruit'||k==='juice'||k==='cake')produce(g,u,z,rand,s)
  else if(k==='tea'||k==='craft')rack(g,u,z,w,k)
  else{
    pot(g,u-.366,z,.995,.277,.283,steel,k==='soup'?meal:reed)
    const x=u-.446
    g.rod([x,1.235,z],[x-.197,1.559,z-.114],.015,rim,5,.018,false)
    g.rod([x-.149,1.48,z-.086],[x-.25,1.624,z-.148],.023,iron,6,.029,false)
    pot(g,u+.155,z+.087,.994,.153,.11,white,herb)
    pot(g,u+.46,z+.087,.994,.131,.11,white,cherry)
    bowls(g,u+.313,z-.214,rand)
    garnish(g,u,z,rand)
  }
  if(s.portalEnd)sideDishes(g,u,z,w,k)
  if(k==='juice'&&w>1.086)press(g,u-.965,z)
  if(w>1.04)tools(g,u+w-.146,z-.189)
}
