import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {hip,spill,turned} from './carpentry.js'

const sides=[-1,1]
const {max,min,round,ceil}=Math
const white=paint(0xe5dfd0,.633,9,.139)
const chalk=paint(0xd2ccc1,.347,9,.112)
const cornice=paint(0xf0e9dc,.811,9,.261)
const umber=paint(0x5b261d,.382,10,.23)
const scarlet=paint(0x863728,.693,10,.318)
const amber=paint(0xc08d49,.891,0,.689)
const silk=paint(0xd03a2c,2.911,7,.33,21)
const line=paint(0xffda93,2.526,0,.376)

// A pendant has a short wire, cylindrical slatted body and two brass rings.
export function pendant(g,x,y,z,r){
  g.rod([x,y-r,z],[x,y+.113,z],.024,umber,4)
  if(g.level<1){
    g.rod([x,y-2.91*r,z],[x,y-.41*r,z],r,silk,6,r)
    return
  }
  turned(g,x,y-r*3.06,z,[[0,r*.53],[r*.41,r*.923],[r*2.35,r*.923],[r*2.73,r*.53]],silk,10)
  for(const k of [.316,3.06])g.rod([x,y-k*r-.057,z],[x,y-k*r+.07,z],r*.57,amber,8)
  g.rod([x,y-r*3.556,z],[x,y-r*3.029,z],.037,P.red,4,.02)
}

function plinth(g,r,d,drop){
  const z=d,base=-drop-.619
  const tilt=min(.76,g.frame.site.w*.087)
  const at=(x,y,b=0)=>[x*(r+tilt*(-y/drop)),y,z-tilt*y/drop+b]
  const panel=(a,b,u,v,mat,offset,shade)=>{
    const w=(u-a)*r/1.646,h=(v-b)/.751
    g.quad(mat,at(a,b,offset),at(u,b,offset),at(u,v,offset),at(a,v,offset),[0,0,w,h],shade)
  }
  panel(-1,base,1,-.329,white,0,[.77,.71,.96,.93])
  if(g.level<0)return
  const inset=1-.71/r
  panel(-inset,-drop+.713,inset,-1.683,chalk,.014)
  const a=inset-.067/r
  panel(-a,-drop+.808,a,-1.761,white,.026,[.87,.86,.899,.911])
  for(const y of [-drop+.297,-1.169]){
    panel(-1,y,1,y+.126,cornice,.079)
    panel(-1,y-.082,1,y,chalk,.073)
  }
  g.box(0,-.451,d-.263,2*r+.241,.451,.763,cornice)
  g.wall(-r,-.414,r,-.318,d+.123,line)
  if(g.level<1)return
  const n=max(2,round(r*.741))
  for(let j=0;j<=n;j++){
    const x=(r-.376)*(2*j/n-1)
    g.box(x,-1.166,d+.061,.176,.681,.263,umber)
    g.box(x,-.934,d+.109,.561,.148,.378,scarlet)
    g.box(x,-.772,d+.137,.394,.164,.464,umber)
    g.box(x,-.631,d+.076,.828,.18,.51,scarlet)
    g.box(x,-.86,d+.314,.082,.068,.039,amber)
  }
}

function gallery(g,r,d,h){
  const z=d-.18,n=max(1,ceil((r-1.32)*.679))
  g.box(0,h-.838,z-1.241,2*r-.439,.436,.511,umber)
  g.box(0,h-.401,z-.761,2*r+.03,.206,1.523,scarlet)
  g.box(0,.904,z,2*r-.284,.108,.139,umber)
  g.box(0,.186,z,2*r-.284,.092,.117,scarlet)
  const bays=max(1,round((r-.18)*.748))
  for(let j=0;j<=bays;j++){
    const x=(r-.18)*(2*j/bays-1)
    g.box(x,0,z,.142,1.134,.142,umber)
    if(g.level<1)continue
    g.rod([x,1.12,z],[x,1.278,z],.146,scarlet,6,.071)
    if(j===bays)continue
    const u=(r-.18)/bays
    for(const s of sides){
      const a=x+u+s*u*.52
      g.wall(a-.377*u,.669,a+.377*u,.729,z,umber)
      for(const side of sides){
        const b=a+side*u*.226
        g.wall(b-.033,side===s?.42:.25,b+.033,.71,z,umber)
        g.wall(b-.134,.377,b+.134,.437,z,umber)
      }
    }
  }
  if(g.level<0)return
  const width=2*r-2.64
  for(let j=0;j<=n;j++){
    const x=width*(j/n-.5),v=d-1.38
    if(j<n)g.rod([x,0,v],[x,h-.461,v],.192,scarlet,g.level===2?9:5,.172,false)
    g.box(x,h-.808,v,.617,.202,.708,scarlet)
    if(g.level>0){
      g.box(x,h-.618,v+.413,1.176,.214,1.114,umber)
      for(const s of sides){
        g.box(x+s*.43,h-.464,v+.561,.174,.204,1.331,scarlet)
        g.box(x+s*.43,h-.454,v+1.242,.082,.095,.066,amber)
      }
    }
    if(j>0&&j<n||n===1&&j===0)pendant(g,n===1?0:x,h-.196,d+.511,.292)
  }
}

export function watch(batch,p){
  const g=batch.facade(p)
  const {w,d,soffit:h,crown}=p
  g.floor(-w/2,-d/2,w/2,d/2,0,chalk)
  g.box(0,h-.367,0,w-.391,.311,d-.401,umber)
  for(const i of [0,1,2,3]){
    const f=batch.facade(p,i)
    const a=f.frame.w/2,b=f.frame.d/2
    plinth(f,a,b,p.terrace)
    gallery(f,a,b,h)
  }
  const r=w*.5+(w>5?1.077:.932),v=d*.5+.874
  hip(batch,{...p,garden:true},r,v,h,crown,[w>5?2.278:1.767,v],w>5?.667:.418)
  if(batch.level>0)spill(g,0,d/2,8.742,.634)
}
