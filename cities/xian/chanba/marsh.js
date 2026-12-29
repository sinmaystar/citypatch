import {paint} from '../heritage/finishes.js'
import {tau} from './parks.js'

const {cos,sin,sqrt}=Math
const straw=paint(0xbda46b,.21,33)
const reed=paint(0x697a35,.18,33)
const green=paint(0x939541,.17,33)
const dark=paint(0x45582e,.13,33)
const blade=paint(0x6c8237,.187,35)
const pad=paint(0x4a7039,.24,0,.42)
const petal=paint(0xe79caa,.41,33)
const grey=paint(0xbfc6ce,.31)
const feather=paint(0xedece5,.37)
const leg=paint(0x464539,.09)
const bill=paint(0xd9983f,.18)

export function reedBed(f,site){
  if(f.level<0)return
  const close=f.level>=1,n=close?8:2
  // Curled leaves and seed heads outline the clump. Multiple stems
  // share an understorey at the base instead of a mesh per blade.
  for(let j=0;j<(close?3:2);j++){
    const a=j*2.134+site.seed,c=cos(a),s=sin(a)
    const fan=(w,h)=>{
      const x=site.r*w*(.72+h*.36),z=.27+.31*h*h
      return [x*c-z*s,h*site.h-.23,x*s+z*c]
    }
    const u=site.seed*23+j*47
    f.quad(blade,fan(-1,0),fan(1,0),fan(1,.98),fan(-1,.98),[u,0,u+24,.98])
  }
  for(let i=0;i<n;i++){
    const a=i*2.4+site.seed,c=cos(a),s=sin(a)
    const r=sqrt((i+.3)/n)*site.r
    const x=r*c,z=r*s
    const h=site.h*(.82+.31*cos(a*3.94))*(1.25-.54*r/site.r)
    const stem=i%7===0?straw:i%3===0?dark:i%2?reed:green
    const bend=(k,w,reach)=>[x+c*reach-s*w,k*h-.11,z+s*reach+c*w]
    const t=.22+.37*sin(a*.43)
    const wide=close?.075:.169
    const b=bend(.51,wide,t*.27),d=bend(.51,-wide,t*.27)
    f.quad(stem,bend(-.16,wide,.02),bend(-.16,-wide,.02),d,b,[0,0,1,.51],[.51,.51,.87,.87])
    f.quad(stem,b,d,bend(1,-.009,t),bend(1,.009,t),[0,.51,1,1])
    if(!close)continue
    const leaf=bend(.72,.051,t-.32)
    f.quad(i%2?green:reed,bend(.25,.044,0),bend(.25,-.044,0),bend(.72,-.051,t-.32),leaf,[0,.25,1,.72])
    f.quad(stem,leaf,bend(.72,-.051,t-.32),bend(.82,-.011,t-.59),bend(.82,.011,t-.59),[0,.72,1,.82])
    if(i%3===0){
      f.quad(straw,bend(.99,.024,t),bend(.99,-.041,t),bend(1.19,-.011,t+.14),
        bend(1.19,.029,t+.14),[0,.99,1,1.19])
    }
  }
}

export function lotus(f,site){
  if(f.level<=0)return
  for(let j=0;j<8;j++){
    const a=j*2.4+site.seed,x=cos(a)*j*.16,z=sin(a)*j*.16
    const r=.217+.07*cos(a*.74)
    const pt=i=>[x+r*cos(a+i*.698),.07+.023*sin(a+i)+j*.004,z+r*sin(a+i*.698)]
    for(let i=0;i<8;i++)f.quad(pad,[x,.061,z],pt(i),pt(i+1),[x,.061,z])
    if(j%4)continue
    f.rod([x,.04,z],[x,.238,z],.021,dark,4,.019,false)
    for(let i=0;i<9;i++){
      const p=a+i*2.4,c=cos(p),s=sin(p),h=.336+.076*cos(i*.66)
      f.quad(petal,[x,.218,z],[x+.08*c-.04*s,.302,z+.08*s+.04*c],
        [x+.137*c,h,z+.137*s],[x+.08*c+.04*s,.302,z+.08*s-.04*c])
    }
  }
}

function plumage(f,x,y,z,rx,ry,rz,color){
  const n=7,m=5
  const pos=(i,j)=>{
    const a=i*tau/n,b=(j/m-.5)*tau/2,c=cos(b)
    return [x+rx*c*cos(a),y+ry*sin(b),z+rz*c*sin(a)]
  }
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    f.quad(color,pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1))
  }
}

export function egret(f){
  if(f.level<=0)return
  for(const side of [-1,1]){
    const knee=[-.036+side*.062,.176,side*.043]
    f.rod([side*.094,-.31,side*.04],knee,.0098,leg,5,.012,false)
    f.rod(knee,[side*.03,.342,side*.056],.012,leg,5,.014,false)
  }
  plumage(f,0,.387,0,.227,.114,.089,feather)
  for(const side of [-1,1])plumage(f,-.045,.409,side*.059,.214,.092,.045,grey)
  f.rod([-.125,.416,0],[-.321,.314,0],.081,feather,6,.009)
  const neck=[[.127,.411,.091],[.206,.483,.062],[.197,.549,.047],
    [.137,.621,.036],[.125,.697,.032],[.153,.767,.031],[.21,.81,.037]]
  for(let j=1;j<neck.length;j++){
    const [x,y,r]=neck[j-1],[u,v,w]=neck[j]
    f.rod([x,y,0],[u,v,0],r,feather,7,w,false)
  }
  plumage(f,.227,.824,0,.078,.048,.052,feather)
  f.rod([.264,.819,0],[.456,.801,0],.022,bill,6,.004,false)
  f.rod([.247,.836,-.053],[.247,.836,.053],.01,leg,6)
}
