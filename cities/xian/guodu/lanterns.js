import {P,letters} from './material.js'

const {PI,sin,cos}=Math
const sides=[-1,1]

export function marketGround(g,s){
  const {pts}=s
  const at=(i,t)=>{
    const x=pts[i]-s.x,z=pts[i+1]-s.z
    return [x*t,s.height(s.x+x*t,s.z+z*t)-s.y,z*t]
  }
  for(let i=0;i<pts.length;i+=2){
    const j=(i+2)%pts.length
    for(let k=0;k<4;k++){
      const a=k*.25,b=a+.25
      g.quad(P.asphalt,at(i,a),at(i,b),at(j,b),at(j,a))
    }
    if(g.level<1)continue
    g.quad(P.trim,at(i,.989),at(i,1),at(j,1),at(j,.989))
  }
}

function lantern(g,x,y,r){
  const n=g.level===2?12:6
  const at=(i,a,b)=>[x+r*a*sin(i*PI*2/n),y+r*b,r*a*cos(i*PI*2/n)]
  const bands=[[.47,-1.2],[1,-.77],[1.07,0],[1,.77],[.47,1.2]]
  for(let i=0;i<n;i++)for(let j=1;j<bands.length;j++){
    const p=i%2?P.lantern:P.scarlet,a=bands[j-1],b=bands[j]
    g.quad(p,at(i,...a),at(i+1,...a),at(i+1,...b),at(i,...b))
  }
  if(g.level<1)return
  for(const side of sides){
    g.rod([x,y+side*1.11*r,0],[x,y+side*1.37*r,0],r*.54,P.brass,n,r*.54,false)
  }
  g.rod([x,y-1.29*r,0],[x,y-2.13*r,0],r*.103,P.red,4,r*.21)
}

export function festoon(g,s){
  const {w}=s
  const at=t=>[(t-.5)*w,4.39-.446*sin(t*PI),0]
  for(const sign of sides){
    g.rod([sign*w/2,-.17,0],[sign*w/2,4.45,0],.076,P.iron,6,.053,false)
  }
  const count=g.level<1?8:24
  for(let i=1;i<=count;i++){
    const t=i/count
    const [x,y]=at(t)
    g.beam(...at(t-1/count).slice(0,2),x,y,0,.022,.034,P.iron)
    if(i===count)continue
    if(i%(count/4)===0){
      g.box(x,y-.139,0,.017,.14,.017,P.iron)
      lantern(g,x,y-.341,.167)
    }else if(g.level>=1){
      g.box(x,y-.079,0,.037,.084,.037,P.iron)
      g.rod([x,y-.064,0],[x,y-.187,0],.039,P.bulb,6,.062)
    }
  }
}

export function marketGate(g,s){
  const {w}=s
  for(const sign of sides){
    g.box(sign*w/2,-.21,0,.219,4.29,.28,P.maroon)
    g.box(sign*w/2,.071,0,.296,.647,.354,P.iron)
  }
  g.box(0,3.13,0,w+.32,.944,.43,P.maroon)
  g.box(0,4.074,0,w+.43,.082,.54,P.frame)
  if(g.level<0)return
  for(const f of [g,g.batch.facade(s,2)]){
    letters(f,'night',0,3.238,.251,4.16,.716,P.glow)
    for(const y of [3.18,3.984])f.wall(-w/2,y,w/2,y+.032,.28,P.ochre)
  }
  for(const sign of sides){
    const x=(w/2-.358)*sign
    g.box(x,2.991,0,.024,.141,.024,P.iron)
    lantern(g,x,2.738,.205)
  }
}

export function dinner(g,s){
  const trim=Math.sin(s.x+s.z)>0?P.red:P.indigo
  g.box(0,.717,0,1.14,.058,1.14,P.oak)
  for(const sign of sides){
    g.box(.42*sign,0,0,.079,.744,.858,P.iron)
    for(const [x,z] of [[sign*.86,0],[0,sign*.86]]){
      g.box(x,.397,z,.39,.071,.39,trim)
      for(const side of sides)g.box(x+side*.14,.012,z,.054,.41,.301,trim)
    }
  }
  if(g.level<1)return
  g.box(.412,.78,.44,.193,.117,.151,P.paper)
  g.rod([.189,.775,.44],[.189,.937,.44],.058,P.jade,7)
  g.rod([.189,.937,.44],[.189,.983,.44],.036,P.iron,7)
}
