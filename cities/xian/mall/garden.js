import {random} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {frame} from '../zhonglou/architecture.js'
import {M,room} from './material.js'

const {sin,cos,floor,PI}=Math
// The unlit plants use the lamp strength byte to mark the bamboo nodes
// and the lobes and veins on the broader leaves below.
const stems=[0x83916d,0x465d4b,0x586d5c,0x748066].map(c=>paint(c,1,20,0,1))
const fans=[0x788f5f,0x608959,0x4e774d,0x96a770,0x789466].map(c=>room(c,0,20))
const stones=[0x333a3a,0x534f53,0x79746c,0x5e5347].map(c=>room(c,.07,8))
const mulch=room(0x29211b,0,8)
const screen=room(0x634837,0,8)
const leaves=[
 [0x275740,0x173f2e,0x517555],[0x871b4b,0xc52f6d,0x6e2c4c],
 [0x3b5942,0x60704a,0x587467],[0x175736,0x457335,0x204d30],
 [0x4b5926,0x565928,0x6a4429],[0x284938,0x314e40,0x466448],
 [0xe5a333,0xedc356,0xf7b34d]
].map((row,i)=>row.map(c=>paint(c,i===4?1:i===2?2:0,21,.087,1)))

function bamboo(m,p,noise,pick){
 const {x,h,z,w,d}=p
 const broad=w>d
 const count=broad?205:61
 const slats=frame(m.batch,x,h,z,broad?0:PI/2)
 const span=(broad?w:d)-.48
 const depth=broad?0:x<50?-.56:.56
 for(let u=-span/2;u<span/2;u+=.131){
  slats.wall(u,0,u+.124,.88+noise()*.073,depth,screen,undefined,[.25,.25,.81,.81])
 }
 for(const v of [.17,.72])slats.beam(-span*.5,v,span*.5,v,depth,.035,.057,M.edge)

 for(let j=0;j<count;j++){
  const u=x+(noise()-.5)*(w-.55),v=z+(noise()-.5)*(d-.57)
  const dx=noise()*.58-.29,dz=noise()*.61-.305
  const size=broad?3.816+noise()*2.14:2.14+noise()*1.22
  const top=h-.02
  m.rod([u,top,v],[u+dx,top+size,v+dz],.011+noise()*.012,pick(stems),3,.0067,false)
  for(let k=0;k<7;k++){
   const t=.36+.093*k+.083*noise(),theta=t*31.19+noise()*1.91
   const r=(.241+.316*noise())*(broad?1.117:.913)
   const ax=u+t*dx,az=v+t*dz,ay=top+size*t
   const reach=r*(1.363-t)
   const bx=ax+reach*sin(theta),bz=az-reach*cos(theta),by=ay+r*(1.+t*.75)
   const du=r*cos(theta),dv=r*sin(theta)
   const shade=.357+t*.555
   m.quad(pick(fans),[ax-du,ay,az-dv],[ax+du,ay,az+dv],
    [bx+du,by,bz+dv],[bx-du,by,bz-dv],undefined,[shade*.68,shade*.68,shade,.997])
  }
 }
}

function rosette(m,x,y,z,kind,size,noise,pick){
 const width=kind===1?.087:kind===4?.112:.175
 const n=kind===6?8:12
 for(let i=0;i<n;i++){
  const t=i/n,angle=i*2.4+x*3.7+noise()*.264
  const dx=size*cos(angle),dz=size*sin(angle)
  const spread=(.22+.637*t)*(.795+.349*noise())
  const rise=(.981-.873*t)*(.788+noise()*.353)
  const tint=pick(leaves[kind])
  const point=(fraction,side)=>{
   const along=fraction*spread
   const curl=sin(PI*fraction)
   const across=side*width*curl
   const arch=curl*(.138+.273*t-.062*side*side)
   return [x+dx*along+dz*across,y+size*(fraction*rise+arch),z+dz*along-dx*across]
  }
  const foot=[x,y,z],tip=point(1,0),a=point(.395,0),b=point(.708,0)
  for(const s of [-1,1]){
   const u=.5+s*.5,l=point(.395,s),r=point(.708,s)
   m.quad(tint,foot,l,a,foot,[.5,0,u,.395,.5,.395,.5,0],[.21,.62,.68,.21])
   m.quad(tint,a,l,r,b,[.5,.395,u,.395,u,.708,.5,.708],[.68,.62,.89,.94])
   m.quad(tint,b,r,tip,b,[.5,.708,u,.708,.5,1,.5,.708],[.94,.89,1,.94])
  }
 }
}

function bed(m,p,noise){
 const {x,z,w,d,h,y}=p
 const a=x-w/2,b=x+w/2
 const pick=list=>list[floor(noise()*list.length)]
 m.floor(a-.42,z-d/2-.38,b+.42,z+d/2+.38,y+.009,M.contact)
 m.box(x,y,z,w,.79,d,stones[0])
 m.box(x,y+.13,z,w+.035,.068,d+.035,M.brass)
 m.box(x,h-.11,z,w+.018,.11,d+.018,M.steel)
 m.floor(a+.14,z-d/2+.14,b-.14,z+d/2-.14,h+.013,mulch)
 bamboo(m,p,noise,pick)
 const broad=p.kind==='grove'
 const rows=broad?3:7,cols=broad?17:3
 for(let row=0;row<rows;row++)for(let j=0;j<cols;j++){
  const u=a+w*(j+.33+.34*noise())/cols
  const v=z+d*((row+.34+.32*noise())/rows-.5)
  const kind=(!broad&&j===0)?[2,0,1,4,3,0,5][row]:(j*5+row*13)%6
  rosette(m,u,h,v,kind,.837+noise()*.487,noise,pick)
  if((j+row)%4===0){
   rosette(m,u-.24,h,v+.156,6,.363+noise()*.352,noise,pick)
   m.box(u,h+.167,v,.12,.043,.08,row%2?M.rose:M.cool)
  }
  const r=.085+noise()*.19
  m.rod([u,h,v],[u+.058,h+r,v],r*1.28,pick(stones),5,.082)
 }
}

function pond(m,stream,p,site){
 const {x,z,w,d,h,y}=p
 const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
 m.floor(a-.33,c-.33,b+.33,e+.33,y+.007,M.contact)
 m.box(x,y,z,w,h-y-.136,d,M.edge)
 m.floor(a,c,b,e,h-.125,M.pool)
 for(const s of [-1,1]){
  const arm=z+s*(d/2-.1)
  m.box(x,h-.17,arm,w,.17,.32,M.column)
  m.box(x,h-.246,arm+s*.16,w,.071,.051,M.cove)
  m.box(x+s*(w/2-.088),h-.17,z,.18,.17,d,M.column)
  m.box(x,h-.123,arm-s*.186,w-.71,.023,.021,M.cool)
 }
 const top=site.floors[8].y
 const line=z-1.5
 m.box(49,top-.98,line,22,.98,2.21,M.ivory)
 for(let u=39;u<60;u+=1.75)m.floor(u-.008,line-1.09,u+.008,line+1.09,top-.983,M.steel)
 for(const s of [-1,1]){
  m.box(49,top-.72,line+s*1.12,22,.46,.113,M.column)
  m.box(49,top-.364,line+s*1.19,22,.067,.04,M.cove)
  m.box(50,top-1.09,line+s*.21,16.54,.138,.104,M.dark)
  m.box(50,top-1.093,line+s*.29,16.54,.047,.057,M.rose)
  for(let i=0;i<103;i++){
   const x=41.93+i*.158
   m.floor(x-.021,line+s*.29-.023,x+.021,line+s*.29+.023,top-1.098,M.white)
  }
 }
 m.box(50,top-1.031,line,16.37,.056,.367,M.rose)
 for(let i=0;i<103;i++){
  const x=41.93+i*.158
  m.wall(x-.021,top-1.086,x+.021,top-1.04,line+.324,M.white)
 }
 for(const s of [-1,1]){
  stream.wall(x-8.15,h-.1,x+8.15,top-1.023,line+.106*s,M.water)
  for(let i=0;i<2;i++){
   const dz=(.46+.53*i)*s
   stream.quad(M.mist,[x-8.35,h-.124,line+dz],[x+8.35,h-.124,line+dz],
    [x+8.15,h+1.11-i*.43,line+.127*s],[x-8.15,h+1.11-i*.43,line+.127*s])
  }
 }
}

export function garden(batch,clear,site){
 const m=frame(batch,0,0,0),water=frame(clear,0,0,0)
 pond(m,water,site.plant.find(p=>p.kind==='pool'),site)
 const first=batch.used
 const sample=random(572281)
 for(const p of site.plant){
  if(p.kind==='grove'||p.kind==='garden')bed(m,p,sample)
 }
 return first
}
