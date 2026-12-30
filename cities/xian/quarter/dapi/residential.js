import {paint} from '../../heritage/finishes.js'
import {paper,west,guangji} from '../print.js'
import {windows,pipe} from '../west/hardware.js'

const {round}=Math
const brick=paint(0xab9d87,.291,west.stucco,.141)
const white=paint(0xc9cbc1,.221,west.tile,.148)
const wood=paint(0x60432d,.217,paper.plank,.178)
const stone=paint(0x918c7e,.137,west.stucco,.24)
const iron=paint(0x3b4b4f,.164,0,.492)
const chrome=paint(0xa1a4a1,.22,0,.751)
const blue=paint(0x336674,.218,0,.327)
const glass=paint(0x597277,.313,west.glazing,.637)
const enamel=paint(0xebe8d7,.908,guangji.dapi,.3)
const tube=paint(0xfff0cd,2.171,0,.297)
const warm=paint(0x915541,.169,paper.plank,.084)
const shade=paint(0x624c46,.183,paper.plank,.114)

function entrance(g,s){
  const {w}=s
  for(const u of [-w,w]){
    g.box(u,-.193,0,.571,4.366,.687,white)
    g.box(u,-.139,0,.623,.839,.746,stone)
  }
  g.box(0,3.976,0,2*w+1.021,.823,1.159,white)
  g.box(0,4.734,0,2*w+1.174,.125,1.322,blue)
  if(g.level<0)return
  g.box(0,4.041,.603,2.29,.653,.114,iron)
  g.wall(-1.099,4.069,1.099,4.662,.669,enamel,[.004,-.357,.996,-.011])
  if(g.level===0)return
  g.box(0,3.923,.14,1.672,.062,.178,tube)
  // The sliding iron gate is parked against the eastern boundary.
  g.box(-5.141,.053,.321,3.023,.129,.243,chrome)
  g.box(-5.141,1.757,.321,3.017,.089,.167,chrome)
  for(let j=0;j<10;j++){
    const x=-6.591+j*.298
    g.box(x,.171,.321,.074,1.678,.081,chrome)
    for(const side of [-1,1]){
      g.beam(x-.126,.926+side*.487,x+.416,.926-side*.487,.337+side*.052,.048,.031,iron)
    }
  }
  g.box(-3.794,.088,.317,.368,1.876,.341,iron)
  g.box(-3.794,1.81,.317,.39,.258,.346,blue)
  g.box(w,1.112,.392,.221,.473,.093,chrome)
  g.wall(w-.077,1.18,w+.077,1.531,.444,iron)
}

function porter(g,s){
  const {w,d}=s
  g.box(0,-.172,0,2*w,3.168,2*d,white)
  g.box(0,2.858,0,w*2+.437,.278,d*2+.484,blue)
  if(g.level<0)return
  g.wall(-w+.121,.99,w-.175,2.347,d+.018,glass)
  if(g.level<1)return
  g.box(0,.894,d+.095,w*2,.107,.361,stone)
  for(let j=-1;j<=1;j++)g.box(j*.716,.959,d+.057,.063,1.407,.055,chrome)
  g.box(0,2.067,d+.046,w*2,.044,.061,chrome)
  g.box(.676,2.585,d+.079,.879,.073,.087,tube)
}

function railing(g,s){
  const {w}=s
  const n=round(w*2/3.145)
  g.box(0,-.211,0,w*2,.962,.292,stone)
  g.box(0,.758,0,w*2,.103,.385,white)
  for(const h of [.934,1.863,2.012])g.box(0,h,0,w*2,.064,.078,iron)
  for(let j=0;j<=n;j++)g.box((j*2/n-1)*w,.729,0,.334,1.459,.389,white)
  if(g.level<1)return
  for(let i=0;i<n;i++)for(let j=1;j<=10;j++){
    const x=((i+j/11)*2/n-1)*w
    g.box(x,.788,0,.033,1.386,.043,iron)
  }
}

function terrace(batch,s,detail){
  const {w,d,eave,rise}=s
  const g=batch.facade(s)
  g.box(0,-.199,0,w*2,eave+.211,d*2,brick)
  const span=w+.443
  for(const side of [-1,1]){
    const v=side*(d+.436),low=eave-.436*rise/d
    const point=(u,t)=>[u,low+(rise+eave-low)*t,v*(1-t)]
    g.quad(warm,point(-span,0),point(span,0),point(span,1),point(-span,1),[0,0,span*.601,1])
    g.box(0,low-.145,v,2*span,.149,.101,shade)
    if(g.level>=0){
      g.floor(-span,0,span,v,low-.125,shade)
      g.box(0,.044,d*side,2*w,.424,.067,stone)
    }
    if(!detail)continue
    const n=round(span*2/.416)
    const near=detail(s.x,s.z).facade(s)
    for(let j=0;j<=n;j++){
      const u=(j*2/n-1)*span
      const a=point(u,0),b=point(u,1)
      a[1]+=.019
      b[1]+=.019
      near.rod(a,b,.024,warm,4,.024,false)
    }
  }
  for(const u of [-span,span]){
    const p=[u,eave+rise,0],a=[u,eave-.11,d+.434],b=[u,eave-.11,-d-.434]
    g.quad(brick,a,b,p,a)
  }
  g.rod([-span,eave+rise,0],[span,eave+rise,0],.097,shade,5)
  if(g.level<0)return
  for(const b of s.bays){
    const f=batch.facade(b),near=detail?.(b.x,b.z).facade(b)
    for(let i=0;i<s.levels;i++){
      if(i===0&&b.entrance){
        f.wall(-.856,-.056,.856,2.453,.029,iron)
        f.wall(-.701,.081,.701,2.149,.061,blue)
        f.wall(-.602,.912,.602,1.897,.078,glass)
        f.box(0,2.477,.219,1.983,.133,.682,stone)
        if(near){
          near.box(0,.079,.082,.083,2.138,.071,iron)
          near.box(.119,.754,.17,.036,.257,.063,chrome)
          near.box(0,2.421,.26,.294,.053,.076,tube)
        }
      }else windows(f,near,b.w,i*3.032,2.814,b.seed+i*5)
    }
    if(near&&b.entrance)pipe(near,-b.w+.174,s.eave-.251)
  }
}

function shed(g,s){
  const {w,d}=s
  for(const u of [-5.224,-.434,5.223]){
    g.box(u,-.114,-1.094,.074,2.496,.084,iron)
    g.rod([u,1.697,-1.081],[u,2.478,.219],.039,iron,4,.039,false)
  }
  g.box(0,2.362,-1.09,w*2,.063,.076,chrome)
  g.box(0,2.547,1.39,w*2,.066,.071,iron)
  g.quad(blue,[-w,2.406,-d],[w,2.406,-d],[w,2.623,d],[-w,2.623,d])
  if(g.level<1)return
  for(let j=-8;j<=8;j++){
    const u=j*.651
    g.rod([u,2.367,-d],[u,2.586,d],.028,chrome,4,.028,false)
  }
}

export function housing(batch,sites,detail){
  for(const s of sites){
    if(s.kind==='terrace')terrace(batch,s,detail)
    else if(s.kind==='entrance')entrance(batch.facade(s),s)
    else if(s.kind==='railing')railing(batch.facade(s),s)
    else if(s.kind==='shed')shed(batch.facade(s),s)
    else if(s.kind==='porter')porter(batch.facade(s),s)
    else if(s.kind==='bed'){
      const g=batch.facade(s)
      g.box(0,-.129,0,2*s.w,.493,s.d*2,stone)
      g.floor(.147-s.w,.112-s.d,s.w-.147,s.d-.112,.372,wood)
    }else if(batch.level>=0){
      const g=batch.facade(s)
      for(const u of [-.944,.944]){
        g.box(u,-.057,0,.14,.518,.541,iron)
        g.box(u,.399,-.227,.091,.424,.085,iron)
      }
      for(let j=0;j<4;j++)g.box(0,.404,.217-j*.142,2.492,.064,.122,wood)
      for(const y of [.563,.727])g.box(0,y,-.185,2.492,.119,.079,wood)
    }
  }
}
