import {ShapeUtils,Vector2} from 'three'
import {paint} from '../heritage/finishes.js'

const {abs,hypot,max,min,round}=Math
const slate=paint(0x48545e,0,1)
const ash=paint(0x485962,0,2)
const hotel=paint(0x475964,0,3)
const brushed=paint(0xb2b4b3,0,4)
const skylight=paint(0x8f9ba2,0,5)
const roof=paint(0x93928c,0,6)
const rib=paint(0x9ba5aa,0,0)
const shoe=paint(0x384751,0,0)
const belt=paint(0x8c999f,0,7)
const soffit=paint(0x676c72,0,0)
const plant=paint(0xbdbdb5,0,0)
const local=(p,[x,z,h])=>[x-p.x,h,z-p.z]

export function vanzhong(batch,p){
  const g=batch.towers.facade(p)
  const {points,block,ring,faces}=p
  const n=ring.length
  for(let i=0;i<n;i++)facade(g,p,i,points[i],points[(i+1)%n])
  if(!faces.length){
    const tris=ShapeUtils.triangulateShape(ring.map(([x,z])=>new Vector2(x,z)),[])
    for(const indices of tris){
      const [a,b,c]=indices.map(i=>local(p,points[i]))
      g.quad(roof,a,b,c,a)
    }
    return
  }
  for(const f of faces)facet(g,p,f)
  if(block===0){
    const [x,y,z]=local(p,points[9])
    g.rod([x,y-5,z],[x,y+.29,z],4.1,soffit,12,6.91)
    g.rod([x,y+.29,z],[x,y+.77,z],7.39,plant,20,7.42)
  }
}

// Keep the brushed ribs of a roof plane aligned with its fall line. Each
// corner is shared with the height planes in the persistent collision map.
function facet(g,p,f){
  const [a,b,c]=f.map(pt=>local(p,pt))
  const sub=(u,v)=>u.map((x,i)=>x-v[i])
  const [x,y,z]=sub(b,a),[u,v,w]=sub(c,a)
  const dx=y*w-z*v,dz=x*v-y*u,dy=z*u-x*w
  const d=hypot(dx,dz)||1
  const mat=abs(dy)<d*.35?skylight:brushed
  const map=([x,y,z])=>[(x*dz-z*dx)/d,(x*dx+z*dz)/d+Math.sign(-dy)*y]
  g.quad(mat,a,b,c,a,[...map(a),...map(b),...map(c),...map(a)])
  if(g.level<0)return
  for(const [a,b] of [[f[0],f[1]],[f[1],f[2]],[f[2],f[0]]]){
    if(p.points.indexOf(a)>p.points.indexOf(b))continue
    g.rod(local(p,a),local(p,b),.177,rib,5,.177,false)
  }
}

function facade(g,p,i,a,b){
  // Each section follows the measured lot line, with height along its
  // two end posts interpolated continuously at each horizontal band.
  const [x,h,z]=local(p,a),[u,k,v]=local(p,b)
  const d=hypot(u-x,v-z)
  const c=(u-x)/d,s=(v-z)/d
  const sign=p.block===1||p.block===2?1:-1
  const at=(t,y,off=0)=>[x+c*t-sign*s*off,y,z+s*t+sign*c*off]
  const lobby=p.block===0&&i===4
  const shared=p.shared.includes(i)
  const base=shared?22.12+461.18-p.y:lobby?17:p.block===3&&i===9?5.05:-9.12
  if(base>=max(h,k)||shared&&(p.block===1||p.block===2&&i===7))return
  const podium=p.block===3
  const isHotel=p.block===0
  const pitch=isHotel?3.185:4.2
  const terrace=isHotel?28.01:22.12
  const mat=podium?slate:isHotel?hotel:ash
  const bays=max(1,round(d/(isHotel?1.575:1.412)))
  g.quad(mat,at(0,base),at(d,base),at(d,k),at(0,h),[0,base,bays,base,bays,k,0,h])
  if(g.level<0)return
  g.rod(at(0,h,.06),at(d,k,.06),.186,rib,5)
  g.rod(at(0,base,.06),at(0,h,.06),.179,rib,5)
  if(g.level===0||d<1.3)return
  function blade(y,deep,thick){
    if(y<base||y>=max(h,k)-.07)return
    const intercept=k===h?0:d*(y-h)/(k-h)
    const left=h<y?intercept:0,right=k<y?intercept:d
    if(right-left<.372)return
    const band=y>=terrace-1?belt:rib
    g.quad(band,at(left,y-thick,deep),at(right,y-thick,deep),at(right,y,deep),at(left,y,deep),
      [left,y-thick,right,y-thick,right,y,left,y])
    g.quad(rib,at(left,y,deep),at(right,y,deep),at(right,y),at(left,y))
    g.quad(shoe,at(left,y-thick,deep),at(right,y-thick,deep),at(right,y-thick),at(left,y-thick))
    for(const t of [left,right])g.quad(shoe,at(t,y-thick),at(t,y),at(t,y,deep),at(t,y-thick,deep))
  }
  for(let y=terrace;y<=max(h,k);y+=pitch)blade(y,.385,.213)
  if(g.level<2)return
  for(let j=0;j<4;j++)blade(terrace-j*5.53-.38,.684,.337)
  for(let j=1;j<bays;j++){
    const y=min(terrace,h+(k-h)*j/bays)
    if(y<base+.2)continue
    const t=d*j/bays
    g.rod(at(t,base,.028),at(t,y,.028),.082,rib,4,.082,false)
  }
}
