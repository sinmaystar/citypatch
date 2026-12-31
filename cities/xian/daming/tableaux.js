import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const sides=[-1,1]
const porcelain=paint(0xf5d47c,1.8),pond=paint(0x557882,.41,0,.57)
const robes=[M.crimson,M.jade,M.lacquer,paint(0x745575,.49),M.ash]

// Two model tables in the entrance hall contrast the excavation area
// before clearance with the present park. Heights are exaggerated in relief.
export function table(f,park){
  f.box(0,.746,0,3.41,.037,4.13,park?M.grass:M.ash)
  if(!park){
    for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++){
      if(i===0||j===-2||j===4)continue
      const h=.07+.027*((i*j+37)%6),x=.299*i,z=.299*j
      f.box(x,.783,z,.226,h,.244,(i+j)%2?M.ochre:M.brick)
      if(f.level>1)f.box(x,.783+h,z,.241,.028,.253,M.iron)
    }
    return
  }
  f.box(0,.783,.821,.139,.023,2.34,M.sandstone)
  for(const z of [1.13,.31,-.25,-.58])f.box(0,.783,z,1.81,.024,.083,M.paper)
  for(const z of [-.58,-.25,.31,1.72]){
    f.box(0,.806,z,z===1.72?1.78:.314,.071,.14,M.stone)
    if(z===1.72)f.box(0,.877,z,.221,.067,.157,M.ochre)
  }
  for(let i=0;i<=6;i++){
    const x=.228*i-.65,z=-1.05-.11*Math.sin(i)
    f.rod([x,.783,z],[x,.809,z],.228,pond,10)
  }
  f.box(-1.1,.783,-1.08,.31,.08,.426,M.brick)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)f.box(.47+i*.097,.783,j*.121,.071,.069,.065,M.paper)
}

function robe(f,x,y,z,h,m){
  f.rod([x,y,z],[x,y+h*.754,z],h*.226,m,6,h*.149)
  f.rod([x,y+h*.737,z],[x,y+h*.918,z],h*.099,M.biscuit,6,h*.12)
  f.rod([x,y+h*.918,z],[x,y+h,z],h*.132,M.black,6,h*.109)
  if(f.level>1)f.rod([x-.2*h,y+h*.667,z],[x+.2*h,y+h*.667,z],h*.088,m,5)
}

function elephant(f,k){
  const x=k*1.77,y=.75,z=.013
  const a=(u,v,w)=>[x+k*u,y+v,z+w]
  f.rod(a(-.25,.289,0),a(.222,.289,0),.16,M.bronze,8,.141)
  f.rod(a(-.197,.33,0),a(-.357,.363,0),.167,M.brass,8,.112)
  f.rod(a(-.371,.344,0),a(-.431,.116,.029),.067,M.bronze,6,.033)
  f.rod(a(-.431,.116,.029),a(-.495,.053,.021),.033,M.bronze,6,.02)
  for(const i of sides){
    f.rod(a(-.331,.293,.069*i),a(-.544,.267,.113*i),.024,M.paper,6,.006)
    f.rod(a(-.218,.362,.096*i),a(-.202,.294,.168*i),.099,M.bronze,7,.046)
    for(const j of sides)f.rod(a(.16*j,.27,.083*i),a(.192*j,0,.093*i),.063,M.bronze,6,.047)
  }
}

// Freestanding model of the formal audience, behind glass. The service
// figurines and two gilded elephants belong to the display, not the plaza.
export function court(f){
  const h=.746
  for(let i=0;i<=3;i++){
    const z=.324-i*.471,y=h+i*.112,x=1.22-i*.186
    f.box(0,y,i?(z-1.91)/2:0,i?x*2:5.148,.112,i?z+1.91:4.023,M.stone)
    f.box(0,y+.111,i?z-.243:1.44,.693,.009,i?.55:1.127,M.crimson)
    f.wall(-.344,y,.344,y+.113,i?z+.003:2.015,M.crimson)
    for(const k of sides){
      if(i)f.box(k*x,y+.112,z-.199,.046,.148,.451,M.mahogany)
      if(i)f.rod([k*x,y+.113,z],[k*x,y+.328,z],.031,M.mahogany,6)
      if(f.level>1&&i)f.rod([k*x,y+.328,z],[k*x,y+.374,z],.041,M.gold,6,.033)
    }
  }
  for(const k of sides){
    elephant(f,k)
    for(let i=0;i<=3;i++)for(let j=0;j<4;j++){
      const x=(.511+i*.527+j*.049)*k
      if(j===0&&i>=2)continue
      robe(f,x,.858,.517+.407*j,.276,robes[(i+3*j+k+5)%5])
    }
    for(let i=0;i<2;i++)robe(f,k*(.378+.184*i),1.194,-1.421,.248,i?M.lacquer:M.paper)
    f.box(.74*k,1.194,-1.813,.041,.43,.041,M.wood)
  }
  // Gold-painted seat and the shallow model roof at the rear.
  f.box(0,1.194,-1.466,.49,.097,.321,M.bronze)
  robe(f,0,1.291,-1.398,.253,porcelain)
  f.box(0,1.213,-1.853,1.87,.252,.204,M.mahogany)
  for(let i=-5;i<=5;i++)f.box(.182*i,1.282,-1.736,.029,.217,.041,M.brass)
  for(const k of sides){
    f.quad(M.brass,[-1.06,1.51,-1.78+k*.305],[1.06,1.51,-1.78+k*.305],
      [.836,1.662,-1.78],[-.836,1.662,-1.78])
  }
  f.box(0,1.648,-1.78,1.801,.046,.046,M.gold)
}
