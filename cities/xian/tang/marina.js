import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {turned,spill} from './carpentry.js'

const {sin,PI,max,round}=Math
const sides=[-1,1]
const zinc=paint(0x635d52,.16,0,.731)
const steel=paint(0xbab3a9,.19,0,.789)
const deck=paint(0x9f7d5e,.077,0,.191,26)
const rubber=paint(0x25221c,.04,0,.136)
const rope=paint(0x957a55,.114)
const gel=paint(0xe7dfcc,.249,0,.489)
const colors=[0x406870,0x9b4834,0x977038].map(rgb=>paint(rgb,.216,0,.353))

function rail(g,l,r,v){
  const count=max(1,round((r-l)/2.217))
  const step=(r-l)/count
  const n=g.level===2?6:4
  g.rod([l,.988,v],[r,.988,v],.069,P.chestnut,n,.069,false)
  for(let i=0;i<=count;i++){
    const x=l+step*i
    g.rod([x,-.241,v],[x,1.05,v],.095,zinc,n,.069,false)
    if(g.level!==2)continue
    g.rod([x,.913,v],[x,1.048,v],.104,steel,n,.097,false)
    g.rod([x,.014,v],[x,.129,v],.142,zinc,n,.103,false)
    if(i===count)continue
    for(const top of [.493,.693]){
      const chain=t=>[x+step*t,top-.121*sin(t*PI),v]
      for(let m=0;m<4;m++)g.rod(chain(m*.25),chain((m+1)*.25),.025,rope,3,.025,false)
    }
  }
}

export function landing(batch,p){
  const {level}=batch
  const g=batch.facade(p)
  const w=p.w*.5,d=p.d*.5
  g.floor(-w,-d,w,d,0,deck,[0,0,2*w,2*d])
  for(let j=0;j<4;j++){
    const edge=batch.facade(p,j)
    const a=j%2?d:w,v=j%2?w:d
    edge.wall(-a,-.671,a,0,v,P.umber,[0,0,a,3])
    if(level<0)continue
    edge.wall(-a,-.194,a,0,v+.037,P.chestnut,[0,0,a,.2])
    edge.wall(-a,-.591,a,-.352,v+.083,rubber)
    const n=round(a*.526)
    for(let i=0;i<n;i++){
      const x=a*(2*i/n-1)
      edge.rod([x,-7.91,v-.261],[x,-.15,v-.261],.272,P.umber,6,.281,false)
      if(level>0&&(j!==2||Math.abs(x)>1.821))edge.box(x,-.639,v-.103,.227,.646,.477,zinc)
    }
  }
  if(level<0)return
  for(const [i,l,r,v] of p.rows)rail(batch.facade(p,i),l,r,v)
  for(const s of sides){
    for(const a of sides){
      const x=(w-.586)*s,z=(d-.543)*a
      g.rod([x,-.271,z],[x,1.237,z],.137,zinc,7,.126,false)
      turned(g,x,1.21,z,[[0,.17],[.071,.158],[.129,.203],[.197,.174]],steel,7)
      g.rod([x,1.407,z],[x,1.891,z],.176,P.pearl,7,.176,false)
      turned(g,x,1.863,z,[[0,.196],[.064,.221],[.174,.119],[.194,.001]],zinc,7)
      if(level>0)spill(g,x,z,7.39,.798)
    }
  }
}

export function pedalo(batch,p){
  const g=batch.facade(p),s=p.scale
  const tint=colors[p.color]
  const at=(t,x,h)=>[x*(1-.31*t**4)*s,(h+.151*t**4)*s,t*s*2.016]
  const n=batch.level>0?8:5
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1
    for(const side of sides){
      g.quad(gel,at(a,side*.831,-.353),at(b,side*.831,-.353),
        at(b,side*1.116,.319),at(a,side*1.116,.319))
      g.quad(tint,at(a,side*1.116,.319),at(b,side*1.116,.319),
        at(b,side*1.192,.58),at(a,side*1.192,.58))
    }
    g.quad(gel,at(a,-1.192,.58),at(b,-1.192,.58),at(b,1.192,.58),at(a,1.192,.58))
  }
  for(const a of sides){
    g.quad(gel,at(a,-.831,-.353),at(a,.831,-.353),at(a,1.192,.58),at(a,-1.192,.58))
    if(g.level<0)continue
    g.box(0,.567*s,a*.627*s,1.8*s,.142,.563*s,tint)
    g.box(0,.697*s,(a*.627-.231)*s,1.8*s,.382*s,.12,tint)
    for(const side of sides)g.rod(at(side*.57,a*.94,.56),at(side*.576,a*.89,1.849),.039,zinc,4,.038,false)
    if(g.level>0){
      g.rod(at(.131,.819*a,.812),at(.719,.857*a,.714),.043,steel,4,.046,false)
      g.rod(at(.131,.819*a,.589),at(.131,.819*a,.812),.039,steel,4,.043,false)
      g.rod(at(.719,.857*a,.6),at(.719,.857*a,.714),.039,steel,4,.044,false)
    }
  }
  if(g.level<0)return
  for(let i=0;i<8;i++){
    const pt=(u,v)=>[u*1.042*s,(1.971-u*u*.183)*s,v*1.359*s]
    const a=.25*i-1,b=a+.25
    g.quad(i%2?tint:gel,pt(a,-1),pt(b,-1),pt(b,1),pt(a,1))
    if(g.level>0)for(const v of sides)g.rod(pt(a,v),pt(b,v),.044,zinc,4,.043,false)
  }
  if(g.level<1)return
  const line=u=>[.551*s,.79*s+.106*u+.094*sin(PI*u*1.5),-2.011*s-u*.49*s]
  for(let i=0;i<4;i++)g.rod(line(i/4),line((i+1)/4),.022,rope,3,.023,false)
}
