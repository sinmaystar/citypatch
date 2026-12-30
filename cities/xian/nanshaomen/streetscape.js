import {P,label} from './finish.js'

export function stripe(batch,s){
  const g=batch.facade(s),{angle,w,d,finish}=s
  const n=Math.ceil(w/4.5),c=Math.cos(angle),b=Math.sin(angle)
  const offset=finish==='marking'?.032:finish==='studs'?.022:.017
  const point=(x,z)=>[x,s.height(s.x+x*c-z*b,s.z+x*b+z*c)-s.y+offset,z]
  for(let i=0;i<n;i++){
    const x=i*w/n-w/2,u=(i+1)*w/n-w/2
    g.quad(P[finish],point(x,d/2),point(u,d/2),point(u,-d/2),point(x,-d/2),
      [x,0,u,d])
  }
}

export function fence(batch,s){
  const g=batch.facade(s),a=s.w/2,n=Math.ceil(s.w/2.82)
  g.box(0,.183,0,s.w,.052,.062,P.white)
  g.box(0,.72,0,s.w,.057,.061,P.white)
  if(g.level<2)return
  for(let i=0;i<=n;i++){
    const x=s.w*i/n-a
    g.box(x,-.205,0,.089,1.107,.083,P.white)
    g.box(x,-.237,0,.252,.34,.296,P.dark)
    g.box(x,.816,0,.104,.067,.101,P.ocean)
  }
  g.wall(-a,.224,a,.887,0,P.picket,[0,0,Math.round(s.w/.218),1])
}

export function bed(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2
  g.box(0,-.29,0,s.w,.524,s.d,P.granite)
  g.box(0,.228,0,s.w-.327,.394,s.d-.705,P.leaf)
  if(g.level<2)return
  g.floor(-a+.116,-b+.106,a-.116,b-.106,.241,P.walnut)
  for(const side of [-1,1]){
    g.box(0,.195,side*(b-.048),s.w,.052,.105,P.cream)
    for(let i=0;i<73;i++){
      const u=(i+.5)*s.w/73-a
      const z=side*(b-.223+.072*Math.sin(i*3.51)),y=.423+.063*Math.cos(i*1.29)
      g.quad(P.leaf,[u-.11,.24,z],[u+.093,.24,z],[u+.121,y,z+.092],[u-.124,y,z+.045])
      g.floor(u-.06,z-.064,u+.069,z+.071,y,i%3?P.sunflower:P.vermilion)
    }
  }
}

export function blade(batch,s){
  const g=batch.facade(s)
  g.rod([0,-.338,0],[0,3.478,0],.068,P.silver,8)
  g.rod([0,-.364,0],[0,.247,0],.132,P.iron,8)
  g.box(0,2.51,0,2.312,.995,.148,P.silver)
  for(const i of [0,2]){
    const f=batch.facade(s,i)
    const face=s.name==='changan'?P.jade:P.ocean
    f.wall(-1.117,2.548,1.117,3.471,.081,face)
    label(f,s.name,0,2.825,.104,2.093,.593,P.letter)
    label(f,s.name+'En',0,2.588,.104,1.947,.196,P.letter)
  }
}

export function guide(batch,s){
  const g=batch.facade(s),x=-3.86,z=.156
  g.rod([0,-.417,0],[0,8.704,0],.186,P.zinc,8,.127)
  g.rod([0,-.208,0],[0,.631,0],.232,P.iron,8,.207)
  g.box(x,5.37,0,s.w,3.25,s.d,P.zinc)
  for(const y of [5.771,8.103]){
    g.rod([0,y,-.168],[x-3.251,y,-.168],.104,P.silver,6)
    g.box(-.108,y-.134,0,.284,.266,.348,P.iron)
  }
  g.wall(x-3.304,5.43,x+3.304,8.56,z,P.white)
  g.wall(x-3.251,5.486,x+3.251,8.51,z+.015,P.road)
  label(g,s.through,x,7.626,z+.041,3.75,.867,P.road)
  label(g,s.through+'En',x,7.369,z+.041,3.716,.251,P.road)
  g.wall(x-.062,5.739,x+.062,7.06,z+.041,P.white)
  for(const side of [-1,1]){
    const u=x+side*1.359
    g.wall(Math.min(x,u),6.221,Math.max(x,u),6.33,z+.041,P.white)
    g.beam(x,7.08,x+side*.219,6.833,z+.041,.104,.014,P.white)
    for(const dir of [-1,1])g.beam(u,6.223,u-side*.206,6.223+dir*.189,z+.041,.091,.014,P.white)
    const name=side<0?s.left:s.right
    label(g,name,x+side*2.299,6.041,z+.041,1.634,.605,P.road)
    label(g,name+'En',x+side*2.299,5.841,z+.041,1.548,.193,P.road)
  }
  if(g.level<2)return
  for(let j=0;j<8;j++)g.box(x-3+j*.859,5.487,-.161,.041,3.011,.071,P.iron)
}
