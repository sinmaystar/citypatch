import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const sides=[-1,1]
const pond=paint(0x557882,.41,0,.57)
const robes=[paint(0xbf746c,.71),paint(0x748580,.52),paint(0xc47060,.68),paint(0x957689,.55),M.ash]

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

const mantle=paint(0xf9cb4f,2.61),silk=paint(0xbb5150,.74,0,.26)
const gold=paint(0xb78049,.82,0,.84),light=paint(0xe6d9c3,.64,0,.12)
const rose=paint(0xa6666c,.41)

function figure(f,x,y,z,h,m,front=false){
  const point=(u,v,w=0)=>[x+u*h,y+v*h,z+h*w*(front?1:-1)]
  const hat=m===mantle?mantle:M.black
  if(m===mantle){
    f.box(x,y,z,.159,.075,.133,mantle)
    f.rod(point(0,.0,.316),point(0,.301,.316),.091,mantle,10,.077)
  }
  f.rod(point(0,0),point(0,.7),.177*h,m,6,.122*h,false)
  f.rod(point(0,.692),point(0,.92,.014),.083*h,front?M.biscuit:M.iron,6,.103*h,false)
  f.rod(point(0,.903),point(0,1),.109*h,hat,5,.074*h)
  if(f.level<2)return
  f.rod(point(0,.392),point(0,.415),.151*h,M.mahogany,6,.151*h,false)
  for(const k of sides){
    const elbow=point(k*.144,.47,.057)
    f.rod(point(k*.088,.645),elbow,h*.068,m,5,h*.085,false)
    f.rod(elbow,point(k*.035,.517,.142),h*.085,m,4,h*.039)
  }
  if(front)f.rod(point(-.086,.693,.091),point(0,.507,.153),.021*h,M.paper,4)
}

function elephant(f,k){
  const a=(u,v,w=0)=>[k*(1.1+.79*u),.858+.79*v,.194+.79*w]
  f.rod(a(-.25,.289),a(.222,.289),.139,gold,10,.122)
  f.rod(a(-.197,.33),a(-.357,.363),.13,gold,9,.091)
  f.rod(a(-.371,.344),a(-.431,.116,.029),.053,gold,7,.027)
  f.rod(a(-.431,.116,.029),a(-.318,.059,.021),.027,gold,7,.019)
  for(const i of sides){
    if(f.level>1){
      f.rod(a(-.325,.39,.107*i),a(-.338,.387,.136*i),.012,M.mahogany,6)
      f.rod(a(-.312,.378,.103*i),a(-.217,.344,.181*i),.073,gold,8,.062)
    }
    f.rod(a(-.331,.293,.069*i),a(-.544,.267,.113*i),.019,M.paper,6,.005)
    f.rod(a(-.218,.362,.096*i),a(-.202,.294,.168*i),.083,gold,7,.042)
    for(const j of sides)f.rod(a(.16*j,.27,.083*i),a(.192*j,0,.093*i),.05,gold,6,.037)
  }
}

function balustrade(f,x,y,z,w,d){
  f.box(x,y,z,w+.015,.052,d+.015,M.mahogany)
  f.box(x,y+.123,z,w,.014,d,M.mahogany)
  for(const k of sides){
    const u=x+k*(w-.018)/2,v=z+k*(d-.018)/2
    f.box(u,y,v,.026,.158,.026,M.mahogany)
    f.rod([u,y+.158,v],[u,y+.182,v],.02,gold,6,.009)
  }
}

function runner(f,y,z,d){
  f.floor(-.262,z-d,.262,z,y+.002,silk)
  for(const k of sides)f.floor(.244*k-.018,z-d,.244*k+.018,z,y+.003,M.ochre)
  const n=Math.ceil(d/.153)
  for(let i=0;i<n;i++){
    const v=z-d*(i+.5)/n,r=d*.41/n
    f.quad(M.paper,[-.127,y+.003,v],[0,y+.003,v+r],[.127,y+.003,v],[0,y+.003,v-r])
    if(f.level>1){
      f.quad(M.ochre,[-.152,y+.004,v],[0,y+.004,v+r*.77],[.152,y+.004,v],[0,y+.004,v-r*.77])
      for(const k of sides){
        f.floor(.131*k-.027,v-.021,.131*k+.027,v+.021,y+.005,M.paper)
        f.floor(.202*k-.006,v-r,.202*k+.006,v+r,y+.004,M.paper)
      }
    }
  }
}

// The miniature two-tier hall stands just behind the gold-painted seat.
// All dimensions are local to the model behind glass.
function backdrop(f,y){
  f.box(0,y,-1.933,1.092,.335,.144,M.mahogany)
  for(let i=-5;i<=5;i++)f.box(i*.106,y,-1.842,.018,.333,.029,M.amber)
  for(const [h,w,r,d] of [[.321,.62,.5,.201],[.449,.535,.269,.182]]){
    f.box(0,y+h-.036,-1.849,w*1.81,.042,.071,M.brass)
    f.box(0,y+h,-1.855,w*2,.023,.201,gold)
    f.quad(M.brass,[-w,y+h,-1.863+d],[w,y+h,-1.863+d],
      [r,y+h+.139,-1.89],[-r,y+h+.139,-1.89])
    if(f.level===2)for(let i=-8;i<=8;i++){
      f.rod([i*w/8,y+h+.002,-1.863+d],[i*r/8,y+h+.14,-1.89],.0037,gold,4,.003,false)
    }
  }
  f.box(0,y+.577,-1.89,.587,.024,.031,gold)
  for(const k of sides)f.rod([k*.275,y+.58,-1.89],[k*.271,y+.622,-1.89],.024,gold,6,.011)
}

export function court(f){
  // Nine shallow risers and the runner continue to the front edge.
  const floor=.858,step=.0574,depth=.132,toe=.068
  f.box(0,.746,0,5.148,.112,4.023,light)
  runner(f,floor,2.009,2.009-toe)
  for(let i=0;i<9;i++){
    const y=floor+i*step,z=toe-i*depth,x=1.063-Math.floor(i/3)*.19
    f.box(0,y,(z-2.009)/2,x*2,step,z+2.009,light)
    runner(f,y+step,z,depth)
    f.wall(-.262,y,.262,y+step,z+.001,silk)
    if(f.level>1){
      for(const x of [-.073,0,.073])f.wall(x-.037,y+.007,x+.037,y+.042,z+.002,M.ochre)
      f.wall(-.054,y+.012,.054,y+.031,z+.003,M.paper)
    }
    for(const k of sides){
      f.wall(.244*k-.018,y,.244*k+.018,y+step,z+.002,M.ochre)
      if(i%3!==2)continue
      balustrade(f,k*(x-.035),y+step,z-.069,.018,.147)
      balustrade(f,k*(x+.437)/2,y+step,z,x-.461,.018)
    }
  }
  const y=floor+step*9
  for(const k of sides){
    elephant(f,k)
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){
      const x=(.49+i*.397+j*.026)*k
      if(j===0&&i>=1&&i<=2)continue
      figure(f,x,floor,.367+.399*j,.248,robes[(i+3*j+k+5)%5])
    }
    for(let i=0;i<2;i++)figure(f,k*(.317+.157*i),y,-1.416,.3,i?M.paper:rose,true)
    balustrade(f,k*.657,y,-1.471,.018,.69)
    f.rod([k*.548,y,-1.166],[k*.548,y+.186,-1.166],.047,gold,8,.068)
    f.rod([k*.548,y+.186,-1.166],[k*.548,y+.214,-1.166],.059,gold,8,.013)
  }
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++){
    figure(f,i*.152,floor,.361+.396*j-.068*Math.abs(i),.267,robes[(i+j+4)%5])
  }
  f.box(0,y,-1.44,.476,.072,.312,gold)
  f.box(0,y+.071,-1.549,.413,.176,.06,M.crimson)
  figure(f,0,y+.072,-1.374,.274,mantle,true)
  backdrop(f,y)
}
