import {C} from './pigments.js'
import {sign} from './inscriptions.js'

const sides=[-1,1]
const {ceil,min}=Math

export function lathe(g,x,y,z,profile,material,n=10){
  for(let i=1;i<profile.length;i++){
    const [a,r]=profile[i-1],[b,w,m]=profile[i]
    g.rod([x,y+a,z],[x,y+b,z],r,m||material,n,w,false)
  }
}

export function pillar(g,x,y,z,h,r){
  const n=g.level>=2?11:7
  g.rod([x,y+.24,z],[x,y+h,z],r,C.column,n,r*.912,false)
  if(g.level<2)return
  lathe(g,x,y,z,[[0,r*1.7],[.12,r*1.64],[.16,r*1.37],[.21,r*1.59],[.266,r*1.44],
    [.29,r*1.01],[.34,r*1.02,C.umber]],C.stone,n)
  g.box(x,y+h-.46,z,r*2.21,.46,r*2.21,C.teak)
  if(g.level>1){
    g.rod([x,y+h-.67,z],[x,y+h-.61,z],r*.943,C.coral,n,r*.943,false)
    g.rod([x,y+.378,z],[x,y+.403,z],r*1.01,C.railRed,n,r*1.01,false)
  }
}

// The brackets grow outwards in alternating directions, with each row
// supporting the next rather than ending at the face of the horizontal beam.
export function bracket(g,x,y,z,green=false,fine=false){
  const block=green?C.sea:C.red,light=green?C.blue:C.teak
  g.box(x,y,z,.43,.24,.57,light)
  g.box(x,y+.23,z+.092,.997,.17,.29,block)
  g.box(x,y+.37,z+.24,.284,.24,1.19,light)
  if(!fine)return
  for(const i of sides){
    const u=x+i*.389
    g.box(u,y+.394,z+.18,.236,.211,.399,block)
    g.box(u,y+.581,z+.314,.188,.167,.738,light)
    g.box(u,y+.728,z+.58,.216,.105,.203,C.coral)
    g.box(u,y+.417,z+.402,.138,.112,.081,C.rail)
  }
  g.box(x,y+.586,z+.631,.529,.178,.244,block)
  g.box(x,y+.734,z+.636,.237,.124,.389,light)
  g.box(x,y+.421,z+.851,.167,.116,.054,C.coral)
}

export function lamp(g,x,y,z,r){
  g.rod([x,y+r,z],[x,y+r+.47,z],.014,C.dark,4,.014,false)
  g.rod([x,y-.94*r,z],[x,y+.94*r,z],r,C.lantern,9)
  if(g.level<1)return
  for(const i of sides){
    g.rod([x,y+i*.761*r,z],[x,y+i*r,z],r*1.02,C.red,9,.63*r,false)
    g.rod([x,y+i*.933*r,z],[x,y+i*1.141*r,z],.74*r,C.gold,9,.67*r,false)
  }
  g.rod([x,y-r*1.15,z],[x,y-r*1.87,z],.026,C.coral,6,.042)
}

export function tablet(g,name,x,y,z,w,h){
  g.box(x,y,z,w,h,.148,C.umber)
  g.box(x,y+.043,z+.047,w-.086,h-.086,.092,C.gold)
  g.box(x,y+.072,z+.076,w-.144,h-.144,.082,C.plaque)
  g.wall(x-w*.413,y+h*.124,x+w*.413,y+h*.88,z+.131,sign(name,C.gold))
}

export function balusters(g,l,r,z,y,stone=true,open=false){
  const n=ceil((r-l)/(stone?1.82:1.34)),span=(r-l)/n
  const rail=stone?C.rail:C.red
  const cap=stone?C.white:C.railRed
  const post=stone?.154:.094
  g.box((r+l)/2,y+.773,z,r-l,.083,post,cap)
  g.box((r+l)/2,y+.139,z,r-l,.104,post,rail)
  for(let i=0;i<=n;i++){
    const x=l+span*i
    g.box(x,y,z,post,.976,post,rail)
    if(g.level>0){
      g.box(x,y+.886,z,1.23*post,.061,1.23*post,cap)
      if(stone)g.rod([x,y+.943,z],[x,y+1.091,z],.104,cap,6,.043)
    }
    if(i===n||open||g.level<0)continue
    if(stone){
      g.box(x+span*.5,y+.246,z,span-post,.359,.071,C.stone)
      if(g.level>=2){
        g.box(x+span*.5,y+.306,z,span-.29,.236,.081,C.rail)
        g.box(x+span*.5,y+.386,z,span-.443,.078,.097,C.stone)
        for(const k of [.2,.5,.8])g.box(x+span*k,y+.59,z,.1,.217,.087,C.rail)
      }
    }else if(g.level>=1){
      for(let j=1;j<5;j++)g.box(x+j*span*.2,y+.239,z,.038,.54,.044,rail)
      g.box(x+span*.5,y+.54,z,span,.034,.062,cap)
    }
  }
}

export function railing(g,l,r,z,y,gate){
  let x=l
  for(const [a,b] of gate){
    if(a>x)balusters(g,x,a,z,y)
    x=b
  }
  if(x<r)balusters(g,x,r,z,y)
}

export function lattice(g,l,r,y,h,z,interior=false){
  const n=ceil((r-l)/.69),w=(r-l)/n
  const panel=interior?C.shade:C.silk
  const at=y+h*.33
  g.box((l+r)*.5,y,z,r-l,h,.137,interior?C.umber:C.door)
  if(g.level<0)return
  for(let i=0;i<n;i++){
    const a=l+i*w,b=a+w
    g.wall(a+.053,at,b-.053,y+h-.064,z+.083,panel,[0,0,4,3])
    g.box(a+.02,y,z+.077,.062,h,.092,C.teak)
    if(g.level<1)continue
    g.box(a+w/2,y+.069,z+.073,w-.13,h*.33-.159,.048,C.teak)
    g.box(a+w/2,y+.109,z+.106,w-.239,h*.33-.235,.038,C.door)
    g.box(a+w/2,at-.043,z+.091,w,.057,.073,C.walnut)
    if(i%2===1)g.rod([a+.093,y+.93,z+.106],[a+.093,y+.93,z+.156],.046,C.gold,7)
    if(g.level===2)g.box(a+w/2,y+h-.3,z+.11,w,.045,.044,C.teak)
  }
}

export function windows(g,l,r,base,top,z,wood=C.teak,panel=C.shade){
  const bays=ceil((r-l)/.87)
  g.wall(l,base,r,top,z,panel,[0,0,bays*5,min(5,(top-base)*2)])
  for(let i=0;i<=bays;i++)g.box(l+(r-l)*i/bays,base,z+.021,.048,top-base,.069,wood)
  for(const h of [base,top-.055])g.box((l+r)/2,h,z,r-l+.153,.083,.122,wood)
}
