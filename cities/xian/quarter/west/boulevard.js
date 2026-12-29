import {CityKit} from '../../../../src/models/structures/kit.js'
import {bitumen} from '../../render/finishes.js'
import {leftGap} from '../../streets/junctions.js'
import {paint} from '../../heritage/finishes.js'
import signs from './signs.json' with {type:'json'}

const {min,max}=Math
// Between Luotuo and Gongyuanmen. Stop short of the junctions at either
// end. The two surveyed carriageways are independent one-way lines.
const start=-1744,end=-1637
function carriageway(data,north){
  const f=data.ways.find(f=>f.name===signs.avenue&&f.flags&4&&
    f.left<=start&&f.right>=end&&(f.top< -6)===north)
  if(!f)return
  const edges=[]
  const p=f.pts
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const lo=min(x,p[i]),hi=max(x,p[i])
    if(lo>=end||hi<=start||dx===0)continue
    edges.push({lo,hi,x,z,slope:dz/dx})
    // Both inner kerbs run along drivers' left. Change the shared cuts
    // so kerbHeight and the street renderer agree all the way across.
    const cuts=data.junctions.cuts(f,i)
    for(let j=0;j<cuts.length;j++){
      const u=x+dx*(j+.5)/cuts.length
      if(u>=start&&u<=end)cuts[j]|=leftGap
    }
  }
  return x=>{
    const e=edges.find(e=>x>=e.lo&&x<=e.hi)
    return e.z+e.slope*(x-e.x)+(north?1:-1)*f.h/2
  }
}

export function boulevard(data,q){
  if(!data.junctions)return
  const north=carriageway(data,true),south=carriageway(data,false)
  if(!north||!south)return
  const n=Math.ceil((end-start)/3.16)
  let a
  for(let j=0;j<=n;j++){
    const x=start+(end-start)*j/n
    const lo=north(x),hi=south(x),z=(lo+hi)/2
    const point=(d,h)=>[x,data.land(x,d)+h,d]
    const b={x,z,y:data.land(x,z)+.068,l:point(lo-.2,.056),r:point(hi+.2,.056)}
    if(a){
      const u=(a.x+b.x)/2,v=(a.z+b.z)/2
      // Leave the existing mid-block passage and zebra approaches open.
      const rail=j>=3&&j<=n-2&&(u< -1711||u> -1705)&&!data.crossings.at(u,v,3.9,3.7)
      const s={a,b,rail}
      q.add('carriageway',s,u,v)
      if(rail){
        const lip=.091
        data.obstacle([a.x,a.z-lip,b.x,b.z-lip,b.x,b.z+lip,a.x,a.z+lip],
          min(a.y,b.y)-.057,1.041)
      }
    }
    a=b
  }
  return (x,z,y,limit)=>{
    if(x<start||x>end||z<north(x)||z>south(x))return y
    const top=data.land(x,z)+.068
    return top<=limit?max(y,top):y
  }
}

const metal=paint(0xdad5c6,.33,0,.582)
const ochre=paint(0xc2a15c,.314,0,.615)
const foot=paint(0x545141,.22,0,.196)
function guard(batch,a,b){
  const {x,y,z}=a
  const g=batch.facade({x,y,z,angle:Math.atan2(b.z-z,b.x-x)})
  const w=Math.hypot(b.z-z,b.x-x)
  const at=(t,h)=>[t*w,t*(b.y-y)+h,0]
  for(const h of [.197,.838])g.rod(at(0,h),at(1,h),.026,ochre,4,.026,false)
  g.box(0,.113,0,.072,.823,.082,ochre)
  g.box(0,-.039,0,.282,.158,.264,foot)
  if(batch.level!==2)return
  g.box(0,.926,0,.113,.067,.114,ochre)
  for(let j=1;j<17;j++){
    const [u,v]=at(j/17,0)
    g.wall(u-.013,v+.221,u+.013,v+.9,0,metal)
  }
}

export function street(root,batch,spans,u){
  const kit=new CityKit()
  for(const {a,b,rail} of spans){
    const l=p=>[p.x,p.y,p.z-.423],r=p=>[p.x,p.y,p.z+.423]
    kit.face(0x595959,a.l,b.l,l(b),l(a))
    kit.face(0x595959,l(a),l(b),r(b),r(a))
    kit.face(0x595959,r(a),r(b),b.r,a.r)
    if(rail&&batch.level>0){
      for(const side of [-1,1]){
        const mark=(p,d)=>[p.x,p.y+.019,p.z+side*d]
        kit.face(0xc2a76a,mark(a,.249),mark(b,.249),mark(b,.359),mark(a,.359))
      }
      guard(batch,a,b)
    }
  }
  kit.put(root,'Qiaozikou median',false,bitumen(u))
}
