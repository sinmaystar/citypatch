import {paint} from '../heritage/finishes.js'

const P={
  ink:paint(0x142132,.14,0,.45),white:paint(0xe4e3dd,.12,0,.48),
  maroon:paint(0x793e43,.097,0,.51),frame:paint(0x414f57,.12,0,.43),
  iron:paint(0x383c3d,.13,0,.27),indigo:paint(0x254575,.14,0,.49),
  cream:paint(0xe5d8bd,.11,0,.38),cyan:paint(0x1a9dbf,.17,0,.37),
  amber:paint(0xf4ba23,.16,0,.41),black:paint(0x181b1f,.11,0,.083),
  steel:paint(0x777e80,.15,0,.56),silver:paint(0xc0c6c4,.23,0,.74),
  red:paint(0xbd2d23,.36,0,.43),ivory:paint(0xdfdfd8,.29,0,.54)
}

const {PI,sin,cos}=Math
const sides=[-1,1]
const colours=[P.ink,P.white,P.maroon,P.frame,P.iron,P.indigo,P.cream]

function wheel(g,x,cycle){
  const n=g.level===2?(cycle?20:14):8
  const size=cycle?.332:.228,bore=cycle?.287:.147,w=cycle?.026:.059
  const p=(i,r,z)=>[x+r*cos(i*2*PI/n),size+r*sin(i*2*PI/n),z]
  for(let i=0;i<n;i++){
    g.quad(P.black,p(i,size,-w),p(i+1,size,-w),p(i+1,size,w),p(i,size,w))
    for(const t of sides){
      g.quad(P.iron,p(i,bore,w*t),p(i+1,bore,w*t),p(i+1,size,w*t),p(i,size,w*t))
    }
    if(g.level<2)continue
    if(i>=n/2)continue
    const a=cycle?.037:.32
    g.quad(P.steel,p(i,bore,.005),p(i+a,bore,.005),p(i+n*.5,bore,.005),p(i+n*.5+a,bore,.005))
  }
  g.rod([x,size,-w-.021],[x,size,w+.021],cycle?.048:.098,P.steel,7)
}

function bicycle(g,s){
  const body=s.i===13?P.amber:P.cyan
  g.beam(-.542,.314,-.173,.793,0,.063,.058,body)
  g.beam(-.542,.32,-.073,.303,0,.065,.069,body)
  g.beam(-.073,.3,-.148,.867,0,.051,.048,body)
  g.beam(-.083,.3,.337,.634,0,.073,.069,body)
  g.beam(-.16,.737,.337,.694,0,.039,.057,body)
  g.beam(.538,.301,.28,1.031,0,.044,.042,body)
  g.box(-.169,.852,0,.271,.064,.164,P.black)
  g.box(.28,1.031,0,.061,.04,.616,P.frame)
  g.box(.51,.713,0,.276,.023,.332,body)
  g.box(-.073,.297,0,.156,.064,.37,P.iron)
  if(g.level<2)return
  g.rod([-.132,.272,.056],[-.33,.006,.223],.012,P.iron,4)
  for(const sign of sides){
    g.box(.28,1.009,sign*.265,.052,.05,.118,P.black)
    g.box(-.073,.26,sign*.18,.122,.031,.066,P.black)
    g.box(.516,.936,sign*.162,.26,.026,.026,body)
    g.box(.656,.733,sign*.158,.029,.216,.038,body)
    g.box(.374,.733,sign*.158,.029,.216,.038,body)
  }
  g.box(.649,.936,0,.026,.025,.349,body)
  for(let j=-3;j<=3;j++)g.box(.64,.734,j*.043,.009,.197,.009,P.iron)
}

function fairing(g,x,y,z,h,w,d,p){
  const point=(i,t)=>[x+w*cos(i*PI/4)*t[0],y+h*t[1],z+d*sin(i*PI/4)*t[0]]
  for(let i=0;i<8;i++){
    const a=[.73,0],b=[1,.41],c=[.82,1]
    g.quad(p,point(i,a),point(i+1,a),point(i+1,b),point(i,b))
    g.quad(p,point(i,b),point(i+1,b),point(i+1,c),point(i,c))
    g.quad(p,[x,y+h,z],point(i,c),point(i+1,c),[x,y+h,z])
  }
}

function hood(g,s){
  const cover=s.i%3===1?P.frame:P.maroon
  for(const sign of sides){
    g.rod([-.67,.69,sign*.202],[-.639,1.69,sign*.343],.019,P.iron,4)
    g.rod([.47,.963,sign*.263],[.229,1.756,sign*.343],.017,P.steel,4)
  }
  const at=(t,b)=>[.42-t*1.28,1.69+.089*sin(PI*t),b*.355]
  for(let i=0;i<6;i++){
    const a=i/6,b=a+1/6
    g.quad(cover,at(a,-1),at(b,-1),at(b,1),at(a,1))
  }
}

function carrier(g,s,body){
  if(s.rack==='parcel'){
    const p=s.i%2?P.amber:P.indigo
    g.box(-.637,.825,0,.463,.397,.469,p)
    g.box(-.637,1.198,0,.484,.054,.49,P.black)
    for(const z of [-.162,.162])g.box(-.871,.909,z,.011,.211,.045,P.white)
  }else if(s.rack==='hard'){
    fairing(g,-.628,.799,0,.241,.257,.19,s.i%2?P.iron:body)
    g.box(-.848,.931,0,.025,.06,.213,P.red)
  }else if(s.rack==='rack'){
    for(const z of [-.179,.179]){
      g.rod([-.57,.61,z],[-.839,.824,z],.021,P.steel,4)
      g.rod([-.839,.824,z],[-.653,.824,z],.021,P.steel,4)
    }
    g.rod([-.839,.824,-.179],[-.839,.824,.179],.022,P.steel,4)
  }else if(!s.rack&&s.i%3===0)g.box(-.672,.821,0,.396,.296,.381,P.iron)
}

export function parked(g,s){
  for(const side of sides)wheel(g,.537*side,s.bicycle)
  if(s.bicycle)return bicycle(g,s)
  const body=colours[s.i%colours.length]
  g.box(0,.22,0,1.24,.11,.32,P.iron)
  g.beam(.526,.227,.368,.987,0,.06,.083,P.steel)
  g.box(-.377,.309,0,.536,.362,.342,body)
  if(g.level<2){
    g.box(-.349,.671,0,.658,.114,.395,P.iron)
    g.box(.407,.413,0,.269,.447,.376,body)
  }else{
    fairing(g,-.403,.397,0,.319,.406,.223,body)
    fairing(g,-.337,.689,0,.13,.418,.224,P.black)
    fairing(g,.468,.363,0,.497,.194,.224,body)
    fairing(g,.434,.889,0,.164,.143,.174,body)
    g.rod([.534,.975,0],[.589,.975,0],.071,P.ivory,8)
    g.box(-.804,.501,0,.052,.078,.258,P.red)
    g.box(-.808,.349,0,.028,.129,.211,s.i%2?P.indigo:P.amber)
    for(const sign of sides){
      g.rod([.397,.998,.172*sign],[.352,1.244,.289*sign],.011,P.silver,4)
      g.rod([.322,1.244,.289*sign],[.363,1.244,.289*sign],.056,P.steel,7)
      g.box(.353,.95,.263*sign,.059,.054,.148,P.black)
    }
    if(!s.canopy)carrier(g,s,body)
    g.rod([-.3,.214,.121],[-.46,.006,.274],.019,P.iron,4)
  }
  g.box(.376,.948,0,.039,.052,.567,P.iron)
  if(s.canopy)hood(g,s)
}
