import {P,lettering} from './finish.js'
const {min,max,round,cos,PI}=Math
const sides=[-1,1]

function roof(batch,s,rise){
  const {w,d,h}=s
  for(let i=0;i<4;i++){
    const g=batch.facade(s,i)
    const u=g.frame.w/2+.61,v=g.frame.d/2+.61,r=max(0,u-v)
    g.quad(P.roof,[-u,h,v],[u,h,v],[r,h+rise,v-min(u,v)],[-r,h+rise,v-min(u,v)])
    if(g.level<0)continue
    g.box(0,h-.23,v-.35,u*2,.24,.72,P.ivory)
    g.box(0,h-.08,v+.04,u*2,.12,.139,P.plinth)
    if(r>0&&i<2)g.box(0,h+rise-.08,0,2*r,.234,.27,P.ridge)
    if(g.level>0){
      g.rod([u,h+.02,v],[r,h+rise+.06,v-min(u,v)],.114,P.ridge,5)
      for(const sign of sides){
        const x=sign*(u-1.33)
        g.rod([x,-.35,v-.49],[x,h-.16,v-.49],.078,P.steel,5)
      }
    }
  }
  if(batch.level>0){
    const g=batch.facade(s),n=max(1,round(w/21))
    for(const sign of sides)for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*(w-4),z=sign*d*.19
      g.box(x,h+.1,z,.84,rise*.95,.68,P.plaster)
      g.box(x,h+.09+rise*.95,z,.956,.21,.774,P.plinth)
    }
  }
}

function casement(g,x,y,z,w,h,i,j){
  const a=w*.5
  if(g.level<2){
    g.wall(x-a+.086,y+.078,x+a-.086,y+h-.074,z+.033,P.glass,[i*3,j,i*3+3,j+1])
    return
  }
  g.wall(x-a,y,x+a,y+h,z+.016,P.recess)
  const u=x-a+.088,v=x+a-.088
  g.wall(u,y+.124,v,y+h-.12,z+.052,P.glass,[3*i,j,3*i+3,j+1])
  g.wall(x-a-.135,y-.078,x+a+.135,y+.051,z+.239,P.granite)
  g.floor(x-a-.135,z,x+a+.135,z+.239,y+.051,P.ivory)
  g.wall(u,y+.06,v,y+.11,z+.096,P.frame)
  g.wall(u,y+h*.73,v,y+h*.73+.056,z+.096,P.frame)
  for(let m=0;m<=3;m++){
    const p=u+(v-u)*m/3
    g.wall(p-.034,y+.054,p+.034,y+h-.083,z+.09,P.frame)
  }
  g.wall(x-a,y+h-.094,x+a,y+h+.06,z+.181,P.ivory)
  g.floor(x-a,z+.181,x+a,z,y+h-.094,P.plinth)
  if((i*7+j*13)%11<2){
    const b=x+a+.29
    g.box(b,y-.34,z+.236,.776,.519,.444,P.frame)
    g.rod([b+.061,y-.068,z+.454],[b+.061,y-.068,z+.483],.194,P.joint,8)
    g.box(b-.281,y-.22,z+.467,.104,.187,.024,P.white)
  }
}

export function classroom(batch,s){
  const g=batch.facade(s),{w,d,h,n,x}=s
  g.box(0,-1.38,0,w,h+1.38,d,P.plaster)
  roof(batch,s,s.rise)
  if(g.level<0)return
  for(let i=0;i<4;i++){
    const front=batch.facade(s,i),a=front.frame.w,b=front.frame.d*.5
    const count=i%2?round(a/4.14):n,span=a/count
    front.box(0,-1.04,b+.042,a+.18,1.69,.133,P.plinth)
    front.box(0,.62,b+.103,a+.09,.12,.175,P.ivory)
    front.box(0,h-.68,b+.022,a+.24,.43,.22,P.granite)
    for(let j=0;j<count;j++){
      const u=(j+.5)*span-a*.5
      if(i===0&&w>110&&Math.abs(u)<9)continue
      if(g.level===2&&i%2===0){
        const v=u+span/2-.1
        front.box(v,.68,b+.109,.32,11.1,.23,P.ivory)
        front.box(v,.69,b+.131,.44,.21,.33,P.granite)
        front.box(v,11.54,b+.125,.49,.27,.38,P.ivory)
      }
      for(let k=0;k<3;k++){
        const y=1.09+k*3.79
        if(i===0&&!k&&w<108&&j===round(count*.5)-1){
          front.wall(u-1.44,.03,u+1.44,3.26,b+.029,P.glass,[0,0,4,1])
          front.box(u,3.28,b+.71,3.89,.246,1.66,P.granite)
          front.box(u,3.16,b+.741,2.81,.12,.12,P.fluorescent)
        }else casement(front,u,y,b,span*(i%2?.461:.585),2.26,j,k)
      }
    }
  }
}

export function portico(batch,s){
  const g=batch.facade(s)
  const u=s.w*.5,v=s.d*.5
  g.box(0,4.215,0,s.w,s.h-4.21,s.d,P.plaster)
  roof(batch,s,s.rise)
  for(const x of [-7.55,-4.47,4.47,7.55]){
    g.box(x,-.04,v+1.09,.67,12.35,.67,P.ivory)
    g.box(x,0,v+1.09,.92,.51,.94,P.granite)
    g.box(x,11.97,v+1.09,1.08,.36,.97,P.limestone)
  }
  g.box(0,12.3,v+.68,s.w+.15,1.1,2.01,P.limestone)
  g.box(0,13.38,v+.68,s.w+.54,.24,2.44,P.ivory)
  if(g.level<0)return
  for(let j=0;j<5;j++)for(let i=0;i<2;i++)casement(g,(j-2)*3.08,5.11+i*3.41,v,1.93,2.42,j,i)
  g.box(0,3.66,v+1.32,9.43,.54,2.97,P.limestone)
  g.box(0,4.06,v+1.32,9.67,.18,3.28,P.ivory)
  g.box(0,3.44,v+2.83,3.91,.69,.19,P.red)
  lettering(g,'central',0,3.47,v+2.96,2.49,.61,P.foil)
  g.rod([0,12.82,v+1.71],[0,12.82,v+1.89],.47,P.bronze,16)
  g.rod([0,12.82,v+1.9],[0,12.82,v+1.91],.38,P.foil,16)
  for(const sign of sides){
    g.box(sign*(u-.26),4.1,v+.08,.48,8.19,.26,P.ivory)
    g.box(sign*8.29,.71,v+1.41,.72,1.83,.057,P.poster)
  }
}
