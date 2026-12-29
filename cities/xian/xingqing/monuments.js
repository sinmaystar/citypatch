import {P,ink,lettering} from './finish.js'
import {banner} from './banner.js'
const {PI,cos,sin}=Math

export function centenary(batch,s){
  const g=batch.facade(s)
  const n=g.level>0?24:10
  for(let i=0;i<6;i++){
    const y=.078*i,r=4.14-.34*i
    g.rod([0,i?y:-.63,0],[0,y+.078,0],r,i%2?P.granite:P.limestone,n)
  }
  const r=1.43
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i)
    const p=[-r,1.42,r],q=[r,1.42,r]
    f.quad(P.clay,p,q,[0,2.84,0],p)
    f.quad(P.circular,p,q,[.54,.46,.54],[-.54,.46,.54])
  }
  if(g.level>0){
    g.rod([0,2.086,.74],[0,2.16,.814],.247,P.bronze,18)
    g.rod([0,2.159,.813],[0,2.167,.821],.192,P.steel,18)
    g.rod([0,2.165,.818],[0,2.175,.828],.134,P.bronze,12)
    const glyph=ink('century',P.ink)
    g.quad(glyph,[-.84,1.56,1.32],[.84,1.56,1.32],[.84,1.87,.99],[-.84,1.87,.99],[0,0,glyph.span,1])
    for(const sign of [-1,1]){
      const x=sign*6.05
      g.box(x,0,0,3.33,.32,1.68,P.granite)
      g.box(x,.32,-.16,2.68,.66,.27,P.basalt)
      g.quad(P.iron,[x-1.34,.32,.153],[x+1.34,.32,.153],[x+1.34,.98,-.02],[x-1.34,.98,-.02])
      for(const u of [-1,1]){
        const a=x+u*.604
        for(let i=0;i<7;i++){
          const z=.138-i*.018
          g.quad(P.copper,[a-.42,.43+i*.07,z],[a+.42-.12*sin(i),.43+i*.07,z],
            [a+.42-.12*sin(i),.448+i*.07,z-.004],[a-.42,.448+i*.07,z-.004])
        }
      }
    }
  }
}

export function pole(batch,s){
  const g=batch.facade(s)
  g.rod([0,-.2,0],[0,23,0],.106,P.silver,8,.066)
  g.rod([0,22.98,0],[0,23.11,0],.122,P.silver)
  g.rod([0,-.25,0],[0,.55,0],.48,P.granite,12,.381)
  if(g.level>0)banner(g)
}

function figure(g,x,y,z,k=1){
  const up=(a,b,r,t,dx=0,dz=0)=>g.rod([x+dx*k,y+a*k,z+dz*k],[x+dx*k,y+b*k,z+dz*k],r*k,P.stone,7,t*k)
  up(.02,.39,.434,.37)
  up(.38,1.11,.38,.198)
  up(1.04,1.42,.226,.34)
  up(1.39,1.53,.31,.132)
  up(1.48,1.73,.104,.12)
  up(1.61,1.83,.118,.167)
  up(1.83,1.97,.177,.062)
  for(const sign of [-1,1]){
    g.rod([x+sign*.27*k,y+1.43*k,z],[x+sign*.29*k,y+1.04*k,z+.13*k],.111*k,P.stone,7,.087*k)
    g.rod([x+sign*.29*k,y+1.04*k,z+.13*k],[x+.11*sign*k,y+1.09*k,z+.34*k],.091*k,P.stone,7,.063*k)
    up(.39,1.11,.121,.044,.109*sign,.23)
  }
}

function terraceOrnaments(g,sign){
  const statue=sign*3.58,x=sign*6.32,z=5.97
  g.box(statue,0,3.35,.94,.19,.98,P.granite)
  g.box(statue,.19,3.35,.721,.57,.72,P.stone)
  g.box(statue,.76,3.35,.89,.115,.87,P.ivory)
  if(g.level===2)figure(g,statue,.84,3.35,.86)
  g.box(x,0,z,1.29,.11,1.14,P.iron)
  g.box(x,.11,z,1.23,.63,1.06,P.circular)
  g.box(x,.74,z,1.31,.091,1.14,P.bronze)
  g.box(x,.83,z,1.2,.17,1.02,P.leaf)
  if(g.level===2){
    for(let i=-5;i<=5;i++)g.box(x+i*.105,.13,z+.537,.022,.596,.028,P.copper)
    for(let i=0;i<17;i++){
      const a=x+.51*sin(2.16*i),b=z+.421*cos(i*4.112)
      g.rod([a,.97,b],[a,1.083+.122*cos(i*2.45),b],.148,i%3?P.hedge:P.yellow,5,.044,false)
    }
  }
}

export function tengfei(batch,s){
  const g=batch.facade(s,2)
  const levels=[[.26,2.07,2.94],[3.91,1.71,2.29],[9.1,1.33,1.67],[17.2,.83,1.04],[21.8,.66,.79]]
  g.box(0,-4,0,s.w,3.86,s.d,P.granite)
  g.box(0,-.14,0,s.w,.141,s.d,P.tread)
  g.box(0,0,0,5.77,.31,7.64,P.clay)
  const outline=([h,a,b])=>[[-.39*a,h,b],[.39*a,h,b],[a,h,.18*b],[a,h,-b],[-a,h,-b],[-a,h,.18*b]]
  for(let i=1;i<levels.length;i++){
    const prev=outline(levels[i-1]),next=outline(levels[i])
    for(let j=0;j<6;j++){
      const k=(j+1)%6
      g.quad(P.rose,prev[j],prev[k],next[k],next[j])
    }
  }
  g.box(0,21.73,0,1.29,.085,1.48,P.plinth)
  for(const sign of [-1,1]){
    if(g.level>0)terraceOrnaments(g,sign)
    const x=sign*.57
    g.rod([x,21.7,0],[x,24.32,0],.116,P.silver,6,.081)
    g.rod([x,24.22,0],[sign*.069,25.58,0],.186,P.silver,6,.074)
    g.rod([x,23.47,0],[0,24.5,.51],.058,P.steel,6,.27)
    g.quad(P.silver,[x,24.54,-.36],[x,23.42,.3],[0,24.04,.67],[0,25.49,0])
    if(g.level>=0)g.rod([x*1.59,.37,2.71],[x*1.59,.44,2.78],.396,P.iron,9)
  }
  g.rod([0,23.78,0],[0,26.8,0],.156,P.silver,9,.072)
  if(g.level>0){
    g.quad(P.iron,[-.453,3.18,-2.437],[.453,3.18,-2.437],[.453,3.68,-2.343],[-.453,3.68,-2.343])
    g.quad(P.steel,[-1.36,.81,-2.855],[-.96,.81,-2.855],[-.96,1.43,-2.743],[-1.36,1.43,-2.743])
    for(const sign of [-1,1]){
      const pos=(i,r)=>[sign*(1.29+.397*r*cos(i)),.309+.742*r*sin(i),1.97-.714*r*cos(i)-.182*r*sin(i)]
      for(let i=0;i<10;i++){
        const a=i*PI/10,b=(i+1)*PI/10
        g.quad(P.iron,pos(a,1),pos(b,1),pos(b,.91),pos(a,.91))
        g.quad(P.bronze,pos(0,0),pos(a,.91),pos(b,.91),pos(0,0))
      }
    }
  }
  g.rod([0,9.32,1.52],[0,9.32,1.78],.332,P.bronze,16)
  g.box(0,.11,3.56,1.01,.78,1.13,P.ivory)
  if(g.level>=0)figure(g,0,.86,3.59,1.48)
}

function wheel(g){
  const n=64
  const pt=(r,i,z)=>[r*cos(2*PI*i/n),3.42+r*sin(2*PI*i/n),z]
  for(let j=0;j<n;j++){
    for(const side of [-1,1]){
      const z=side*.097,p=side<0?P.iron:P.bronze
      g.quad(p,pt(.48,j,z),pt(.538,j,z),pt(.538,j+1,z),pt(.48,j+1,z))
      g.quad(p,pt(.538,j,z),pt(.576,j+.05,z),pt(.576,j+.49,z),pt(.538,j+.53,z))
    }
    g.quad(P.bronze,pt(.48,j,-.097),pt(.48,j,.097),pt(.48,j+1,.097),pt(.48,j+1,-.097))
    g.quad(P.iron,pt(.576,j+.05,-.097),pt(.576,j+.05,.097),pt(.576,j+.49,.097),pt(.576,j+.49,-.097))
  }
  g.box(0,2.86,0,.42,.21,.44,P.bronze)
  lettering(g,'founded',0,2.907,.226,.341,.093,P.copper)
  g.box(0,3.07,0,.31,.17,.21,P.iron)
  g.rod([.24,3.284,.022],[.407,3.343,.022],.115,P.bronze,8,.063)
  for(let j=0;j<3;j++){
    const p=t=>[.401+.024*cos(t),3.331-.06*j+.058*sin(t),.059]
    for(let k=0;k<8;k++)g.rod(p(k*PI/4),p((k+1)*PI/4),.008,P.bronze,4,.008,false)
  }
  g.box(0,3.22,0,.59,.12,.25,P.bronze)
  for(let i=0;i<4;i++){
    const h=.216+.104*Math.min(i,1),x=i*.073-.176
    g.box(x,3.34,0,.068,h,.212,P.bronze)
    for(const y of [3.362,3.294+h,3.319+h])g.box(x,y,.11,.066,.008,.007,P.copper)
  }
  g.beam(.09,3.57,.19,3.32,0,.046,.23,P.iron)
  g.beam(-.362,2.937,-.124,3.46,.127,.061,.068,P.iron)
}

export function siyuan(batch,s){
  const g=batch.facade(s,2)
  g.rod([0,-.27,0],[0,.42,0],2.82,P.circular,24)
  g.rod([0,.21,0],[0,.239,0],2.849,P.tread,24)
  g.rod([0,.379,0],[0,.449,0],2.871,P.clay,24)
  g.rod([0,.449,0],[0,.503,0],2.89,P.rose,24)
  g.rod([0,.49,0],[0,.51,0],2.57,P.water,24)
  g.rod([0,.5,0],[0,1.5,0],.79,P.circular,8)
  for(const h of [.557,.873,1.223,1.476])g.rod([0,h,0],[0,h+.011,0],.795,P.clay,8)
  g.rod([0,1.5,0],[0,1.64,0],.79,P.rose,8,.349)
  g.box(0,1.63,0,.58,1.09,.58,P.circular)
  g.box(0,2.67,0,.8,.16,.8,P.clay)
  g.box(0,1.702,0,.634,.12,.634,P.bronze)
  g.box(0,2.56,0,.671,.11,.671,P.tread)
  if(g.level<2)return
  for(let i=0;i<4;i++){
    const top=2.522-i*.18,glyph=ink('water',P.ink),span=glyph.span/4
    g.wall(-.097,top-.18,.097,top,.312,glyph,[i*span,0,(i+1)*span,1])
    const f=batch.facade(s,i)
    f.wall(-.198,1.78,.198,2.54,.302,P.ivory)
    f.box(0,-.17,2.721,.87,.61,.33,P.circular)
    f.box(0,.44,2.721,.932,.085,.367,P.rose)
    for(const sign of [-1,1]){
      f.box(sign*.236,1.86,.292,.078,.697,.064,P.tread)
      f.box(sign*.263,1.75,.328,.078,.349,.087,P.bronze)
    }
    for(let j=-4;j<=4;j++)f.box(j*.091,2.708,.4,.046,.16,.074,P.limestone)
  }
  wheel(g)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    const jet=t=>[(2.32-.69*t)*cos(a),.511+.356*4*t*(1-t),(2.32-.69*t)*sin(a)]
    for(let j=0;j<4;j++)g.rod(jet(j*.25),jet((j+1)*.25),.017,P.foam,4,.022,false)
    const q=jet(1)
    g.rod(q,[q[0],.569,q[2]],.122,P.foam,6,.027,false)
  }
}

export function invention(batch,s){
  const g=batch.facade(s)
  g.box(0,-.46,0,3.34,.72,3.34,P.granite)
  g.box(0,.26,0,2.82,.18,2.82,P.limestone)
  g.box(0,.44,0,1.78,.77,1.78,P.ivory)
  g.box(0,.59,.909,1.02,.39,.055,P.bronze)
  if(g.level===2){
    figure(g,0,1.21,-.29,1.39)
    g.box(0,1.24,.57,1.68,s.i>0?.86:.54,.64,P.stone)
    const n=s.x>3312?6:4
    for(let i=0;i<n;i++)g.rod([-.52+i*.21,1.96,.5],[-.4+i*.21,2.29,.8],.138,P.granite)
  }
}

export function alumni(batch,s){
  const g=batch.facade(s)
  g.box(0,-.21,0,2.52,.53,1.76,P.granite)
  g.box(0,.32,0,2.38,.89,1.58,P.leaf)
  g.box(0,1.19,0,1.52,.24,1.24,P.iron)
  g.box(0,1.43,0,1.42,.122,1.21,P.ivory)
  if(g.level<1)return
  for(const sign of [-1,1]){
    const x=sign*.17
    g.rod([x,1.55,0],[x,2.86,0],.139,P.stone,7,.19)
    g.box(x,1.56,.092,.271,.171,.44,P.stone)
  }
  g.rod([0,s.torch?2.64:2.19,0],[0,2.93,0],s.torch?.371:.541,P.stone,8,.26)
  g.rod([0,2.86,0],[0,3.69,0],.281,P.stone,8,.426)
  g.rod([0,3.67,0],[0,3.84,0],.418,P.stone,8,.17)
  g.rod([0,3.76,0],[0,4.12,0],.139,P.stone,8,.128)
  g.rod([0,3.96,0],[0,4.24,0],.149,P.stone,8,.213)
  g.rod([0,4.24,0],[0,4.37,0],.22,P.stone,8,.072)
  for(const sign of [-1,1]){
    const x=sign*.37
    const end=s.torch&&sign<0?[x*1.07,4.63,.38]:[x*1.46,2.66,.19]
    g.rod([x,3.66,0],end,.138,P.stone,8,.089)
    if(s.torch&&sign<0){
      g.rod(end,[x*1.07,4.92,.38],.046,P.stone,7,.036)
    }else g.box(x*1.46,2.4,.19,.21,.36,.42,P.ivory)
  }
}
