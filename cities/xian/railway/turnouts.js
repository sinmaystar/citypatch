import names from '../overhead/lines.json' with {type:'json'}
import {closest} from '../../../src/engine/survey/data.js'

const {hypot,ceil,max,min}=Math

// First recorded point on each turnout. The terminal platform is shared
// on the two long lines. The shuttle changes ends beyond its platforms.
const sites=[
  [0,false,-9309.5,2428.75,43],
  [0,true,-10825.875,11488.75,154],
  [5,false,-26660,1068,0],
  [10,true,14911.5,-29027.375,0]
]

function joint(rails,f,x,z){
  let h
  for(const g of rails){
    if(g.name!==names[f.rapid])continue
    if(x<g.left-3||x>g.right+3||z<g.top-3||z>g.bottom+3)continue
    const p=closest(g,x,z,h?.d2??9)
    if(p)h=p
  }
  if(!h)throw Error('Disconnected turnout at '+x+', '+z)
  const {f:{pts},i}=h
  const dx=pts[i]-pts[i-2],dz=pts[i+1]-pts[i-1],d=hypot(dx,dz)
  return {x:h.x,z:h.z,c:dx/d,s:dz/d}
}

// Meet each main tangentially after the station approach is fitted.
// The source crossovers have as few as two points, with no easements.
function connect(rails,f){
  const p=f.pts
  const a=joint(rails,f,p[0],p[1]),b=joint(rails,f,p.at(-2),p.at(-1))
  const dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz),n=ceil(d/2.75)
  const out=[]
  const da=dx*a.c+dz*a.s,db=dx*b.c+dz*b.s
  for(let i=0;i<=n;i++){
    const t=i/n,v=t*t*(3-2*t),u=t*(1-t)
    const left=da*u*(1-t),right=-db*u*t
    out.push(a.x+v*dx+left*a.c+right*b.c,a.z+v*dz+left*a.s+right*b.s)
  }
  f.pts=Float32Array.from(out)
  f.left=f.right=f.pts[0]
  f.top=f.bottom=f.pts[1]
  for(let i=2;i<f.pts.length;i+=2){
    f.left=min(f.left,f.pts[i]);f.right=max(f.right,f.pts[i])
    f.top=min(f.top,f.pts[i+1]);f.bottom=max(f.bottom,f.pts[i+1])
  }
}

export function turnouts(rails){
  for(const f of rails){
    // The four unnamed tail tracks and the station crossover north of
    // Zhaohuiguangchang are detached by a few metres in the base layer.
    if(!f.name&&f.left>14903&&f.right<14931&&f.top> -29500&&f.bottom< -28920)f.rapid=10
  }
  return sites.map(([line,high,x,z,tail])=>{
    const f=rails.find(q=>q.rapid===line&&q.pts[0]===x&&q.pts[1]===z)
    if(!f)throw Error('Missing return track '+line)
    connect(rails,f)
    return {line,high,tail,f}
  })
}
