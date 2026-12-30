import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const plaster=paint(0xddd3bb,0,1)
const sill=paint(0xc4b39b,0,1)
const trim=paint(0x594439,0,5)
const glass=paint(0x59686b,.03,0,.69)
const warm=paint(0xbda678,.42,0,.23)
const roof=paint(0xbb594b,0,14,.18)
const tile=paint(0x954338,0,1)
const ridge=paint(0x923630,0,14,.15)

function gable(f,site){
  const {long,w,d,rise,eaves:h}=site
  const a=(long?w:d)*.5,b=(long?d:w)*.5
  const p=(u,y,v)=>long?[u,y,v]:[v,y,u]
  const r=a+.39,q=b+.39
  for(const k of [-1,1]){
    const left=p(-r,h,k*q),right=p(r,h,k*q)
    f.quad(roof,left,right,p(r,h+rise,0),p(-r,h+rise,0),[-r,0,r,q])
    f.quad(tile,left,right,p(r,h-.136,k*q),p(-r,h-.136,k*q))
    const u=a*k,c=p(u,h+rise,0)
    f.quad(plaster,c,p(u,h,-b),p(u,h,b),c)
    if(f.level<0)continue
    for(const side of [-1,1]){
      f.quad(tile,p(r*k,h,side*q),p(r*k,h+rise,0),
        p(r*k,h+rise-.136,0),p(r*k,h-.136,side*q))
    }
    f.quad(trim,p(-r,h-.136,k*q),p(r,h-.136,k*q),
      p(r,h+rise-.136,0),p(-r,h+rise-.136,0))
    if(f.level>=1)f.rod(p(-r,h-.086,k*q),p(r,h-.086,k*q),.057,M.iron,6)
  }
  if(f.level>=0)f.rod(p(-r,h+rise,0),p(r,h+rise,0),.12,ridge,6)
}

function bay(f,u,v,y,door,lit){
  const l=u-.823,r=u+.823,h=y+2.495,b=door?y:y+.916
  const k=Math.sign(v)
  f.wall(l,b,r,h,v+.042*k,door?trim:lit?warm:glass)
  if(f.level<1)return
  for(const a of [l,u,r])f.box(a,b,v+.076*k,.066,h-b,.072,trim)
  f.box(u,h,v+.084*k,1.84,.108,.136,sill)
  f.box(u,h-.47,v+.094*k,1.71,.05,.046,trim)
  if(!door)f.box(u,b-.11,v+.091*k,1.77,.117,.2,sill)
  else for(const a of [u-.116,u+.116])f.box(a,b+1.03,v+.133*k,.026,.229,.043,M.ring)
}

export function cottage(f,site){
  const {w,d,eaves,long,storeys}=site
  f.box(0,-5,0,w,5.21,d,M.wall)
  f.box(0,.21,0,w,eaves-.21,d,plaster)
  gable(f,site)
  if(f.level<0)return
  const n=long?11:3
  for(const k of [-1,1]){
    const v=k*d*.5
    f.box(0,eaves-.41,v,w+.16,.21,.19,trim)
    if(f.level>0)for(const j of [-1,1])f.box(j*(w*.5-.072),-.14,v,.173,eaves,.18,sill)
    for(let i=0;i<n;i++)for(let j=0;j<storeys;j++){
      const u=w*((i+.5)/n-.5)
      const door=k<0&&!j&&i===(long?2:1)
      bay(f,u,v,j*3.13,door,(i+j)%3===1)
    }
  }
}
