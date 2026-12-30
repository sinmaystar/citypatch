import {carve} from '../render/carve.js'
import {M,paint,tablet} from './finishes.js'
import {column} from './towers.js'
import {roof} from './roof.js'

const {sin,cos,PI}=Math
const slate=paint(0x686968,.345,3,.128)
const sill=paint(0xbdb5a6,.671,3,.127)
const block=paint(0x9d968c,.515,1,.132)
const lintel=paint(0x61352c,.607,3,.195)
const timber=paint(0x763328,.767,3,.253)
const slats=paint(0x53312b,.448,3,.152)
const hollow=paint(0x221e18,.117,3)
const bellMetal=paint(0x675943,.886,3,.578)
const band=paint(0x9e8259,.944,3,.371)

function instruments(g,bell){
 g.box(0,2.435,0,5.238,.173,.216,lintel)
 g.box(0,2.23,0,.122,.261,.179,M.metal)
 if(bell){
  const rows=[[.479,.867],[.529,.917],[.581,.918],[.694,.822],[1.374,.749],
   [1.835,.621],[1.984,.542],[2.031,.382],[2.058,.089]]
  carve(g,rows.map(([y,r])=>[y,0,0,r,r]),bellMetal,g.level===2?24:12)
  g.rod([0,2.025,0],[0,2.286,0],.144,band,8,.09)
  for(const [y,r] of [[.576,.92],[.759,.815],[1.026,.79],[1.612,.691],[1.797,.661]]){
   g.rod([0,y,0],[0,y+.032,0],r+.024,band,18,r+.016,false)
  }
  return
 }
 for(const k of [-1,1])g.box(k*.53,.214,.41,.176,.642,.361,lintel)
 g.rod([0,1.423,-.78],[0,1.423,.78],.871,timber,24)
 g.rod([0,1.423,.78],[0,1.423,.796],.803,sill,24)
 for(let j=0;j<32;j++){
  const a=j*PI/16,x=.824*sin(a),y=1.423+.824*cos(a)
  g.rod([x,y,.775],[x,y,.83],.031,band,5,.022)
 }
}

function arch(g,x,z){
 const point=(i,r,d)=>[x+r*cos(PI*i/14),1.448+r*sin(PI*i/14),z+d]
 for(let i=0;i<14;i++){
  const a=point(i,.792,0),b=point(i+1,.792,0)
  g.quad(block,a,b,[b[0],2.683,z],[a[0],2.683,z])
  g.quad(slate,a,b,point(i+1,.792,-.363),point(i,.792,-.363))
  g.quad(i===6||i===7?sill:slate,point(i,.788,.017),point(i+.984,.788,.017),
   point(i+.984,.958,.017),point(i,.958,.017))
 }
 g.box(x,.171,z-.17,1.641,.147,.471,sill)
 for(const dir of [-1,1])g.box(x+dir*.878,.201,z-.166,.172,1.253,.37,slate)
 g.box(x,.92,z-.156,1.624,.061,.072,slats)
 for(let i=-5;i<=5;i++){
  const u=i*.145
  const h=1.137+Math.sqrt(.792*.792-u*u)
  g.box(x+u,.315,z-.165,.037,h,.036,slats)
 }
}

function lower(g,front){
 const {a,b}=g.frame.site
 if(!front){
  g.wall(-a,.172,a,2.711,b,block,[-a,.172,a,2.711])
  if(g.level<1)return
  for(const side of [-1,1]){
   g.box(side*1.851,.216,b+.021,.078,2.461,.089,slate)
   g.box(side*1.744,.219,b+.018,.092,2.46,.042,sill)
  }
  g.wall(-1.51,.606,1.51,2.271,b+.006,sill)
  g.wall(-1.452,.652,1.452,2.214,b+.017,block,[-1.452,.652,1.452,2.214])
  return
 }
 if(g.level<1){
  g.wall(-a,.193,a,2.721,b,block,[-a,.193,a,2.721])
  for(const side of [-1,1])g.wall(side-.764,.356,side+.764,2.094,b+.015,hollow)
  return
 }
 for(const side of [-1,1]){
  g.box(2.248*side,.168,b-.18,.942,2.561,.358,block)
  arch(g,side*.985,b)
 }
 g.box(0,.169,b-.162,.404,2.561,.324,block)
 g.wall(-a,.173,a,2.718,-b+.111,hollow)
}

function loft(g,front){
 const w=2.354,z=2.352
 g.wall(-w,3.033,w,4.596,z-.072,hollow)
 g.box(0,3.089,z,4.77,.203,.215,timber)
 g.box(0,4.343,z,4.838,.238,.304,lintel)
 g.wall(-w,4.34,w,4.57,z+.155,M.beam,[0,0,3.36,1])
 for(const side of [-1,1]){
  const x=1.153*side
  g.wall(x-1.095,3.278,x+1.095,4.335,z+.005,slats)
  if(g.level>0){
   g.wall(x-1.043,3.332,x+1.043,4.275,z+.011,front?M.screen:M.fret,[0,0,2.284,.936])
   for(let j=-3;j<=3;j++)g.box(x+.339*j,3.302,z+.036,.048,.98,.073,timber)
   for(const h of [3.486,4.141])g.box(x,h,z+.077,2.122,.041,.036,timber)
  }
 }
 for(const x of [-w,0]){
  column(g,x,3.037,z,1.577,.102)
  if(g.level<1)continue
  for(let k=0;k<3;k++){
   g.box(x,4.317+k*.104,z+.197+.117*k,.332+.168*k,.107,.457+.091*k,k===1?M.bronze:timber)
  }
 }
 if(front){
  g.box(0,3.544,z+.323,1.365,.709,.059,lintel)
  g.wall(-.64,3.589,.64,4.219,z+.359,tablet(g.frame.site.sign))
 }
}

export function pairedTower(batch,site){
 const g=batch.facade(site)
 g.box(0,-.371,0,site.w*2,.589,site.d*2,sill)
 if(g.level>0)instruments(g,site.belfry.kind==='bell')
 for(let i=0;i<4;i++){
  const side=batch.facade(site,i)
  lower(side,i===0)
  loft(side,i===0)
 }
 for(const [y,w,h,p] of [[2.641,5.536,.159,slate],[2.786,5.697,.117,block],
  [2.9,5.919,.114,slate],[3.007,6.103,.117,sill]]){
  g.box(0,y,0,w,h,w,p)
 }
 g.box(0,4.536,0,5.472,.18,5.472,timber)
 g.box(0,4.673,0,5.26,.439,5.26,lintel)
 roof(batch,site,site.belfry.roof)
}
