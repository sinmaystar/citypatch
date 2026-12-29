import {P} from './material.js'
import {figure} from './bronze.js'
import {spill,turned} from './carpentry.js'

const {cos,sin,PI}=Math
const cycle=2*PI

// Two bronze mirrors frame distinct views. One leaves an opening towards
// the palace, the other has a rosette boss and two flanking figures.
function rim(g,h,r,d,finish,start,end,lobes=false){
  const n=g.level===2?64:24
  function at(t,radius,z){
    const span=radius*(lobes?1+.064*cos(t*8):1)
    return [sin(t)*span,h+cos(t)*span,z]
  }
  for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
    const w=r*.873
    g.quad(finish,at(a,r,d),at(a,w,d),at(b,w,d),at(b,r,d))
    g.quad(finish,at(b,r,-d),at(b,w,-d),at(a,w,-d),at(a,r,-d))
    g.quad(P.patina,at(a,r,-d),at(a,r,d),at(b,r,d),at(b,r,-d))
    g.quad(P.gilding,at(a,w,-d),at(a,w,d),at(b,w,d),at(b,w,-d))
    if(g.level<2)continue
    g.rod(at(a,r*.954,d+.015),at(b,r*.954,d+.015),.019,P.gold,3,.019,false)
  }
}

function handMirror(batch,p){
  const g=batch.facade(p)
  g.box(0,-.51,0,6.38,.85,3.5,P.dark)
  g.box(0,.34,0,6.51,.18,3.63,P.stone)
  g.rod([0,2.24,0],[0,2.24,.19],1.643,P.bronze,32)
  rim(g,2.24,1.91,.24,P.patina,0,cycle,true)
  if(batch.level<1)return
  g.rod([0,2.24,.17],[0,2.24,.28],.55,P.gilding,12)
  g.rod([0,2.24,.28],[0,2.24,.45],.36,P.bronze,12,.22)
  rim(g,2.24,.84,.213,P.gilding,0,cycle,true)
  for(let i=0;i<8;i++){
    const angle=cycle*i/8
    const c=cos(angle),s=sin(angle)
    const at=(u,v,z=.224)=>[s*v+c*u,2.24+c*v-s*u,z]
    g.rod(at(.027,1.31,.15),at(.027,1.31,.29),.084,P.gilding,7,.063)
    g.quad(P.gilding,at(-.186,.907),at(.093,.931),at(.061,1.127),at(-.04,1.131))
    g.quad(P.gilding,at(-.04,1.131),at(.061,1.127),at(.114,1.248),at(-.096,1.23))
    if(batch.level<2)continue
    g.rod(at(.02,1.389,.171),at(-.037,1.407,.253),.059,P.patina,6,.052)
    g.rod(at(-.08,1.205),at(-.209,1.314),.038,P.gilding,5,.046)
    g.rod(at(-.209,1.314),at(-.272,1.237),.047,P.gilding,5,.022)
    g.rod(at(.062,1.216),at(.164,1.12),.027,P.gilding,5,.052)
    g.rod(at(.164,1.12),at(.23,1.246),.052,P.gilding,5,.018)
  }
  for(const s of [-1,1]){
    figure(batch,p,s*2.35,.52,.8,1.18,s*1.04,'lady')
    spill(g,s*1.82,1.45,7.11,.85)
  }
}

function moon(batch,p){
  const g=batch.facade(p)
  const sweep=.868*PI
  rim(g,2.53,2.71,.147,P.gilding,-sweep,sweep)
  if(batch.level>=1)rim(g,2.53,2.79,.07,P.whiteRidge,-sweep,sweep)
  for(const s of [-1,1]){
    const x=s*2.16
    g.box(x,-.672,0,1.83,1.153,.895,P.stone)
    g.box(x,.428,0,1.967,.174,.972,P.dark)
    if(batch.level<1)continue
    const pts=[[1.44,.53],[2.41,.914],[2.88,.802],[2.958,1.27],[2.664,1.38]]
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[u,v]=pts[i]
      g.rod([a*s,b,.113],[u*s,v,.113],.127,P.patina,5,.114)
    }
    spill(g,x,0,9,.98,1)
  }
}

export function mirror(batch,p){
  if(batch.level<0)return
  if(p.moon)moon(batch,p)
  else if(p.column){
    const g=batch.facade(p)
    turned(g,0,0,0,[[-1,.71],[.34,.71],[.47,.41],[3.33,.35],[3.51,.62],[3.59,.61],[3.81,0]],P.bronze)
    if(batch.level>=1){
      for(const h of [.58,2.16,3.22])g.rod([0,h,0],[0,h+.12,0],.44,P.gilding,8,.44,false)
      for(let i=0;i<8;i++){
        const c=cos(i*PI/4),s=sin(i*PI/4)
        g.rod([.376*c,.697,.376*s],[.36*c,3.27,.36*s],.028,P.gold,3,.028,false)
      }
      spill(g,0,0,7.4,.73)
    }
  }else handMirror(batch,p)
}
