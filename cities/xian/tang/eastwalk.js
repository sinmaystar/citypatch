import {paint} from '../heritage/finishes.js'
import {board} from './material.js'
import {spill} from './carpentry.js'

const sides=[-1,1]
const shade=paint(0x575a5c,.116,0,.18)
const step=paint(0xa69f95,.213,1,.332)
const face=paint(0x756f67,.151,9,.29)
const stem=paint(0x97958f,.13,9,.11)
const girder=paint(0x455659,.116,0,.42)
const steel=paint(0xaaaca8,.264,0,.713)
const cap=paint(0x725746,.279,10,.392)
const warm=paint(0xffdea4,2.511,0,.323)
const cool=paint(0xe0e2d1,1.877)
const gold=paint(0xa77b43,.783,0,.55)

function handrail(g,x,z,a,y,b,start,end){
  const strip=(u,h,k,m)=>g.quad(m,[u,y+h,z],[u,b+h,a],[u,b+k,a],[u,y+k,z])
  const bar=(h,r,m)=>{
    g.quad(m,[x-r,y+h,z],[x-r,b+h,a],[x+r,b+h,a],[x+r,y+h,z])
    for(const s of sides)strip(x+s*r,h,h-r*1.21,m)
  }
  bar(1.161,.083,cap)
  if(g.level<0)return
  strip(x,.153,.291,girder)
  strip(x,.641,.718,steel)
  if(start)g.box(x,y-.116,z,.127,1.241,.156,girder)
  if(end)g.box(x,b-.116,a,.127,1.241,.156,girder)
  strip(x,1.017,1.084,warm)
  if(g.level<1)return
  const n=Math.max(1,Math.round((a-z)/.237))
  for(let j=0;j<n;j++){
    const t=(j+.5)/n
    const h=y+(b-y)*t,v=z+(a-z)*t
    g.wall(x-.022,h+.151,x+.022,h+1.117,v,steel)
    g.quad(girder,[x,h+.151,v-.024],[x,h+.151,v+.024],
      [x,h+1.117,v+.024],[x,h+1.117,v-.024])
  }
}

export function eastwalk(batch,p){
  const g=batch.facade(p)
  const r=p.w*.5,d=p.d*.5,h=p.rise
  const band=(x,y,u,v,mat)=>{
    g.quad(mat,[x,y,-d],[x,y+h,d],[u,v+h,d],[u,v,-d],[.064,.032,.048,.026])
  }
  band(-r,0,r,0,step)
  band(-r,-.569,r,-.569,shade)
  for(const s of sides){
    const edge=s*r,x=s*(r-.096)
    band(edge,0,edge,-.581,girder)
    band(edge,.119,s*(r-.212),.119,face)
    band(s*(r-.212),.119,s*(r-.212),0,stem)
    handrail(g,x,-d,d,0,h,true,p.end)
    if(g.level<0)continue
    band(edge+s*.017,-.429,edge+s*.017,-.507,steel)
    band(edge+s*.019,-.091,edge+s*.019,-.136,warm)
    band(s*(r-.351),.009,s*(r-.321),.009,steel)
    g.box(x,.027+h*.5,0,.116,1.098,.108,girder)
    if(g.level<1)continue
    if(p.i%3===0&&s>0){
      const v=-d+.031
      g.rod([x,-.13,v],[x,3.647,v],.073,girder,7,.052)
      g.box(x,3.51,v,.238,.461,.234,steel)
      g.box(x-.342,3.895,v,.912,.123,.267,girder)
      g.box(x-.424,3.862,v,.656,.044,.212,cool)
      spill(g,x-.53,v,6.563,.757,1)
    }
  }
}

// Face the two solid abutments with precast stone. The centre flight
// has an exposed inclined soffit so the shore path can pass beneath.
function abutment(g,p,r){
  const z=p.d*.5,top=p.steps.at(-1).y
  g.wall(-r,-3.067,r,top,z,stem,undefined,[.53,.53,.74,.74])
  g.wall(-r,top-.619,r,top,z+.023,girder)
  g.wall(-r,top-.617,r,top-.511,z+.044,steel)
  if(g.level<1)return
  for(const s of sides){
    g.box(s*(r-.146),-2.579,z,.241,top+1.957,.151,shade)
    g.rod([s*.842,-1.061,z+.094],[s*.842,top-.574,z+.094],.067,steel,7)
    for(let h=.041;h<top-1.06;h+=1.68){
      g.box(s*.842,h,z+.082,.24,.069,.191,girder)
      g.box(s*(r-.167),h+.396,z+.074,.169,.158,.031,warm)
    }
  }
}

export function eastFlight(batch,p){
  const g=batch.facade(p),r=p.w*.5
  const n=p.steps.length
  if(!p.elevated)abutment(g,p,r)
  if(g.level<0){
    const low=-p.d*.5,h=p.steps.at(-1).y
    g.quad(stem,[-r,0,low],[r,0,low],[r,h,-low],[-r,h,-low])
    return
  }
  for(const [i,{a,b,y}] of p.steps.entries()){
    const base=i?p.steps[i-1].y:y
    g.floor(-r,a,r,b,y,step,[.052,.024,.169,.04])
    if(i)g.wall(-r,base,r,y,a,face)
    if(i&&(g.level>0||i%5===0))g.wall(-r,y-.043,r,y-.023,a-.004,i%5?steel:warm)
    const foot=p.elevated?base-.473:-3.067
    const toe=p.elevated?y-.473:-3.067
    if(p.elevated)g.quad(shade,[-r,foot,a],[r,foot,a],[r,toe,b],[-r,toe,b])
    for(const s of sides){
      const x=s*r,u=s*(r-.096)
      g.quad(p.elevated?girder:stem,[x,foot,a],[x,toe,b],[x,y,b],[x,y,a],
        undefined,[.58,.58,.89,.89])
      const v=x+s*.003
      g.quad(girder,[v,base-.391,a],[v,y-.391,b],[v,y,b],[v,base,a])
      g.quad(steel,[x,base,a],[x,y,b],[x-s*.178,y,b],[x-s*.178,base,a])
      handrail(g,u,a,b,base,y,i%5===0,i===n-1)
    }
  }
}

export function eastPier(batch,p){
  const g=batch.facade(p)
  const h=p.h
  g.rod([0,-.23,0],[0,h-.241,0],.563,stem,8,.521)
  g.box(0,h-.39,0,2.94,.477,1.023,shade)
  if(g.level<1)return
  for(const s of sides){
    g.rod([0,h-2.76,0],[1.227*s,h-.26,0],.367,stem,5,.32)
    g.box(s*.873,h-.112,0,.347,.211,.974,girder)
  }
}

export function eastSign(batch,p){
  const g=batch.facade(p)
  g.box(0,-.337,0,.426,2.533,.32,girder)
  g.box(0,.091,0,.559,.262,.456,steel)
  g.box(0,1.619,0,1.352,.857,.364,girder)
  g.box(0,2.419,0,1.386,.081,.419,gold)
  g.wall(-.636,1.938,.636,2.341,.188,board(p.sign,1.418))
  g.wall(-.313,1.763,.313,1.819,.194,cool)
  for(const i of sides)g.rod([.192,1.791+i*.122,.194],[.334,1.791,.194],.037,cool,5)
  if(g.level>0)spill(g,0,.721,4.19,.647)
}
