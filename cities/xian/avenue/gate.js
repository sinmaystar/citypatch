import {P,paint} from '../zhonglou/material.js'
import {eachWall,frame,shell,tablet} from '../zhonglou/architecture.js'
import {bronze,dark,limestone,sand,smoke,rooms,ledge,shops} from './elevation.js'

const {round,max,sin,PI}=Math
const sky=paint(0x314962,.17,3,.81)
const tint=paint(0x243444,.13,3,.68)
const cool=paint(0x486074,.16,3,.74)
const pewter=paint(0x81939e,.23,0,.57)
const zinc=paint(0x4b5661,.16,0,.52)
const slate=paint(0x222c33,.12,0,.38)
const coal=paint(0x21201f,.14,1,.21)
const gold=paint(0xcfac78,.6,0,.54)
const steel=paint(0x393d43,.12,0,.53)
const cream=paint(0xe0dbc9,.21,1,.14)
const lamp=paint(0xffe49d,2.98,0,.42)
const light=paint(0xf4f2dd,2.36,0,.28)

// On the shared podium the glazed shafts begin just below the roof.
// A full-height tower on a separate footprint carries its own ground floor.
function tower(batch,site){
  const {id,base,h,floors}=site
  const west=id==='changan',black=id==='cinema'
  const glass=west?sky:black?tint:cool
  const panel=west?zinc:black?slate:pewter
  const lower=base??(black?29.65:5.6),crown=h-2.82
  shell(batch,site,panel,base??-2)
  eachWall(batch,site,(m,w,i)=>{
    if(w<1.4)return
    const edge=w/2-.08
    const n=max(1,round(w/1.71))
    const lane=i*47+round(site.f.x)
    const t=(crown-lower)/floors
    m.wall(-edge,lower,edge,crown,.135,glass,[lane,0,lane+n,floors],[.78,.78,1,1])
    m.wall(-edge,crown+.19,edge,h-.32,.217,slate)
    if(m.level<0)return
    if(!base){
      if(black)rearWall(m,lower,zinc)
      else{
        m.wall(-edge,-1,edge,lower-.23,.143,smoke,[lane,0,lane+n,1])
        ledge(m,lower-.51,1.02,panel)
      }
    }
    for(let j=0;j<floors;j++){
      const y=lower+j*t
      m.wall(-edge,y,edge,y+(west?.764:.51),.208,panel)
      if(m.level>0)m.wall(-edge,y+.056,edge,y+.146,.221,west?pewter:steel)
    }
    m.wall(-edge,h-.39,edge,h-.26,.329,west?light:lamp)
    m.box(0,crown-.17,.142,w+.084,.31,.474,panel)
    if(m.level===0)return
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(w-.17)
      const r=j%5===0?.096:.047
      m.wall(x-r,lower,x+r,crown,.286,black?steel:zinc)
      if(j%2===0)m.wall(x-.104,crown,x+.104,h-.34,.315,panel)
      if(base||black)continue
      m.wall(x-.063,-1,x+.063,lower-.24,.27,zinc)
    }
    if(!west||w<12)return
    const x=w*.336
    m.wall(x-.71,lower,x+.71,crown,.304,slate)
    for(const sign of [-1,1])m.box(x+sign*.708,lower,.291,.238,crown-lower,.285,pewter)
    m.wall(x-.62,h-2.37,x+.62,h-.78,.315,smoke)
  })
}

// The hipped corner roofs sit on a pale, perforated band of rooms.
// The room grids follow each survey edge, including the stepped returns.
function castle(batch,panes,site){
  const {h,fronts}=site
  shell(batch,site,cream)
  eachWall(batch,site,(m,w,i)=>{
    // A narrow fold in the east wall has two almost coincident edges.
    if(w<3.9||i===26||i===27)return
    const half=w/2,n=max(1,round(w/3.47))
    m.wall(-half,h-2.91,half,h-.67,.125,slate,[0,0,n,1])
    if(m.level<0)return
    if(fronts.has(i)){
      shops(m,panes,fronts.get(i),5.75,i)
      ledge(m,5.74,2.1,dark)
    }else m.wall(-half,-.35,half,5.11,.117,smoke,[i,0,i+n*2,1])
    const bottom=6.13
    const top=h-3.06
    const rows=9
    // Deep masonry jambs leave much smaller openings than on South Street.
    rooms(m,bottom,top,rows,3.47,smoke,.305)
    ledge(m,h-.69,1.43,dark)
    m.wall(-half,h-3.24,half,h-2.92,.298,steel)
    m.wall(-half,5.37,half,5.71,.143,sand)
    for(let j=0;j<=rows;j++){
      const y=bottom+j*(top-bottom)/rows
      m.wall(-half,y-.31,half,y+.07,.153,sand)
      if(m.level>=1)m.wall(-half,y,half,y+.134,.186,limestone)
    }
    if(m.level<1)return
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(w-.35)
      m.wall(x-.15,h-2.95,x+.15,h-.71,.272,cream)
    }
  })
  if(batch.level<0)return
  for(const [kind,x,z,,,rise] of site.roofs){
    if(kind!=='hip')continue
    const m=frame(batch,x,site.y,z)
    m.rod([0,h+rise,0],[0,h+rise+1.43,0],.327,slate,7,.13)
    m.rod([0,h+rise+1.43,0],[0,h+rise+2.12,0],.197,bronze,7,.044)
  }
}

function ribbons(m,head,h){
  const half=m.span*.5
  const n=max(4,round(m.span/(m.level>0?2.63:6.75)))
  for(let j=0;j<5;j++){
    const point=i=>{
      const u=i/n
      const lift=sin(u*PI)**2
      const y=head+4.13+(h-head-8)*j/4+lift*(2.01*sin(u*PI*3)+.69*j)
      return [2*half*u-half,y]
    }
    for(let i=0;i<n;i++){
      const [a,y]=point(i),[b,t]=point(i+1)
      m.quad(j%2?gold:lamp,[a,y,.214],[b,t,.214],[b,t+.175,.214],[a,y+.175,.214])
    }
  }
}

function rearWall(m,h,finish){
  if(m.span<6.5)return
  const half=m.span*.5,n=round(m.span/2.24)
  m.wall(-half,.34,half,4.87,.145,smoke,[0,0,n,1])
  for(const y of [h*.51,h-3.72]){
    m.wall(.71-half,y,half-.71,y+1.85,.173,tint,[4,2,4+n,3])
    m.wall(.52-half,y-.144,half-.52,y,.248,steel)
  }
  if(m.level<1)return
  for(let j=1;j<n;j+=2){
    const x=m.span*(j/n-.5)
    m.wall(x-.109,.34,x+.109,h-.51,.279,finish)
  }
}

function podium(batch,panes,site){
  const {id,h,base,fronts}=site
  const skp=id==='skp',wang=id==='wang',pearl=id==='pearl'
  const panel=skp?coal:wang?dark:pearl?sand:slate
  shell(batch,site,panel,base??-2)
  const head=5.56
  eachWall(batch,site,(m,w,i)=>{
    if(w<3.85||m.level<0)return
    const half=w/2
    if(!fronts.has(i)){
      if(base)return
      rearWall(m,h,panel)
      if(skp||wang)ledge(m,h-.51,.87,panel)
      return
    }
    shops(m,panes,fronts.get(i),head,i)
    ledge(m,head,1.72,wang||skp?bronze:steel)
    ledge(m,h-.64,.84,panel)
    if(skp)ribbons(m,head,h)
    else{
      const n=max(2,round(w/(wang?5.8:pearl?2.75:1.24)))
      m.wall(-half,head+.39,half,h-.72,.077,wang?sky:tint,[0,0,2*n,4])
      for(let j=0;j<=n;j++){
        const x=(w-.61)*(j/n-.5)
        const r=wang?.43:pearl?.154:.257
        m.wall(x-r,head+.39,x+r,h-.68,.312,panel)
        if(m.level>0)m.wall(x-r,head+.45,x-r+.098,h-.76,.361,wang?gold:pewter)
      }
      if(pearl||wang)for(let j=1;j<5;j++){
        const y=head+(h-head)*j/5
        m.wall(-half,y-.24,half,y+.27,.41,panel)
        m.wall(-half,y,half,y+.109,.463,wang?lamp:gold)
      }
    }
    if(pearl||w<32)return
    const x=skp?w*.283:0
    const y=h-(skp?7.6:6.7)
    const width=skp?16.47:20.63
    m.box(x,y,.56,width,5.22,.421,panel)
    tablet(m,id,x,y+.968,.804,width-1.32,3.31)
    if(!wang)return
    for(const s of [-1,1]){
      m.box(10.46*s,head,.45,.91,h-head,.76,bronze)
      m.wall(10.46*s-.087,head+.06,10.46*s+.087,h-.14,.87,lamp)
    }
  })
}

export function gateway(batch,panes,site){
  if(site.floors)tower(batch,site)
  else if(site.id==='castle')castle(batch,panes,site)
  else podium(batch,panes,site)
}
