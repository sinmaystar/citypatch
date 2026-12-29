import {random,spotSeed} from '../../../src/engine/sampling.js'
import {clearOfRoads} from '../streets/verge.js'

const {sin,cos,sqrt,hypot,max,abs}=Math

// Resolve the waterline against the same signed-distance field used for
// the terrain. A plant's heel sits on the bed, while floating leaves follow
// the lake, even where the contour crosses a terrain patch boundary.
function sample(shore,x,z,depth){
  const a=shore.signed(x+.73,z)-shore.signed(x-.73,z)
  const b=shore.signed(x,z+.73)-shore.signed(x,z-.73)
  const n=hypot(a,b)
  if(n<.18)return
  const u=a/n,v=b/n
  for(let i=0;i<3;i++){
    const s=depth-shore.signed(x,z)
    x+=u*s
    z+=v*s
  }
  if(abs(shore.signed(x,z)-depth)<.47)return [x,z,Math.atan2(-u,v)]
}

export function fringe(t,anchors){
  const {shore}=t.data
  for(const [a,b,r=1,m=1] of anchors){
    const seed=a*.493+b*.64
    const bank=sample(shore,a,b,0)
    if(!bank)continue
    const [u,v,angle]=bank
    const c=cos(angle),s=sin(angle)
    for(let j=0;j<5;j++){
      const shift=[0,-1.46,1.29,-.71,1.87][j]*r
      const depth=[-.083,.39,-.33,-.91,.84][j]*r
      const edge=sample(shore,u+c*shift,v+s*shift,depth)
      if(!edge)continue
      const [x,z]=edge
      const w=r*[1.08,.89,.72,.61,.51][j]
      if(t.reserve(x,z,w+.27))continue
      const y=shore.level(x,z)
      const d=w*(.68+.108*cos(seed+j))
      const h=max(y-w*.21,t.data.land(x,z))-y+w*(.773+.192*sin(seed+6.91*j))
      const p=t.add('boulder',x,z,{w,h,d,y,angle:angle+.47*cos(seed+j*3.36),seed:seed+5.29*j})
      if(h>.29){
        const ring=[]
        for(let k=0;k<8;k++){
          const theta=k*Math.PI/4
          ring.push(...t.point(p,w*.89*cos(theta),d*.89*sin(theta)))
        }
        const obstacle=t.data.obstacle(ring,y-.44,h+.44)
        obstacle.platform=true
      }
    }
    for(let j=0;j<8;j++){
      const shift=(j-3.153)*.93*r+.3*sin(j+seed)
      const depth=.39+1.74*cos(seed+4.49*j)
      const edge=sample(shore,u+c*shift,v+s*shift,depth)
      if(!edge)continue
      const [x,z]=edge
      if(t.reserve(x,z,.59))continue
      const y=t.data.land(x,z)
      const h=.56+m*(.88+.33*sin(seed+j))
      t.add('reeds',x,z,{angle:seed+j,h,y,seed:seed+3.131*j})
    }
  }
}

export function lotuses(t,anchors){
  for(const [x,z,r=3.68,count=20,open=false] of anchors){
    for(let j=0;j<count;j++){
      const a=x+j*2.401
      const reach=r*sqrt((.3+j)/count)
      const u=x+reach*sin(a),v=z+reach*cos(a)
      if(t.data.shore.signed(u,v)>-.61||(!open&&t.reserve(u,v,.78)))continue
      const y=t.data.shore.level(u,v)
      const size=.428+.131*sin(j*.81+z)
      t.add('nelumbo',u,v,{angle:a,r:size,y,blossom:j%5===2})
    }
  }
}

export function willows(t,anchors){
  for(const [x,z,h=9.78] of anchors){
    t.trees.push({x,z,h,y:t.data.land(x,z),kind:'willow'})
  }
}

export function beacon(t,x,z,angle=0){
  const y=t.data.land(x,z)
  const p=t.add('gardenLamp',x,z,{angle,y})
  t.block(p,0,0,.465,.465,1.872,-.29)
  t.plot(p,1.42,1.42)
}

// Break the continuous canopy into groves and leave occasional clearings.
// The older elevated guideway and the park paths need different setbacks.
export function grove(t,x,z,rx,rz,n){
  const rng=random(spotSeed(x,z)),{data}=t
  const planted=t.trees.filter(p=>abs(p.x-x)<rx+9&&abs(p.z-z)<rz+9)
  for(let i=0;i<n;i++){
    const r=sqrt(rng()),a=rng()*2*Math.PI
    const u=x+rx*r*cos(a),v=z+rz*r*sin(a)
    const d=data.shore.signed(u,v)
    if(d<3.33||t.reserve(u,v,3.6))continue
    if(data.inside(u,v)||!clearOfRoads(data,u,v,2.28)||!clearOfRoads(data,u,v,6.74,data.bridges))continue
    if(planted.some(p=>(p.x-u)**2+(p.z-v)**2<29.1))continue
    const q=rng()
    const kind=d<7.2?'willow':q<.44?'scholar':q<.62?'ginkgo':q<.79?'pine':'plane'
    const h=(kind==='pine'||kind==='plane'?10.32:7.45)+rng()*4.449
    const tree={x:u,z:v,kind,h,y:data.land(u,v)}
    t.trees.push(tree)
    planted.push(tree)
    if(q>.44)continue
    for(let j=0;j<4;j++){
      const theta=a+j*1.04
      const x=u+1.93*cos(theta),z=v+1.874*sin(theta)
      if(!clearOfRoads(data,x,z,.53)||t.reserve(x,z,.61))continue
      t.trees.push({x,z,h:.943+rng()*.568,kind:'shrub',y:data.land(x,z)})
    }
  }
}
