import {P,letters} from './material.js'

const {sin,cos}=Math
const sides=[-1,1]

function skewers(g,b){
  g.box(0,.951,.027,b,.113,.54,P.iron)
  g.box(0,1.064,.027,b-.06,.023,.46,P.coals)
  for(let i=0;i<10;i++){
    const x=b*(i-4.5)/10
    g.rod([x,1.144,-.236],[x,1.156,.464],.009,P.beech,4)
    for(let j=0;j<3;j++){
      const p=(i+2*j)%7===0?P.brush:i%3===0?P.crisp:P.ochre
      g.box(x+.005*sin(i+j),1.108,-.114+j*.114,.068,.067,.092,p)
    }
  }
}

function drinks(g){
  for(let i=-2;i<=2;i++){
    for(const z of [-.152,.013,.177]){
      const x=.174*i
      g.rod([x,.944,z],[x,1.148,z],.051,i%2?P.sugar:P.jade,8,.073)
      g.rod([x,1.148,z],[x,1.167,z],.075,P.paper,7)
      if(i<1)g.rod([x,1.166,z],[x+.028,1.241,z],.009,P.red,4)
    }
  }
  g.box(-.698,.944,.014,.354,.192,.383,P.steel)
  g.box(-.698,1.136,.014,.291,.327,.303,P.sugar)
  g.box(-.698,1.463,.014,.326,.053,.338,P.cream)
}

function hot(g,tier){
  const stand=(y,h,r,p)=>g.rod([-.484,y,.023],[-.484,y+h,.023],r,p,12)
  if(tier)for(let i=0;i<3;i++){
    const y=.944+i*.111
    stand(y,.107,.286,P.beech)
    stand(y+.092,.022,.294,P.walnut)
  }else{
    stand(.944,.295,.29,P.steel)
    stand(1.239,.047,.31,P.silver)
  }
  stand(1.286,.058,.069,P.iron)
  g.box(.107,.944,.042,.492,.051,.534,P.steel)
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const x=.217*i,z=-.09+j*.235
    g.rod([x,.994,z],[x,1.112,z],.056,P.paper,7,.098)
    g.rod([x,1.109,z],[x,1.122,z],.092,i?P.crisp:P.sugar,7)
    g.box(x-.032,1.121,z,.082,.013,.034,P.brush)
  }
}

function counter(g,s){
  const {dish,w}=s
  if(['skewer','gluten','fried'].includes(dish))skewers(g,1.17)
  else if(['milk','tea','lemon','juice'].includes(dish))drinks(g)
  else if(['steamed','noodles','rice','bun'].includes(dish))hot(g,dish!=='noodles')
  else{
    for(const side of sides){
      const x=side*.36
      g.box(x,.947,.039,.674,.148,.54,P.ochre)
      for(let i=0;i<6;i++){
        const a=x+(i%3-1)*.203,z=i<3?-.087:.124
        const p=dish==='fruit'?i%2?P.red:P.brush:P.sugar
        g.rod([a,1.09,z],[a,1.156,z],.089,p,8,.078)
      }
    }
  }
  for(const sign of sides){
    const x=w/2-.21,z=sign*.105
    g.rod([x,.946,z],[x,1.173,z],.071,sign<0?P.ochre:P.maroon,7,.055)
    g.rod([x,1.173,z],[x,1.186,z],.059,P.silver,7)
    g.rod([x,1.186,z],[x,1.228,z],.04,P.paper,6,.008)
  }
  if(w>2.38){
    const x=-w/2+.18
    g.rod([x,.946,.162],[x,1.162,.162],.073,P.beech,7)
    for(let i=0;i<9;i++){
      g.rod([x,1.16,.162],[x+.084*cos(i*3),1.329+.026*sin(i*1.91),.162+.06*sin(i)],.008,P.walnut,4)
    }
  }
}

function awning(g,s){
  const {w,colour}=s,r=w/2+.054
  const cap=P[colour]
  g.box(0,2.073,-.218,w+.103,.14,1.99,cap)
  if(colour==='red'||colour==='jade'){
    const n=13
    for(let i=0;i<n;i++){
      const l=(i*2/n-1)*r,b=l+2*r/n
      g.quad(i%2===0?cap:P.paper,[l,2.074,.856],[b,2.074,.856],
        [b,2.395,-1.186],[l,2.395,-1.186])
      g.wall(l,1.969,b,2.083,.856,i%2===0?cap:P.paper)
    }
  }
  g.box(0,2.143,.672,w-.062,.467,.081,cap)
  g.box(0,2.072,.672,w-.062,.075,.082,P.iron)
  letters(g,s.dish,0,2.202,.731,w*.69,.347,P.light)
  g.box(0,2.153,.718,w-.113,.029,.023,P.brass)
  g.box(0,2.563,.718,w-.113,.029,.023,P.brass)
  g.box(0,1.989,.223,w-.257,.068,.089,P.bulb)
}

export function stand(g,s){
  const {w,colour}=s,r=w/2
  g.box(0,.191,0,w-.082,.716,.787,P[colour])
  g.box(0,.89,0,w,.054,.839,P.silver)
  g.box(0,.073,-1.17,w-.04,1.991,.063,P.steel)
  g.box(0,.813,-1.216,w-.057,.126,.044,P[colour])
  g.box(0,1.765,-1.216,w-.057,.192,.044,P[colour])
  for(const side of sides){
    const x=side*(r-.076)
    for(const z of [-1.138,.325])g.box(x,.066,z,.064,2.121,.064,P.iron)
    g.quad(P.shutter,[x,.89,-1.14],[x,.89,.451],[x,2.023,.451],[x,2.023,-1.14])
    g.rod([x-.047,.163,0],[x+.047,.163,0],.167,P.iron,9)
    if(g.level>=1){
      g.rod([x-.058,.163,0],[x+.058,.163,0],.099,P.steel,7)
      g.box(x,.012,-.291,.04,.23,.05,P.rail)
      g.box(x,.022,-1.218,.031,2.06,.039,P.iron)
    }
  }
  g.wall(-r+.019,.887,r-.019,2.036,.507,P.shutter)
  awning(g,s)
  if(g.level<1)return
  g.box(0,.27,.409,w-.127,.046,.051,P.ochre)
  g.box(0,.77,.409,w-.127,.046,.051,P.ochre)
  letters(g,s.dish,0,.348,.421,w*.597,.371,P.paper)
  if(g.level===2)counter(g,s)
}
