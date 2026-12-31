import {gateway} from './gate.js'
import {plantDeck} from './plant.js'
import {P,paint} from '../zhonglou/material.js'
import {drumRoof,eachWall,frame,plantRoom,shell,tablet,turn} from '../zhonglou/architecture.js'
import {limestone,sand,dark,bronze,wash,grey,smoke,blue,rooms,service,ledge,shops,glassBay} from './elevation.js'

const {PI,max,round}=Math
const tile=paint(0xe1dcd0,.207,1,.12)
const oak=paint(0x5a3327,.219,0,.17,4)
const ash=paint(0x7d7368,.18,1)
const russet=paint(0x8d4d3a,.198,1)
const darkGlass=paint(0x30302e,.109,3,.86)
const greenGlass=paint(0x273431,.141,2,.76)
const greyGlass=paint(0x434545,.152,3,.52)
const steel=paint(0x767b7c,.162,0,.79)
const brassLine=paint(0xd3ad6b,1.11,0,.826)
const trim=paint(0xf5bf78,1.657,0,.52,2)

// The narrow corner pavilion sits on the street wing of the hotel.
// The middle course is visible from the Bell Tower above the shop row.
function pavilion(m,x,z,w,h,rise){
  const small=w*.671
  m.box(x,h,z,w,3.63,w,limestone)
  m.box(x,h+3.5,z,small,4.56,small,oak)
  for(let i=0;i<4;i++){
    const f=turn(m,x,z,i*PI/2)
    f.wall(-w*.423,h+.29,w*.423,h+3.41,w*.5+.043,darkGlass,[0,0,5,1])
    f.wall(-small*.491,h+5.19,small*.491,h+7.31,small*.5+.039,smoke,[0,3,4,4])
    if(m.level<0)continue
    for(let j=-2;j<=2;j++){
      f.box(w*j*.19,h+.13,w*.5,.32,3.25,.53,wash)
      f.box(small*j*.211,h+5,small*.5,.23,2.48,.32,oak)
    }
  }
  drumRoof(m,{x,z,w,d:w,base:h+3.42,rise:2.04,eave:1.45})
  drumRoof(m,{x,z,w:small,d:small,base:h+7.41,rise:3.45,eave:1.631})
  if(m.level<0)return
  m.rod([x,h+rise-.74,z],[x,h+rise+.81,z],.183,bronze,7,.087)
  m.rod([x,h+rise+.74,z],[x,h+rise+1.03,z],.182,P.brass,7,.073)
  m.rod([x,h+rise+.96,z],[x,h+rise+2.06,z],.059,dark,5,.024)
}

function rooftops(batch,site){
  plantDeck(batch,site)
  for(const [kind,x,z,w,d,rise] of site.roofs??[]){
    const m=frame(batch,x,site.y,z)
    if(kind==='hip')drumRoof(m,{w,d,rise,base:site.h,eave:.91})
    else if(kind==='pavilion')pavilion(m,0,0,w,site.h,rise)
    else plantRoom(m,{w,d,rise,base:site.h})
  }
}

// A glass corner framed by two pairs of piers. Pale stone returns
// directly into the dark glass rather than wrapping the entire store.
function store(m,h,head,i){
  const half=m.span/2
  const bays=max(1,round(m.span/11.21)),w=m.span/bays
  const corner=i===18||i===17
  for(let j=0;j<bays;j++){
    const x=(j+.5)*w-half
    const f=turn(m,x,0)
    f.span=w
    const tall=corner&&j<2
    const l=x-w/2
    if(tall){
      m.wall(l+.508,head+.49,l+w-.49,h-.94,.225,darkGlass,[j*5,0,j*5+5,5],[.83,.83,.71,.71])
      for(let k=1;k<5;k++){
        const y=head+.27+k*(h-head-1.17)/5
        m.wall(l+.502,y,l+w-.29,y+.315,.279,P.steel)
      }
      if(m.level>0)for(let k=1;k<5;k++){
        const u=l+k*w/5
        m.wall(u-.049,head+.49,u+.049,h-.94,.28,bronze)
      }
    }else glassBay(f,head+.36,h-.92,6,5,smoke,11*j+3*i)
    m.box(l+.19,head,.37,.98,h-head-.14,.811,wash)
    if(m.level>=1){
      m.wall(l-.108,head+.73,l-.048,h-.57,.788,bronze)
      m.wall(l+.341,head+.73,l+.403,h-.57,.788,bronze)
      m.box(l+.19,h-.98,.516,1.314,.447,1.14,sand)
    }
  }
  m.box(half-.38,head,.31,.823,h-head,.78,limestone)
  ledge(m,h-.87,1.438,sand)
  if(i!==18)return
  m.box(0,12.78,.597,30.16,7.51,.611,dark)
  m.wall(-14.76,13.09,-9.42,19.98,.943,P.silk)
  m.wall(9.42,13.09,14.76,19.98,.943,P.ring)
  tablet(m,'baihuo',0,15.12,.947,17.14,2.39)
  for(const dir of [-1,1])m.wall(dir*14.981,13.02,dir*14.84,20.03,.937,brassLine)
}

function exchange(m,h,head,i){
  const n=max(2,round(m.span/3.75))
  glassBay(m,head+.42,h-.49,n*3,5,smoke)
  for(let j=0;j<=n;j++){
    const x=(j/n-.5)*(m.span-.796)
    m.box(x,head,.26,.817,h-head,.651,tile)
    if(m.level>0)m.box(x,head+.61,.594,.416,h-head-1.28,.248,wash)
  }
  ledge(m,h-.36,1.416,limestone)
  if(i===9){
    m.box(0,h-5.14,.68,m.span-.78,4.31,.354,oak)
    tablet(m,'goods',0,h-4.41,.883,m.span-2,2.79)
  }
}

function galleries(m,h,head,i,id){
  const reduced=id==='house'||id==='silk'
  const half=m.span/2,n=max(2,round(m.span/5.1))
  const rows=id==='house'?1:id==='silk'?2:4
  const dy=(h-head)/rows
  for(let j=0;j<rows;j++){
    const y=head+j*dy
    m.wall(-half,y+.361,half,y+dy-.42,.064,greyGlass,[i,j,i+n*4,j+1],[.93,.93,.57,.57])
    if(m.level>=0){
      m.box(0,y+.02,.225,m.span+.09,.52,.75,reduced?oak:ash)
      if(j>0)m.wall(-half,y+.117,half,y+.21,.627,reduced?trim:bronze)
    }
    if(m.level<1)continue
    m.wall(-half,y+dy-1,half,y+dy-.919,.145,dark)
    for(let j=0;j<n;j++){
      const x=(j+.5)*m.span/n-half
      m.wall(x-.051,y+.47,x+.051,y+dy-.39,.14,dark)
    }
  }
  for(let j=0;j<=n;j++){
    const x=(m.span-.54)*(j/n-.5)
    m.box(x,head,.244,.534,h-head-.406,.697,reduced?oak:limestone)
    if(m.level>=1)m.box(x,h-.92,.36,.917,.448,.828,bronze)
  }
  ledge(m,h-.49,1.23,dark)
  if(id==='fukang'&&i===8){
    m.box(0,14.34,.791,18.64,4.21,.82,oak)
    tablet(m,'fukang',0,15.07,1.23,17.3,2.68)
  }
}

function classic(m,h,head,i,id){
  const half=m.span/2
  const entrance=id==='bank'&&i===21
  const n=entrance?8:max(2,round(m.span/5.49))
  rooms(m,head+.4,h-1.32,4,m.span/n,blue)
  for(let j=0;j<=n;j++){
    const x=(j/n-.5)*(m.span-.78)
    m.box(x,head,.19,.817,h-head-.46,.66,wash)
    if(m.level<1)continue
    m.box(x,h-2.35,.37,1.19,.28,.851,sand)
    m.box(x,head+.51,.369,1.13,.79,.793,grey)
    if(m.level===2)for(const side of [-1,1])m.wall(x+side*.22-.031,head+1.27,x+side*.22+.031,h-2.31,.528,sand)
  }
  m.wall(-half,h-2,half,h-.54,.552,limestone)
  ledge(m,h-.61,1.34,sand)
  if(!entrance)return
  const w=m.span*.436
  m.box(0,head+.42,.389,w,1.19,.875,limestone)
  for(let j=-2;j<=2;j++)m.box(j*w*.225,head+.47,.418,.7,h-head-1.38,1.01,wash)
  m.box(0,h-2.56,.716,w+.31,2.76,.862,sand)
  tablet(m,'icbc',0,h-2.138,1.17,w-.53,1.93,0x6c251c,1.98)
}

function modern(m,h,head,i,id){
  const w=m.span,half=w/2
  const luxe=id==='zhongda'
  const n=max(2,round(w/6.399))
  glassBay(m,head+.31,h-.86,n*4,luxe?4:5,luxe?greenGlass:blue,14*i)
  for(let j=0;j<=n;j++){
    const x=(w-.633)*(j/n-.5)
    m.box(x,head,.24,.66,h-head-.39,.67,luxe?bronze:steel)
    if(m.level>0)m.wall(x-.044,head+.517,x+.044,h-.956,.602,luxe?trim:P.fixture)
  }
  ledge(m,h-.77,1.12,luxe?dark:steel)
  if(luxe){
    if(m.level>=1)for(let j=-n*4;j<=n*4;j++){
      const x=(w-.6)*j/(8*n)
      m.wall(x-.123,head+.39,x+.123,h-.88,.387,dark)
      m.wall(x-.092,head+.39,x-.043,h-.88,.408,bronze)
    }
    const pad=w*.071
    for(const k of [-1,1]){
      const x=k*half*.637
      m.box(x,head+.43,.564,w*.29,h-head-1.3,.361,dark)
      m.wall(x-pad*1.86,head+.81,x+pad*1.86,h-1.26,.781,k===1?P.bottle:P.silk)
    }
    m.box(0,h-5.23,.669,w*.32,3.84,.298,dark)
    tablet(m,'zhongda',0,h-4.54,.846,w*.3,2.28)
  }
}

function hotel(m,h,head,i,id){
  const resort=id==='orange'||id==='boshu'
  const n=max(2,round(m.span/7.64))
  rooms(m,head+.61,h-1.05,5,m.span/(n*2))
  ledge(m,h-.672,1.09,resort?dark:ash)
  for(let j=0;j<=n;j++){
    const x=(m.span-.611)*(j/n-.5)
    m.box(x,head,.172,.593,h-head-.729,.49,wash)
    if(m.level>=1)m.wall(x-.209,head+.42,x-.137,h-1.29,.446,resort?bronze:sand)
  }
  if(!resort||i!==1&&i!==4)return
  for(let j=1;j<5;j++){
    const y=head+.42+j*(h-head-1.66)/5
    m.wall(-m.span/2,y,m.span/2,y+.103,.438,trim)
  }
}

const architecture={
  annex:[grey],exchange:[tile,exchange],express:[limestone,hotel],arcade:[sand,galleries],
  bank:[limestone,classic],store:[sand,store],fukang:[tile,galleries],securities:[grey,modern],
  ccb:[tile,classic],house:[russet,galleries],silk:[tile,galleries],zhongda:[dark,modern],
  orange:[limestone,hotel],boshu:[tile,hotel]
}

export function block(batch,panes,site){
  const {id,h,fronts}=site
  rooftops(batch,site)
  if(site.outside)return gateway(batch,panes,site)
  const [stone,upper]=architecture[id]
  shell(batch,site,stone)
  if(batch.level<0)return
  const head=id==='annex'?3.29:id==='house'||id==='silk'?3.968:4.73
  eachWall(batch,site,(m,w,i)=>{
    if(!fronts.has(i))return service(m,h,id==='exchange'&&i===19)
    if(site.reverse){
      m=turn(m,0,0,PI)
      m.span=w
    }
    shops(m,panes,fronts.get(i),head,i)
    ledge(m,head,1.53,id==='annex'||id==='silk'?dark:ash)
    upper?.(m,h,head,i,id)
  })
}
