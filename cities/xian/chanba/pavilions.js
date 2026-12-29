import {Masonry} from '../heritage/mesh.js'
import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {sign} from './signs.js'
import {glazing} from './glass.js'
import {nature} from './grade.js'
import {between,span,wings,piers,loft,deck} from './expo.js'

const {ceil,hypot}=Math
const roof=paint(0x939693,.36,24,.26)
const glass=paint(0x324550,.53,2,.91)
const copper=paint(0x946444,.46,0,.34)
const mullion=paint(0x705640,.24,0,.43)
const trim=paint(0xd5d9da,.61,0,.34)
const plane=(a,h)=>[a[0],h,a[2]]

function frame(f,rib){
  const [a,p,b]=rib
  for(const q of [a,b]){
    f.rod(plane(q,0),q,.184,M.steel,6,.17,false)
    f.rod(q,p,.211,trim,6,.19,false)
    f.rod(plane(q,q[1]-1),plane(p,p[1]-1.44),.113,M.steel,5,.128,false)
  }
  f.rod(p,plane(p,p[1]-1.44),.087,M.light,5,.087,false)
}

function sidewall(f,g,a,b){
  const near=f.level>0,n=ceil(hypot(a[0]-b[0],a[2]-b[2])/1.46)
  const p=plane(a,deck),q=plane(b,deck)
  g.quad(glass,p,q,b,a,[0,0,n,4])
  f.quad(M.edge,p,q,plane(b,.7),plane(a,.7))
  f.rod(a,b,.16,trim,6,.217,false)
  if(!near)return
  for(let i=1;i<n;i++){
    const x=between(p,q,i/n),y=between(a,b,i/n)
    f.rod(x,y,.064,M.steel,4,.064,false)
  }
  for(let j=1;j<4;j++){
    f.rod(between(p,a,j/4),between(q,b,j/4),.059,trim,4,.059,false)
  }
}

function canopy(f,g,a,b,p,q){
  g.quad(glass,a,b,q,p,[0,0,12,7])
  if(f.level<0)return
  const n=f.level===0?4:ceil(hypot(q[0]-p[0],q[2]-p[2])/1.95)
  const m=f.level===0?2:ceil(hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])/2.2)
  for(let i=0;i<n;i++){
    const l=between(a,b,i/n),r=between(p,q,i/n)
    f.rod(l,r,.063,trim,4,.063,false)
    if(i%4===0&&f.level>=1){
      f.rod(l,between(p,q,(i+1)/n),.048,M.steel,4,.048,false)
    }
  }
  for(let j=1;j<m;j++)f.rod(between(a,p,j/m),between(b,q,j/m),.071,M.alu,4,.071,false)
}

export function conservatory(batch,site,root,uniforms){
  const f=batch.facade(site),panes=new Masonry(f.level)
  const g=f.level>=0?panes.facade(site):f
  f.floor(-44.5,-65.5,44.5,65.5,.125,M.lawn)
  for(const rib of span)frame(f,rib)
  for(let i=1;i<span.length;i++){
    const a=span[i-1],b=span[i]
    f.rod(a[1],b[1],.27,M.white,6,.27,false)
    f.quad(M.stone,plane(a[0],deck),plane(b[0],deck),plane(b[2],deck),plane(a[2],deck))
    for(const k of [0,2]){
      sidewall(f,g,a[k],b[k])
      canopy(f,g,a[k],b[k],a[1],b[1])
      const other=2-k
      const inner=(q,t)=>plane(between(q[k],q[other],t),.219)
      f.quad(M.lawn,inner(a,.005),inner(b,.005),inner(b,.237),inner(a,.237))
      f.rod(inner(a,.237),inner(b,.237),.073,M.slate,4,.073,false)
      if(f.level>0){
        f.rod(inner(a,.253),inner(b,.253),.027,M.light,4,.027,false)
      }
    }
  }
  for(const index of [0,span.length-1]){
    const [a,p,b]=span[index]
    const u=plane(a,3.28),v=plane(b,3.28)
    f.rod(u,v,.22,M.steel,6,.22,false)
    g.quad(glass,a,b,p,a)
    g.quad(glass,u,v,b,a)
    const left=u[0]<v[0]?v:u,right=left===u?v:u
    const plate=t=>{
      const q=between(left,right,t)
      return [q[0]+.028*(left[2]-right[2]),3.47,q[2]+.028*(right[0]-left[0])]
    }
    const l=plate(.18),r=plate(.82)
    f.quad(sign('greenhouse'),l,r,plane(r,5.02),plane(l,5.02))
    f.rod(l,r,.079,M.alu,6)
    f.rod(plane(l,5.02),plane(r,5.02),.079,M.alu,6)
  }
  glazing(panes,root,uniforms,nature)
}

function face(f,a,b,outer){
  const p=plane(a,loft),q=plane(b,loft)
  const n=ceil(hypot(q[0]-p[0],q[2]-p[2])/1.68)
  f.quad(glass,p,q,b,a,[0,0,n,4],[.54,.54,.95,.95])
  f.quad(copper,a,b,plane(b,b[1]+.79),plane(a,a[1]+.79))
  f.quad(M.steel,p,q,plane(b,loft-.44),plane(a,loft-.44))
  if(f.level<0)return
  f.rod(p,q,.19,M.champagne,5,.19,false)
  f.rod(a,b,.13,mullion,5,.13,false)
  for(let j=0;j<n;j++){
    const u=between(p,q,j/n),v=between(a,b,j/n)
    f.rod(u,v,.114,mullion,4,.114,false)
    if(j%4===0&&outer){
      const r=between(a,b,Math.min(1,(j+3)/n))
      f.rod(u,r,.197,copper,4,.197,false)
    }
    if(f.level<=0||!outer)continue
    const h=j%3===0?.31:.48
    const light=between(u,v,h)
    f.rod(light,v,.12,j%2===0?M.champagne:copper,4,.087,false)
  }
  if(outer)f.rod(plane(a,loft-.48),plane(b,loft-.48),.047,M.light,4,.047,false)
}

export function pavilion(f){
  for(const wing of wings){
    const points=wing.map(([x,l,r,y])=>[[x,y,l],[x,y,r]])
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[c,d]=points[j]
      f.quad(roof,plane(a,a[1]+.79),plane(c,c[1]+.79),plane(d,d[1]+.79),
        plane(b,b[1]+.79),[0,0,23,14])
      f.quad(M.dark,plane(a,loft-.44),plane(c,loft-.44),plane(d,loft-.44),plane(b,loft-.44))
      if(j===1)face(f,a,b,false)
      if(j===points.length-1)face(f,c,d,false)
      face(f,a,c,true);face(f,b,d,true)
    }
  }
  for(const [x,z] of piers){
    f.rod([x,-3.58,z],[x,2.52,z],.86,M.slate,7,.7,false)
    for(const side of [-1,1])f.rod([x,2.41,z],[x+2.3*side,loft-.33,z],.59,M.champagne,5,.36,false)
  }
  const y=deck
  f.box(-4,-4.14,0,98,4,11,M.slate)
  f.box(-4,-.14,0,98,.14+deck,11,M.edge)
  f.box(-53,y+1.1,0,.082,.085,11,M.steel)
  for(const side of [-1,1]){
    f.box(-40,y+1.1,5.44*side,26,.082,.092,M.steel)
    if(f.level<0)continue
    for(let j=0;j<=18;j++)f.box(-53+26*j/18,y,5.44*side,.061,1.1,.061,M.steel)
    for(let j=0;j<=4;j++)f.box(-52.94,y,1.22*j*side,.061,1.1,.061,M.steel)
    f.box(-40,y+.52,5.44*side,26,.043,.062,M.alu)
  }
  const gate=f.batch.facade(f.frame.site,-1)
  gate.box(10,6.54,45.2,7.28,1.86,.41,M.charcoal)
  gate.wall(6.5,6.55,13.5,8.3,45.48,sign('pavilion'))
}
