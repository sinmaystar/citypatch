import {paint,marketStone} from '../heritage/finishes.js'

const coping=paint(0xb6aea1,.49,3,.123)
const joint=paint(0x595450,.29,3,.026)
const course=paint(0x9e9487,.47,1,.11)
const base=paint(0x8a8074,.31,3,.101)
const ribbon=paint(0xc3bcb0,.62,3,.15)

// The 109.875 m face follows the surveyed wall. Continue the relief
// around the two returns for a combined carved length of 114.5 m.
export function frieze(batch,site){
  const {a,b,w,h,panel}=site
  const left=panel===17?w-2.3125:-w,right=panel===18?2.3125-w:w
  for(const i of [1,3]){
    if(i===1&&!site.west||i===3&&!site.east)continue
    const g=batch.facade(site,i),y=i===1?a:b
    g.wall(-.241,y-.27,.241,y+h-.16,w,joint)
    g.wall(-.298,y+h-.171,.298,y+h,w,coping)
  }
  for(const side of [0,2]){
    const g=batch.facade(site,side)
    const point=(x,y,z)=>[x,y+(a+b)*.5+(side?a-b:b-a)*x/(w*2),z]
    const strip=(l,r,y,z,u,v,p,uv,occlusion)=>{
      g.quad(p,point(l,y,z),point(r,y,z),point(r,u,v),point(l,u,v),uv,occlusion)
    }
    const l=-w-.002,r=w+.002
    strip(l,r,-.53,.218,h-.12,.218,course,[-w*.624,-.157,w*.624,1.49],[.53,.53,.92,.92])
    strip(l,r,h-.17,.297,h,.296,coping,[-w*.51,0,w*.51,.27])
    strip(l,r,h,.296,h,0,coping,[-w*.51,0,w*.51,.36])
    if(!side)continue
    const plate=marketStone(panel),low=.571,high=h-.343
    const k=panel%2
    const start=panel>=17?.268:.011
    strip(left,right,low,.248,high,.248,plate,[start,-(k+.972)*.5,1-start,-(k+.028)*.5],[.71,.71,.84,.84])
    if(batch.level<0)continue
    strip(l,r,h-.362,.278,h-.167,.278,base,[-w*.33,0,w*.33,.23])
    strip(l,r,h-.353,.287,h-.282,.287,ribbon)
    strip(l,r,h-.202,.286,h-.162,.299,joint)
    strip(l,r,.493,.37,.576,.229,coping)
    strip(l,r,.221,.343,.493,.374,base,[-w*.46,0,w*.46,.25])
    strip(l,r,.449,.384,.514,.384,ribbon)
    strip(l,r,-.36,.37,.23,.37,base,[-w*.46,-.23,w*.46,.25])
    if(batch.level<1)continue
    const pieces=panel<17?4:1
    for(let i=0;i<pieces;i++){
      const x=left+(right-left)*i/pieces
      strip(x-.0067,x+.0067,low,.253,high,.253,joint)
      strip(x-.011,x-.0067,low,.256,high,.253,ribbon)
    }
    for(const x of [left,right])g.quad(joint,
      point(x,low,.218),point(x,low,.249),point(x,high,.249),point(x,high,.218))
    for(let i=0;i<3;i++){
      const x=w*(2*i/3-1)
      strip(x-.01,x+.01,.226,.354,.445,.38,joint)
      strip(x-.01,x+.01,h-.16,.298,h,.298,joint)
    }
  }
}
