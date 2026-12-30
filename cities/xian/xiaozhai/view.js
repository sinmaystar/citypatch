import {CityKit} from '../../../src/models/structures/kit.js'
import {Masonry} from '../heritage/mesh.js'
import {material} from '../nanshaomen/finish.js'
import {envelope} from './bays.js'
import {crescent} from './crescent.js'
import {signage} from './display.js'
import {granite,luminous} from '../render/finishes.js'

const {abs,ceil,hypot}=Math
const pale=0xd4d1c5,stone=0xa6a19a,belly=0x737570,rail=0x484a46
const up=([x,z,h],d=0)=>[x,h+d,z]
const level=([x,z],y)=>[x,y,z]

function upwards(quad){
  const [a,b,c,d]=quad
  const normal=(b[1]-a[1])*(d[0]-a[0])-(b[0]-a[0])*(d[1]-a[1])
  return normal>0?quad:[d,c,b,a]
}

function floor(k,{quad},y){
  const [a,b,c,d]=upwards(quad)
  k.face(stone,level(a,y),level(b,y),level(c,y),level(d,y))
  k.face(belly,level(a,y-.465),level(d,y-.465),level(c,y-.465),level(b,y-.465))
}

function stair({bed,metal},quad,detail){
  const [a,b,c,d]=upwards(quad)
  const y=(a[2]+b[2])/2
  const low=up(a,-.293),end=up(b,-.293),right=up(c,-.293),left=up(d,-.293)
  bed.face(belly,low,left,right,end)
  if(!detail||abs(a[2]-b[2])<.001){
    bed.face(stone,up(a),up(b),up(c),up(d))
    return
  }
  bed.face(0xbab5a9,level(a,y),level(b,y),level(c,y),level(d,y))
  bed.face(0x807d75,up(a),up(d),level(d,y),level(a,y))
  bed.face(0x807d75,level(b,y),level(c,y),up(c),up(b))
  for(const [p,q] of [[a,b],[c,d]]){
    bed.face(0x928f84,up(p,-.293),up(q,-.293),level(q,y),level(p,y))
  }
  const toe=(p,q,t)=>[p[0]+(q[0]-p[0])*t,y+.006,p[1]+(q[1]-p[1])*t]
  const t=a[2]<b[2]?.092:.824
  metal.face(0x5e5c55,toe(a,b,t),toe(a,b,t+.086),toe(d,c,t+.086),toe(d,c,t))
}

function parapet({bed,metal,bulbs},[a,b],i,height,lod){
  const length=hypot(a[0]-b[0],a[1]-b[1])
  const ux=(b[0]-a[0])/length,uz=(b[1]-a[1])/length
  const p=(t,h,n=0)=>[a[0]+ux*t-uz*n,a[2]+(b[2]-a[2])*t/length+h,a[1]+uz*t+ux*n]
  const foot=a[2]===height&&b[2]===height?-.465:-.293
  const band=(kit,dye,x,y,n=0)=>kit.face(dye,p(0,x,n),p(length,x,n),p(length,y,n),p(0,y,n))
  band(bed,pale,foot,.088)
  if(lod<0)return
  band(metal,rail,.219,.257)
  band(metal,rail,.841,.878)
  if(lod<2)band(metal,rail,1.117,1.199)
  else metal.rod(0x464440,p(0,1.152),p(length,1.152),.048,.048,6)
  for(const n of [-.063,.063]){
    band(metal,0xcac8be,-.076,.102,n)
    if(lod>0)band(bulbs,0xffdfa8,-.098,-.076,n)
  }
  metal.face(0xbdbdb6,p(0,.102,-.063),p(0,.102,.063),p(length,.102,.063),p(length,.102,-.063))
  const count=ceil(length/1.48)
  if(length>.85||i%4===0)for(let j=0;j<count;j++){
    const u=length*j/count
    if(lod>1)metal.rod(rail,p(u,0),p(u,1.163),.043,.038,5)
    else metal.face(rail,p(u,.047),p(u+.054,.047),p(u+.054,1.15),p(u,1.15))
  }
  if(lod<2)return
  const n=ceil(length/.157)
  for(let j=0;j<n;j++){
    const u=length*(j+.5)/n
    metal.face(0x57554d,p(u-.012,.237),p(u+.012,.237),p(u+.012,.842),p(u-.012,.842))
  }
}

function columns({bed,metal},piers,lod){
  for(const {x,y,z,h,r} of piers){
    const pillar=(a,b,v,R,tint)=>bed.rod(tint,[x,y+a,z],[x,y+b,z],v,R,lod>0?16:8)
    pillar(-.182,h-.39,r,r*.94,0xb78b75)
    pillar(h-.39,h-.123,r*.94,r*1.37,0xa27b69)
    pillar(h-.123,h,r*1.37,r*1.37,0x62584e)
    if(lod<1)continue
    for(const d of [.11,.68,h-.644])pillar(d,d+.043,r+.008,r+.008,0x776159)
    const longitudinal=x< -120||x> -50
    const axis=longitudinal?0:Math.PI/2
    metal.box(0x837a6b,x,y+h-.145,z,5.47,.307,1.37,axis)
  }
}

function flyover(root,bridge,lod,u){
  const k={bed:new CityKit(),metal:new CityKit(),bulbs:new CityKit()}
  const {y,slabs,rails,flights,piers}=bridge
  for(const slab of slabs)floor(k.bed,slab,y)
  for(const flight of flights)stair(k,flight,lod>=1)
  for(let i=0;i<rails.length;i++)parapet(k,rails[i],i,y,lod)
  columns(k,piers,lod)
  k.bed.put(root,'Xiaozhai pedestrian bridge and paired stairs',true,granite(u))
  k.metal.put(root,'Xiaozhai bridge rails',lod>1)
  k.bulbs.put(root,'Xiaozhai handrail lighting',false,luminous(u,1.63))
}

export function drawXiaozhai(root,data,tile,lod,u){
  const {tiles,bridge,trade}=data.xiaozhai
  const site=tiles.get(tile.id)
  if(site===bridge)flyover(root,bridge,lod,u)
  if(site!==trade)return
  const batch=new Masonry(lod),screen=new Masonry(lod)
  envelope(batch,trade)
  crescent(batch.facade(trade),screen.facade(trade),trade)
  const building=batch.mesh(material(u)),letters=screen.mesh(signage(u))
  building.name='Xi’an International Trade Centre'
  letters.name='Xiaozhai curved LED screen and fascia'
  letters.castShadow=letters.receiveShadow=false
  root.add(building,letters)
}
