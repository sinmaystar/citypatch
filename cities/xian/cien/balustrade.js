import {paint} from '../heritage/finishes.js'

const face=paint(0xb3a894,.58,3,.175)
const granite=paint(0xc7c1b2,.71,3,.187)
const wear=paint(0xe0d8c6,.823,3,.239)
const bevel=paint(0x9c9382,.418,3,.213)
const toe=paint(0x666658,.224,1,.061)
const lichen=paint(0x4a493b,.196,3,.073)

function pier(g,x,y,end){
  g.box(x,y-.106,0,.226,1.023,.221,face)
  g.box(x,y+.917,0,.246,.126,.247,granite)
  if(g.level<2)return
  g.box(x,y+.037,0,.273,.147,.274,bevel)
  g.box(x,y+.178,0,.261,.057,.258,granite)
  g.box(x,y+.901,0,.26,.049,.261,wear)
  g.box(x,y+1.032,0,.265,.047,.264,wear)
  // Short turned lotus buds mark the ends and elbows of each bridge.
  if(end){
    const at=h=>[x,y+h,0]
    g.rod(at(1.069),at(1.124),.106,bevel,8,.084,false)
    g.rod(at(1.121),at(1.202),.072,granite,8,.107,false)
    g.rod(at(1.202),at(1.327),.107,wear,8,.012,false)
  }
  for(const s of [-1,1]){
    const z=s*.112
    g.wall(x-.069,y+.268,x+.069,y+.86,z,bevel)
    g.wall(x-.055,y+.287,x+.055,y+.845,s*.114,face)
  }
}

function relief(g,x,y,u,b){
  const width=u-x
  const at=(a,h,z)=>[x+width*a,y+(b-y)*a+h,z]
  for(const sign of [-1,1]){
    const stone=(a,t,lo,hi,z,p)=>{
      const v=sign*z
      g.quad(p,at(a,lo,v),at(t,lo,v),at(t,hi,v),at(a,hi,v))
    }
    stone(.093,.907,.265,.598,.057,bevel)
    for(let i=0;i<3;i++){
      const l=.104+i*.268,r=l+.252
      stone(l,r,.28,.578,.061,face)
      stone(l,r,.28,.293,.064,wear)
      stone(l+.013,r-.013,.548,.557,.064,bevel)
      stone(l+.019,l+.027,.308,.551,.064,granite)
    }
  }
  const v=(x+u)/2,h=(y+b)/2
  g.box(v,h+.656,0,.097,.154,.113,granite)
  g.box(v,h+.785,0,.153,.04,.145,wear)
}

export function balustrade(batch,site){
  const {w,left:l,right:r,bays,last}=site,g=batch.facade(site)
  const length=2*w,dx=length/bays,dy=(r-l)/bays
  function band(d,h,depth,p){
    g.beam(-w,l+d,w,r+d,0,h,depth,p,[0,0,length*.42,h*.62])
  }
  band(-.473,.517,.234,toe)
  if(g.level<0){
    band(.031,.787,.138,granite)
    return
  }
  band(.012,.181,.257,bevel)
  band(.179,.048,.277,wear)
  band(.214,.42,.109,granite)
  band(.619,.052,.146,face)
  band(.801,.116,.156,granite)
  if(!g.level)return
  band(-.262,.048,.246,lichen)
  band(.888,.022,.168,wear)
  for(let i=0;i<bays;i++){
    const x=-w+dx*i,y=l+dy*i
    pier(g,x,y,i===0)
    if(g.level===2)relief(g,x,y,x+dx,y+dy)
  }
  if(last)pier(g,w,r,true)
}
