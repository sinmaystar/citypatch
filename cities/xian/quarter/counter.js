import {paint as finish} from '../heritage/finishes.js'
import {random} from '../../../src/engine/sampling.js'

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

function disc(g,x,z,y,r,p,n=10){
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n
    g.quad(p,[x,y,z],[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x,y,z])
  }
}

function pot(g,x,z,y,r,h,p,food){
  g.rod([x,y,z],[x,y+h,z],r*.91,p,12,r,false)
  g.rod([x,y+h-.019,z],[x,y+h,z],r*1.047,rim,12,r*1.047,false)
  disc(g,x,z,y+h-.023,r*.97,food,12)
  for(const k of [-1,1])g.box(x+k*r*1.06,y+h*.56,z,r*.23,.024,r*.44,iron)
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
    g.rod([x,b,z],[x,b+.106,z],.229,bamboo,10,.226,false)
    g.rod([x,b+.064,z],[x,b+.083,z],.233,reed,10,.233,false)
  }
  disc(g,x,z,y-.032,.22,oak)
  if(!buns){
    g.rod([x,y,z],[x,y+.057,z],.238,reed,10,.134,false)
    disc(g,x,z,y+.058,.134,bamboo)
    g.box(x,y+.058,z,.097,.034,.03,oak)
    return
  }
  for(let i=0;i<7;i++){
    const t=i*Math.PI/3,a=x+(i?.143*Math.cos(t):0),b=z+(i?.143*Math.sin(t):0)
    g.rod([a,y-.033,b],[a,y+.024,b],.066,pale,7,.035,false)
    g.rod([a,y+.022,b],[a,y+.048,b],.038,white,7,.005,false)
  }
}

function fruit(g,u,z,rand,id){
  for(let k=0;k<3;k++){
    const x=u+(k-1)*.458,color=[orange,cherry,herb][k]
    g.box(x,.998,z,.431,.041,.57,reed)
    for(const side of [-1,1]){
      g.box(x,1.032,z+side*.278,.44,.092,.018,cyan)
      g.box(x+side*.209,1.032,z,.022,.091,.556,cyan)
    }
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const a=x+.123*(i-1)+.032*(rand()-.5),b=z+.15*(j-1)+.02*(rand()-.5)
      const y=1.094+.073*Number(i===1&&j===1)
      if(id==='cake')g.rod([a,y-.051,b],[a,y+.018,b],.059,i%2?reed:bamboo,6)
      else {
        g.rod([a,y-.059,b],[a,y+.009,b],.043,color,6,.067,false)
        g.rod([a,y+.009,b],[a,y+.06,b],.067,color,6,.018,false)
      }
    }
  }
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

export function goods(batch,s){
  const {u,d,half:w}=s.counter
  const g=batch.facade(s)
  const z=d-.416,k=s.kind,rand=random(s.seed)
  if(k==='grill')grill(g,u,z,w)
  else if(k==='steam'){
    basket(g,u-.297,z,2,true)
    basket(g,u+.223,z,4,false)
  }else if(k==='fruit'||k==='juice'||k==='cake')fruit(g,u,z,rand,k)
  else if(k==='tea'||k==='craft')rack(g,u,z,w,k)
  else{
    pot(g,u-.366,z,.995,.277,.283,steel,k==='soup'?meal:reed)
    const x=u-.446
    g.rod([x,1.235,z],[x-.197,1.559,z-.114],.015,rim,5,.018,false)
    g.rod([x-.149,1.48,z-.086],[x-.25,1.624,z-.148],.023,iron,6,.029,false)
    pot(g,u+.155,z+.087,.994,.153,.11,white,herb)
    pot(g,u+.46,z+.087,.994,.131,.11,white,cherry)
    for(let i=0;i<5;i++){
      const y=.994+i*.053
      g.rod([u+.313,y,z-.225],[u+.313,y+.095,z-.225],.045,white,8,.123,false)
    }
  }
  if(k==='juice'&&w>1.086)press(g,u-.965,z)
  if(w>1.04)tools(g,u+w-.301,z-.189)
}
