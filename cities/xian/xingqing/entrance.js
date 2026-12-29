import {P,ink,lettering} from './finish.js'

const {PI,cos,sin}=Math
const sides=[-1,1]
const front=x=>2.88+.0147*x*x

function raised(g,name,left,right,y,h){
  const die=ink(name,P.ink),shadow=ink(name,P.joint)
  for(let i=0;i<12;i++){
    const u=i/12,v=(i+1)/12
    const x=left+u*(right-left),a=left+v*(right-left)
    for(const [p,j,k] of [[shadow,.036,.023],[die,0,.127]]){
      const z=front(x)+k,b=front(a)+k
      g.quad(p,[x+j,y-j,z],[a+j,y-j,b],[a+j,y+h-j,b],[x+j,y+h-j,z],[u*die.span,0,v*die.span,1])
    }
  }
}

// Bronze panels use original sun, gear and wave motifs. The cut-out corner
// follows the window of the guardroom beneath the curved lintel.
function relief(g,sign){
  const at=(x,y,z=3.59)=>[sign*x,y,z]
  g.box(sign*15.29,.67,3.411,5.34,4.09,.28,P.bronze)
  g.box(sign*11.57,2.83,3.411,2.12,1.93,.28,P.bronze)
  if(g.level<2)return
  for(const [x,y,r] of [[14.87,2.75,.83],[12.97,3.78,.41],[16.56,1.74,.54],[11.79,3.62,.21]]){
    g.rod(at(x,y,3.49),at(x,y,3.64),r,P.copper,17)
    g.rod(at(x,y,3.63),at(x,y,3.68),r*.85,P.bronze,17)
    g.rod(at(x,y,3.68),at(x,y,3.73),r*.4,P.copper,12)
    for(let j=0;j<11;j++){
      const a=2*PI*j/11,c=cos(a),s=sin(a)
      g.rod(at(x+r*.66*c,y+r*.66*s,3.685),at(x+r*1.19*c,y+r*1.19*s,3.61),.037,P.copper,4,.086,false)
    }
  }
  for(let i=0;i<6;i++){
    const pt=u=>at(12.63+u*.376,1.08+i*.61+.23*sin(.83*u+i*.2),3.596)
    for(let j=0;j<14;j++)g.rod(pt(j),pt(j+1),.069,i%2?P.copper:P.iron,4,.069,false)
  }
}

function shutter(g,sign){
  const a=sign*8.76
  for(const v of [-.56,-.35,-.14]){
    for(const y of [.084,1.51])g.box(a,y,v,2.32,.113,.079,P.silver)
    for(let i=0;i<=9;i++)g.box(a+(i-4.5)*.246,.13,v,.048,1.4,.058,P.frame)
  }
  g.box(sign*7.68,.015,-.35,.31,1.8,.64,P.steel)
  g.box(sign*7.68,1.25,-.022,.23,.32,.028,P.ink)
  g.wall(sign*7.68-.08,1.49,sign*7.68+.08,1.544,-.005,P.fluorescent)
  g.rod([sign*7.68,.04,1.24],[sign*7.68,.96,1.24],.052,P.silver)
  g.box(sign*7.68,.92,.53,.068,.084,1.43,P.red)
  g.rod([sign*6,-.16,2],[sign*6,.49,2],.222,P.plaster,9,.142)
  g.rod([sign*6,.49,2],[sign*6,.621,2],.142,P.stone,9,.044)
  g.rod([sign*6,.271,2],[sign*6,.348,2],.183,P.iron,9,.166)
}

// Paint the split on the actual road grade. The centre line bends
// slightly as it passes the pier, which is narrower than a bollard.
function apron(g,s,data){
  function stripe(x0,z0,x1,z1,width=.168){
    const dx=x1-x0,dz=z1-z0,k=width*.5/Math.hypot(dx,dz)
    const at=(a,b,side)=>{
      const z=b-dx*k*side,x=a+dz*k*side+.031*z
      return [x,data.surface(s.x-x,s.z-z)+.04-s.y,z]
    }
    g.quad(P.paint,at(x0,z0,-1),at(x0,z0,1),at(x1,z1,1),at(x1,z1,-1))
  }
  for(const sign of sides){
    for(const side of sides){
      stripe(.57*sign,.66*side,0,4.17*side)
      stripe(.57*sign,.66*side,2.76*sign,7.95*side,.211)
    }
    stripe(.57*sign,-.66,.57*sign,.66)
    stripe(2.76*sign,-7.95,2.76*sign,7.95,.211)
  }
}

export function gate(batch,s){
  const g=batch.facade(s)
  const n=g.level<0?8:32
  for(let i=0;i<n;i++){
    const u=28*(i/n-.5),v=28*((i+1)/n-.5),a=front(u),b=front(v)
    const quad=(y,t,r,h,p)=>g.quad(p,[u,y,a+r],[v,y,b+r],[v,t,b+h],[u,t,a+h])
    quad(5.25,7.4,0,0,P.ceramic)
    quad(7.4,5.25,-5.76,-5.76,P.ceramic)
    quad(7.4,7.4,0,-5.76,P.flat)
    quad(5.25,5.25,-5.76,0,P.granite)
    if(g.level>0){
      quad(7.38,7.47,.028,.028,P.white)
      quad(5.24,5.29,.021,.021,P.frame)
    }
  }
  for(const sign of sides){
    const x=sign*14,z=front(x)
    g.quad(P.ceramic,[x,5.25,z],[x,5.25,z-5.76],[x,7.4,z-5.76],[x,7.4,z])
    g.box(x,-.65,.11,8,5.89,6.8,P.ceramic)
    g.box(x,-.06,.11,8.047,.4,6.83,P.plinth)
    if(g.level<0)continue
    g.wall(x-3.47,.95,x+3.47,2.49,-3.305,P.glass,[0,0,6,1])
    g.wall(sign*10.11,.87,sign*12.94,2.71,3.519,P.blue,[0,0,3,1])
    const side=batch.facade(s,sign===1?1:3)
    side.wall(-3.48,.84,3.07,2.7,-9.991,P.glass,[0,0,5,1])
    relief(g,sign)
    if(g.level<1)continue
    for(const u of [10.12,10.97,12.14,12.89]){
      g.box(sign*u,.91,3.55,.056,1.79,.1,P.bronze)
    }
    for(let j=0;j<12;j++){
      const x=sign*(10.22+j*.222)
      g.wall(x-.047,.979,x+.047,2.71,3.533,j%3?P.poster:P.teal)
    }
    g.box(sign*11.53,.84,3.56,2.93,.086,.19,P.granite)
    g.box(sign*11.53,2.26,3.54,2.93,.052,.074,P.bronze)
    g.box(sign*11.54,1.27,3.622,.59,.31,.035,P.poster)
    for(let i=0;i<3;i++)g.wall(sign*11.54-.22,1.323+i*.076,sign*11.54+.219,1.341+i*.076,3.644,P.white)
    g.box(sign*10.31,2.78,3.56,.17,.31,.45,P.white)
    g.box(sign*10.31,2.86,3.92,.165,.16,.416,P.white)
    g.box(sign*10.31,2.878,4.134,.124,.12,.046,P.ink)
    shutter(g,sign)
    for(let i=0;i<3;i++)g.box(sign*(2.63+2.68*i),5.2,-1.1+i*.1,1.52,.051,.22,P.fluorescent)
  }
  if(g.level===2)apron(g,s,batch.data)
  g.box(0,-.4,0,.456,3.85,.88,P.ceramic)
  g.box(0,-.41,0,.51,.83,.926,P.granite)
  if(g.level>0){
    for(const y of [.29,.51]){
      g.box(0,y,0,.52,.114,.949,P.ink)
      g.box(0,y+.113,0,.52,.106,.949,P.yellow)
    }
  }
  for(const side of sides){
    const x=side*.228
    g.quad(P.ceramic,[x,3.45,.44],[x,3.45,-.44],[x*3.95,5.25,-.72],[x*3.95,5.25,.72])
    const v=side*.44
    g.quad(P.ceramic,[-.228,3.45,v],[.228,3.45,v],[.9,5.25,v*1.64],[-.9,5.25,v*1.64])
  }
  g.rod([0,4.45,.63],[0,4.45,.814],.446,P.bronze,18)
  if(g.level===2){
    g.rod([0,4.45,.813],[0,4.45,.835],.391,P.iron,18)
    g.rod([0,4.45,.835],[0,4.45,.862],.211,P.bronze,12)
    for(let i=0;i<16;i++){
      const a=i*PI/8
      g.rod([.269*sin(a),4.45+.269*cos(a),.84],[.314*sin(a),4.45+.314*cos(a),.85],.021,P.copper,4,.033,false)
    }
  }
  if(g.level>=0){
    raised(g,'name',-9.08,-2.27,5.49,1.66)
    raised(g,'school',3.91,8.77,6.35,.83)
    raised(g,'uni',3.49,9.11,5.59,.82)
    g.rod([0,7.32,0],[0,11.23,0],.043,P.steel)
    g.wall(-.18,9.23,.065,11.22,.03,P.flag)
  }
}

export function fence(batch,s){
  const g=batch.facade(s)
  g.box(0,-.51,0,s.w,.91,.34,P.granite)
  for(let i=0;i<=8;i++)g.box((i/8-.5)*s.w,.39,0,.153,1.49,.175,P.iron)
  for(const y of [.51,1.59])g.box(0,y,0,s.w,.076,.106,P.iron)
  if(g.level===2)for(let i=1;i<110;i++)g.box((i/110-.5)*s.w,.42,0,.027,1.35,.054,P.iron)
}

const shops=['book','copy','store','coffee','noodle','fruit','bike','canteen']
const paints=[P.teal,P.red,P.jade,P.bronze,P.clay,P.rose,P.poster,P.granite]

export function shop(batch,s){
  const g=batch.facade(s)
  const {w,h,d,n,kind}=s
  const v=d/2
  g.box(0,-.68,0,w,h+.68,d,P.plaster)
  g.box(0,h-.19,0,w+.42,.24,d+.42,P.plinth)
  if(g.level<0)return
  const count=n??1
  for(let i=0;i<count;i++){
    const bay=w/count,x=(i+.5)*bay-w/2
    const k=kind==='post'?'post':kind==='booth'?'gate':shops[i]
    const p=kind==='post'?P.jade:kind==='booth'?P.poster:paints[i]
    const height=kind==='booth'?2.32:2.85
    g.wall(x-bay/2+.15,.23,x+bay/2-.15,height,v+.014,P.glass,[i*5,0,i*5+Math.round(bay*1.05),1])
    g.box(x,height,v+.16,bay-.12,.81,.53,p)
    if(g.level>0){
      lettering(g,k,x,height+.075,v+.45,k==='post'?3.65:2.56,.65,P.white)
      g.box(x,.1,v+.044,.097,height-.1,.123,P.frame)
      g.box(x,.02,v+.17,bay-.19,.094,.51,P.plinth)
      g.box(x,2.06,v+.075,bay-.17,.058,.117,P.steel)
      for(const sign of sides){
        g.box(x+sign*.51,.1,v+.07,.068,1.98,.09,P.frame)
        g.box(x+sign*.11,.89,v+.134,.036,.57,.066,P.silver)
      }
    }
  }
  for(const side of [1,2,3]){
    const back=batch.facade(s,side),a=back.frame.w/2-.45,b=back.frame.d/2+.02
    back.wall(-a,.96,a,2.45,b,P.glass,[1,4,Math.round(a)+1,5])
  }
  if(kind==='post'){
    for(const side of [0,2]){
      const g=batch.facade(s,side)
      g.wall(-w/2+.64,4.47,w/2-.65,6.68,v+.05,P.glass,[2,1,19,2])
      for(let i=-4;i<=4;i++)g.box(i*2.92,4.21,v+.08,.19,2.71,.24,P.frame)
    }
    lettering(g,'postEn',4,3.05,v+.446,3.4,.37,P.white)
  }
}
