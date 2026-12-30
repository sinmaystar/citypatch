import {paint,lightKind} from './finishes.js'
import {stoneCap} from './layout.js'

const stone=paint(0xdad7cd,1.26,3,.16,5)
const edge=paint(0xaba699,.82,3,.24,5)
const chamfer=paint(0xf1eddc,1.16,3,.15,5)
const brass=paint(0x6e522f,.76,3,.36)
const boss=paint(0x998154,1.05,3,.34)
const lamp=paint(0xe0e3db,2.86,0,.086,lightKind.strip)

function pier(g,x,y,z){
 g.box(x,y-.018,z,.208,.826,.21,stone)
 g.box(x,y+.808,z,.236,stoneCap-.808,.238,stone)
 if(g.level<2)return
 g.box(x,y+.748,z,.237,.064,.24,edge)
 g.box(x,y+.792,z,.245,.032,.245,brass)
 g.box(x,y+stoneCap-.041,z,.243,.04,.243,chamfer)
 for(const sign of [-1,1]){
  const v=z+sign*.121
  for(const side of [-1,1]){
   const u=x+.067*side
   g.wall(u-.01,y+.095,u+.01,y+.705,z+sign*.106,edge)
  }
  g.wall(x-.057,y+.891,x+.057,y+.996,v,brass)
  g.rod([x,y+.987,v],[x,y+.987,v+sign*.017],.076,brass,8,.063)
  g.rod([x,y+.977,v+.017*sign],[x,y+.977,v+.024*sign],.046,boss,8,.04,false)
 }
}

function carvedPanel(g,x,y,v,dx,dy){
 const at=(t,h,z)=>[x+dx*t,y+dy*t+h,v+z]
 const line=(a,b,h,k,z,mat)=>g.quad(mat,at(a,h,z),at(b,h,z),at(b,k,z),at(a,k,z))
 line(.083,.917,.043,.345,.087,edge)
 for(let i=0;i<3;i++){
  const a=.094+i*.275,b=a+.263
  line(a,b,.058,.321,.09,stone)
  line(a+.013,b-.013,.079,.101,.091,chamfer)
  line(a+.013,b-.013,.284,.308,.091,edge)
  line(a+.011,a+.033,.105,.283,.091,edge)
  line(b-.033,b-.011,.105,.283,.091,chamfer)
 }
 for(const f of [-1,1]){
  const a=.5+.073*f,b=.5+.025*f
  g.quad(edge,at(a,.438,.047),at(b,.498,.047),at(b,.52,.047),at(a,.58,.047))
 }
 g.box(x+dx/2,y+dy/2+.414,v,.118,.182,.115,stone)
}

export function stoneRailing(g,{start,end,v,low,high,height,bays,piers}){
 if(g.level<0){
  g.quad(stone,[start,low,v],[end,high,v],[end,high+height,v],[start,low+height,v])
  return
 }
 g.beam(start,low-.04,end,high-.04,v,.443,.17,stone)
 g.beam(start,low+.396,end,high+.396,v,.055,.212,chamfer)
 g.beam(start,low+.569,end,high+.569,v,height-.569,.212,stone)
 if(!g.level)return
 const dx=(end-start)/bays,dy=(high-low)/bays
 for(const {u,y} of piers)pier(g,u,y,v)
 for(let i=0;i<bays;i++){
  const x=start+dx*i,y=low+dy*i
  const gap=.118/Math.abs(dx)
  g.beam(x+dx*gap,y+dy*gap+.368,x+dx*(1-gap),y+dy*(1-gap)+.368,v+.092,.027,.019,lamp)
  if(g.level===2)carvedPanel(g,x,y,v,dx,dy)
 }
}
