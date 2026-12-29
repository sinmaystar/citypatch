import {M} from './finishes.js'
import {floors,storey} from './tower.js'

const {abs,round}=Math

function bell(f,x,y,z){
  f.rod([x,y,z],[x,y-.45,z],.02,M.charcoal,4,.022,false)
  f.rod([x,y-.45,z],[x,y-.76,z],.083,M.champagne,7,.176,false)
  f.rod([x,y-.76,z],[x,y-.86,z],.176,M.steel,7,.173,false)
  f.rod([x,y-.83,z],[x,y-1.16,z],.015,M.steel,5,.021,false)
  f.rod([x,y-1.15,z],[x,y-1.28,z],.076,M.champagne,6,.042,false)
}

function eave(f,a,r,lip,high){
  const level=f.level,near=level>0
  const top=high>88,n=level< -1?4:level<=0?10:18
  const m=level<0?1:top?5:2
  function point(k,t,h=0){
    const z=a+t*(r-a),roll=.66*(abs(k)**6)*t*t
    return [k*z,lip+(high-lip)*(1-t)**1.32+roll+h,z]
  }
  const panels=round(r*1.168)
  for(let j=0;j<m;j++){
    const t=j/m,s=(j+1)/m
    for(let i=0;i<n;i++){
      const k=2*i/n-1,l=2*(i+1)/n-1
      const uv=[k*panels,t*(r-a)*.92,l*panels,s*(r-a)*.92]
      f.quad(M.roof,point(k,t),point(l,t),point(l,s),point(k,s),uv)
      if(level>=0){
        f.quad(M.rafter,point(k,t,-.36),point(l,t,-.36),point(l,s,-.36),point(k,s,-.36),uv)
      }
      if(j===m-1){
        f.quad(M.stripe,point(k,1,-.36),point(l,1,-.36),point(l,1,-.17),point(k,1,-.17))
        f.quad(M.steel,point(k,1,-.17),point(l,1,-.17),point(l,1),point(k,1))
      }
    }
    if(level<0)continue
    f.rod(point(1,t,.079),point(1,s,.079),.155,M.white,5,.153,false)
    if(level<2)continue
    for(let i=1-panels;i<panels;i++){
      const u=i/panels
      if(i%2===0)f.quad(M.steel,point(u,t,-.36),point(u,s,-.36),
        point(u,s,-.565),point(u,t,-.565))
    }
  }
  if(near)bell(f,r,lip+.45,r)
}

function bracket(f,x,z,y,width){
  if(f.level===0){
    f.box(x,y,z,width*.72,1,.86,M.rafter)
    return
  }
  for(let i=0;i<4;i++){
    const v=z+.15+i*.38,h=y+i*.37,w=width*(.25+.19*i)
    f.wall(x-w*.5,h,x+w*.5,h+.211,v+.148,M.rafter)
    f.floor(x-w*.5,v-.148,x+w*.5,v+.148,h,M.rafter)
    f.floor(x-.105,v-.271,x+.105,v+.554,h+.14,M.steel)
    f.wall(x-.091,h+.08,x+.091,h+.162,v+.558,M.stripe)
  }
  f.box(x,y-.116,z,.79,.26,.9,M.rafter)
  f.box(x,y-.154,z+.34,.781,.043,.24,M.stripe)
}

export function canopy(f){
  for(const floor of floors){
    const {i,wall,y,bays,rim}=floor
    const next=floors[i+1]
    if(i===0)eave(f,wall+.74,23.4,y+5.37,y+7.56)
    const lip=y+(i===0?8.32:6.69)
    const high=next?y+storey-.46:89.8
    eave(f,next?next.edge-.78:1.23,rim,lip,high)
    if(f.level<0)continue
    const p=y+(i===0?4.37:5.37)
    f.box(0,p,wall+.53,2*wall+1.17,.37,.64,M.rafter)
    f.wall(-wall-.5,p+.03,wall+.5,p+.111,wall+.865,M.stripe)
    for(let j=0;j<=bays;j++)bracket(f,wall*(2*j/bays-1),wall,p+.39,2*wall/bays)
  }
}

export function finial(f){
  f.box(0,89.64,0,2.84,.55,2.84,M.alu)
  const rod=(a,b,r,p,end=r)=>f.rod([0,a,0],[0,b,0],r,p,10,end,false)
  rod(90.19,96.65,.751,M.steel,.43)
  for(let i=0;i<12;i++){
    const h=90.3+i*.517,r=1.11-i*.049
    rod(h,h+.15,r,M.white,r-.115)
    rod(h+.15,h+.25,r-.115,M.stripe,r-.31)
    rod(h+.25,h+.517,r-.31,M.stainless,r-.163)
  }
  rod(96.47,97.24,.411,M.alu,.831)
  rod(97.24,97.77,.831,M.alu,.77)
  rod(97.77,98.23,.77,M.alu,.33)
  f.rod([0,98.23,0],[0,99,0],.186,M.light,10,.041)
}
