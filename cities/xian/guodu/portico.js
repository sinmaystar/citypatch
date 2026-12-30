import {P,letters} from './material.js'

const {ceil}=Math
const sides=[-1,1]

function stacks(g,x,w,z,groups,rows=7){
  const pitch=w/groups
  for(let i=0;i<groups;i++){
    const u=x+(i+.5)*pitch-w*.5
    for(let j=0;j<rows;j++){
      const y=.97+5.365*j,h=j===6?2.31:3.52
      if(g.level<1){
        g.wall(u-.41*pitch,y,u+.41*pitch,y+h,z+.072,P.slot,[0,0,5,1])
        continue
      }
      for(let n=-2;n<=2;n++){
        const a=u+n*pitch*.166,r=pitch*.056
        g.wall(a-r,y,a+r,y+h,z+.092,P.slate,[0,0,1,1])
        if(g.level===2){
          const c=a-r,b=a+r
          g.quad(P.reveal,[c,y,z+.091],[c,y,z+.17],[c,y+h,z+.17],[c,y+h,z+.091])
          g.quad(P.reveal,[b,y,z+.091],[b,y,z+.17],[b,y+h,z+.17],[b,y+h,z+.091])
          g.floor(c,z+.091,b,z+.208,y,P.steel)
          g.wall(c,y+h-.09,b,y+h,z+.167,P.joint)
        }
      }
    }
  }
}

function lattice(g,s){
  const {crown:h,stride}=s
  for(const sign of sides){
    for(const x of [41.6,43.44])g.box(sign*x,h,14.11,.29,.57,18.49,P.steel)
    g.box(sign*44.47,h-.39,14.16,.86,.828,18.63,P.sand)
  }
  for(let i=-4;i<=4;i++){
    const x=i*stride
    for(let j=1;j<=4;j++){
      const p=x+stride*(j*.2-.5)
      g.box(p,h,14.11,.29,.57,18.49,P.steel)
    }
  }
  for(let i=0;i<=5;i++)g.box(0,h+.075,5.83+i*3.47,89.64,.52,.32,P.frame)
  for(const sign of sides){
    for(let i=0;i<4;i++){
      const x=sign*(i+.5)*stride
      g.box(x,h-1,23.8,1.72,.35,2.21,P.reveal)
      g.box(x,h-.65,23.8,1.84,.65,2.33,P.sand)
    }
  }
  g.box(0,h,5,89.64,.93,1.16,P.sand)
  g.box(0,h-.68,4.89,89.64,.68,1.41,P.cream)
  g.box(0,h,22.93,89.64,.641,.911,P.sand)
  if(g.level===2){
    for(const sign of sides){
      for(let i=0;i<4;i++){
        const x=sign*(i+.5)*stride
        g.box(x,-.04,23.8,1.76,.35,2.31,P.plinth)
        g.box(x,.31,23.8,1.65,.094,2.23,P.trim)
        g.box(x,.174,22.64,.53,.19,.38,P.steel)
        g.box(x,.36,22.64,.46,.032,.27,P.glow)
      }
    }
  }
}

function canopy(g){
  g.box(0,3.55,7.14,9.41,.19,5.81,P.frame)
  g.box(0,3.74,7.14,9.83,.076,6.04,P.clear)
  for(const sign of sides){
    const x=sign*3.78
    g.box(x,0,9.14,.14,3.58,.14,P.silver)
    g.rod([x,3.84,9.96],[x,5.83,4.33],.039,P.steel,5)
    g.box(x,3.46,7.11,.071,.097,5.51,P.light)
    if(g.level===2)for(let i=1;i<4;i++)g.box(x*i/4,3.384,7.21,.06,.18,5.69,P.steel)
  }
}

export function nwu(g,s){
  const {h,stride}=s,z=25.13
  if(g.level<0){
    for(const sign of sides)g.wall(sign*50,1,sign*79,h-1,z+.09,P.slot,[0,0,18,7])
    g.wall(-44.78,1,44.78,24.71,4.39,P.glass,[0,0,16,6])
    return
  }
  lattice(g,s)
  for(const sign of sides){
    const x=sign*64.75
    stacks(g,x,25.66,z,4)
    const rear=g.batch.facade(s,2)
    stacks(rear,x,26.1,z,4)
    const side=g.batch.facade(s,sign)
    stacks(side,0,45.5,80.025,6)
    for(let i=0;i<5;i++){
      const u=sign*(46.98+i*.596)
      g.wall(u-.023,0,u+.023,h-.79,23.622,P.iron)
    }
    for(let i=0;i<7;i++){
      const y=i*5.36+1.05
      side.wall(-23.14,y,-22.68,y+2.69,-44.79,P.slot)
      side.wall(-22.48,y,-22.03,y+2.69,-44.79,P.slot)
      side.wall(16.25,y,16.69,y+2.68,-44.79,P.slot)
      side.wall(16.99,y,17.44,y+2.68,-44.79,P.slot)
    }
    g.box(x,h,0,28.98,.18,48.76,P.trim)
    for(const v of [-12.8,9.2])g.box(x,h+.19,v,11.43,1.46,9.88,P.cement)
    g.box(sign*42.38,3.3,27.36,2.17,.17,4.93,P.cream)
    g.box(sign*26.98,2.35,29.18,14.86,.093,1.16,P.cream)
  }
  const r=g.batch.facade(s,2)
  r.wall(-44.79,1.32,44.79,24.77,z+.071,P.glass,[0,0,46,7])
  for(let i=-4;i<=4;i++)r.box(i*stride,1.07,z+.14,.83,24.52,.37,P.sand)
  g.wall(-44.78,5.41,44.78,23.88,4.414,P.curtain,[0,0,54,14])
  for(const sign of sides){
    g.wall(25.98*sign,.07,44.78*sign,5.42,4.431,P.curtain,[0,0,12,4])
    for(let j=0;j<4;j++)g.box(sign*(j+1)*stride,.01,4.42,.11,23.9,.187,P.frame)
    g.box(sign*13.75,.04,4.44,.093,23.8,.187,P.frame)
  }
  for(let j=0;j<5;j++)g.box(0,5.41+4.63*j,4.4,89.66,.13,.183,P.frame)
  g.box(0,23.93,4.45,89.65,1.43,.22,P.frame)
  for(let i=0;i<3;i++){
    const x=(i-1)*13.41
    const glyph=['tu','shu','guan'][i]
    letters(g,glyph,x,h-4.31,25.229,3.34,3.44,P.bronze)
    letters(g,glyph,x-.082,h-4.226,25.321,3.34,3.44,P.gold)
  }
  g.box(0,h,24.2,89.63,.13,1.99,P.reveal)
  if(g.level>=1){
    canopy(g)
    for(let i=-26;i<=26;i++){
      if(i%6===0)continue
      g.wall(i*1.658-.031,5.55,i*1.658+.031,23.86,4.47,P.steel)
    }
  }
}

export function seal(g){
  g.box(0,1.855,0,22.4,.09,1.53,P.cream)
  if(g.level>0){
    for(let i=-5;i<=5;i++)g.wall(i*1.86-.015,-.43,i*1.86+.015,1.86,.756,P.joint)
    g.box(0,-.16,.705,22.3,.19,.167,P.trim)
  }
}

function notice(g,s,side){
  const panel=g.batch.facade(s,side)
  const v=-(s.pass*side+s.gap*.5)+.013
  panel.box(0,.826,v,4.29,2.05,.182,P.steel)
  panel.wall(-2.08,.889,2.08,2.806,v+.106,P.jade)
  letters(panel,'notice',0,2.421,v+.122,1.41,.3,P.white)
  for(let i=0;i<5;i++){
    const u=(i-2)*.802,h=1.282-.078*(i%3)
    panel.wall(u-.334,2.301-h,u+.334,2.301,v+.129,i%2?P.paper:P.white)
    if(i===1){
      panel.wall(u-.269,1.739,u+.269,2.056,v+.139,P.ink)
      letters(panel,'lecture',u,1.842,v+.15,.48,.125,P.paper)
    }else panel.wall(u-.233,2.073,u+.233,2.132,v+.137,i%2?P.ink:P.rust)
    for(let k=0;k<6;k++){
      const y=1.594-k*.076
      panel.wall(u-.264,y,u+.152+.032*(k%4),y+.015,v+.142,P.trim)
    }
  }
}

export function teaching(g,s){
  const {n,w,d,pass,gap}=s
  for(const side of sides){
    const f=side===1?g:g.batch.facade(s,2),z=d*.5
    const v=pass*side
    if(g.level<0){
      f.wall(-w*.49,4.67,w*.49,18.94,z+.089,P.slot,[0,0,Math.round(w/1.35),4])
      continue
    }
    const bays=ceil(w/6.62)
    for(let i=0;i<bays;i++){
      const x=((i+.5)/bays-.5)*w,p=w/bays
      const lower=Math.abs(x-v)>gap*.5+p*.5
      for(let k=lower&&side===-1?0:1;k<5;k++){
        const y=k*3.83+.93
        f.wall(x-p*.413,y,x+p*.413,y+2.38,z+.078,P.glass,[0,0,5,1])
      }
      if(g.level>0)f.box(x+p/2-.205,3.93,z+.17,.43,15.57,.39,i%4===3?P.cream:P.rose)
    }
    for(let k=1;k<=5;k++){
      const y=k*3.83+.09
      f.box(0,y,z+.14,w+.13,.33,.49,P.cream)
    }
    const end=g.batch.facade(s,side)
    const a=w/2
    end.wall(-d*.427,3.93,d*.427,19.46,a+.073,P.rose)
    end.wall(-side*d*.427,.1,side*(d/2-2.7),3.93,a+.073,P.rose)
    end.wall(-1.95,.4,1.95,18.69,a+.094,P.slot,[0,0,4,5])
    if(g.level>=1){
      f.box(v,3.414,z+.26,gap-.72,.82,.32,P.bronze)
      letters(f,'class'+n,v,3.542,z+.438,2.86,.58,P.gold)
      f.box(v,3.41,z+.452,gap-.89,.052,.07,P.brass)
      const back=side===1?g.batch.facade(s,2):g
      letters(back,'class'+n,-v,3.542,-z-.081,2.86,.58,P.gold)
    }
  }
  g.box(0,19.51,0,w+1.24,.39,d+1.22,P.plinth)
  g.box(0,19.9,0,w-.78,.091,d-.72,P.trim)
  if(g.level<1)return
  for(const sign of sides){
    const u=sign*(w*.5-8)
    g.box(u,19.99,0,8.76,1.52,6.22,P.sand)
    g.box(u,21.51,0,9.12,.21,6.71,P.cement)
    const start=pass+sign*gap/2,end=sign*w/2
    const span=Math.abs(end-start),count=Math.floor(span/3.02)
    for(let i=0;i<count;i++){
      const x=start+sign*(i+.5)*span/count
      if(n===1&&x> -18&&x<1.2)continue
      const v=d*.5-2.58
      g.wall(x-1.19,.92,x+1.19,3.32,v,P.glass,[0,0,3,1])
      if(g.level===2){
        g.box(x,.849,v+.04,2.53,.074,.143,P.cream)
        g.wall(x-1.19,2.68,x+1.19,2.728,v+.05,P.steel)
      }
    }
    if(g.level===2)notice(g,s,sign)
  }
  for(let i=-4;i<=4;i++)g.box(i*w/10,3.865,d/2-1.32,1.87,.066,.134,P.light)
}

export function northGate(g,s){
  const rear=g.batch.facade(s,2)
  for(const sign of sides){
    const x=sign*8.6
    for(const f of [g,rear]){
      f.box(x,1.73,1.856,1.46,9.34,.16,P.reveal)
      f.box(x,1.54,2.01,1.78,.23,.57,P.sand)
      f.box(x,10.86,2.06,1.94,.25,.61,P.sand)
      if(g.level>=1)for(let i=0;i<54;i++)f.box(x,1.937+i*.164,1.99,1.36,.064,.14,P.trim)
    }
    for(const y of [.39,1.39,10.68,11.93,12.37])g.box(x,y,0,3.99,.156,4.02,P.sand)
    g.box(sign*32.21,5.83,-.76,13.38,.22,2.21,P.cream)
    if(g.level>=1){
      for(let i=0;i<13;i++){
        const u=sign*(26.35+i*.964)
        g.box(u,1.12,.219,.863,3.55,.16,P.reveal)
        g.box(u,1.54,.306,.602,2.712,.104,P.sand)
      }
      for(let i=0;i<11;i++)g.box(sign*(10.92+i*1.403),2.22,-1.8,.094,1.242,.092,P.iron)
      g.box(sign*18.16,3.4,-1.8,15.03,.094,.092,P.iron)
    }
  }
  if(g.level<0)return
  g.box(-18.21,0,1.6,14.06,.53,1.22,P.plinth)
  g.box(-18.21,.54,2.14,13.83,.058,.093,P.trim)
  letters(g,'northwest',-18.21,.72,2.132,10.76,1.55)
  g.wall(15.19,.96,21.22,3.29,3.813,P.glass,[0,0,5,1])
  rear.wall(-21.21,.93,-15.22,3.21,.01,P.glass,[0,0,5,1])
  const side=g.batch.facade(s,1)
  side.wall(.13,.893,3.64,3.25,-15.094,P.glass,[0,0,3,1])
  g.box(18.21,2.84,3.872,2.41,.62,.142,P.ink)
  letters(g,'visitor',18.21,2.93,3.959,1.99,.462,P.white)
  const f=g.batch.facade(s,1)
  for(const sign of sides){
    for(let i=0;i<6;i++){
      const z=sign*6.597
      f.beam(-1.77+i*.42,.15,-1.11+i*.42,1.38,z,.053,.096,P.silver)
      f.beam(-1.77+i*.42,1.38,-1.11+i*.42,.15,z,.053,.096,P.silver)
    }
  }
}
