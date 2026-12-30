import {P,letters} from './material.js'
import {shelf,shade,desk} from './furniture.js'

const {cos,sin,PI}=Math
const sides=[-1,1]

function archive(g){
  const z=-5.48
  shade(g,0,z,3.14,3.14)
  g.floor(-1.46,z-1.46,1.46,z+1.46,1.038,P.paper)
  // A small relief map of the walled city. Each side opens at its gate.
  for(let i=0;i<4;i++){
    const f=g.batch.facade({...g.frame.site,...center(g,0,z),angle:g.frame.site.angle+i*PI/2})
    const x=i%2?.86:1.21,v=i%2?1.21:.86
    for(const sign of sides){
      f.box(sign*(x+.1)/2,1.038,v,x-.1,.044,.037,P.bronze)
      f.box(sign*x,1.038,v,.084,.091,.081,P.iron)
      f.box(sign*(v+.098)/2,1.04,0,v-.098,.005,.061,P.ochre)
    }
    f.box(0,1.038,v,.217,.065,.108,P.walnut)
    f.box(0,1.103,v,.227,.019,.119,P.tile)
    f.box(0,1.122,v,.169,.028,.084,P.rose)
    f.box(0,1.15,v,.183,.012,.096,P.tile)
    f.box(0,.752,1.55,1.77,.186,.033,P.ink)
    letters(f,'history',0,.777,1.571,.886,.137,P.gold)
  }
  for(let k=0;k<3;k++){
    const r=.172-k*.033
    g.box(0,1.038+k*.048,z,r,.034,r,P.rust)
    g.box(0,1.072+k*.048,z,r+.023,.014,r+.023,P.tile)
  }
}

function center(g,x,z){
  return {x:g.frame.site.x+g.frame.c*x-g.frame.s*z,z:g.frame.site.z+g.frame.s*x+g.frame.c*z}
}

function entrance(g,s){
  const back=g.batch.facade(s,2),z=s.d/2
  for(const sign of sides){
    const u=sign*3.48
    g.box(u,0,z-.107,.129,3.48,.277,P.silver)
    g.box(sign*4.37,.07,z+.026,1.523,.137,.045,P.steel)
    g.box(sign*3.77,.873,z+.132,.044,.813,.071,P.silver)
    for(let j=0;j<13;j++)g.box(sign*(3.48+1.697*j),.01,z-.107,.061,5.42,.317,P.frame)
    for(const h of [1.1,1.17,3.39])g.box(sign*14.65,h,z-.091,22.21,.046,.297,P.silver)
    for(const v of [1.58,3.28]){
      const x=sign*v
      g.box(x,.035,10.98,.146,.129,1.14,P.iron)
      g.box(x,.973,10.98,.155,.087,1.118,P.frame)
      g.box(x,1.061,11.27,.129,.011,.231,P.jade)
      g.box(x,.872,11.537,.104,.047,.014,P.screen)
    }
    const x=sign*11.8
    shade(g,x,9.14,5.68,1.18)
    g.box(x,.95,9.14,5.83,.11,1.246,P.sand)
    g.box(x,.27,9.72,4.95,.053,.069,P.brass)
    letters(g,sign>0?'returns':'information',x,.456,9.714,1.931,.319,P.paper)
    for(const side of sides){
      const u=x+side*1.25
      g.box(u,1.06,9.14,.511,.032,.22,P.frame)
      g.box(u,1.09,9.14,.09,.271,.071,P.steel)
      g.box(u,1.24,9.14,.64,.385,.059,P.iron)
      g.wall(u-.29,1.26,u+.29,1.605,9.175,P.screen)
    }
    g.box(sign*5.1,1.16,8.28,1.13,.619,.471,P.frame)
    g.wall(sign*5.1-.517,1.214,sign*5.1+.517,1.717,8.528,P.screen)
    letters(g,'returns',sign*5.1,1.381,8.54,.79,.172,P.white)
  }
  g.box(0,3.346,z-.067,7.13,.131,.398,P.steel)
  g.box(0,3.607,z+.029,6.28,1.082,.143,P.ink)
  letters(g,'nw',0,3.741,z+.114,5.38,.804,P.paper)
  back.box(0,3.607,-z+.247,6.28,1.082,.143,P.ink)
  letters(back,'quiet',0,3.797,-z+.326,4.15,.647,P.paper)
}

export function reading(g,s){
  const {w,d}=s
  g.floor(-w/2,d/2,w/2,-d/2,5.49,P.ivory)
  for(const row of s.tables)desk(g,row)
  if(g.level<2){
    for(const {x,z,w,d} of s.shelves)g.box(x,.03,z,w,2.27,d,P.oak)
    return
  }
  for(const rack of s.shelves)shelf(g,rack)
  entrance(g,s)
  archive(g)
  g.box(0,0,-d/2+.027,w,.16,.094,P.oak)
  g.box(0,1.27,-d/2+.035,8.39,2.34,.136,P.walnut)
  letters(g,'archive',0,1.891,-d/2+.123,6.93,1.098,P.gold)
  for(const sign of sides){
    const side=g.batch.facade(s,sign)
    side.box(0,.01,-w/2+.062,d-.76,.73,.126,P.oak)
    side.box(0,.75,-w/2+.122,d-.76,.029,.094,P.brass)
    for(let i=-2;i<=2;i++){
      const x=4.788*i
      side.box(x,1.37,-w/2+.086,2.74,1.72,.136,P.bronze)
      side.wall(x-1.31,1.421,x+1.31,3.043,-w/2+.17,P.paper)
      for(let j=0;j<15;j++){
        const a=x-1.21+j*.157
        const h=.528+.238*sin(j*.74+i)+.41*cos(j*.899)
        side.wall(a,1.532,a+.122,1.533+Math.abs(h),-w/2+.181,P.reveal)
      }
    }
  }
  for(let j=-6;j<=6;j++){
    const u=j*3.953
    g.box(u,5.329,0,.113,.158,d-.1,P.cement)
    for(let i=-3;i<=3;i++){
      const z=i*3.772
      g.box(u,5.251,z,.25,.094,2.56,P.steel)
      g.box(u,5.236,z,.209,.017,2.483,P.light)
    }
  }
  for(const [z,key] of [[6.4,'reading'],[-1.79,'quiet']]){
    g.box(0,3.16,z,3.53,.588,.068,P.jade)
    letters(g,key,0,3.249,z+.044,1.8,.38,P.paper)
    for(const u of sides)g.rod([u*1.08,3.74,z],[u*1.08,5.51,z],.014,P.iron,5)
  }
}

function chalk(g,z){
  const at=(x,y)=>[x,y,z]
  for(let i=-8;i<=8;i++){
    const x=i*.194
    g.wall(x-.012,1.816,x+.012,1.932,z,P.paper)
    g.wall(-.041,1.866+x*.451,.041,1.884+x*.451,z,P.paper)
  }
  g.wall(-1.801,1.864,1.801,1.889,z,P.paper)
  g.wall(-.012,1.058,.012,2.692,z,P.paper)
  for(let i=0;i<44;i++){
    const a=(i-22)*.076,b=a+.076,y=t=>1.874+.38*sin(3.175*t)
    g.quad(P.paper,at(a,y(a)),at(b,y(b)),at(b,y(b)+.028),at(a,y(a)+.028))
  }
}

export function classroom(g,s){
  const {w,d}=s
  const rear=-d/2+.337
  g.box(0,.82,rear,7.78,2.17,.15,P.silver)
  g.wall(-3.77,.897,3.77,2.919,rear+.087,P.jade)
  g.box(0,.794,rear+.169,7.786,.068,.267,P.steel)
  for(const table of s.tables)desk(g,table,false)
  if(g.level<2)return
  chalk(g,rear+.1)
  g.box(1.86,.857,rear+.214,.19,.055,.085,P.oak)
  for(let i=0;i<4;i++)g.box(.61+.14*i,.867,rear+.207,.091,.021,.018,i>1?P.paper:P.gold)
  g.box(0,.99,-3.24,1.803,.074,.921,P.walnut)
  g.box(.496,1.067,-3.45,.528,.19,.31,P.steel)
  for(const side of sides)g.box(side*(w/2-.416),.04,d/2,.05,2.63,.446,P.oak)
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    g.box(3.147*i,3.752,j*2.977,.346,.117,1.449,P.frame)
    g.box(3.147*i,3.724,j*2.977,.29,.036,1.376,P.light)
  }
  g.box(0,3.163,.04,.051,.68,.051,P.steel)
  g.box(0,3.017,.04,.469,.161,.314,P.white)
  g.rod([-.14,3.082,-.11],[-.14,3.082,-.173],.057,P.frame,8)
  g.rod([-.14,3.082,-.17],[-.14,3.082,-.18],.041,P.glass,8)
  const x=w/2-3.02
  g.box(x,2.262,d/2+.017,1.29,.51,.093,P.ink)
  letters(g,'study',x,2.349,d/2+.072,.98,.327,P.paper)
  for(let i=-3;i<=3;i++){
    if(i===2)continue
    const x=i*1.62
    g.box(x,1.24,d/2+.052,1.56,1.831,.242,P.steel)
    g.wall(x-.724,1.314,x+.724,3.016,d/2+.191,P.glass,[0,0,2,2])
    const v=d/2-.231
    g.wall(x-.73,1.283,x+.73,3.026,v,P.clear,[0,0,2,2])
    g.box(x,1.247,v,1.603,.044,.24,P.cream)
    g.box(x,1.276,v-.016,.04,1.74,.057,P.steel)
  }
}
