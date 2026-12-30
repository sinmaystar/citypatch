import {P,letters} from './material.js'

export function boxWindows(g){
  for(const [x,y,z,w,h] of [[12.09,10.51,55.21,11.64,12.17],[11.5,22.68,40.39,10.46,10.21]]){
    const r=w/2-.86
    g.wall(x-r,y+.99,x+r,y+h-.81,z+.1,P.curtain,[0,0,4,2])
    if(g.level<0)continue
    g.box(x,y+h/2,z+.16,w-1.6,.47,.26,P.steel)
    g.box(x,y+h-.81,z+.14,w-.93,.19,.29,P.reveal)
    g.box(x,y+.91,z+.22,w-.93,.2,.47,P.cream)
    g.box(x,y+.93,z+.19,.16,h-1.69,.23,P.silver)
    for(const sign of [-1,1]){
      g.box(x+sign*(r+.08),y+.91,z+.18,.18,h-1.48,.32,P.cream)
      g.box(x+sign*(r*.5),y+.96,z+.16,.08,h-1.69,.17,P.steel)
    }
    const side=x-w/2-.094
    for(let j=0;j<2;j++){
      const base=y+.87+j*h*.46
      g.quad(P.clear,[side,base,23],[side,base,z-.7],[side,base+h*.37,z-.7],
        [side,base+h*.37,23],[0,0,Math.round((z-23)/2),1])
    }
  }
  for(const x of [10.06,16.41])for(const z of [46.9,53.34]){
    g.rod([x,-1,z],[x,10.53,z],.676,P.cream,g.level>0?16:7,.676,false)
  }
  for(const side of [-27.17,-16.22]){
    g.quad(P.clear,[side,7.63,36.22],[side,7.63,55.56],[side,18.45,55.56],[side,18.45,36.22],[0,0,9,3])
    g.box(side,11.82,45.86,.171,.179,19.53,P.silver)
    if(g.level===2)for(let i=0;i<9;i++){
      g.box(side,7.56,55.49-i*2.16,.18,11.03,.079,P.frame)
    }
  }
  g.wall(-27.04,11.92,-16.35,18.57,55.73,P.recess)
  g.wall(-27.04,7.61,-16.35,11.91,55.72,P.clear,[0,0,6,2])
  if(g.level<0)return
  for(let j=0;j<=6;j++)g.box(-27.06+j*1.785,7.59,55.76,.09,11,.17,P.frame)
  for(const y of [7.6,9.04,11.78,18.52])g.box(-21.7,y,55.83,10.91,.138,.18,P.silver)
  for(let i=0;i<9;i++)g.box(6.08,10.63+i*.421,39.32,.47,.114,29.25,P.silver)
  if(g.level<2)return
  for(let j=0;j<=44;j++){
    g.wall(-26.99+j*.239,12.07,-26.91+j*.239,18.5,55.81,P.iron)
  }
  for(let j=0;j<=27;j++)g.box(-26.84+j*.38,7.62,56.28,.053,1.31,.056,P.steel)
  g.box(-21.7,7.59,56.26,10.92,.14,1.06,P.frame)
  g.box(-21.7,8.93,56.28,10.92,.094,.09,P.silver)
}

function truss(g){
  for(const x of [-10.96,.26]){
    for(const sign of [-1,1])g.beam(x,13.25,x+sign*5.61,9.47,43.32,.161,.18,P.silver)
    g.box(x,9.52,43.31,.124,3.85,.133,P.silver)
  }
  g.box(-5.35,9.16,43.26,22.53,.37,.43,P.silver)
  g.box(-5.35,9.24,32.76,22.48,.103,20.22,P.clear)
  if(g.level>0){
    for(let i=-4;i<=4;i++){
      g.box(-5.35+i*2.79,9.103,32.76,.143,.19,20.43,P.frame)
      if(i%2===0)for(const z of [25.32,31.95,38.66]){
        g.box(-5.35+i*2.79,9.03,z,.112,.074,2.11,P.light)
      }
    }
    for(let i=0;i<9;i++)g.box(-5.35,9.154,22.74+i*2.51,22.51,.107,.1,P.silver)
  }
  for(const x of [-16.67,5.79]){
    g.rod([x,5.35,42.19],[x,9.26,42.19],.147,P.steel,8,.146,false)
  }
}

export function curtainWall(g){
  g.wall(-17.11,11.04,6.26,35.19,22.56,P.curtain,[0,0,12,6])
  if(g.level<0){
    g.wall(-17.11,5.36,17.11,11.07,22.56,P.glass,[0,0,17,1])
    return
  }
  for(const x of [-16.67,5.79]){
    g.box(x,11.09,22.76,.38,24.15,.4,P.frame)
  }
  truss(g)
  for(let i=1;i<6;i++)g.box(-16.74+i*3.799,11.07,22.74,.162,24.15,.33,P.frame)
  for(let i=0;i<=6;i++){
    const y=11.04+i*4.02
    g.box(-5.39,y,22.73,23.33,.18,.33,P.frame)
    if(i===6||g.level<1)continue
    if(i%2===0)for(let j=0;j<6;j++){
      const x=-16.74+j*3.799,a=j%2===0
      g.beam(x,y+(a?0:4),x+3.8,y+(a?4:0),22.72,.14,.12,P.steel)
    }
  }
  for(const x of [-16.67,5.79]){
    if(g.level===2)g.box(x,5.37,42.19,.29,3.04,.29,P.steel)
  }
}

function drinks(g){
  const x=-1.21
  g.box(x,2.39,-4.25,7.92,.89,.37,P.ink)
  letters(g,'coffeeBar',x,2.61,-4.042,2.74,.492,P.light)
  letters(g,'order',1.61,2.654,-4.04,.69,.37,P.white)
  letters(g,'pickup',-4.11,2.654,-4.04,.69,.37,P.white)
  for(const u of [-4.19,1.77])g.box(u,3.22,-4.24,.051,2.5,.051,P.iron)
  if(g.level<1)return
  g.box(-1.2,1.44,-8.55,7.12,1.43,.11,P.ink)
  letters(g,'coffee',-1.2,2,-8.45,1.04,.51,P.white)
  letters(g,'drink',-1.2,1.66,-8.45,2.54,.211,P.paper)
  g.box(-1.21,.148,-3.74,7.68,.046,.08,P.brass)
  g.box(-1.21,.974,-3.74,7.68,.046,.08,P.brass)
  g.box(-1.2,1.43,-8.48,7.46,.07,.27,P.brass)
  if(g.level===2){
    for(let j=0;j<55;j++)g.box(-4.94+j*.139,.15,-3.711,.016,.821,.022,P.oak)
    for(const u of [-3.86,-3.54,-3.22,-2.9,.56,.88,1.2,1.52]){
      g.box(u,1.51,-8.362,.242,.44,.19,P.oak)
      g.wall(u-.088,1.62,u+.088,1.86,-8.251,P.paper)
    }
    for(const u of [-3.64,-1.21,1.22]){
      g.rod([u,5.61,-6.76],[u,2.93,-6.76],.026,P.iron,5)
      g.rod([u,2.93,-6.76],[u,2.59,-6.76],.073,P.brass,12,.278)
      g.rod([u,2.608,-6.76],[u,2.55,-6.76],.253,P.light,12,.198)
    }
    for(const u of [-.986,-.622,-.258]){
      g.rod([u,1.26,-7.27],[u,1.56,-7.27],.059,P.silver,6,.068)
      g.rod([u,1.48,-7.22],[u+.166,1.48,-7.05],.023,P.iron,6)
    }
  }
  g.box(-.61,1.05,-7.68,1.38,.65,.49,P.steel)
  g.box(-.61,1.18,-7.42,1.23,.36,.19,P.iron)
  g.box(-.61,1.65,-7.37,1.33,.083,.24,P.silver)
  for(const x of [.98,1.42]){
    g.box(x,1.05,-7.64,.34,.58,.38,P.iron)
    g.rod([x,1.62,-7.65],[x,1.89,-7.65],.089,P.walnut,7,.151)
    g.rod([x,1.89,-7.65],[x,1.94,-7.65],.153,P.black,7)
  }
  for(const x of [-4.36,-4.19,-3.68,-3.51,-3.34,-2.98]){
    const z=x< -4?-4.14:-4.26
    g.rod([x,1.097,z],[x,1.271,z],.051,P.paper,7,.073)
    g.rod([x,1.27,z],[x,1.292,z],.079,P.ink,7)
  }
  g.box(1.64,1.09,-4.14,.107,.15,.094,P.frame)
  g.box(1.64,1.24,-4.14,.42,.27,.077,P.frame)
  g.wall(1.46,1.26,1.82,1.49,-4.093,P.screen)
  g.box(2.02,1.095,-4.19,.19,.165,.172,P.black)
}

function stools(g,s){
  for(const {x,z} of s.seats){
    g.box(x,.71,z,1.23,.072,.82,P.beech)
    g.box(x,.09,z,.16,.62,.16,P.iron)
    g.box(x,0,z,.63,.09,.56,P.frame)
    for(const sign of [-1,1]){
      g.box(x+sign*.84,.428,z,.47,.063,.44,P.oak)
      g.box(x+sign*1.049,.485,z,.066,.345,.44,P.walnut)
      for(const j of [-1,1])g.box(x+sign*.84,.01,z+.176*j,.407,.422,.056,P.iron)
    }
    if(g.level===2&&x<0){
      g.box(x-.06,.785,z,.25,.031,.29,P.ink)
      g.box(x-.06,.819,z,.237,.016,.28,P.paper)
      g.rod([x+.37,.783,z],[x+.37,.942,z],.043,P.cream,8,.071)
    }
  }
}

export function cafe(g,s){
  drinks(g)
  stools(g,s)
  g.box(-12.5,2.32,-3.72,7.71,.59,.23,P.red)
  letters(g,'burger',-12.5,2.374,-3.58,1.91,.46,P.cream)
  g.wall(-15.86,.96,-9.14,2.32,-3.72,P.recess)
  g.box(-12.5,.934,-3.68,7.29,.089,.29,P.ivory)
  for(const sign of [-1,1]){
    g.wall(sign*3.32,.065,sign*17.1,5.71,22.44,P.curtain,[0,0,7,2])
    for(const x of [3.33,5.31,7.27,11.17,15.11])g.box(sign*x,0,22.204,.115,5.72,.6,P.frame)
    g.box(sign*5.56,1.03,16.57,4.68,.078,1.09,P.white)
    g.box(sign*5.56,2.73,16.57,4.48,.62,.19,P.jade)
    letters(g,'language',sign*5.56,2.821,16.69,1.99,.441,P.white)
    for(const x of [3.82,7.31])g.box(sign*x,3.35,16.57,.051,2.37,.051,P.iron)
    if(g.level<1)continue
    for(const x of [3.03,8.95,14.66])for(const z of [-5.71,1.43,7.99,15.24,20.47]){
      g.box(x*sign,5.607,z,2.92,.116,.28,P.light)
    }
  }
  g.box(0,3.54,22.48,34.2,.14,.23,P.frame)
  g.box(0,3.11,22.52,7.26,.492,.36,P.ink)
  letters(g,'xisuLibrary',0,3.173,22.718,4.12,.373,P.cream)
  for(const sign of [-1,1]){
    g.box(sign*3.39,0,22.53,.13,3.18,.3,P.silver)
    g.box(sign*4.23,1.27,22.51,1.56,.053,.1,P.ochre)
    g.box(sign*3.57,1.02,22.68,.064,.71,.063,P.silver)
  }
  if(g.level===2)for(let i=0;i<6;i++){
    g.box(0,.003,23.02+i*.154,6.65,.012,.076,P.frame)
  }
}
