import {clock} from './clock.js'
import {shade} from './furniture.js'
import {P,letters} from './material.js'

const {PI,cos,sin}=Math
const sides=[-1,1]

function palm(g,side){
  const x=side*3.31,z=-8.904
  const h=side<0?5.117:5.564
  shade(g,x,z,1.642,1.642)
  g.rod([x,0,z],[x,.564,z],.813,P.walnut,12,.936)
  g.rod([x,.568,z],[x,.614,z],.884,P.hedge,12)
  g.rod([x,.516,z],[x,.592,z],.952,P.brass,12,.941,false)
  g.rod([x,.006,z],[x,.041,z],.836,P.iron,12,.838,false)
  g.rod([x,.465,z],[x,h,z],.245,P.bark,12,.196,false)
  if(g.level<1)return
  for(let i=0;i<18;i++){
    const y=.619+i*(h-.619)/18+.032*sin(i*1.683)
    const r=.266-.00243*i
    g.rod([x,y,z],[x,y+.044,z],r,P.scar,12,r-.013,false)
  }
  // The stiff rachis arches away from the trunk. Pairs of pointed
  // leaflets hang below it, leaving gaps against the skylight.
  const count=g.level===2?23:11,n=g.level===2?18:8
  for(let i=0;i<count;i++){
    const a=i*2.4+x,c=cos(a),s=sin(a)
    const reach=2.122-.76*i/count,rise=(i/count-.564)*3.732
    const v=(t,w=0)=>{
      const r=reach*t+.13*Math.abs(w)
      const y=h+rise*t+sin(t*PI)*.947-.242*Math.abs(w)
      return [x+c*r-s*w,y,z+s*r+c*w]
    }
    const leaf=i%3?P.hedge:P.brush
    for(let j=0;j<n;j++){
      const t=j/n,u=(j+1)/n,a=v(t),b=v(u)
      const w=.159+.132*sin(t*PI)-.139*t
      for(const sign of sides){
        const edge=sign*w
        g.quad(leaf,a,b,v(u+.087,edge),v(u+.029,edge),[0,0,1,1],[1,.98,.72,.84])
      }
    }
  }
}

function stairRail(g,side){
  const x=side*1.867
  const v=(t,h)=>[x,4.32*(1-t)+h,-21.35+t*10.05]
  for(const y of [.662,.917,1.146]){
    g.rod(v(0,y),v(1,y),y>1?.057:.028,P.silver,6)
  }
  for(let i=0;i<=16;i++)g.rod(v(i/16,.276),v(i/16,1.146),.034,P.steel,5,.034,false)
}

function classroom(g,u,y,sign){
  g.box(u,y,-10.528,1.631,2.483,.141,P.oxide)
  g.wall(u-.712,y+.038,u+.712,y+2.314,-10.433,P.walnut)
  g.wall(u-.589,y+1.283,u+.594,y+2.192,-10.401,P.slate,[0,0,2,1])
  g.box(u+sign*.58,y+.776,-10.413,.048,.447,.109,P.silver)
  g.box(u-sign*1.944,y+.917,-10.546,1.856,1.864,.191,P.oxide)
  g.wall(u-sign*1.944-.866,y+.994,u-sign*1.944+.866,y+2.715,-10.431,P.upperBand,[0,0,2,2])
}

function notices(g,x){
  g.wall(x-1.965,.756,x+1.965,2.626,-21.064,P.ivory)
  letters(g,'notice',x,2.332,-21.053,1.073,.236,P.indigo)
  for(let i=-2;i<=2;i++){
    const u=x+.757*i
    g.wall(u-.353,1.927,u+.353,2.174,-21.048,[P.jade,P.vermilion,P.indigo][(i+3)%3])
    g.wall(u-.338,.883,u+.338,1.921,-21.048,P.paper)
    for(let j=0;j<7;j++){
      const y=1.108+j*.101
      g.wall(u-.247,y,u+.226+.021*sin(j*7.15),y+.025,-21.036,P.frame)
    }
  }
}

function entrance(g){
  clock(g,0,9.147,.313,.829)
  g.box(0,3.471,.315,1.047,.314,.139,P.jade)
  letters(g,'northExit',0,3.515,.399,.907,.219,P.light)
  for(const sign of sides){
    const u=sign*6.496
    g.box(u,1.047,.324,2.918,1.596,.189,P.beech)
    g.wall(u-1.381,1.104,u+1.381,2.563,.429,P.ivory)
    const tint=sign<0?P.indigo:P.jade
    g.wall(u-1.379,2.161,u+1.379,2.561,.444,tint)
    letters(g,sign<0?'study':'lecture',u,2.211,.461,1.268,.288,P.paper)
    for(let j=0;j<4;j++){
      const x=u-1.297+j*.658
      g.wall(x,1.177,x+.591,2.104,.449,P.paper)
      g.wall(x+.039,1.783,x+.553,2.062,.461,j%2?tint:P.maroon)
      for(let i=0;i<6;i++){
        const y=1.259+.068*i
        g.wall(x+.084,y,x+.491+.038*sin(i*11+u),y+.016,.473,P.iron)
      }
    }
  }
  g.box(0,5.541,.269,12.396,2.491,.147,P.cream)
  letters(g,'xisu',0,6.369,.381,10.63,1.204,P.maroon)
  const line=[['xian',1.41],['international',3.488],['studies',1.728],['university',2.597]]
  let u=-4.936
  for(const [key,w] of line){
    letters(g,key,u+w/2,5.991,.383,w,.31,P.ink)
    u+=w+.216
  }
}

export function palmCourt(g,s){
  if(g.level>0)entrance(g.batch.facade(s,2))
  for(const side of sides){
    stairRail(g,side)
    palm(g,side)
    notices(g,side*5.231)
    const h=g.batch.facade(s,side)
    h.box(-side*14.73,.009,-10.521,29.075,.149,.16,P.iron)
    h.box(-side*14.73,4.324,-10.521,29.075,.149,.16,P.iron)
    for(let i=0;i<6;i++){
      const v=-2.481-i*4.847
      if(v> -21.35){
        classroom(h,v*side,0,side)
        g.box(side*9.14,3.912,v,1.762,.091,.366,P.steel)
        g.box(side*9.14,3.886,v,1.724,.027,.301,P.light)
      }
      classroom(h,v*side,4.32,side)
      g.box(side*9.14,9.224,v,1.762,.09,.366,P.light)
    }
    const v=side*1.181
    g.box(v,0,-.574,.078,.082,1.156,P.oxide)
    g.box(v,2.377,-.574,.078,.081,1.156,P.oxide)
    g.box(v,0,-1.144,.078,2.394,.077,P.oxide)
  }
  for(let j=0;j<7;j++){
    const z=.462+1.598*j
    for(const u of [.787,1.686])g.box(u,3.393,z,.032,.422,.041,P.iron)
    g.box(1.236,3.393,z,.941,.041,.051,P.iron)
  }
  for(let i=0;i<7;i++){
    const v=-2.875-i*3.87
    g.floor(-7.463,v-1.9,7.463,v+1.9,10.647,P.atriumLight)
    g.box(0,10.198,v-1.91,15.369,.492,.224,P.ivory)
  }
  for(let i=-4;i<=4;i++)g.box(1.619*i,10.534,-14.645,.083,.124,27.342,P.frame)
  g.wall(-6.145,5.188,6.145,9.668,-29.382,P.litBridge,[0,0,10,4])
  for(let i=-5;i<=5;i++)g.box(i*1.081,5.131,-29.346,.041,4.616,.044,P.oxide)
  for(let i=0;i<5;i++)g.box(0,5.171+i*1.131,-29.344,12.312,.036,.047,P.oxide)
  g.box(0,5.567,-29.31,3.21,1.744,.261,P.porcelain)
  letters(g,'hallD',0,5.946,-29.146,1.473,.981,P.indigo)
}

export function lobbyGlass(g){
  g.wall(-2.946,2.436,2.946,3.308,.124,P.daylight)
  for(const side of sides){
    g.wall(side*1.177,0,side*2.938,2.405,.124,P.daylight)
    const x=side*1.195
    g.quad(P.daylight,[x,0,0],[x,0,-1.131],[x,2.375,-1.131],[x,2.375,0])
  }
}
