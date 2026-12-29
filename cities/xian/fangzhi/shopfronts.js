import {P,board} from './finish.js'
import {eatery} from './noodles.js'
import {position} from '../heritage/layout.js'

function store(g,{x,w,z,y,name,finish,letters}){
  const tone=P[finish],a=w/2-.15
  const open=name==='noodles'
  const h=open?3.08:2.89
  if(!open){
    if(name==='shutter'){
      g.wall(x-a,y-.34,x+a,2.74,z+.053,P.soot)
    }else{
      g.wall(x-a,y-.36,x+a,2.78,z+.049,tone)
      g.wall(x-a+.106,y+.622,x+a-.129,2.684,z+.067,P.glass,[0,0,6,2])
      g.wall(x-.676,y-.27,x+.676,2.711,z+.094,P.iron)
      g.wall(x-.577,y+.111,x+.577,2.585,z+.123,P.milk,[0,0,2,1])
    }
    for(const dir of [-1,1])g.box(x+dir*a,-.96,z+.09,.212,4.33,.187,P.cement)
  }
  g.box(x,3.012,z+.198,w-.231,.778,.385,tone)
  if(letters)board(g,name,x,3.107,z+.407,letters*.714,.595,tone)
  g.quad(tone,[x-a,h-.137,z+1.248],[x+a,h-.137,z+1.248],
    [x+a,h+.177,z],[x-a,h+.177,z])
  g.wall(x-a,h-.273,x+a,h-.137,z+1.248,tone)
  if(g.level<1)return
  if(name==='bread'||name==='tailor'||name==='cafe'){
    const goods=name==='tailor'?P.textile:name==='cafe'?P.paperArt:P.tan
    g.wall(x-a+.336,.94,x-1.021,2.437,z+.103,goods)
    for(let i=0;i<2;i++){
      const b=x+.87,e=x+a-.212
      const y=.797+i*.739
      g.box((b+e)*.5,y,z+.098,e-b,.068,.124,P.oak)
      for(let j=0;j<4;j++){
        const u=b+(e-b)*(j+.5)/4
        g.wall(u-.105,y+.062,u+.105,y+.312+(j%3)*.067,z+.119,(i+j)%2?P.tan:P.paper)
      }
    }
  }
  g.box(x,h-.151,z+1.219,a*2+.065,.058,.077,P.iron)
  g.box(x,3.78,z+.232,w-.16,.061,.536,P.zinc)
  g.box(x,h-.082,z+.616,2.091,.054,.083,P.strip)
  for(const dir of [-1,1]){
    const u=x+dir*(a-.076)
    g.rod([u,2.25,z+.138],[u,h-.129,z+1.143],.032,P.iron,5)
    if(!open&&name!=='shutter')g.box(x+.119*dir,y+.86,z+.162,.052,.558,.066,P.brass)
  }
}

function upper(g,w,z,s,paint){
  if(g.level<0)return
  const n=Math.max(1,Math.round(w/3.53)),pitch=w/n
  const b=pitch*.337
  for(let j=1;j<s.n;j++){
    const h=4.649+(j-1)*3.099
    g.wall(-w/2,h-.771,w/2,h-.562,z+.024,P.cement)
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*pitch
      const r=(j+i*5+g.frame.i*7)%6
      g.wall(x-b,h,x+b,h+1.826,z+.038,r<2?P.milk:P.glass,[i*4,j*3,i*4+4,j*3+3])
      if(g.level<1)continue
      g.box(x,h-.128,z+.114,b*2+.179,.153,.381,paint)
      g.box(x,h+1.821,z+.082,b*2+.19,.134,.286,P.cement)
      g.wall(x-.044,h,x+.044,h+1.847,z+.111,P.steel)
      if(r===1){
        g.box(x,h+1.814,z+.376,b*2+.371,.131,.878,P.patina)
        g.wall(x-b-.182,h+1.616,x+b+.182,h+1.845,z+.82,P.verdigris)
      }
      if(r%3===2){
        g.box(x+b-.382,h-.717,z+.246,.843,.55,.437,P.white)
        g.wall(x+b-.718,h-.656,x+b-.24,h-.247,z+.471,P.soot)
        g.box(x+b-.371,h-.765,z+.25,.93,.047,.521,P.iron)
      }
    }
  }
  if(g.level>0)g.box(w/2-.206,-1.24,z+.101,.161,s.h+1.18,.222,P.steel)
}

export function stores(batch,s){
  const {w,d,h,n}=s,g=batch.facade(s)
  const paint=n===2?P.brick:s.eat?P.tile:P.sand
  for(let side=0;side<4;side++){
    const f=batch.facade(s,side),a=f.frame.w/2,z=f.frame.d/2
    f.wall(-a,s.eat&&side===0?3.36:-1.44,a,h,z,paint)
    upper(f,2*a,z,s,paint)
    f.wall(-a-.15,h-.168,a+.15,h+.028,z+.15,P.plaster)
    if(side===0||g.level<0)continue
    f.wall(-a,-1.41,a,.581,z+.027,P.base)
    if(s.eat&&side===3){
      f.box(-.38,2.316,z+.096,3.147,.713,.173,P.indigo)
      board(f,'road',-.38,2.435,z+.192,2.609,.479,P.indigo)
      for(const x of [1.766,2.476]){
        f.box(x,.928,z+.181,.629,.973,.334,P.steel)
        f.wall(x-.224,1.049,x+.224,1.353,z+.359,P.soot)
        f.box(x,1.871,z+.097,.033,1.78,.037,P.iron)
      }
    }
    if(a<4||s.eat&&side===2)continue
    for(let j=-1;j<=1;j++){
      const x=j*a*.631
      f.wall(x-1.79,.789,x+1.79,3.017,z+.032,P.glass,[j*6,0,j*6+6,4])
    }
  }
  g.floor(-w/2-.15,-d/2-.15,w/2+.15,d/2+.15,h+.028,P.membrane)
  if(s.eat)eatery(batch,s)
  else{
    const [x,z,a,b]=s.extension
    g.box(x,-1.416,z,a,h+1.416,b,paint)
    g.box(x,h-.168,z,a+.313,.182,b+.291,P.cement)
    if(g.level>=0){
      const [east,south]=position(g.frame,x,z)
      const wing=batch.facade({...s,x:east,z:south,w:a,d:b},n===2?1:3)
      const side=a/2
      for(let j=1;j<n;j++){
        const y=4.589+(j-1)*3.089
        wing.wall(-1.033,y,1.033,y+1.75,side+.035,P.milk,[0,0,4,3])
        wing.box(0,y-.113,side+.1,2.183,.134,.317,P.plaster)
      }
      if(n===2){
        for(const u of [x-1.748,x+1.748])g.wall(u-1.2,4.59,u+1.2,6.35,z+b/2+.021,P.milk,[0,0,4,3])
        wing.wall(-1.35,1.728,1.35,2.69,side+.056,P.soot)
        wing.box(-1.679,-.834,side+.129,.133,7.748,.163,P.iron)
      }else{
        wing.box(0,1.841,side+.081,3.207,.779,.142,P.oxide)
        board(wing,'district',.179,2.011,side+.161,2.551,.423,P.oxide)
        for(const dir of [-1,1])wing.beam(-1.491,2.182,-1.196,2.182+dir*.238,side+.163,.068,.026,P.paper)
      }
    }
  }
  if(g.level<0)return
  for(const shop of s.shops)store(g,shop)
}
