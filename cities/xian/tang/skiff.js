import {P} from './material.js'
import {lantern,hip} from './carpentry.js'

const sides=[-1,1]
const {sin,cos}=Math

export function skiff(batch,p){
  const s=p.scale
  const g=batch.facade(p)
  const n=batch.level===2?16:8
  const at=(t,v,y)=>[4.22*s*t,s*(.593*t**6+y),s*(1-.78*t**4)*v]
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1
    for(const v of sides){
      g.quad(P.umber,at(a,v*.72,-.42),at(b,v*.72,-.42),at(b,v*1.27,.566),at(a,v*1.27,.566))
      g.quad(P.chestnut,at(a,v,.566),at(b,v,.566),at(b,v*1.27,.566),at(a,v*1.27,.566))
      if(batch.level<0)continue
      g.quad(P.gold,at(a,v*1.249,.423),at(b,v*1.249,.423),at(b,v*1.29,.55),at(a,v*1.29,.55))
      g.quad(P.green,at(a,v,.566),at(b,v,.566),at(b,v,.21),at(a,v,.21))
    }
    g.quad(P.beam,at(a,-1,.21),at(b,-1,.21),at(b,1,.21),at(a,1,.21))
  }
  if(batch.level<0)return
  for(const v of sides){
    for(const x of [-2.03,0,2.03])g.box(x*s,.349*s,v*1.074*s,.105,1.89*s,.105,P.beam)
    g.box(0,1.899*s,v*1.098*s,4.22*s,.21,.119,P.chestnut)
    g.wall(-2*s,1.912*s,2*s,2.091*s,1.172*v*s,P.bloom,[0,0,19,1])
    if(batch.level<1)continue
    lantern(g,1.65*s,1.66*s,v*s,.24)
    g.box(0,s*.427,v*.718*s,4.16*s,.121,.38,P.ochre)
    g.box(0,s*.21,v*.718*s,4.07*s,.227,.247,P.beam)
    g.rod([3.37*v*s,.343*s,0],[3.37*v*s,.784*s,0],.11,P.umber,6,.08)
  }
  hip(batch,p,2.51*s,1.379*s,2.25*s,.821*s,1.379*s,.172*s,true,true)
}

export function bamboo(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  const n=batch.level===2?15:6
  const leaves=batch.level===2?7:3
  for(let i=0;i<n;i++){
    const h=4.83+1.54*sin(i*4.81)
    const dx=cos(i*2.378),dz=sin(i*2.378)
    const pt=t=>[dx*(1.23+.46*t),t*h,dz*(.997+.421*t)]
    g.rod(pt(0),pt(.98),.044,P.leaf,4,.019,false)
    for(let j=0;j<leaves;j++){
      const a=(j+.41*i)*2.376
      const t=.42+.54*j/leaves
      const [x,y,z]=pt(t)
      const b=x+.693*cos(a),c=z+.693*sin(a)
      g.rod([x,y,z],[b,y-.08,c],.021,P.leaf,3,.008,false)
      if(batch.level===2)g.rod(pt(t-.071),pt(t-.064),.059,P.green,5,.052,false)
      for(let k=-2;k<=2;k++){
        const u=a+.375*k
        const r=.516+.287*sin(i+k*2.51)
        const point=(t,w)=>[b+r*t*cos(u)+w*sin(u),y+.11*t-.36*t*t,c+r*t*sin(u)-w*cos(u)]
        g.quad(k%2?P.leaf:P.green,[x,y,z],point(.35,-.068),point(1,0),point(.35,.068))
      }
    }
  }
}
