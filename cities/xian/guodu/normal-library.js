import {eaves} from './eaves.js'
import {P,letters} from './material.js'
import {shade} from './furniture.js'

const sides=[-1,1]

function windows(g,x,z,w,h,count,rows,first=0){
  if(g.level<0){
    g.wall(x-w*.466,.32+h*first/rows,x+w*.466,h-.69,z+.26,P.slot,[0,0,count,rows])
    return
  }
  const pitch=w/count,r=pitch*.36
  for(let j=first;j<rows;j++){
    const y=.69+j*(h-.41)/rows
    for(let i=0;i<count;i++){
      const u=x-w*.5+(i+.5)*pitch
      g.wall(u-r,y,u+r,y+(h-.41)*.63/rows,z+.141,P.glass,[0,0,3,1])
    }
    if(g.level>0)g.box(x,y-.326,z+.109,w,.28,.49,P.cream)
  }
}

function centre(g){
  for(const sign of sides){
    for(const [y,h] of [[6.41,18.93],[26.43,9.19]]){
      if(sign===1)g.wall(-4.04,y,4.04,y+h,18.697,P.curtain,[0,0,6,Math.round(h/1.6)])
      g.wall(sign*5.12,y,sign*6.63,y+h,18.697,P.slate,[0,0,1,Math.round(h/1.6)])
    }
    windows(g,sign*12.23,18.56,4.12,35.9,1,8,2)
    if(g.level<0)continue
    for(const x of [4.66,7.44,9.82,15.42]){
      g.box(x*sign,6.11,18.72,.52,30.93,.86,P.cream)
      g.box(x*sign,34.51,18.94,.91,1.84,.71,P.sand)
      g.box(x*sign,35.84,19.11,1.17,.49,.86,P.cream)
    }
  }
  for(const [j,name] of ['tu','shu','guan'].entries()){
    const y=19.26-j*4.78
    letters(g,name,0,y,18.974,3.46,3.53,P.bronze)
    letters(g,name,-.132,y+.13,19.132,3.46,3.53,P.gold)
  }
  if(g.level<0)return
  for(const y of [6.13,25.32,35.54])g.box(0,y,18.81,16.46,.69,.94,P.sand)
  g.box(0,36.26,0,39.97,.36,37.61,P.cream)
  g.wall(-13.4,37.91,13.4,39.38,15.72,P.blue,[0,0,18,1])
  for(const x of [-10,-5,0,5,10])g.box(x,37.82,15.81,.32,1.59,.33,P.cream)
}

function wings(g,sign){
  const x=sign*70
  const a=sign*48.41
  const z=sign>0?28.36:29.48
  for(let i=0;i<4;i++){
    const u=sign*(23.39+5.28*i)
    g.wall(u-1.896,.58,u+1.896,4.32,18.69,P.glass,[0,0,2,2])
    g.wall(u-1.896,5.49,u+1.896,24.71,18.69,P.curtain,[0,0,3,12])
    for(const j of sides){
      const p=u+j*1.12
      g.wall(p-.74,25.83,p+.74,29.89,18.69,P.blue,[0,0,1,2])
    }
    if(g.level>0){
      for(let j=0;j<6;j++)g.box(u,5.34+j*3.83,18.83,3.91,.109,.24,P.frame)
    }
  }
  if(g.level>=0){
    for(const y of [4.44,24.73,30.07,31.34])g.box(sign*31.32,y,18.94,21.56,.54,.97,P.cream)
    g.box(sign*31.32,31.65,.08,21.79,.69,38.78,P.tile)
    g.box(sign*31.32,32.34,.08,21.47,.24,38.47,P.trim)
    g.box(sign*31.32,32.58,0,19.7,.118,37.82,P.cement)
  }
  g.wall(a-4.02,30.42,a+4.02,33.37,19.379,P.clear,[0,0,4,2])
  g.wall(a-1.16,19.9,a+1.16,25.74,19.379,P.glass,[0,0,2,4])
  g.wall(a-3.13,26.59,a+3.13,29.24,19.375,P.glass,[0,0,5,1])
  windows(g,a-sign*3.61,19.23,2.91,25.81,1,6)
  windows(g,x,z,15.27,18.15,4,5)
  for(const d of sides)windows(g,x+13.28*d,z,10.97,21.29,3,5)
  if(g.level<0)return
  for(const y of [34.18,35.32]){
    g.box(a,y,9.03,14.16,.514,21.31,P.cream)
    g.box(a,y-.14,9.03,13.87,.174,21.03,P.trim)
  }
  g.box(x,18.77,.4,39.79,.43,56.04,P.trim)
  g.box(x,19.2,.4,38.9,.29,55.99,P.cream)
  for(const d of sides){
    const u=x+d*13.28
    g.box(u,20.44,z-5.56,11.91,.59,11.91,P.cream)
    g.box(u,21.03,z-5.56,12.19,.25,12.19,P.trim)
  }
}

export function snnu(g,s){
  eaves(g,s)
  centre(g)
  const rear=g.batch.facade(s,2)
  if(g.level<0)g.wall(-15.84,.12,15.84,6.12,12.91,P.glass,[0,0,16,3])
  windows(rear,0,18.4,31.49,36.28,6,8)
  for(const sign of sides){
    wings(g,sign)
    windows(rear,sign*29.3,18.4,26.61,31.38,6,7)
    windows(rear,-sign*70,sign>0?27.48:27.6,38.77,18.7,8,5)
    windows(rear,sign*46.23,19.43,7.44,31.37,2,7)
    const side=g.batch.facade(s,sign)
    windows(side,0,89.59,54.69,18.6,11,5)
    windows(side,sign*9.03,55.01,19.91,35.69,4,8,4)
    windows(side,-sign*10.3,55.01,18.19,31.41,4,7,4)
    if(g.level>0){
      for(const x of [6.93,10.64,13.89]){
        g.box(sign*x,0,17.72,1.49,.42,1.94,P.plinth)
        g.box(sign*x,5.49,17.72,1.46,.39,1.92,P.sand)
      }
    }
  }
}

function books(g,x,z,j){
  const tones=[P.ink,P.jade,P.red,P.bronze,P.ochre]
  for(const sign of sides)for(let i=0;i<6;i++){
    const u=x+(i-2.5)*.65,v=z+sign*.39
    const w=.198+.025*(i%2),p=tones[(i+j)%tones.length]
    g.box(u,.826,v,w,.306,.064,p)
    g.box(u,.837,v,w-.016,.297,.048,P.paper)
    g.box(u,.822,v+.061*sign,w+.046,.04,.039,P.brass)
    g.box(u,.883,v+.039*sign,w-.036,.017,.011,P.gold)
    g.box(u,1.025,v+.039*sign,w-.052,.031,.011,P.paper)
  }
}

export function lobby(g,s){
  const z=s.d/2
  g.box(0,3.77,z,8.49,.199,.179,P.silver)
  for(const sign of sides){
    const x=sign*4.17
    g.box(x,0,z-.14,.193,3.78,.53,P.silver)
    g.box(x,.98,z+.145,.061,.729,.089,P.steel)
    g.box(sign*9.99,1.3,z+.082,11.66,.081,.112,P.silver)
    g.box(sign*8.36,1.08,-7.64,3.99,.39,.24,P.bronze)
    letters(g,'enquiry',sign*8.36,1.125,-7.505,1.361,.261,P.paper)
  }
  g.box(0,4.19,z+.069,7.14,1.241,.138,P.jade)
  letters(g,'library',0,4.366,z+.163,2.76,.884,P.gold)
  g.box(0,2.42,-z+.112,9.09,1.64,.21,P.bronze)
  letters(g,'snnu',0,2.771,-z+.251,6.82,.912,P.gold)
  if(g.level<2)return
  for(const sign of sides){
    const wall=g.batch.facade(s,sign)
    wall.box(0,0,-s.w/2+.092,s.d-.35,.84,.218,P.walnut)
    wall.box(0,.84,-s.w/2+.139,s.d-.34,.063,.174,P.brass)
    for(let j=-2;j<=2;j++){
      const a=j*3.51
      const b=-s.w/2+.141
      wall.box(a,1.708,b,1.826,2.42,.116,P.oak)
      wall.wall(a-.85,1.785,a+.85,4.051,b+.074,P.paper)
      const field=(p,x,y)=>[a+x,y,b+.092+p*.008]
      for(let k=0;k<3;k++){
        const peak=2.784-.194*k+.113*(j%2)
        const shade=x=>peak+.184*Math.cos(x*3.44+j+2*k)+.11*Math.cos(8.9*x+j)
        for(let n=-10;n<10;n++){
          const x=n*.077,t=x+.077
          wall.quad([P.steel,P.trim,P.frame][k],field(k,x,1.92),field(k,t,1.92),
            field(k,t,shade(t)),field(k,x,shade(x)))
        }
      }
      wall.rod([a-.41,3.45,b+.102],[a-.41,3.45,b+.128],.118,P.rust,12)
    }
    const u=sign*9
    for(const [j,v] of [-2.09,1.38,5.76].entries()){
      shade(g,u,v,4.26,1.27,P.granite)
      books(g,u,v,j)
    }
    for(let n=0;n<2;n++){
      const x=u+(n-.5)*3.4
      g.box(x,1.09,-7.64,.489,.047,.248,P.ink)
      g.box(x,1.1,-7.64,.109,.214,.082,P.steel)
      g.box(x,1.314,-7.64,.578,.35,.068,P.frame)
      g.wall(x-.26,1.341,x+.26,1.642,-7.596,P.screen)
    }
    g.box(u,3.27,5.79,3.74,.63,.074,P.jade)
    letters(g,'newBooks',u,3.371,5.837,1.737,.392,P.paper)
    for(const x of [-1.46,1.46])g.rod([u+x,3.9,5.79],[u+x,6.16,5.79],.017,P.iron,5)
  }
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
    const x=i*4.34,v=j*4.34
    g.box(x,5.91,v,1.23,.239,1.23,P.steel)
    g.box(x,5.84,v,1.06,.077,1.06,P.light)
  }
}
