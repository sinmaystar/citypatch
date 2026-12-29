import {C} from './pigments.js'
import {roof} from './roofs.js'
import {sign} from './inscriptions.js'
import {bracket,balusters} from './woodwork.js'

const {PI,sin,cos,ceil}=Math
const lift=3.68,deck=11.04
const sides=[-1,1]

export function shelf(batch,p){
  const g=batch.facade(p)
  g.box(0,-.286,0,p.w,.248,p.d,C.brick)
  g.box(0,-.073,0,p.w,.073,p.d,C.paving)
}

function merlons(g){
  g.box(0,deck-.226,5.092,10.512,.918,.329,C.rampart)
  for(const h of [.843,1.036])g.box(0,deck+h,5.07,10.31,.034,.063,C.rail)
  for(let i=-2;i<=2;i++){
    const x=i*2.213
    g.box(x,deck+.676,5.092,1.579,.468,.347,C.rampart)
    g.box(x,deck+1.142,5.092,1.61,.057,.394,C.brick)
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
    const t=i%2?C.rail:C.stone
    for(const [r,R,x,m] of [[-.106,.123,.159,t],[.119,.178,.168,C.grey],[.174,.302,.192,C.stone],[.3,.382,.16,C.ash]]){
      g.quad(m,arch(u,a+r,z+x),arch(v,a+r,z+x),arch(v,a+R,z+x),arch(u,a+R,z+x))
      g.quad(m,arch(u,a+R,z),arch(v,a+R,z),arch(v,a+R,z+x),arch(u,a+R,z+x))
    }
    g.quad(C.brick,arch(u,a-.098,4.861),arch(u,a-.098,z+.178),arch(v,a-.098,z+.178),arch(v,a-.098,4.861))
    const b=arch(u,a+.138,z),c=arch(v,a+.138,z)
    g.quad(C.brick,b,c,[c[0],3.38,z],[b[0],3.38,z])
  }
  // The sign is fan-shaped, with the middle character raised under
  // the arc. The stone arch has two recessed concentric courses.
  const pt=(t,h,z)=>[t*(.994+.226*h),3.64+h-.161*t*t,z]
  for(let i=-4;i<4;i++){
    const l=i*.25,r=l+.25
    g.quad(C.plaque,pt(l,0,6.249),pt(r,0,6.249),pt(r,1.048,6.249),pt(l,1.048,6.249))
    for(const h of [0,1.048])g.quad(C.walnut,pt(l,h,5.84),pt(r,h,5.84),pt(r,h,6.249),pt(l,h,6.249))
  }
  for(const j of sides){
    g.quad(C.walnut,pt(j,0,5.84),pt(j,0,6.249),pt(j,1.048,6.249),pt(j,1.048,5.84))
    g.box(j*1.127,0,5.856,.111,1.717,.754,C.railRed)
  }
  for(let k=0;k<3;k++){
    const l=(k-1)*.588-.29,r=l+.58
    g.quad(sign('peak',C.gold),pt(l,.189,6.265),pt(r,.189,6.265),pt(r,.854,6.265),pt(l,.854,6.265),
      [k/3,0,(k+1)/3,1])
  }
  for(const x of [-.924,.924])g.box(x,1.814,4.953,.083,.354,.121,C.lamp)
}

function guide(g){
  for(const j of sides){
    g.box(j*.735,0,0,.188,2.302,.187,C.railRed)
    g.box(j*.735,0,0,.274,.099,.462,C.teak)
    g.box(j*.735,.092,0,.218,.163,.237,C.red)
    g.box(0,2.287,j*.136,1.83,.073,.312,C.red)
  }
  g.box(0,.691,0,1.56,1.479,.078,C.umber)
  g.box(0,.792,0,1.272,1.294,.093,C.stone)
  if(g.level<1)return
  g.wall(-.298,1.737,.298,1.942,.059,sign('peak',C.iron))
  g.quad(C.ash,[-.261,.971,.058],[.261,.971,.058],[.205,1.371,.058],[-.205,1.371,.058])
  g.wall(-.043,.971,.043,1.094,.066,C.grey)
  for(const j of sides){
    g.wall(.108*j,1.38,.129*j,1.48,.061,C.grey)
    g.beam(0,1.537,j*.204,1.463,.065,.037,.019,C.grey)
    g.beam(0,1.594,j*.144,1.557,.065,.023,.018,C.grey)
  }
}

export function watchtower(batch,p){
  const cap={...p,y:p.y+deck,z:p.z-1.83,w:5.65,d:3.11,eave:3.53,ridge:7.413,storey:true,hip:true}
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i)
    for(const j of sides){
      const l=i===2?1.208:0
      const a=x=>[j*x,0,6.33],b=x=>[j*x,deck,5.18]
      g.quad(C.rampart,a(l),a(6.33),b(5.18),b(l))
      g.box(j*(6.33+l)*.5,0,6.30,6.33-l,1.714,.42,C.rail)
      g.box(j*(6.33+l)*.5,.631,6.26,6.33-l,.192,.613,C.stone)
      if(batch.level>=0){
        g.box(j*(6.31+l)*.5,1.114,6.295,6.31-l,.171,.571,C.stone)
        g.box(j*(6.31+l)*.5,1.618,6.296,6.31-l,.139,.512,C.stone)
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
    f.box(x,0,z,.369,3.561,.376,C.stone)
    f.box(x,2.939,z,.512,.216,.527,C.ash)
    f.box(0,3.27,z,x*2,.283,.363,C.stone)
    if(g.level>0)bracket(f,x,3.116,z,true,g.level>1)
  }
  const g=batch.facade(p)
  g.box(0,-p.plinth,0,13.74,p.plinth,13.74,C.ash)
  g.box(0,-.119,0,13.771,.119,13.771,C.rail)
  for(const j of sides){
    for(let i=0;i<3;i++)g.box(j*1.78,-p.plinth,-7.06-i*.38,.199,p.plinth*(1-i/3)+.061,.38,C.rail)
    g.box(j*9.74,-p.plinth,-4.87,3.09,.374,2.53,C.ash)
    g.box(j*9.74,-p.plinth+.367,-4.87,3.14,.098,2.585,C.stone)
    g.box(j*9.74,-p.plinth+.441,-4.87,2.84,.058,2.286,C.garden)
  }
  guide(batch.facade(p.board))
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
