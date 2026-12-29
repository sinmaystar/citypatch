import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'
import {sign} from './signs.js'
import {surround,run,plinth,storey,last} from './tower.js'

const {PI,cos,sin}=Math
const jade=paint(0x739589,.41,0,.46),celadon=paint(0x86b7ac,.48,0,.36)

function indicator(f,level,y){
  const digits=String(level)
  const segments=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
  for(let i=0;i<digits.length;i++){
    const x=1.38-i*.112
    const set=segments[Number(digits[i])]
    let j=0
    for(const [u,v,a,b] of [
      [0,2,1,2],[1,1,1,2],[1,0,1,1],[0,0,1,0],[0,0,0,1],[0,1,0,2],[0,1,1,1]
    ]){
      if(set.includes('abcdefg'[j]))f.wall(x-u*.074-.007,y+v*.084-.007,x-a*.074+.007,y+b*.084+.007,-5.387,M.light)
      j++
    }
  }
}

function elevator(f,floor){
  const {y,i}=floor
  f.wall(-1.17,y,1.17,y+2.81,-5.302,M.stainless)
  for(const side of [-1,1]){
    f.box(side*.517,y,-5.337,1.012,2.64,.051,M.alu)
    f.box(side*1.15,y,-5.311,.086,2.87,.17,M.steel)
  }
  f.box(0,y+2.726,-5.326,2.39,.084,.156,M.light)
  for(const side of [-1,1]){
    f.box(side*1.74,y,-5.308,.046,4.93,.083,M.champagne)
    f.box(side*1.68,y,-5.319,.025,4.91,.063,M.light)
    f.box(side*1.785,y+.04,-5.355,.127,.137,.19,M.steel)
  }
  f.wall(1.27,y+3.031,-1.27,y+3.664,-5.304,sign('lift'))
  f.box(1.3,y+1.024,-5.334,.304,.695,.096,M.charcoal)
  f.box(1.3,y+1.19,-5.38,.102,.084,.011,M.stripe)
  indicator(f,2*i+1,y+1.4)
  f.wall(-2.72,y+1.68,-4.39,y+2.098,-2.706,sign('steps'))
}

function display(f,i,x,y){
  const z=6.26,r=.547
  f.box(x,y,z,2.36,.72,1.2,M.charcoal)
  f.box(x,y+.72,z,2.43,.064,1.25,M.wood)
  f.box(x,y+.68,z+.59,2.15,.03,.062,M.light)
  f.box(x,y+.88,z,.034,.79,.038,M.champagne)
  f.box(x,y+.786,z-.434,.57,.096,.18,M.alu)
  for(let j=0;j<24;j++){
    const a=j*PI/12,b=(j+1)*PI/12
    const p=(angle,radius,w)=>[x+radius*cos(angle),y+1.45+radius*sin(angle),z+w]
    const finish=i%2?jade:celadon
    const inner=i%3===1?.28:.124
    for(const w of [-.039,.039]){
      f.quad(finish,p(a,inner,w),p(b,inner,w),p(b,r,w),p(a,r,w))
    }
    f.quad(j%4?finish:M.champagne,p(a,r,-.039),p(b,r,-.039),p(b,r,.039),p(a,r,.039))
  }
}

function flights(f,y){
  f.box(6.1,y+storey*.5-.26,0,2.6,.26,5.2,M.stone)
  for(const sign of [-1,1]){
    const z=1.3*sign,a=run*sign,b=-a
    const start=y+(sign>0?storey*.5:0),end=start+storey*.5
    const n=32
    for(let j=0;j<n;j++){
      const x=a+(b-a)*j/n,u=x+(b-a)/n
      const h=start+(end-start)*j/n,k=h+(end-start)/n
      f.floor(x,z-1.3,u,z+1.3,k,M.tread)
      f.quad(M.edge,[x,h,z-1.3],[x,h,z+1.3],[x,k,z+1.3],[x,k,z-1.3])
      f.floor(x,z-1.3,x-.036*sign,z+1.3,k+.006,j%4===0?M.light:M.alu)
    }
    f.quad(M.alu,[a,start-.22,z-1.3],[b,end-.22,z-1.3],[b,end-.22,z+1.3],[a,start-.22,z+1.3])
    f.beam(a,start+.963,b,end+.963,sign*.19,.071,.091,M.stainless)
    f.beam(a,start+.964,b,end+.964,sign*2.37,.07,.09,M.stainless)
    for(let j=0;j<=4;j++){
      const x=a+(b-a)*j/4,h=start+(end-start)*j/4
      f.box(x,h+.89,sign*.13,.05,.09,.27,M.steel)
      f.box(x,h+.89,sign*2.42,.05,.09,.27,M.steel)
      f.wall(x-.27,h+.31,x+.27,h+.46,sign*2.503,M.light)
    }
  }
  f.wall(5.41,y+6.79,6.81,y+7.14,-2.502,sign('steps'))
  f.box(6.1,y+9.44,0,1.21,.114,.23,M.light)
}

function frame(f,g,floor){
  const {i,y,wall,bays,gate,edge}=floor
  const top=y+(i?6.18:4.96),pitch=2*wall/bays
  if(i){
    f.wall(-edge,y-.45,edge,y-.01,edge,M.alu)
    f.wall(-edge,y-.314,edge,y-.096,edge+.043,M.stripe)
    if(f.level>=0){
      f.box(0,y+1.053,edge-.1,2*edge,.083,.113,M.stainless)
      const n=bays*2
      for(let k=0;k<n;k++){
        f.box(edge*(2*k/n-1),y,edge-.1,.115,1.052,.127,M.steel)
      }
      if(f.level>=1){
        for(let j=1;j<5;j++)f.box(0,y+j*.202,edge-.1,2*edge,.031,.048,M.alu)
      }
    }
  }
  if(f.level<0){
    f.wall(-wall,y,wall,top,wall,M.glass,[0,0,bays*4,4])
    return
  }
  for(let k=0;k<=bays;k++){
    const x=wall*(2*k/bays-1)
    f.box(x,y,wall,.416,top-y,.416,M.alu)
    if(k===bays)continue
    const opening=k===(bays-1)/2
    const low=opening?y+3.48:y
    g.wall(x,low,x+pitch,top,wall,M.glass)
    for(const h of [y+3.48,top-.15])f.box(x+pitch/2,h,wall,pitch,.094,.143,M.steel)
    if(f.level<1)continue
    for(let j=1;j<=3;j++)f.box(x+pitch*j/4,low,wall,.053,top-low,.076,M.steel)
    if(!opening)f.box(x+pitch/2,y+.68,wall,pitch,.047,.073,M.steel)
    else{
      f.box(0,y+3.29,wall,gate*2,.159,.26,M.alu)
      f.box(0,y+3.355,wall-.15,gate*2,.038,.102,M.light)
      if(i===0)f.wall(-1.53,y+3.48,1.53,y+4.24,wall+.112,sign('tower'))
      if(i===6)f.wall(-1.42,y+3.72,1.42,y+4.43,wall+.112,sign('view'))
    }
  }
}

export function gallery(batch,site,glass,floor){
  const f=batch.facade(site),{i,y,edge,wall}=floor
  for(let j=0;j<4;j++){
    const side=batch.facade(site,j),g=glass.facade(site,j)
    frame(side,g,floor)
    if(i<6)side.wall(-wall,y+(i?6.18:4.96),wall,y+storey-.4,wall,M.shutter,[0,0,16,4])
  }
  if(i&&batch.level<0)f.box(0,y-.4,0,edge*2,.4,edge*2,M.alu)
  if(batch.level<0)return
  if(i)surround(edge,run,2.6,(u,v,w,d)=>f.box(u,y-.41,v,w,.41,d,M.stone))
  const soffit=y+(i?6.21:4.97)
  const ceiling=(x,z,w,d)=>f.box(x,soffit,z,w,.21,d,M.alu)
  if(i<6){
    surround(wall+.33,7.5,2.65,ceiling)
    flights(f,y)
  }else{
    ceiling(0,0,2*wall+.67,2*wall+.67)
    f.box(0,y-.35,-1.3,2*run,.35,2.6,M.stone)
  }
  elevator(f,floor)
  for(const sign of [-1,1]){
    f.box(0,soffit-.114,sign*(wall-1.55),wall*1.82,.14,.11,M.light)
    f.box(sign*(wall-1.55),soffit-.114,0,.11,.14,wall*1.82,M.light)
    if(batch.level>0)display(f,i,sign*4.28,y)
  }
}

export function core(f){
  if(f.level<0)return
  const top=last.y+6.21,h=top-plinth
  f.box(0,plinth,-3.99,3.7,h,2.6,M.edge)
  f.box(0,plinth,0,run*2,h,.136,M.edge)
  f.box(7.42,plinth,0,.18,h,5.36,M.steel)
  for(const sign of [-1,1]){
    f.box(1.34,plinth,sign*2.61,12.32,h,.18,M.slate)
  }
}
