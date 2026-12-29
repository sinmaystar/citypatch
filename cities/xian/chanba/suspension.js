import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {reach,bay,width,shoe,pylon,braces,wire} from './yuanshuo.js'

const {cos,sin,PI}=Math
const pearl=paint(0xe7e9e6,.74,0,.33)
const line=paint(0xffe2aa,3.47)
const beacon=paint(0xee4237,3.92)
const copper=paint(0x967350,.42,0,.61)
const girder=paint(0x5b636b,.18,0,.21)
const rope=paint(0x595656,.42,0,.31)
const blue=paint(0x7fb2ed,2.84)
const deck=paint(0x525254,.11,1,.09)

function span(f,site){
  const n=79
  for(const side of [-1,1]){
    const edge=site.deck
    const point=(t,r,y)=>[t,edge(t,side,r)+y,r*side]
    for(let i=0;i<n;i++){
      const a=reach*(2*i/n-1),b=reach*(2*(i+1)/n-1)
      const panel=(r,h,w,y,paint)=>f.quad(paint,point(a,r,h),point(b,r,h),point(b,w,y),point(a,w,y))
      panel(0,0,15.6,0,deck)
      if(a< -276.01){
        panel(15.6,0,19.85,0,M.slate)
        panel(19.85,0,19.85,-1.03,pearl)
        panel(19.85,-1.03,15.6,-2.39,girder)
        panel(15.6,-2.39,0,-2.39,girder)
        continue
      }
      panel(15.6,0,21.88,0,M.slate)
      panel(21.88,0,23.49,0,M.alu)
      panel(23.49,0,width,0,M.slate)
      panel(width,0,width,-1.03,pearl)
      panel(width,-1.03,width-5,-2.39,girder)
      panel(width-5,-2.39,0,-2.39,girder)
      const rail=(r,y,size,paint)=>f.rod(point(a,r,y),point(b,r,y),size,paint,4,size,false)
      rail(width+.04,-.29,.163,blue)
      rail(27.54,1.19,.117,line)
      panel(27.63,0,27.63,.78,M.alu)
      if(f.level<0)continue
      rail(27.64,.87,.07,M.steel)
      rail(2.7,.38,.16,M.white)
      rail(16.26,.43,.149,M.white)
      for(let j=0;j<4;j++){
        const t=a+j*2
        f.rod(point(t,27.54,0),point(t,27.54,1.17),.074,M.alu,4,.06,false)
      }
      if(i%3===0){
        f.rod(point(a,0,-2.35),point(a,23.36,-2.35),.24,M.steel,4,.24,false)
        f.rod(point(a,23.36,-2.35),point(a,28,-1.04),.24,M.steel,4,.24,false)
        for(const r of [2.7,16.26]){
          for(let j=0;j<8;j++)f.rod(point(a+j*3,r,0),point(a+j*3,r,.44),.091,M.alu,4,.069,false)
        }
      }
    }
  }
}

function leg(f,x,sign){
  const point=(k,i)=>{
    const [y,z,r,s]=pylon[k],a=(i+.5)*PI/4
    return [x+s*cos(a),y,sign*(z+r*sin(a))]
  }
  for(let j=1;j<pylon.length;j++){
    for(let i=0;i<8;i++){
      const a=point(j-1,i),b=point(j-1,i+1),c=point(j,i+1),d=point(j,i)
      const skin=i===1||i===5?M.alu:pearl
      f.quad(skin,a,b,c,d)
      if(i===2||i===7)f.rod(a,d,.121,line,4,.112,false)
      if(f.level>=0&&i%2===0)f.rod(b,c,.136,M.stainless,4,.136,false)
    }
  }
}

function needle(f,x){
  const layers=[[84.52,5.01,5.34],[88,5.23,5.38],[94.3,4.8,4.53],[102,3.07,3.48],[110.6,.119,.18]]
  f.box(x,82.3,0,10.31,2.22,10.88,girder)
  for(let i=0;i<8;i++){
    const point=(j,k)=>{
      const [y,u,v]=layers[j],a=(k+.5)*PI/4
      return [x+u*cos(a),y,v*sin(a)]
    }
    for(let j=1;j<layers.length;j++){
      const a=point(j-1,i),b=point(j-1,i+1),c=point(j,i+1),d=point(j,i)
      f.quad(i%2?pearl:M.alu,a,b,c,d)
      if(i%2===1)f.rod(a,d,.112,line,4,.072,false)
    }
  }
  f.rod([x,110.51,0],[x,110.97,0],.337,beacon,6)
}

function tower(f,sign){
  const x=bay*sign
  f.box(x,-16,0,12,12.73,46,M.slate)
  f.box(x,-3.28,0,13.48,1.18,48,pearl)
  for(const v of [-1,1]){
    leg(f,x,v)
    f.box(x,-2.15,v*shoe,12,3.15,3.8,M.steel)
    f.box(x,.98,v*shoe,11.9,.23,3.84,line)
    f.box(sign*(reach-4),.57,v*shoe,8,4.34,2.92,M.steel)
    f.box(sign*(reach-4),4.89,v*shoe,8,.21,2.94,copper)
  }
  for(const [y,w] of braces){
    f.box(x,y,0,8.2,2.2,w*2,pearl)
    f.box(x,y+.12,0,8.32,.16,w*2,line)
    for(const side of [-1,1]){
      f.rod([x,y-2.81,side*w],[x,y+.2,side*(w-4.83)],.74,pearl,6,.71,false)
    }
  }
  needle(f,x)
}

function suspension(f,side,start,end,n){
  const far=f.level<0
  const at=i=>{
    const t=start+i*(end-start)/n,[x,y,z]=wire(t)
    return [x,y,z*side]
  }
  for(let i=0;i<n;i++){
    const a=at(i),b=at(i+1),x=a[0],y=f.frame.site.deck(x,side)
    f.rod(a,b,.529,rope,far?4:7,.529,false)
    f.rod([x,a[1]+.52,a[2]],[b[0],b[1]+.52,b[2]],.226,line,4,.134,false)
    if(i===0)continue
    f.box(x,a[1]-.27,a[2],1.16,.69,1.22,line)
    const foot=[x,y+.42,shoe*side]
    f.rod(foot,a,far?.214:.126,M.steel,4,.126,false)
    if(far)continue
    f.rod([x,a[1]-.48,a[2]],a,.387,copper,5,.43,false)
    f.box(x,y-.19,side*shoe,.71,.89,.98,girder)
    f.box(x,y+.68,side*shoe,.73,.12,.99,blue)
    if(i%3!==1)continue
    const p=[x+1.65,y+.09,side*(shoe+.75)]
    f.rod(p,[p[0],y+9,p[2]],.187,pearl,6,.103,false)
    f.rod([p[0],y+8.82,p[2]],[p[0],y+10,side*15],.121,pearl,5,.091,false)
    f.box(p[0],y+9.87,side*14.77,.73,.12,.99,line)
  }
}

export function yuanshuo(f,site){
  span(f,site)
  tower(f,-1)
  tower(f,1)
  for(const side of [-1,1]){
    const n=f.level<0?7:14
    suspension(f,side,-reach,-bay,n)
    suspension(f,side,-bay,bay,n*3)
    suspension(f,side,bay,reach,n)
  }
}
