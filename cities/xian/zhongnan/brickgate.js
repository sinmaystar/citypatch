import {P,tablet} from './finishes.js'

function masonry(f,left,right,low,high,front,back,p){
  const w=right-left,h=high-low,d=front-back
  if(d>.2)f.box((left+right)*.5,low,(front+back)*.5,w-.012,h,d-.014,P.marl)
  f.wall(left,low,right,high,front,p,[left,low,right,high],[.65,.74,.9,.84])
  f.wall(right,low,left,high,back,p,[right,low,left,high],[.56,.61,.82,.83])
  for(const x of [left,right]){
    f.quad(p,[x,low,front],[x,low,back],[x,high,back],[x,high,front],
      [0,low,d,high],[.94,.68,.71,.88])
  }
}

export function enclosure(f,{w}){
  masonry(f,-w*.5,w*.5,0,1.91,.253,-.253,P.wall)
  f.box(0,1.88,0,w+.021,.128,.59,P.sill)
}

function doors(f){
  f.box(0,0,1.08,2.12,.164,.21,P.larch)
  f.box(0,2.87,1.07,2.33,.224,.22,P.rust)
  f.box(0,3.092,1.19,2.6,.126,.31,P.oxblood)
  for(const k of [-1,1]){
    const u=k*1.09
    f.box(u,0,1.08,.151,3.092,.188,P.scarlet)
    f.box(u,.012,1.08,.23,.14,.249,P.stone)
    f.box(k*1.003,.18,.422,.097,2.68,1.152,P.oxblood)
    f.box(k*.979,.24,.42,.085,2.586,1.031,P.rust)
    if(f.level<2)continue
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const v=.051+i*.237,y=.443+j*.673
      f.rod([.95*k,y,v],[.91*k,y,v],.038,P.bronze,7,.026)
    }
    f.rod([.95*k,1.43,.063],[.893*k,1.43,.063],.068,P.bronze)
    f.rod([.914*k,1.43,.063],[.872*k,1.243,.063],.019,P.gilt)
  }
  if(f.level<1)return
  // Torn paper and chipped paint on the outer lintel. The small
  // handwritten marks in the photograph cannot be read reliably.
  for(const [x,w,h] of [[-.86,.166,.143],[-.48,.207,.21],[.019,.197,.229],[.35,.19,.163]]){
    f.quad(P.cream,[x,3.071,1.193],[x+w,3.074,1.193],
      [x+w-.026,3.078-h,1.21],[x+.014,3.059-h,1.2],undefined,[.71,.83,.65,.81])
    f.wall(x+.027,3.057-h,x+.051,3.114-h,1.201,P.chalk)
    f.wall(x+.071,3.044-h,x+.119,3.132-h,1.208,P.cream)
  }
  f.box(0,3.39,1.329,1.77,.63,.089,P.sill)
  f.box(0,3.433,1.37,1.66,.54,.028,P.dark)
  f.wall(-.622,3.448,.622,3.952,1.388,tablet('yuanguang'))
}

function coping(f){
  const n=f.level<1?4:11
  // Flat brick gable walls carry the swept dark courses at both ends.
  for(const k of [-1,1]){
    function point(x,t){
      return [x,4.272+.97*t*(.514+.486*t),k*1.97*(1-t)]
    }
    for(let j=0;j<n;j++){
      const a=j/n,b=(j+1)/n
      f.quad(P.lead,point(-2.68,a),point(2.68,a),point(2.68,b),point(-2.68,b),
        [-2.68,2*a,2.68,2*a,2.68,2*b,-2.68,2*b])
      for(const side of [-1,1]){
        const x=side*2.63,p=point(x,a),q=point(x,b)
        f.quad(P.brick,[x,4.08,p[2]],[x,4.08,q[2]],q,p,
          [p[2],4.08,q[2],4.08,q[2],q[1],p[2],p[1]])
        if(f.level<0)continue
        const bevel=t=>[x,point(x,t)[1]+.265*(1-t)**4,point(x,t)[2]]
        f.rod(bevel(a),bevel(b),.143,P.sill,6,.143,false)
        if(f.level>=1){
          f.rod(p,q,.086,P.ash,6,.086,false)
          f.rod([x,p[1]-.2,p[2]],[x,q[1]-.2,q[2]],.052,P.marl,5,.052,false)
        }
      }
    }
    f.box(0,4.085,k*1.57,5.26,.194,.27,P.larch)
    if(f.level<1)continue
    for(let j=-14;j<=14;j++){
      const u=j*.176
      f.rod([u,4.28,k*2.013],[u,4.381,k*1.57],.068,P.lead,6,.091)
      if(!(j%2))f.rod([u,4.14,k*1.861],[u,4.24,k*1.211],.079,P.larch,6)
    }
  }
  f.rod([-2.74,5.217,0],[2.74,5.217,0],.132,P.lead,6)
}

export function portal(f){
  for(const [a,b,c,d] of [[-2.14,-1.18,-2.63,-2.14],[1.18,2.14,2.14,2.63]]){
    masonry(f,a,b,0,3.18,1.31,-1.31,P.brick)
    masonry(f,c,d,0,4.16,1.824,-1.824,P.brick)
    if(f.level<0)continue
    for(const k of [-1,1]){
      f.box((c+d)*.5,3.71,1.799*k,d-c+.031,.124,.148,P.marl)
      f.box((c+d)*.5,3.91,1.817*k,d-c+.078,.161,.161,P.sill)
      f.box((c+d)*.5,4.084,1.84*k,d-c+.13,.109,.183,P.marl)
    }
  }
  masonry(f,-2.14,2.14,3.18,4.172,1.31,-1.31,P.brick)
  coping(f)
  if(f.level>=0)doors(f)
}
