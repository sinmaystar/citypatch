import {circle,edge,mouths,start} from '../geo/roundabout.js'

const {abs,min,max,hypot,sin,cos,PI}=Math
const at=(side,d,offset)=>[circle.x-edge(mouths[1],d,side)-offset*side,circle.z+d]

function rail(data,side){
  const posts=[]
  let d=start+.39
  const end=89.61
  const point=d=>{
    const slope=abs(edge(mouths[1],d+.1,side)-edge(mouths[1],d-.1,side))*5
    const [x,z]=at(side,d,.716*hypot(1,slope))
    return {x,z,y:data.grade(x,z)}
  }
  for(let a=point(d);;){
    posts.push(a)
    if(d>=end)break
    const target=end-d<3.33?end:d+2.43
    const t=point(target)
    const step=(target-d)*min(1,2.65/hypot(t.x-a.x,t.z-a.z))
    d=end-d-step<.83?end:d+step
    const b=point(d)
    const width=.081/hypot(b.x-a.x,b.z-a.z)
    const dx=(b.z-a.z)*width,dz=(a.x-b.x)*width
    const low=min(a.y,b.y)-.067
    data.obstacle([a.x+dx,a.z+dz,b.x+dx,b.z+dz,b.x-dx,b.z-dz,a.x-dx,a.z-dz],
      low,max(a.y,b.y)+.962-low)
    a=b
  }
  return posts
}

// Four tubs follow each curve as far as the first skylight. The red
// broadleaf and compact evergreens alternate on opposite sides.
const east=[
  [62.18,3.67,'scholar',2.69,.79],
  [66.28,3.47,'plane',2.27,.89,true],
  [70.66,3.19,'pine',3.27,.94],
  [76.12,3.46,'pine',3.12,1.14]
]
const west=[
  [60.19,3.73,'scholar',3.63,.83],
  [65.3,3.44,'pine',3.06,1.17],
  [71.21,3.16,'plane',2.38,.92,true],
  [77.13,3.59,'pine',3.55,.97]
]

export function southCorner(data){
  const fences=[],planters=[]
  for(const side of [-1,1]){
    fences.push(rail(data,side))
    for(const [d,offset,kind,h,width,rust] of side<0?east:west){
      const [x,z]=at(side,d,offset)
      const y=data.grade(x,z)
      const r=.779+.047*cos(d)
      const pts=[]
      for(let k=0;k<10;k++){
        const a=k*PI/5
        pts.push(x+r*cos(a),z+r*sin(a))
      }
      data.obstacle(pts,y-.075,.78)
      planters.push({x,y,z,r})
      data.zhonglou.trees.push({x,z,y:y+.682,kind,h,width,tint:rust?[1.94,.374,.6]:null})
    }
  }
  return {fences,planters}
}

function railing(k,posts,close){
  const pearl=0xe4e1d4,shadow=0xb5b2a5
  for(const [i,a] of posts.entries()){
    const {x,y,z}=a
    k.box(0x65625a,x,y+.064,z,.291,.139,.306)
    k.box(pearl,x,y+.526,z,.098,.842,.098)
    k.box(shadow,x,y+.945,z,.127,.039,.132)
    if(!i)continue
    const b=posts[i-1]
    const height=h=>[[a.x,a.y+h,a.z],[b.x,b.y+h,b.z]]
    for(const h of [.233,.841]){
      const [u,v]=height(h)
      k.rod(pearl,u,v,.031,.031,4)
    }
    if(!close)continue
    const count=Math.round(hypot(a.x-b.x,a.z-b.z)/.158)
    for(let j=1;j<count;j++){
      const t=j/count
      const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t
      const top=y+.902+.026*cos(t*2*PI)
      const foot=y+.206
      k.face(pearl,[x-.018,foot,z],[x+.018,foot,z],[x+.018,top,z],[x-.018,top,z])
      k.face(pearl,[x,foot,z-.018],[x,foot,z+.018],[x,top,z+.018],[x,top,z-.018])
    }
  }
}

function barrel(iron,soil,{x,z,y,r},close){
  const n=close?20:10
  const rim=0x5b4232
  const p=(a,r,h)=>[x+cos(a)*r,y+h,z+sin(a)*r]
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,b=2*PI*(i+1)/n
    const band=(color,u,v,h,g)=>{
      iron.face(color,p(a,u,h),p(b,u,h),p(b,v,g),p(a,v,g))
    }
    const tone=[0x64372a,0x713b27,0x7d4731,0x6d3728][i%4]
    band(tone,r*.88,r,-.051,.711)
    band(rim,r,r-.096,.711,.711)
    band(rim,r-.096,r-.096,.711,.656)
    const peak=.739+.067*sin(i*1.459+x)
    soil.face(i%3?0xeabb46:0x626821,p(a,r-.095,.68),p(b,r-.095,.68),p(b,r*.56,peak),p(a,r*.56,peak))
    soil.face(0x47391d,p(a,r*.56,peak),p(b,r*.56,peak),[x,y+.677,z])
    if(close){
      for(const h of [.142,.601]){
        const w=r*(.89+.159*h)+.014
        band(0x373332,w,w+.006,h,h+.049)
      }
    }
  }
}

export function drawCorners(corner,iron,soil,level){
  if(level<0||!corner)return
  for(const row of corner.fences)railing(iron,row,level===2)
  for(const pot of corner.planters)barrel(iron,soil,pot,level>0)
}
