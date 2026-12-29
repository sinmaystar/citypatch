import {position} from '../heritage/layout.js'
import {P} from './finish.js'

const {ceil,hypot}=Math

export function paving(batch,s){
  const g=batch.facade(s),a=s.w/2,b=s.d/2
  const nx=ceil(s.w/5),nz=ceil(s.d/5)
  const point=(x,z)=>[x,s.height(...position(g.frame,x,z))-s.y,z]
  const paint=P[s.finish]
  for(let i=0;i<nx;i++){
    const l=i*s.w/nx-a,r=(i+1)*s.w/nx-a
    for(let j=0;j<nz;j++){
      const f=j*s.d/nz-b,h=(j+1)*s.d/nz-b
      g.quad(paint,point(l,h),point(r,h),point(r,f),point(l,f))
    }
  }
}

// The gate reads as steel strokes with open spaces between them.
// Coordinates run down a ten-unit square, in sign order.
const strokes=[
  [[5,.4,5,10],[1,.9,3,3],[9,.9,7,3],[1,4,9,4],[.4,6.6,9.6,6.6]],
  [[1.7,1.3,1.7,7.5],[.4,4.1,3,4.1],[.5,8,3.2,7],[4.2,2,4.2,6.1,3.1,9.5],
   [4.2,2,9.5,2,9,3.5],[6.6,.5,6.6,4.5],[4.2,4.5,9,4.5,8.3,6.7,6.8,8.3,4.8,9.5],[5,5,6.7,7.8,9.6,9.5]],
  [[.7,9.5,.7,.7,9.3,.7,9.3,9.5,.7,9.5],[2.5,2.7,7.5,2.7],[2.9,5,7.1,5],
   [2.2,7.5,7.8,7.5],[5,2.8,5,7.4],[6.7,5.8,7.4,6.4]],
  [[.6,9.8,.6,.8,3.3,.8,2.3,3.6,3.4,5.5,3.1,7,1.8,7],[4.9,1,9,1],[4,3.7,9.7,3.7],
   [6.8,3.8,6.8,9.4,5.4,9.4],[5,5.6,3.6,8.4],[8.4,5.5,9.7,8.5]],
  [[.5,1.9,9.5,1.9],[3.1,.4,3.1,3.2],[6.9,.4,6.9,3.2],[1.6,4.5,8.5,4.5,1,8.4,1.3,9.3,9.4,9.3,9.4,8.1]],
  [[.4,3.4,9.6,3.4],[5,.4,5,9.8],[4.8,3.7,3.1,6.4,.5,8.4],[5.2,3.7,7,6.4,9.5,8.4],[7,1,8.5,2.1]],
  [[9.5,.7,.6,.7,.6,9.3,9.6,9.3],[2.4,2.5,8.3,7.6],[8.3,2.4,2.6,7.7]]
]

function stroke(g,x,y,a,b,depth){
  const n=.116/hypot(a-x,b-y)
  const u=(a-x)*n,v=(b-y)*n
  const top=[x-u-v,y-v+u,depth],end=[a+u-v,b+v+u,depth]
  const start=[x-u+v,y-v-u,depth],bottom=[a+u+v,b+v-u,depth]
  const line=[start,bottom,end,top]
  g.quad(P.corten,...line)
  const rear=line.map(([x,y])=>[x,y,depth-.347])
  g.quad(P.oxide,...rear)
  if(g.level<1)return
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(P.oxide,line[i],line[j],rear[j],rear[i])
  }
}

export function letters(batch,s){
  const g=batch.facade(s)
  g.box(0,-.83,0,19.4,1.11,2.2,P.cement)
  g.box(0,.28,0,19.46,.09,2.27,P.white)
  g.box(0,.38,0,19.21,.156,.54,P.oxide)
  if(g.level<0)return
  for(const [i,letter] of strokes.entries()){
    const x=(i-3)*2.67-1.19
    for(const [j,run] of letter.entries()){
      for(let k=2;k<run.length;k+=2){
        stroke(g,x+run[k-2]*.238,2.873-run[k-1]*.238,
          x+run[k]*.238,2.873-run[k+1]*.238,.17+j*.003+k*.0011)
      }
    }
    if(g.level<2)continue
    if(i%2===1)g.rod([x+.317,.354,-.949],[x+1.164,1.789,-.121],.048,P.oxide,5)
    g.box(x+1.19,.372,.73,.26,.13,.16,P.iron)
    g.box(x+1.19,.485,.73,.22,.025,.12,P.lamp)
  }
  g.box(0,.368,0,19.55,.08,.615,P.oxide)
}

export function post(batch,s){
  const g=batch.facade(s)
  g.rod([0,-.12,0],[0,.824,0],.085,P.dark,8)
  for(let y=.062;y<.7;y+=.264)g.rod([0,y,0],[0,y+.136,0],.088,P.ochre,8,.088,false)
  g.rod([0,.79,0],[0,.85,0],.091,P.zinc,8,.068)
}

export function railing(batch,s){
  const g=batch.facade(s),{w}=s
  g.box(0,-1.19,0,w,1.897,.47,P.clinker)
  g.box(0,.689,0,w+.018,.139,.55,P.cement)
  g.box(-w/2+.169,-1.16,0,.39,3.038,.571,P.red)
  g.box(-w/2+.169,1.869,0,.514,.084,.651,P.plaster)
  g.box(0,1.671,0,w,.093,.087,P.iron)
  if(g.level<1)return
  for(let i=0;i<14;i++){
    const x=-w/2+.427+(i+.5)*(w-.427)/14
    g.wall(x-.024,.814,x+.024,1.817,0,P.iron)
  }
}
