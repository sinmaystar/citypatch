import {upsweep} from '../heritage/pitch.js'
import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {basalt,red,shadow,trim,roofTile} from './surfaces.js'

const {PI,ceil}=Math

function bracket(m,u,y,d,sign){
  const x=u*sign
  m.box(x,y,d-.071,.417,.23,.357,shadow)
  m.box(x,y+.21,d,.667,.191,.473,red)
  m.box(x,y+.422,d+.135,.225,.301,.74,red)
  m.box(x,y+.709,d+.328,1.114,.168,.394,red)
  if(m.level<2)return
  for(const s of [-1,1]){
    m.box(x+s*.261,y+.351,d,.236,.24,.313,red)
    m.box(x+s*.42,y+.526,d+.126,.31,.19,.471,red)
    m.box(x+s*.42,y+.818,d+.317,.33,.224,.317,shadow)
    m.box(x+s*.42,y+.884,d+.435,.264,.123,.116,red)
  }
}

function carpentry(m,w,d){
  const n=ceil(w/3.97)
  m.box(0,-1.27,d-.171,2*w,.286,.341,shadow)
  m.box(0,-1.161,d-.121,2*w,.131,.321,red)
  m.box(0,-.407,d+.203,2*w,.192,.682,red)
  if(m.level<=0)return
  for(let i=0;i<n;i++){
    const u=(i+.5)*w/n
    for(const sign of [-1,1])bracket(m,u,-1.203,d,sign)
  }
  m.wall(-w,-.629,w,-.578,d+.166,M.amber)
}

function weathering(m,w,d,run,rise,kick){
  const n=m.level===2?18:m.level>=0?10:4,rows=m.level>0?4:2
  const point=(u,t,offset=0)=>[u*(w-run*t),upsweep(t,u,rise,kick)+offset,d-run*t]
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1
    for(let j=0;j<rows;j++){
      const t=j/rows,f=(j+1)/rows
      const p=point(a,t),q=point(b,t),r=point(b,f),s=point(a,f)
      const uv=[p[0],p[2],q[0],q[2],r[0],r[2],s[0],s[2]]
      m.quad(roofTile,p,q,r,s,uv)
    }
    m.quad(basalt,point(a,0,-.187),point(b,0,-.187),point(b,0),point(a,0))
    if(m.level<0)continue
    m.quad(trim,point(a,0,-.356),point(b,0,-.356),point(b,0,-.186),point(a,0,-.186))
    m.quad(shadow,point(a,0,-.356),point(b,0,-.356),point(b,.436,-.56),point(a,.436,-.56))
    m.quad(M.cove,point(a,.044,-.421),point(b,.044,-.421),point(b,.055,-.426),point(a,.055,-.426))
  }
  if(m.level<0)return
  const r=w-run
  m.box(0,rise,d-run,2*r,.187,.324,basalt)
  for(let j=0;j<rows;j++){
    m.rod(point(1,j/rows,.127),point(1,(j+1)/rows,.127),.156,basalt,6,.156,false)
  }
  if(m.level<2)return
  const count=ceil(w*2/.42)
  for(let i=0;i<count;i++){
    const t=(i+.5)*2/count-1
    const a=point(t,0,-.08)
    m.wall(a[0]-.072,a[1]-.102,a[0]+.072,a[1]+.061,d+.04,roofTile)
  }
}

export function* hips(batch,roofs){
  for(const {x,z,w,d,eave,run,rise,kick} of roofs){
    for(let i=0;i<4;i++){
      const m=frame(batch,x,eave,z,i*PI/2)
      weathering(m,i%2?d:w,i%2?w:d,run,rise,kick)
      if(batch.level>=0)carpentry(m,(i%2?d:w)-1.13,(i%2?w:d)-.881)
    }
    const m=frame(batch,x,eave,z)
    const a=w-run,b=d-run
    m.floor(-a,-b,a,b,rise,M.roof)
    m.floor(-w,-d,w,d,-.37,shadow)
    if(batch.level>0)yield
  }
}
