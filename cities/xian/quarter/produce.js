import {guangji} from './print.js'
import {paint} from '../heritage/finishes.js'

const {cos,sin,PI}=Math
const stock=(tone,light=.648,gloss=.22)=>paint(tone,light,0,gloss,3)
const husk=stock(0x827039,.51),tray=stock(0xc5a06e,.46),slat=stock(0xa06e38,.472)
const trim=stock(0xe5bd7d,.71),stem=stock(0x746039,.42),leaf=stock(0x59732b,.67)
const red=stock(0xb7351a,.716,.48),amber=stock(0xd88528,.761,.45),dark=stock(0x8c251b,.55)
const nectarine=stock(0xe77713,.772,.51),lime=stock(0x7a8929,.69,.311)
const straw=stock(0xe9bf65,.781,.42),sugar=stock(0xffe2a9,.83),sesame=stock(0xfac567,.646)
const walnut=stock(0x9c662e,.509),chestnut=stock(0x9a4e20,.592)
const jade=stock(0x244f40,.52),vermilion=stock(0x7b2821,.54)
const orange=[amber,nectarine,nectarine,straw]
const pomegranate=[red,dark,red,amber]
const pear=[lime,straw,straw,amber]

function skin(g,x,z,y,r,color,kind){
  const scale=kind===2?1.12:.946
  const joint=(h,k,a,b)=>g.rod([x,y+h*r*scale,z],[x,y+k*r*scale,z],a*r,color,7,b*r,false)
  joint(-.89,-.27,.453,.946)
  joint(-.27,.453,.946,.927)
  joint(.453,.839,.927,.671)
  joint(.839,.902,.671,.182)
  const top=y+.893*r*scale
  if(kind===1){
    g.rod([x,top,z],[x+.003,top+.014,z],r*.228,vermilion,5,r*.373,false)
    g.rod([x,top+.01,z],[x,top+.011,z],r*.21,husk,5)
  }else if(kind===2){
    g.rod([x,top-.002,z],[x+.009,top+.024,z],r*.078,stem,4,r*.055,false)
    g.quad(leaf,[x,top,z],[x+.019,top+.02,z+.011],[x+.043,top+.018,z],[x+.02,top+.006,z-.011])
  }else{
    g.rod([x,top,z],[x+.003,top+.004,z],r*.172,leaf,5,r*.104)
  }
}

function crate(g,x,z,p){
  const y=1.017
  g.box(x,.993,z,.471,.026,.596,tray)
  for(const side of [-1,1]){
    g.box(x+side*.219,y,z,.022,.117,.594,p)
    g.box(x,y,z+side*.291,.468,.099,.017,p)
    g.box(x,y+.099,z+side*.291,.493,.018,.025,p)
    for(const t of [-1,1]){
      g.box(x+side*.224,y-.009,z+.282*t,.032,.134,.039,slat)
    }
  }
  for(let i=-3;i<=3;i++){
    const a=x+i*.052
    g.box(a,y+.033,z+.301,.02,.045,.005,husk)
  }
}

const bulk=paint(0xffffff,.79,guangji.goods,.13,3)
const spoon=stock(0xc7c5b5,.78,.87)
const kernels=[dark,walnut,husk,amber]

function dryGoods(g,x,z,k,rand){
  const u=k*.25
  const base=(a,b)=>[x+a*.213,1.118,z+b*.278]
  const top=(a,b)=>[x+a*.132,1.208,z+b*.139]
  const rim=[[-1,1],[1,1],[1,-1],[-1,-1]]
  const uv=(a,b)=>[u+.125+a*.116,-.094-b*.086]
  g.quad(bulk,...rim.map(([a,b])=>top(a,b)),[u+.033,-.162,u+.217,-.026])
  for(let i=0;i<4;i++){
    const [a,b]=rim[i],[c,d]=rim[(i+1)%4]
    g.quad(bulk,base(a,b),base(c,d),top(c,d),top(a,b),
      [...uv(a,b),...uv(c,d),...uv(c*.6,d*.5),...uv(a*.6,b*.5)])
  }
  for(let j=0;j<11;j++){
    const a=x+(rand()-.5)*.246,b=z+(rand()-.5)*.238,r=k===2?.011:.023
    g.rod([a,1.201,b],[a,1.218,b],r,kernels[k],5,r*.667)
  }
  if(k===1||k===3){
    g.rod([x+.062,1.21,z-.054],[x+.159,1.334,z-.227],.012,spoon,5,.018)
    g.rod([x+.039,1.196,z-.039],[x+.039,1.237,z-.039],.043,spoon,8,.069,false)
  }
  g.wall(x-.116,1.021,x+.116,1.111,z+.311,bulk,[u+.007,-.853,u+.243,-.773])
}

function pastry(g,x,z,t,rand,dish){
  const n=3
  const seeds=dish===17||dish===20
  for(let side=0;side<n;side++)for(let i=0;i<4;i++){
    const a=x+(side-1)*.131,b=z+(i-1.5)*.134
    const count=1+Math.floor(rand()*2.73)
    for(let l=0;l<count;l++){
      const y=1.022+l*.037
      g.rod([a,y,b],[a,y+.033,b],.061,l%2?walnut:chestnut,8,.064,false)
      g.rod([a,y+.033,b],[a,y+.039,b],.065,t?sesame:sugar,8,.057,l===count-1)
    }
    if(!seeds&&dish!==9)continue
    for(let j=0;j<4;j++){
      const k=rand()*2*PI,h=1.024+.037*count
      const date=dish===9
      g.box(a+.028*cos(k),h,b+.028*sin(k),date?.021:.014,date?.01:.006,.01,date?dark:walnut)
    }
  }
}

export function produce(g,u,z,rand,site){
  const {kind,dish,seed}=site
  const cake=kind==='cake',n=kind!=='juice'&&site.counter.half>1.229?4:3
  for(let k=0;k<n;k++){
    const x=u+(k-(n-1)/2)*.497
    const group=kind==='fruit'?[1,0,2,1]:dish===11?[0,1,1,1]:[2,1,0,2]
    const family=group[(k+(seed>>>2))%n]
    crate(g,x,z,cake?slat:(k+seed)%3===0?vermilion:jade)
    if(dish===27){
      dryGoods(g,x,z,(k+seed)%4,rand)
      continue
    }
    if(cake){
      pastry(g,x,z,(k+seed)%2,rand,dish)
      continue
    }
    const values=[orange,pomegranate,pear][family]
    // A second tier sits in the gaps between the lower pieces of fruit.
    for(let layer=0;layer<2;layer++){
      for(let j=0;j<4-layer;j++)for(let i=0;i<3-layer;i++){
        if(layer&&rand()<.135)continue
        const a=x+.135*(i-(2-layer)*.5)+.011*(rand()-.5)
        const b=z+.135*(j-(3-layer)*.5)+.011*(rand()-.5)
        const r=.064+rand()*.006
        skin(g,a,b,1.086+.108*layer,r,values[Math.floor(4*rand())],family)
      }
    }
    if(k%2===0){
      const a=x+.119
      g.rod([a,1.061,z-.217],[a+.044,1.378,z-.218],.006,trim,4,.005,false)
      g.box(a+.044,1.283,z-.213,.196,.111,.009,sugar)
      g.box(a+.043,1.323,z-.205,.144,.018,.009,vermilion)
      g.box(a+.041,1.303,z-.205,.083,.009,.009,slat)
    }
  }
}
