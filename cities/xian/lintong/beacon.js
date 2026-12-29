import {C} from './pigments.js'
import {roof} from './roofs.js'
import {bracket,pillar,tablet,balusters} from './woodwork.js'

const {PI,sin,cos,ceil}=Math
const lift=3.68,deck=11.04
const sides=[-1,1]

export function shelf(batch,p){
  const g=batch.facade(p)
  g.box(0,-.286,0,p.w,.248,p.d,C.brick)
  g.box(0,-.073,0,p.w,.073,p.d,C.paving)
}

function merlons(g){
  g.box(0,deck,5.092,10.512,.529,.329,C.ash)
  const n=7,step=10.28/n
  for(let i=0;i<n;i++){
    const x=(i-3)*step
    g.box(x,deck+.491,5.092,.854,.639,.347,C.brick)
    g.box(x,deck+1.127,5.092,.901,.071,.411,C.stone)
  }
}

function gate(g){
  const a=1.201,y=1.698,z=6.29
  const arch=(t,r,d)=>[cos(t)*r,y+sin(t)*r,d]
  const n=g.level>1?18:8
  g.box(0,2.83,5.565,2.44,1.47,1.387,C.brick)
  for(const j of sides){
    g.box(j*1.267,0,z,.394,y,.287,C.stone)
    g.box(j*1.272,.101,z,.54,.261,.51,C.ash)
  }
  for(let i=0;i<n;i++){
    const u=PI*i/n,v=PI*(i+1)/n
    const t=i%2?C.rail:C.ash
    g.quad(t,arch(u,a-.105,z+.168),arch(v,a-.105,z+.168),arch(v,a+.314,z+.168),arch(u,a+.314,z+.168))
    g.quad(C.brick,arch(u,a-.098,4.861),arch(u,a-.098,z+.178),arch(v,a-.098,z+.178),arch(v,a-.098,4.861))
    const b=arch(u,a+.138,z),c=arch(v,a+.138,z)
    g.quad(C.brick,b,c,[c[0],3.38,z],[b[0],3.38,z])
  }
  tablet(g,'peak',0,3.427,6.29,2.74,.911)
  for(const x of [-.924,.924])g.box(x,1.814,4.953,.083,.354,.121,C.lamp)
}

export function watchtower(batch,p){
  const cap={...p,y:p.y+deck,z:p.z-1.83,w:5.65,d:3.11,eave:3.53,ridge:7.413,storey:true,hip:true}
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i)
    for(const j of sides){
      const l=i===2?1.208:0
      const a=x=>[j*x,0,6.33],b=x=>[j*x,deck,5.18]
      g.quad(C.rampart,a(l),a(6.33),b(5.18),b(l))
      g.box(j*(6.33+l)*.5,0,6.30,6.33-l,.632,.465,C.ash)
      g.box(j*(6.33+l)*.5,.631,6.26,6.33-l,.147,.363,C.stone)
      if(batch.level>=0){
        g.box(j*(6.21+l)*.5,.996,6.164,6.21-l,.126,.23,C.ash)
        g.box(j*(6.16+l)*.5,1.297,6.154,6.16-l,.094,.218,C.stone)
        g.wall(j*l,0,j*4.879,deck,4.862,C.grey)
      }
    }
    if(i===2){
      g.quad(C.rampart,[-1.228,3.292,5.982],[1.228,3.292,5.982],[1.228,deck,5.18],[-1.228,deck,5.18])
      gate(g)
    }
    g.box(0,deck-.716,5.213,10.81,.17,.479,C.ash)
    g.box(0,deck-.387,5.192,10.98,.287,.61,C.brick)
    g.box(0,deck-.143,5.241,11.11,.146,.627,C.stone)
    merlons(g)
    const f=batch.facade(cap,i)
    const x=f.frame.w*.5,z=f.frame.d*.5
    pillar(f,x,0,z,3.561,.179)
    f.box(0,3.27,z,x*2,.283,.363,C.railRed)
    if(g.level>0)bracket(f,x,3.116,z,true,g.level>1)
  }
  const g=batch.facade(p)
  if(g.level>=0){
    for(const x of [.379,2.031]){
      const f=batch.facade({...p,x:p.x+x,angle:PI/2})
      balusters(f,-1.83,3.19,0,deck,true,true)
    }
    balusters(g,.379,2.031,-1.816,deck,true,true)
    for(let i=0;i<2;i++){
      const v=i?-4.01:4.01,x=i?0:-2.18
      for(const k of sides){
        const f=batch.facade({...p,x:p.x+x+k*1.921,z:p.z+v,angle:PI/2})
        balusters(f,-.84,.84,0,(i+1)*lift,true,true)
      }
    }
    for(const j of sides)g.box(j*4.841,2.449,2.03,.101,.41,.341,C.lamp)
  }
  roof(batch,cap)
}

export function observatory(batch,p){
  const g=batch.facade(p)
  const n=batch.level>0?36:16
  g.rod([0,-14,0],[0,.833,0],6.83,C.rampart,n,6.83)
  g.rod([0,.656,0],[0,.917,0],6.97,C.ash,n,6.97,false)
  g.rod([0,-2.939,0],[0,-2.714,0],6.88,C.stone,n,6.88,false)
  g.rod([0,.831,0],[0,6.418,0],6.52,C.white,n,6.52)
  g.rod([0,6.414,0],[0,6.83,0],6.83,C.ash,n)
  for(let j=0;j<n;j++){
    const angle=2*PI*j/n
    const f=batch.facade({...p,angle})
    if(batch.level>0&&j%2===0){
      f.wall(-.382,3.7,.382,5.28,6.53,C.dark)
      f.box(0,4.426,6.529,.824,.073,.11,C.ash)
      f.box(0,3.669,6.539,.914,.076,.19,C.ash)
      f.box(0,3.71,6.524,.047,1.57,.093,C.rail)
    }
    const pt=(t,h)=>[6.31*sin(t)*cos(h),6.82+6.31*sin(h),6.31*cos(t)*cos(h)]
    const m=ceil(n*.29)
    for(let i=0;i<m;i++){
      const a=PI*.5*i/m,b=PI*.5*(i+1)/m
      const t=angle+PI*2/n
      const slot=j===n/4||j+1===n/4
      const tint=slot&&i>0?C.dark:j%5?C.rail:C.stone
      g.quad(tint,pt(angle,a),pt(t,a),pt(t,b),pt(angle,b))
      if(g.level>1){
        const edge=j===n/4||j+2===n/4
        if(edge||j%3===0)g.rod(pt(t,a),pt(t,b),edge?.119:.042,C.ash,4,edge?.116:.04,false)
      }
    }
  }
}
