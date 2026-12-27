// A permanent, mip-filtered follicle atlas. R is a day's growth,
// G contains broad pores and fine grain, B holds two different brows,
// A is a sparse scattering of warm pigment. No frame or camera input.
import * as T from 'three'
let grain
export function complexion(){
 if(grain)return grain
 const n=512,mask=n-1,A=new Uint8ClampedArray(n*n*4)
 let seed=6148360
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const {sin,cos,PI,floor,ceil,min}=Math
 const sq=x=>x*x
 const idx=(x,y)=>(((y&mask)*n)+(x&mask))*4
 for(let i=0;i<A.length;i+=4)A[i+1]=122+(rand()-.5)*61
 const round=(x,y,r,gain,channel=1)=>{
   for(let j=floor(y-r);j<=ceil(y+r);j++)for(let i=floor(x-r);i<=ceil(x+r);i++){
      const d=(sq(i-x)+sq(j-y))/sq(r)
      if(d<1)A[idx(i,j)+channel]+=gain*sq(1-d)
   }
 }
 // The repeat is 92 mm wide. Pigment spots vary in radius and value.
 for(let i=0;i<18240;i++){
    const x=rand()*n,y=rand()*n,r=.62+rand()*1.29
    round(x+.48,y+.46,r*1.29,29)
    round(x,y,r,-94)
 }
 for(let i=0;i<412;i++)round(rand()*n,rand()*n,1.451+rand()*4.86,rand()*151+61,3)
 for(let i=0;i<4748;i++){
    const x=rand()*n,y=rand()*n,r=.956+.429*rand(),a=-1.237-.34*sin(.053*x)+.53*(rand()-.5)
    const length=.623+3.99*rand()**1.5,dark=32+113*rand()
    round(x,y,r+1.16,dark*.6,0)
    for(let j=0;j<4;j++){
       const u=j/4
       round(x+length*u*cos(a),y+length*u*sin(a),r-.103*u,dark*(1-.52*u),0)
    }
 }
 // Draw eyebrow shafts in their own channel, from sparse vertical heads
 // to long outer tails. Store the left and right arcs in opposite halves.
 for(const side of [0,1]){
    const row=side*256+128
    for(let i=0;i<418;i++){
       const u=.955*rand()**1.09
       const root=30+u*432
       const taper=(1-.61*u)*min(1,6.7*(1-u))
       const y=row+taper*71*(rand()+rand()-1)+6.8*sin(2.41*u+3*side)+7.7*rand()
       const length=(.59+rand()*.62)*57
       const sweep=.15+.79*min(1,2.99*u)+rand()*.257
       const curve=13.14*sin(3.61*u+.37)+19.75*(rand()-.5)
       const height=length*(1-sweep+.074)-12.67*u
       const strength=22.76+46.3*rand()
       const steps=ceil(length*.75)
       for(let j=0;j<steps;j++){
          const t=j/steps
          round(root+length*sweep*t,y+height*t+curve*sin(PI*t),1.7-.74*t,strength*(1-.67*t),2)
       }
    }
 }
 grain=new T.DataTexture(new Uint8Array(A.buffer),n,n)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter
 grain.generateMipmaps=true;grain.needsUpdate=true
 grain.name='Explorer • short hairs, pigment and pores'
 return grain
}
