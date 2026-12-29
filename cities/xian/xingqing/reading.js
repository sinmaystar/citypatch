import {P} from './finish.js'

const sides=[-1,1]
const {sin,cos,PI}=Math

function chair(g,{u,v,side}){
  for(const sign of sides){
    const x=u+sign*.202
    const leg=[x,.416,v+side*.177]
    g.rod([x,.01,v+side*.225],leg,.022,P.iron,4,.022,false)
    g.rod(leg,[x,.833,v+side*.224],.022,P.iron,4,.022,false)
    g.rod([x,.01,v-side*.208],[x,.407,v-side*.151],.022,P.iron,4,.022,false)
  }
  g.box(u,.405,v,.463,.042,.413,P.oak)
  g.box(u,.448,v,.439,.038,.399,P.teal)
  g.box(u,.657,v+side*.218,.471,.201,.059,P.oak)
  g.box(u,.675,v+side*.186,.437,.166,.026,P.teal)
}

function book(g,x,z,side){
  g.box(x,.758,z,.424,.012,.286,P.mulberry)
  for(const sign of sides){
    const u=x+sign*.199
    g.beam(x,.771,u,.776,z,.03,.259,P.room)
    const bend=t=>.816+.025*sin(PI*t)-.012*t
    const page=(a,b,c,y,p)=>{
      const sample=(t,v)=>[x+t*sign*.199,bend(t)+y,z+v*side]
      g.quad(p,sample(a,b),sample(c,b),sample(c,b+.004),sample(a,b+.004))
    }
    for(let i=0;i<8;i++){
      const a=i/8,b=(i+1)/8
      g.beam(x+sign*a*.199,bend(a)-.015,x+sign*b*.199,bend(b)-.015,z,.015,.258,P.room)
      if(i===0||i===7)continue
      for(let row=0;row<13;row++){
        if((row===0||row===12)&&i>4)continue
        page(a,-.104+row*.017,b,.0015,row===0?P.mulberry:P.granite)
      }
    }
  }
  g.rod([x+.263,.766,z-.071],[x+.304,.766,z+.11],.007,P.yellow,5,.008,false)
}

function screen(g,x,z){
  g.box(x,.756,z,.35,.023,.23,P.frame)
  for(let i=0;i<4;i++)g.floor(x-.149,z-.063+i*.028,x+.148,z-.041+i*.028,.781,P.iron)
  const glass=(a,b,c,d,p,inset)=>{
    const at=(u,v)=>[x+u,.777+v,z-.108-v*.23+inset]
    g.quad(p,at(a,b),at(c,b),at(c,d),at(a,d))
  }
  glass(-.174,0,.174,.227,P.black,0)
  glass(-.164,.009,.164,.215,P.poster,.003)
  glass(-.094,.01,.094,.194,P.white,.005)
  glass(-.079,.168,.023,.181,P.jade,.007)
  for(let i=0;i<5;i++)glass(-.079,.04+i*.021,.071,.045+i*.021,P.plinth,.007)
}

function lamp(g,x,z){
  g.box(x,.757,z,.282,.026,.176,P.iron)
  g.rod([x,.78,z],[x,1.124,z],.014,P.copper,7)
  g.rod([x-.216,1.144,z],[x+.216,1.144,z],.069,P.jade,8)
  g.box(x,1.071,z,.391,.024,.034,P.room)
}

function carrel(g,x,z){
  g.box(x,.756,z,.321,.028,.229,P.teal)
  g.box(x+.013,.784,z-.016,.304,.029,.227,P.rose)
  g.box(x+.013,.813,z-.03,.293,.024,.201,P.poster)
  g.rod([x-.29,.757,z],[x-.29,.995,z],.042,P.steel,8,.038)
  g.rod([x-.29,.99,z],[x-.29,1.029,z],.041,P.iron,8)
}

// Ambient contact beneath each table and a soft falloff in the surrounding aisle.
function shade(g,x,z,w,d){
  const corner=(u,v,r)=>[x+u*(w*.5+r),.006,z+v*(d*.5+r)]
  g.floor(x-w/2,z-d/2,x+w/2,z+d/2,.006,P.marble,undefined,[.53,.53,.53,.53])
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]]
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4]
    g.quad(P.marble,corner(...a,0),corner(...b,0),corner(...b,.383),corner(...a,.383),undefined,[.53,.53,1,1])
  }
}

function table(g,{x,z,w,d,chairs,window}){
  shade(g,x,window?z-.25:z,w,d)
  g.box(x,.69,z,w,.066,d,P.oak)
  g.box(x,.563,z,w-.24,.138,.13,P.plinth)
  for(const side of sides){
    const u=x+side*(w*.5-.16)
    for(const v of sides)g.box(u,.003,z+v*(d*.5-.098),.082,.694,.069,P.iron)
    if(window)g.box(x+w*side*.168,.003,z,.089,.69,d*.852,P.oak)
    else lamp(g,x+side*1.09,z)
  }
  for(const seat of chairs)chair(g,seat)
  if(window){
    carrel(g,x+.64,z)
    book(g,x-2.06,z,-1)
    return
  }
  screen(g,x-.52,z+.284)
  book(g,x-1.636,z+.31,1)
  book(g,x+.55,z-.31,-1)
  carrel(g,x+1.698,z+.231)
}

function clock(g,z){
  g.rod([0,3.109,z],[0,3.109,z+.092],.426,P.iron,24)
  g.wall(-.397,2.712,.397,3.506,z+.105,{...P.clock,lamp:2})
  g.rod([0,3.109,z+.096],[0,3.109,z+.099],.398,P.white,24)
  for(let i=0;i<12;i++){
    const x=sin(i*PI/6),y=cos(i*PI/6)
    g.rod([x*.29,3.109+y*.29,z+.111],[x*.36,3.109+y*.36,z+.111],.012,P.iron,4,.012,false)
  }
}

export function readingRoom(g,s){
  clock(g,-s.d/2+.383)
  for(const t of s.tables)table(g,t)
  for(const sign of sides){
    const v=s.d/2-.221
    const a=(s.w-s.door)/16
    for(let i=0;i<8;i++){
      const x=sign*(s.door*.5+a*(i+.5))
      const h=.49+.83*(1+cos(x*2+i))*.5
      g.box(x,3.5,v,a-.04,.116,.128,P.frame)
      g.wall(x-a*.488,3.51-h,x+a*.488,3.522,v,P.stone)
      g.rod([x-a*.493,3.5-h,v],[x+a*.493,3.5-h,v],.024,P.iron,4,.024,false)
    }
  }
}
