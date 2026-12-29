import {P} from './material.js'
import {redWall,marquees,loggia} from './venues.js'
import {channelLetters,shopGallery,windows} from './retail.js'
import {vestibule} from './vestibule.js'
import {gallery} from './galleries.js'
import {brackets,hip,inscription,lantern,spill,turned} from './carpentry.js'

const {min,max,round,ceil,sin,cos,PI}=Math
const sides=[-1,1]

function showcase(g,name){
  const reel=(x,y,z,r,paint)=>{
    g.rod([x,y,z-.044],[x,y,z+.044],r,paint,16)
    if(name!=='cinema')return
    for(let i=0;i<5;i++){
      const a=PI*.4*i,u=x+r*.595*cos(a),v=y+r*.595*sin(a)
      g.rod([u,v,z+.043],[u,v,z+.056],r*.264,P.black,7)
    }
    g.rod([x,y,z+.044],[x,y,z+.114],r*.179,P.gilding,7)
  }
  g.box(0,-1.32,0,4,1.39,1.33,P.ink)
  g.box(0,.07,0,4.08,.12,1.44,P.ochre)
  g.box(0,.178,0,3.89,.04,1.27,P.black)
  g.wall(-1.91,-.19,1.91,-.11,.671,P.light)
  const y=.211
  if(name==='concert'){
    for(const x of [-1.58,1.58]){
      g.box(x,y,0,.16,1.93,.169,P.beam)
      g.box(x,y,0,.32,.079,.62,P.ochre)
      g.box(x,2.11,0,.26,.22,.25,P.ochre)
    }
    for(let row=0;row<2;row++){
      const v=1.079+row*.923
      g.box(0,v,0,3.42,.11,.16,P.column)
      for(let k=-3;k<=3;k++){
        const x=k*.429,r=.154-k*.012
        g.rod([x,v-.279,0],[x,v,0],.032,P.ochre,4,.034,false)
        turned(g,x,v-.24,0,[[0,.064],[-.09,r*.689],[-2.46*r,r],[-2.56*r,r*1.058]],P.gilding,8)
      }
    }
  }else if(name==='cinema'){
    g.box(-.29,y,0,1.99,.263,.77,P.beam)
    g.box(-.36,.474,0,1.63,.88,.57,P.jade)
    g.box(.622,.71,0,.421,.472,.42,P.ink)
    g.rod([.821,.936,0],[1.29,.936,0],.166,P.gilding,12,.276)
    g.rod([1.29,.936,0],[1.32,.936,0],.213,P.glass,12)
    for(const x of [-.911,.17]){
      g.box(x,1.17,0,.101,.58,.141,P.copper)
      reel(x,1.79,0,.493,P.gilding)
    }
    for(let i=0;i<5;i++)g.wall(-.94+i*.117,.63,-.91+i*.117,1.2,.294,P.copper)
  }else if(name==='opera'){
    for(const s of sides){
      const x=s*1.46
      g.box(x,y,0,.135,1.934,.148,P.column)
      g.box(x,y,0,.36,.176,.77,P.beam)
      g.box(x,2.03,0,.23,.2,.22,P.gilding)
      g.rod([s*.26,1.54,0],[s*.26,2.03,0],.026,P.ochre,5,.026,false)
      const v=s*1.014
      turned(g,v,y,0,[[0,.24],[.15,.13],[.33,.27],[.63,.25]],P.column,10)
      g.rod([v,y+.616,0],[v,y+.66,0],.28,P.ivory,12)
      g.rod([v-.26,1.34,.19],[v+.215,.868,.176],.022,P.ochre,5)
    }
    g.box(0,1.987,0,3.36,.115,.183,P.beam)
    reel(0,1.259,0,.687,P.gilding)
    g.rod([0,1.259,.042],[0,1.259,.083],.255,P.bronze,12,.192)
  }else{
    for(let i=-1;i<=1;i++){
      const x=1.23*i
      g.box(x,.208,0,.809,.14,.832,P.ink)
      const profile=i?[[0,.16],[.079,.207],[.436,.368],[.615,.179],[.92,.11],[.97,.184]]:
        [[0,.27],[.093,.314],[.17,.188],[.49,.428],[.782,.451],[.93,.234],[1.17,.284],[1.22,.327]]
      turned(g,x,.348,0,profile,i?P.green:P.gilding,18)
      for(const s of sides){
        g.rod([x+s*.23,.875,0],[x+s*.26,1.182,0],.041,P.copper,8,.055,false)
        g.rod([x+s*.26,1.182,0],[x+s*.084,1.111,0],.055,P.copper,8,.037,false)
      }
    }
  }
}

// The veneer on the four podiums is corrugated red, while the inset upper
// storeys are dark timber. A public gallery fits inside the ground floor.
function foyer(g,site){
  const z=site.d*.5
  g.wall(-7.5,-.75,7.5,5.4,z-10,P.ink)
  g.floor(-7.5,z-10,7.5,z,5.4,P.soffit,[0,0,12,8])
  const y=(x,v)=>{
    const [a,b]=g.batch.district.point(site,x,v)
    return g.batch.data.grade(a,b)+.142-site.y
  }
  g.quad(P.flag,[-7.5,y(-7.5,z),z],[7.5,y(7.5,z),z],
    [7.5,y(7.5,z-10),z-10],[-7.5,y(-7.5,z-10),z-10],[1.5,.07,2.5,.1])
  for(const s of sides){
    const x=s*7.5
    g.quad(P.beam,[x,-.7,z],[x,-.7,z-10],[x,5.4,z-10],[x,5.4,z])
    g.wall(2.46*s,-.6,7.5*s,5.35,z-.48,P.display,[0,0,1,1])
    g.box(4.94*s,0,z-.28,5.16,.14,.33,P.ochre)
    g.box(2.48*s,-.4,z-.28,.19,5.7,.32,P.copper)
    if(g.level<2)continue
    const [u,v]=g.batch.district.point(site,s*4.93,z-6.21)
    const display=g.batch.facade({x:u,z:v,y:site.y+.99,angle:site.angle+s*PI*.5})
    showcase(display,site.name)
    display.wall(-3.65,-.65,3.65,3.86,-2.519,P.screen,[0,0,4,1])
    for(const x of [-1.5,1.5])display.box(x,3.79,-.27,.087,.09,1.39,P.light)
    for(let i=0;i<4;i++){
      const p=z-1.85-2.23*i
      g.box(s*7.1,-.39,p,.25,5.8,.25,P.column)
      g.box(s*7.1,4.52,p,.51,.16,.53,P.ochre)
      lantern(g,s*5.2,4.16,p,.33,true)
      g.box(s*5.2,4.46,p,.033,1,.033,P.copper)
    }
  }
  if(g.level>0){
    const tone={opera:P.column,concert:P.jade,cinema:P.ink,gallery:P.stone}[site.name]
    g.wall(-6.89,.37,6.89,4.82,z-9.66,tone)
    for(const s of sides){
      g.wall(s*4.28,.41,s*6.79,4.79,z-9.642,P.bloom,[0,0,1,2])
      g.box(s*4.04,.41,z-9.644,.09,4.31,.15,P.ochre)
    }
    for(const y of [.37,.53,4.61,4.77])g.box(0,y,z-9.615,13.71,.043,.107,P.ochre)
    inscription(g,site.name,0,1.89,z-9.42,7,1.32)
    spill(g,0,z-5,11,1.62,2)
    spill(g,0,z,10,1.17,1)
  }
}

export function hall(batch,site){
  const {level}=batch
  const {w,d,h,name}=site
  const a=w*.5,b=d*.5,top=h-4.62,low=top-4.21
  const base=batch.facade(site)
  hip(batch,site,a+1.32,b+1.32,low,2.22,5.74,1.22,false)
  hip(batch,site,a-1.69,b-1.69,top,4.62,[a-1.69,b*.5],1.31)
  base.floor(-a,-b,a,b,9.8,P.dark)
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i),r=g.frame.w*.5,z=g.frame.d*.5
    const opening=i===0&&level>=0
    redWall(g,r,z,opening)
    if(opening)foyer(g,site)
    loggia(g,r,z,low,top)
    if(level>=0)marquees(g,r,z,name)
  }
}

function facade(g,w,z,h,accent,stone){
  const count=max(2,round(w/4.48))
  const room=!g.frame.i&&g.frame.site.room
  if(room&&g.level>=0){
    gallery(g,room)
    const n=max(1,round((w-room.w)/8))
    windows(g,-w/2,-room.w/2,z,n)
    windows(g,room.w/2,w/2,z,n)
  }else if(!g.frame.i)windows(g,-w/2,w/2,z,count)
  else g.wall(-w/2,-2,w/2,4.44,z,P.display,[0,0,count,1])
  if(stone&&g.frame.i!==2)return shopGallery(g,w,z,h,count)
  g.wall(-w/2,4.44,w/2,h,z,accent,[0,0,count,max(1,round((h-4)/3.64))],[1,1,.53,.53])
  if(g.level<0)return
  g.box(0,4.31,z+.33,w,.31,.86,P.ink)
  g.wall(-w/2,4.36,w/2,4.46,z+.768,P.light)
  g.wall(-w/2,h-.38,w/2,h-.23,z+.028,P.strip)
  if(g.level<2||g.frame.i)return
  for(let i=0;i<=count;i++){
    const x=w*(i/count-.5)
    if(room&&Math.abs(x)<2.1)continue
    g.box(x,-1.37,z+.117,.39,h+1.29,.46,P.stone)
    g.box(x,4.58,z+.132,.54,.24,.62,P.ochre)
    g.box(x,-1.19,z+.195,.58,1.89,.58,P.dark)
    if(i<count)spill(g,x+w*.5/count,z+.82,8,.56,2)
  }
}

export function shop(batch,site){
  const {name,w,d,h}=site
  const top=h-min(4.4,min(w,d)*.26)
  const base=batch.facade(site)
  hip(batch,site,w*.5+.74,d*.5+.83,top,h-top,min(w*.5+.74,d*.5+.83),min(1.2,w*.042))
  const stone=site.z>5650&&site.z<6000&&top>11.9
  const accent=name==='brocade'||name==='restaurant'||name==='market'?P.screen:P.loggia
  const [x,v]=batch.district.point(site,0,-.62)
  const side={...site,x,z:v,d:d-1.24}
  for(let i=0;i<4;i++){
    const g=batch.facade(i%2?side:site,i)
    const z=g.frame.d*.5-(i?0:1.24)
    const width=g.frame.w
    if(i===0&&site.lobby){
      vestibule(g,top)
      continue
    }
    facade(g,width,z,top,accent,stone)
    if(batch.level<0||i===2||i>0&&width<10)continue
    const n=max(3,round(width/5.12))
    if(i===0&&top>9)brackets(g,width-.91,z+.34,top-1.57,n)
    if(i===0){
      const b=min(23,width-.56)
      if(stone){
        channelLetters(g,name,b)
        continue
      }
      base.box(0,3.63,z+.55,b,1.43,.38,P.column)
      inscription(base,name,0,3.8,z+.8,b-.18,1.11)
      if(batch.level===2){
        const m=ceil(width/6.4)
        for(let j=0;j<m;j++){
          const x=(j+.5-m/2)*width/m
          base.box(x,3.44,z+.7,width/m-.08,.131,1.34,P.beam)
          base.wall(x-1.1,3.515,x+1.1,3.855,z+.84,P.bloom,[0,0,6,1])
          if(Math.abs(x)>1.65)lantern(base,x,3,z+1.33,.37)
        }
      }
      if(width>35)for(const s of sides){
        base.wall(s*(width*.5-4.86),5.16,s*(width*.5-1.17),top-1,z+.38,P.bloom,[0,0,1,3])
      }
    }
  }
}

export function wing(batch,site){
  const {w,d,h}=site
  const roof=min(3.67,min(w,d)*.25)
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i)
    const {w,d}=g.frame
    if(site.z>5310&&site.z<5550){
      const top=h-roof
      g.wall(-w/2,-2,w/2,top,d/2,P.wall,[0,0,w*3,1])
      if(w>10)g.wall(-w/2+1,-1,w/2-1,3.43,d/2+.05,P.display,[0,0,round(w/4.6),1])
      if(top>10)g.wall(-w/2+.6,8.69,w/2-.6,top-1.05,d/2+.09,P.loggia,[0,0,round(w/4.6),1])
    }else g.wall(-w/2,-2,w/2,h-roof,d/2,P.loggia,[0,0,round(w/4.6),max(1,round(h/4)-1)])
    if(batch.level>=0){
      g.wall(-w/2,h-roof-.94,w/2,h-roof,d/2+.06,P.beam)
      g.wall(-w/2,h-roof-.44,w/2,h-roof-.35,d/2+.08,P.gold)
    }
  }
  hip(batch,site,w*.5+.34,d*.5+.34,h-roof,roof,min(w,d)*.5+.34,.57,true,true)
}

export function stall(batch,site){
  if(batch.level<0)return
  const g=batch.facade(site)
  g.box(0,-.45,0,5.7,1.51,3.24,P.beam)
  g.box(0,1.06,-1.46,5.55,1.8,.21,P.ink)
  g.wall(-2.65,1.18,2.65,2.73,-1.34,P.screen,[0,0,4,1])
  g.wall(-2.72,.17,2.72,.96,1.63,P.bloom,[0,0,7,1])
  g.box(0,2.69,0,5.71,.27,3.36,P.column)
  for(const s of sides){
    g.box(2.73*s,1.05,1.48,.17,1.79,.19,P.column)
    g.box(2.73*s,1.05,-1.48,.17,1.79,.19,P.column)
  }
  hip(batch,site,3.16,1.97,3.04,.96,1.97,.31)
  if(batch.level<1)return
  inscription(g,site.name,0,2.22,1.94,3.4,.54)
  const back=batch.facade(site,2)
  for(const s of sides){
    const f=batch.facade(site,s===1?1:3)
    f.wall(-1.39,.147,1.39,.936,2.863,P.bloom,[0,0,4,1])
    f.wall(-1.544,.166,1.544,.229,2.877,P.ochre)
    f.wall(-1.544,.938,1.544,1.056,2.877,P.copper)
  }
  back.wall(-2.668,1.222,2.668,2.579,1.58,P.screen,[0,0,5,1])
  back.wall(-2.661,.211,2.661,.918,1.627,P.soffit,[0,0,9,1])
  back.box(0,1.033,1.59,5.462,.078,.226,P.ochre)
  back.box(0,2.6,1.598,5.367,.138,.218,P.beam)
  back.wall(-2.499,2.592,2.499,2.637,1.717,P.light)
  inscription(back,site.name,0,1.684,1.654,3.08,.509)
  if(batch.level===2)for(let i=-3;i<=3;i++){
    back.box(i*.87,1.126,1.611,.066,1.581,.068,P.beam)
  }
  spill(g,0,1.28,7,1.06,2)
  if(batch.level<2)return
  g.box(0,1.02,1.27,5.69,.084,.91,P.ochre)
  for(const s of sides)lantern(g,2.28*s,2.34,1.71,.28)
  for(let i=-4;i<=4;i++){
    const x=i*.526
    if(site.name==='fan'){
      for(let j=0;j<12;j++){
        const a=PI*j/12,b=PI*(j+1)/12
        g.quad(j%2?P.ivory:P.gold,[x,1.14,1.38],[x+.45*cos(a),1.14+.45*sin(a),1.29],
          [x+.45*cos(b),1.14+.45*sin(b),1.29],[x,1.14,1.38])
      }
    }else if(site.name==='seal'){
      g.box(x,1.102,1.42,.32,.25,.19,P.ochre)
      g.box(x,1.102,1.18,.32,.42,.19,P.green)
    }else turned(g,x,1.106,1.39,[[0,.12],[.23,.19],[.28,.073],[.34,.078]],i%2?P.green:P.ochre,7)
  }
}
