import {eastFlight} from './eastwalk.js'
import {indoorFlight} from './upstairs.js'
import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {brackets,hip,inscription,lantern,spill} from './carpentry.js'

const {ceil,max,min,round}=Math
const sides=[-1,1]
const loam=paint(0xb3593d,1.94,9,.12,9)
const limewash=paint(0xe5ccb7,1.32,0,.17,17)
const blackwood=paint(0x501d18,.28,10,.17)
const marble=paint(0xb2b0ae,.073,9,.19)
const litStone=paint(0xb5c8cf,1.41,0,.12,2)
const litBeam=paint(0xa74a37,2.03,10,.08,16)
const lacquer=paint(0x743023,.41,10,.32)
const limestone=paint(0xe1dccc,.71,9,.22)
const rib=paint(0xcea15d,1.12,3,.25)

const silkPanel=paint(0xc2a776,.516,12,.311)
const foundation=paint(0x8f8679,.351,9,.193)
const capstone=paint(0xc9b39a,.516,9,.163)
const footlight=paint(0xd79e5d,1.186)
export function rail(g,l,r,z,y,stone=true){
  const warm=g.frame.site.ashlar
  const bright=stone?limestone:lacquer
  const n=ceil((r-l)/2.14)
  const width=r-l
  if(width<.1)return
  if(g.level===0){
    g.wall(l,y+.91,r,y+1.06,z,bright)
    for(let i=0;i<=n;i++){
      const x=l+width*i/n
      g.wall(x-.094,y,x+.094,y+1.06,z,bright)
    }
    return
  }
  g.box((l+r)*.5,y+.94,z,width,.118,.134,bright)
  if(stone)g.wall(l,y+.957,r,y+1.073,z+.071,warm?capstone:litStone)
  g.box((l+r)*.5,y+.28,z,width,.106,.126,bright)
  if(g.frame.site.kind==='helang'){
    g.box((l+r)*.5,y+.067,z,width,.127,.107,P.chestnut)
    g.wall(l,y+.111,r,y+.157,z+.058,footlight)
  }else g.wall(l,y+.063,r,y+.193,z+.091,warm?capstone:stone?P.cool:P.strip)
  for(let i=0;i<=n;i++){
    const x=l+width*i/n
    if(g.level<2){
      g.wall(x-.094,y,x+.094,y+1.16,z,bright)
      continue
    }
    g.box(x,y,z,.176,1.183,.177,bright)
    g.box(x,y+1.14,z,.221,.112,.243,stone?limestone:P.ochre)
    if(i<n)for(const k of [.22,.5,.78]){
      const u=x+width/n*k
      g.wall(u-.052,y+.32,u+.052,y+.96,z,bright)
    }
  }
}

export function stair(batch,p){
  if(p.span)return eastFlight(batch,p)
  const g=batch.facade(p)
  const {w,rise,treads,d,step}=p
  const r=w*.5
  const edge=p.ashlar?capstone:litStone
  if(batch.level<0){
    g.quad(P.stone,[-r,0,-d*.5],[r,0,-d*.5],[r,rise,d*.5],[-r,rise,d*.5])
    return
  }
  if(p.indoor)return indoorFlight(g,p)
  for(const {edge,end,y} of treads){
    g.floor(-r,edge,r,end,y,marble,undefined,[1,1,.68,.68])
    g.wall(-r,y-step,r,y,edge,marble,undefined,[.52,.52,.91,.91])
    if(batch.level>=1&&end-edge>.83)g.wall(-r,y-.036,r,y,edge-.004,P.dark)
  }
  for(const s of sides){
    const x=s*(r-.16),u=x+s*.26
    const point=(k,offset,dx)=>{
      const a=treads[k]
      return [x+dx,a.y+offset,k===treads.length-1?a.end:a.edge]
    }
    if(batch.level===0){
      for(let i=0;i<treads.length-1;i+=4){
        const k=Math.min(i+4,treads.length-1)
        g.quad(P.stone,point(i,0,0),point(k,0,0),point(k,1.03,0),point(i,1.03,0))
        g.quad(p.ashlar?edge:P.whiteRidge,point(i,.92,.06),point(k,.92,.06),point(k,1.03,.06),point(i,1.03,.06))
        const a=point(i,0,0),b=point(k,0,0)
        g.quad(P.dark,[x,-2.73,a[2]],[x,-2.73,b[2]],b,a)
      }
      continue
    }
    for(let i=0;i<treads.length;i++){
      const tread=treads[i],z=tread.edge
      const k=(v)=>v*.157
      g.quad(p.ashlar?foundation:loam,[u,-2.73,z],[u,-2.73,tread.end],[u,tread.y+.07,tread.end],[u,tread.y+.07,z],
        [k(z),0,k(tread.end),1],[.216,.216,.93,.93])
      g.floor(x-.23,z,x+.23,tread.end,tread.y+.063,P.glow)
      const at=(h,dx=0)=>point(i,h,dx)
      const next=(h,dx=0)=>point(i+1,h,dx)
      if(i<treads.length-1){
        g.quad(p.ashlar?footlight:P.cool,at(.154),next(.154),next(.309),at(.309))
        g.quad(edge,at(.904),next(.904),next(1.044),at(1.044))
        g.quad(limestone,at(1.024,-.077),next(1.024,-.077),next(1.024,.077),at(1.024,.077))
      }
      if(batch.level===1)continue
      if(i%4===0||i===treads.length-1){
        g.box(x,tread.y,z,.184,1.21,.19,edge)
        g.box(x,tread.y+1.18,z,.229,.143,.236,P.glow)
        if(i%12===0)spill(g,x,z,7,.64,p.ashlar?0:1)
      }
    }
  }
}

function platform(batch,p){
  const bottom=p.base-p.y
  const w=p.w*.5,d=p.d*.5
  batch.facade(p).floor(-w,-d,w,d,.003,P.flag,[.42,.18,.845,.35])
  if(bottom>=0)return
  for(let i=0;i<4;i++){
    const g=batch.facade(p,i)
    const r=g.frame.w*.5,z=g.frame.d*.5
    const tall=bottom< -5
    const s=tall?.58:.1
    g.quad(p.ashlar?foundation:tall?loam:P.dark,[-r-s,bottom,z+s],[r+s,bottom,z+s],
      [r,-.36,z],[-r,-.36,z],[0,0,max(1,round(r*.37)),1],[.39,.43,.96,.95])
    if(batch.level<=0){
      g.wall(-r,-.46,r,0,z,P.stone)
      continue
    }
    g.box(0,-.46,z-.12,r*2+.16,.46,.47,P.stone)
    g.wall(-r,-.42,r,-.317,z+.137,p.ashlar?footlight:P.cool)
    g.wall(-r,-.25,r,-.118,z+.15,rib,[0,0,r*4,1])
    if(tall&&i%2&&batch.level>0){
      const n=max(1,round(r*.329))
      for(let j=0;j<n;j++){
        const x=r*((j+.5)*2/n-1)
        g.box(x,bottom,z+.37,.94,-bottom-.35,.57,P.beam)
        g.box(x,-1.01,z+.43,1.41,.23,.78,P.ochre)
        g.box(x,-1.331,z+.43,1.09,.32,.64,P.beam)
      }
    }
  }
}

function panels(g,l,r,z,y,h,n){
  if(g.frame.site.palace){
    g.wall(l,y,r,y+h,z,limewash,[0,0,n,1])
    if(g.level<1)return
    for(let k=0;k<=n;k++){
      const x=l+k*(r-l)/n
      g.box(x,y,z,.21,h,.31,blackwood)
      if(k<n){
        const u=x+.5*(r-l)/n
        g.wall(u-.091,y,u+.091,y+h,z+.087,P.umber)
        g.wall(x+.12,y+.62,x+.31,y+h-1.17,z+.072,P.umber)
      }
      if(g.level===2){
        g.box(x,y+h-1.03,z,.46,.21,.47,P.beam)
        g.box(x,y+.11,z,.336,.642,.31,P.umber)
      }
    }
    g.wall(l,y+.186,r,y+.426,z+.03,blackwood)
    g.wall(l,y+h-.893,r,y+h-.69,z+.03,P.beam)
    g.wall(l,y+h-1.136,r,y+h-1.068,z+.037,P.umber)
    g.wall(l,y+.92,r,y+1.13,z+.038,P.umber)
    return
  }
  g.wall(l,y,r,y+h,z,lacquer,[0,0,n,1])
  if(g.level<0)return
  const d=(r-l)/n
  for(let k=0;k<n;k++){
    const x=l+k*d
    g.wall(x+.25,y+.57,x+d-.25,y+h-.58,z+.073,k%3===1?P.glass:P.screen,[0,0,2,1])
    if(g.level<1)continue
    g.box(x,y,z,.237,h,.22,P.umber)
    g.wall(x+.241,y+.66,x+d-.24,y+.79,z+.095,P.ochre)
    g.wall(x+.241,y+h-.77,x+d-.24,y+h-.66,z+.095,P.ochre)
  }
}

// The main room is open along the axis of the stairs. Exterior columns
// and the roof soffit use the physical clearances from the site plan.
function hall(batch,p){
  const g=batch.facade(p)
  const {w,d,canopy:y,margin}=p
  g.box(0,y,0,w-1,.31,d-1,P.umber)
  if(batch.level>=0){
    g.floor(-w*.5+.44,-d*.5+.44,w*.5-.44,d*.5-.44,y-.01,P.soffit,[0,0,w*.44,d*.44])
    for(const [x,z] of p.posts){
      const r=p.palace?.244:.184
      g.rod([x,0,z],[x,y+.26,z],r,P.chestnut,batch.level===2?8:4,r*.91,false)
      if(batch.level<2)continue
      g.box(x,0,z,r*2.6,.165,r*2.6,P.stone)
      g.box(x,y-.62,z,r*2.49,.48,r*2.49,P.copper)
      g.box(x,y-.21,z,r*3.73,.21,r*3.73,P.ochre)
    }
  }
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i),a=f.frame.w*.5,b=f.frame.d*.5
    if(p.core){
      const r=p.core[i%2]*.5,z=p.core[1-i%2]*.5
      const gap=i%2?0:(p.core[2]??0)*.5
      if(gap){
        for(const s of sides){
          panels(f,s>0?gap:-r,s>0?r:-gap,z,0,y,4)
          const x=s*gap
          f.quad(P.beam,[x,0,0],[x,0,z],[x,y,z],[x,y,0])
          if(batch.level>0){
            const m=p.ashlar?silkPanel:P.bloom
            f.quad(m,[x-s*.038,.92,0],[x-s*.038,.92,z-.62],
              [x-s*.038,y-1.32,z-.62],[x-s*.038,y-1.32,0],[0,0,2,1])
            if(p.ashlar){
              for(const h of [.79,y-1.32]){
                f.box(x-s*.034,h,z*.5,.161,.128,z,P.umber)
              }
              for(const v of [0,z*.5-.31,z-.62]){
                f.box(x-s*.034,.098,v,.176,y-.096,.173,P.umber)
              }
            }
          }
        }
      }else panels(f,-r,r,z,0,y,max(2,round(r*.53)))
    }
    if(batch.level<0)continue
    const len=a-margin
    const n=max(2,round(len*.475))
    brackets(f,len*2,b-margin,y-.19,n,p.palace&&i%2===0,p.name&&i%2===0?2.37:0)
    f.wall(-len,y-.36,len,y-.217,b-margin+.479,P.red)
    if(p.palace){
      f.wall(-len,y+.05,len,y+.73,b-margin-.41,litBeam)
      f.wall(-len,y+.69,len,y+.846,b-margin-.397,P.red)
    }
    if(p.name&&i%2===0)inscription(f,p.name,0,y-1.36,b-margin+.89,2*len-.3,p.palace?1.26:.73)
  }
  if(batch.level>0&&p.core?.[2]){
    const n=min(2,Math.floor((d*.5-1.06)/3.5))
    const offset=min(2.55,p.core[2]*.31)
    const size=p.canopy<4.4?.321:.48
    for(const s of sides)for(let i=-n;i<=n;i++){
      const x=s*offset,z=3.5*i
      g.box(x,y-1.29,z,.041,1.29,.043,P.copper)
      lantern(g,x,y-1.29-size*.68,z,size,i%2!==0)
      spill(g,x,z,8.18,.68)
    }
  }
}

export function upper(batch,p,w,d,bottom,eave){
  const g=batch.facade(p)
  g.box(0,bottom-.28,0,w,.28,d,P.beam)
  g.box(0,eave-.32,0,w+.52,.37,d+.52,P.soffit)
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const a=(i%2?d:w)*.5,b=(i%2?w:d)*.5
    const n=max(2,round((a-1.12)*.53))
    panels(f,-a+2.12,a-2.12,b-2.12,bottom,eave-bottom,n)
    if(batch.level<0)continue
    rail(f,-a+.16,a-.16,b-.16,bottom,false)
    f.wall(-a,bottom-.24,a,bottom-.14,b+.013,P.red)
    f.wall(-a,eave-.72,a,eave-.644,b-.511,p.palace?P.red:P.light)
    if(p.palace)f.wall(-a,eave-1.31,a,eave-.42,b-1.32,litBeam)
    brackets(f,2*a-1.27,b-.81,eave-.93,n)
    for(let j=0;j<=n;j++){
      const x=(2*a-1.6)*(j/n-.5)
      f.box(x,bottom,b-.77,.297,eave-bottom-.21,.286,P.umber)
      if(batch.level===2)f.box(x,bottom,b-.77,.465,.211,.47,P.copper)
    }
  }
}

function ziyun(batch,p){
  hip(batch,p,27.11,16.79,7.47,2.67,5.38,1.13,false)
  upper(batch,p,43.68,23.23,10.29,17.61)
  hip(batch,p,23.66,13.47,17.81,3.19,4.19,1.12,false)
  const g=batch.facade(p)
  g.box(0,20.22,0,39.11,2.79,18.83,litBeam)
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const a=i%2?9.415:19.55,b=i%2?19.55:9.415
    f.wall(-a,21.349,a,21.523,b+.06,P.red)
    f.wall(-a,22.06,a,22.31,b+.06,P.red)
    if(batch.level>0)brackets(f,2*a,b+.24,22.36,max(4,round(a*.51)),i===2)
  }
  hip(batch,p,21.12,11.01,23,5.63,[10.6,11.01],1.21)
}

export function chamber(batch,p){
  platform(batch,p)
  if(!p.landing)hall(batch,p)
  if(batch.level>=0)for(const [i,l,r,z] of p.rails)rail(batch.facade(p,i),l,r,z,0)
  if(p.landing)return
  if(p.palace)return ziyun(batch,p)
  const w=p.w*.5+.39,d=p.d*.5+.39
  const y=p.canopy+.57
  if(p.tower){
    hip(batch,p,w,d,y,2.68,2.64,.82,false)
    upper(batch,p,w*2-3.19,d*2-3.19,y+2.62,y+7.91)
    hip(batch,p,w-.26,d-.26,y+8.27,2.51,2.21,.93,false)
    upper(batch,p,w*2-4.49,d*2-4.49,y+10.63,y+15.91)
    hip(batch,p,w-1.34,d-1.34,y+16.11,p.h-y-16.11,min(w,d)-1.34,1.08)
  }else if(p.storey){
    hip(batch,p,w,d,y,1.93,2.34,.76,false)
    upper(batch,p,w*2-3.14,d*2-3.14,y+1.91,y+5.68)
    hip(batch,p,w-.42,d-.42,y+5.93,p.h-y-5.93,min(w,d)-.42,.77)
  }else if(p.double){
    hip(batch,p,w,d,y,1.49,2.21,.53,false)
    batch.facade(p).box(0,y+1.07,0,2*w-4.25,1.58,2*d-4.25,P.beam)
    hip(batch,p,w-.96,d-.96,y+2.63,p.h-y-2.63,min(w,d)-.96,.62)
  }else hip(batch,p,w,d,y,p.h-y,min(w,d),.76)
}

export function gardenLamp(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  g.box(0,1.03,0,.482,.554,.482,p.cool?P.cool:P.light)
  if(batch.level===0){
    g.box(0,-.11,0,.32,1.16,.32,P.stone)
    return
  }
  g.box(0,-.26,0,.515,.52,.515,P.dark)
  g.box(0,.26,0,.246,.77,.246,P.stone)
  g.box(0,1.584,0,.706,.162,.706,P.dark)
  if(batch.level<2)return
  g.box(0,.922,0,.579,.151,.579,P.dark)
  for(const a of sides)for(const b of sides)g.box(.224*a,1.04,.224*b,.065,.553,.065,P.dark)
  g.rod([0,1.726,0],[0,1.898,0],.463,P.dark,4,.196)
  g.rod([0,1.87,0],[0,2.025,0],.086,P.ochre,5,.02,false)
  spill(g,0,0,7.4,.68,p.cool?1:0)
}
