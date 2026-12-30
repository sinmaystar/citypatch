import {P,letters} from './material.js'
import {boxWindows,curtainWall} from './atrium.js'

const {sqrt}=Math
const top=37.68

function bay(g,s,i){
  const {radius,ring}=s
  const [x,z]=ring[i],[u,v]=ring[i+1]
  const point=(t,r,y)=>[(x+(u-x)*t)*r,y,(z+(v-z)*t)*r]
  const panel=(r,y,h,p,l=0,b=1,uv)=>{
    g.quad(p,point(l,r,y),point(b,r,y),point(b,r,y+h),point(l,r,y+h),uv)
  }
  const slab=(y,r,a,p)=>{
    g.quad(p,point(0,r,y),point(1,r,y),point(1,a,y),point(0,a,y))
  }
  const roof=[0,33.7,0]
  g.quad(P.cement,roof,point(0,radius,33.7),point(1,radius,33.7),roof)
  if(g.level<0){
    panel(radius,-1.36,35.06,P.slot,0,1,[0,0,4,7])
    return
  }
  panel(radius,-1.36,35.06,P.buff)
  panel(radius+.09,.25,2.41,P.slate,.08,.91,[0,0,4,1])
  for(let j=0;j<6;j++){
    const y=3.4+j*4.83
    panel(radius+.15,y,3.34,P.glass,.071,.928,[0,0,5,1])
    panel(radius+.23,y+3.37,.22,P.reveal,.052,.946)
    panel(radius+.41,y+4.45,.28,P.facing)
    if(g.level<1)continue
    for(let k=0;k<3;k++){
      const h=y+.37*k+.28
      panel(radius+.56,h,.18,P.joint,.041,.959)
      slab(h+.18,radius+.56,radius+.19,P.sand)
    }
    for(const t of [.08,.5,.92])panel(radius+.58,y,1.29,P.steel,t-.007,t+.007)
  }
  panel(radius+.39,3.04,.36,P.facing)
  panel(radius+.45,3.41,30.31,P.sand,0,.057)
  panel(57,35.84,.47,P.silver)
  panel(51.78,35.84,.47,P.silver)
  if(g.level<1)slab(36.31,57,51.78,P.cream)
  else{
    slab(36.31,57,56.63,P.cream)
    slab(36.31,52.11,51.78,P.cream)
    for(const r of [52.47,53.24,54.21,55.19,56.2])slab(36.17,r+.055,r-.055,P.iron)
  }
  if(i===0||i===ring.length-2){
    const t=i===0?0:1
    g.quad(P.silver,point(t,51.78,35.84),point(t,57,35.84),point(t,57,36.32),point(t,51.78,36.32))
  }
  const column=point(.02,54.13,33.42)
  g.rod(column,point(.02,54.13,36.21),.163,P.silver,5,.153,false)
  if(g.level<1)return
  for(const r of [56.2,55.19,54.21,53.24,52.5])panel(r,35.91,.28,P.steel)
  for(const t of [.02,.26,.5,.74]){
    const a=point(t-.014,51.78,35.84),b=point(t+.014,51.78,35.84)
    g.quad(P.cream,a,b,point(t+.014,57,35.84),point(t-.014,57,35.84))
  }
  g.rod(column,point(.02,56.77,36.19),.109,P.silver,5,.095,false)
}

function wing(g,s){
  const {half,end}=s
  for(const side of [-1,1]){
    const t=side*half,a=side*17.1,x=side<0?-27.44:24
    g.quad(P.cement,[0,33.7,0],[t,33.7,end],[a,33.7,22.36],[0,33.7,22.36])
    g.quad(P.buff,[x,-1,end],[x,-1,33.9],[x,10.64,33.9],[x,10.64,end])
    g.quad(P.buff,[a,-1,34],[a,-1,-8.87],[a,33.7,-8.87],[a,33.7,34])
  }
  g.wall(34.71,4.39,50.24,19.25,39.572,P.clear,[0,0,10,7])
  for(let i=0;i<=14;i++){
    const y=4.3+i*1.07
    g.box(42.47,y,39.81,15.91,.179,1.27,i%2?P.steel:P.silver)
  }
  if(g.level<1)return
  for(let i=0;i<=5;i++){
    g.box(34.75+i*3.1,4.21,39.81,.118,15.22,.6,P.steel)
  }
  g.wall(48.31,4.05,50.58,19.17,36.92,P.slate,[0,0,2,4])
}

function arch(g,s){
  for(const {pts,y} of s.front){
    const at=(i,h)=>[pts[i][0],h,pts[i][1]]
    const end=pts.length-1
    for(let i=0;i<=end;i++){
      const j=(i+1)%(end+1)
      g.quad(P.facing,at(i,y),at(j,y),at(j,top),at(i,top))
      if(i<=1||i===end)continue
      const back=(i,h)=>[pts[i][0],h,pts[0][1]]
      g.quad(P.cream,at(i,top),at(j,top),back(j,top),back(i,top))
      g.quad(P.reveal,back(i,y),back(j,y),at(j,y),at(i,y))
    }
  }
  if(g.level<0)return
  for(const [i,id] of ['tu','shu','guan'].entries()){
    const x=-.26+(i-1)*4.27
    letters(g,id,x,34.38,sqrt(s.radius*s.radius-x*x)+.24,1.79,2.14,P.bronze)
  }
  letters(g,'english',-.26,32.72,s.radius+.12,8.09,1.14,P.iron)
}

export function drum(g,s){
  for(let i=0;i<s.ring.length-1;i++)bay(g,s,i)
  arch(g,s)
  wing(g,s)
  boxWindows(g)
  curtainWall(g)
}

export function flagCourt(g){
  const n=g.level===2?14:6
  g.box(0,-.45,0,8.46,.91,7.77,P.granite)
  g.box(0,.46,0,7.82,.24,7.18,P.ivory)
  g.rod([0,.67,0],[0,21.33,0],.145,P.silver,n,.071)
  g.rod([0,21.3,0],[0,21.48,0],.126,P.brass,n,.041)
  if(g.level<0)return
  for(const sign of [-1,1]){
    for(const y of [.74,1.46]){
      g.box(0,y,sign*3.38,7.49,.17,.22,P.ivory)
      g.box(sign*3.64,y,0,.22,.17,6.8,P.ivory)
    }
    for(let i=-4;i<=4;i++){
      g.box(i*.91,.68,sign*3.38,.184,.88,.179,P.ivory)
      if(g.level===2)g.rod([i*.91,1.54,sign*3.38],[i*.91,1.79,sign*3.38],.156,P.ivory,6,.081)
      if(i>-4&&i<4)g.box(sign*3.64,.68,i*.846,.184,.88,.179,P.ivory)
    }
  }
}

export function stairBorder(g,s){
  const {d,w,rise}=s
  const at=(u,t,b)=>[u*w,rise*t+b,(t-.5)*d]
  for(const side of [-.5,.5]){
    g.quad(P.trim,at(side,0,-7),at(side,1,-7),at(side,1,.32),at(side,0,.32))
    g.quad(P.hedge,at(side,0,.32),at(side,1,.32),at(side,1,.76),at(side,0,.76))
  }
  g.quad(P.brush,at(-.5,0,.76),at(.5,0,.76),at(.5,1,.76),at(-.5,1,.76))
  g.quad(P.hedge,at(-.5,1,.3),at(.5,1,.3),at(.5,1,.76),at(-.5,1,.76))
  g.quad(P.trim,at(-.5,1,-.43),at(.5,1,-.43),at(.5,1,.3),at(-.5,1,.3))
  g.quad(P.hedge,at(-.5,0,0),at(.5,0,0),at(.5,0,.76),at(-.5,0,.76))
}
