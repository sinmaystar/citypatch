import {P,mark} from './finish.js'

const {sin,cos,PI}=Math
const rim={...P.oxide,layer:18},spoke={...P.steel,layer:18}
const reed={...P.zinc,layer:19},shuttle={...P.ochre,layer:20}

function flywheel(g,x,y,z,r){
  const n=18
  for(let j=0;j<n;j++){
    const a=2*PI*j/n,b=2*PI*(j+1)/n
    const point=t=>[x,y+r*cos(t),z+r*sin(t)]
    g.rod(point(a),point(b),.032,rim,5,.032,false)
    if(j%3===0)g.rod([x,y,z],point(a),.024,spoke,5,.024,false)
  }
  g.rod([x-.094,y,z],[x+.094,y,z],.102,P.iron,9)
}

export function loom(batch,s){
  const g=batch.facade(s)
  g.box(0,0,0,3.25,.103,1.91,P.granite)
  g.box(0,.272,0,2.74,.168,.61,P.iron)
  for(const sign of [-1,1]){
    const x=sign*1.18
    for(const z of [-.55,.55]){
      g.box(x,.1,z,.27,.082,.31,P.iron)
      g.rod([x,.181,z],[x,1.01,z*.71],.118,P.patina,5,.083)
    }
    g.box(x,.889,0,.227,.194,1.56,P.verdigris)
    g.box(x,.936,0,.104,.762,.07,P.iron)
    g.box(x,.262,0,.12,.13,1.032,P.verdigris)
  }
  g.box(0,1.643,0,2.52,.103,.114,P.verdigris)
  g.rod([-1.32,.91,-.66],[1.32,.91,-.66],.192,P.tan,10)
  g.rod([-1.31,1.016,.598],[1.31,1.016,.598],.125,P.oak,10)
  g.rod([-1.14,.72,.55],[1.14,.72,.55],.19,P.textile,12,.19,false)
  g.quad(P.textile,[-1.117,1.142,.641],[1.117,1.142,.641],[1.117,1.223,-.03],[-1.117,1.223,-.03])
  g.quad(P.textile,[-1.117,.693,.769],[1.117,.693,.769],[1.117,1.148,.641],[-1.117,1.148,.641])
  if(g.level<2)return
  g.box(0,.738,.872,.771,.224,.053,P.patina)
  mark(g,'machine',0,.769,.901,.648,.162)
  g.rod([-1.443,.708,.019],[1.443,.708,.019],.064,P.iron,8)
  flywheel(g,-1.391,.708,.019,.512)
  flywheel(g,1.391,.708,.019,.391)
  g.box(0,1.234,.073,2.41,.104,.066,reed)
  g.box(0,1.316,.225,.287,.069,.073,shuttle)
  for(const dir of [-1,1])g.rod([dir*.143,1.35,.225],[dir*.223,1.35,.225],.04,shuttle,5,.006)
  for(let j=-17;j<=17;j++){
    const x=j*.062
    g.quad(P.paper,[x-.012,1.19,.033],[x+.012,1.19,.033],[x+.012,1.09,-.653],[x-.012,1.09,-.653])
    if(j%2===0)g.wall(x-.012,1.284,x+.012,1.659,.021,reed)
  }
  for(const dir of [-1,1]){
    const x=dir*1.187
    g.rod([x,1.61,.042],[x,1.03,.58],.023,P.steel,6)
    g.rod([x,1.61,.042],[x,1.01,-.611],.025,P.oxide,6)
    for(const z of [-.553,0,.553])g.box(x,.978,z,.287,.095,.121,P.iron)
  }
}

export function bench(batch,s){
  const g=batch.facade(s)
  const length=s.w
  for(const dir of [-1,1]){
    const x=dir*length*.372
    g.box(x,-.197,0,.11,.587,.55,P.iron)
    g.box(x,.391,-.266,.08,.467,.08,P.iron)
  }
  g.box(0,.666,-.266,length,.187,.069,P.oak)
  if(g.level<2){
    g.box(0,.39,0,length,.062,.627,P.oak)
    return
  }
  for(let i=-2;i<=2;i++)g.box(0,.39,i*.129,length,.06,.113,P.oak)
  g.box(0,.543,-.266,length,.109,.069,P.oak)
}

export function table(batch,s){
  const g=batch.facade(s)
  g.box(0,.044,0,3.58,.856,1.033,P.oak)
  g.box(0,.9,0,3.76,.08,1.15,P.tan)
  g.box(0,.02,0,3.44,.134,.98,P.iron)
  if(g.level<1)return
  for(let i=0;i<5;i++){
    const x=(i-2)*.69
    for(let j=0;j<=i%3;j++){
      const h=.98+j*.12
      g.rod([x-.281,h,.315],[x+.281,h,.315],.064,[P.oxide,P.sage,P.red][(i+j)%3],8)
      g.box(x,h-.063,-.109,.549,.119,.64,P.textile)
    }
    g.box(x,1.03,-.446,.11,.34,.11,P.tan)
    g.rod([x,1.11,-.446],[x,1.334,-.446],.135,P.paper,7,.096)
  }
  g.box(.03,.311,.536,1.45,.414,.043,P.iron)
  mark(g,'weave',.03,.36,.56,1.259,.304)
}

export function pot(batch,s){
  const g=batch.facade(s)
  g.rod([0,-.071,0],[0,.512,0],.304,P.oxide,8,.404)
  g.rod([0,.48,0],[0,.575,0],.419,P.clinker,8)
  if(g.level<2)return
  g.rod([0,.574,0],[0,.583,0],.38,P.soil,8)
  for(let j=0;j<25;j++){
    const a=j*2.39996,r=.214+j*.014
    const x=cos(a),z=sin(a),high=1.08-.396*r+.18*sin(j*4.17)
    const p=j%3===1?P.pine:P.sage
    g.quad(p,[x*.171,.55,z*.171],[x*.21,.55,z*.21],
      [x*r+z*.055,high,z*r-x*.055],[x*r-z*.055,high,z*r+x*.055])
    const tip=[x*(r+.12),high-.118,z*(r+.12)]
    g.quad(p,[x*r-z*.055,high,z*r+x*.055],[x*r+z*.055,high,z*r-x*.055],tip,tip)
  }
}

export function art(batch,s){
  const g=batch.facade(s)
  g.box(0,.012,0,s.w,.723,s.d,P.plaster)
  g.box(0,.733,0,s.w+.036,.074,s.d+.036,P.dark)
  if(s.index%3===2){
    for(const dir of [-1,1]){
      const a=[dir*.046,.771,.32*dir],b=[dir*.532,1.82,.014]
      g.rod(a,b,.198,dir>0?P.rust:P.patina,5,.041)
      g.rod(b,[-dir*.412,1.324,-dir*.314],.05,P.brass,6,.123)
    }
    return
  }
  for(let i=-1;i<=1;i++){
    const x=i*.45,z=.23*(i%2===0?1:-1),h=i===0?1.011:.51
    const p=i===0?P.verdigris:s.index%2?P.white:P.oxide
    const r=.205
    const profile=[[0,.59],[.16,.79],[.49,1],[.79,.862],[.84,.48],[.97,.35],[1,.445]]
    let a=[x,.807,z],width=r*.59
    for(const [height,scale] of profile.slice(1)){
      const b=[x,.807+height*h,z]
      g.rod(a,b,width,p,g.level>1?12:6,r*scale,false)
      a=b
      width=r*scale
    }
    g.rod(a,[x,a[1]+.009,z],width,P.soil,8)
  }
}
