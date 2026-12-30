import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'
import {buoy} from './boats.js'

const block=paint(0x8c8575,0,15)
const stain=paint(0x585848,0,15,.13)
const pole=paint(0x70706a,0,0,.42)
const stripe=paint(0xa7432f)

export function batter(f,{w,d,top,end}){
  const a=w*.5,b=d*.5
  f.quad(block,[-a,top,b],[a,top,b],[a,end,-b],[-a,end,-b],[0,0,w,d],[.67,.67,.87,.87])
  f.quad(stain,[-a,-4,-b],[a,-4,-b],[a,end,-b],[-a,end,-b],[0,-4,w,end])
  if(f.level>0){
    for(const x of [-a,a]){
      f.quad(stain,[x,-4,b],[x,-4,-b],[x,end,-b],[x,top,b],[0,-4,d,end])
    }
    f.quad(M.concrete,[-a,-.32,b-.074],[a,-.32,b-.074],[a,-.32,b],[-a,-.32,b])
  }
}

function gauge(f,x,v){
  const at=(dx,h)=>[x+dx,h,v]
  f.rod(at(0,-2.71),at(0,.016),.097,pole)
  f.rod(at(0,.016),at(0,.182),.086,pole)
  f.box(x,-2.42,v+.111,.193,2.51,.017,M.ivory)
  for(let j=0;j<23;j++){
    const h=-.02-j*.1
    f.box(x-.043,h,v+.127,.104,.046,.016,stripe)
    if(j%5===0)f.box(x+.046,h,v+.127,.076,.046,.016,M.black)
  }
}

// Recesses, drains and water-line stains are in the dam frame.
// Keep all outboard hardware clear of the fishing opening.
export function dam(f,run){
  if(f.level<1)return
  const {w,d}=run,b=d*.5,v=b+.03
  for(const k of [-1,1]){
    for(let i=0;i<4;i++){
      const x=(i-1.5)*w/4
      f.box(x,-.004,k*(b-.313),1.091,.011,.259,M.iron)
      if(f.level===2){
        for(let j=-12;j<=12;j++)f.box(x+j*.041,.006,k*(b-.313),.017,.014,.255,pole)
      }
    }
    for(let i=0;i<=8;i++){
      const x=w*(i/8-.5)
      f.box(x,-.079,k*(b-.116),.331,1.195,.318,M.concrete)
      f.box(x,1.116,k*(b-.116),.378,.061,.371,M.nosing)
    }
  }
  for(let i=0;i<14;i++){
    const x=w*((i+.5)/14-.5)
    f.box(x,-1.418,v,.047,1.39,.074,stain)
    f.rod([x,-.371,v],[x,-.371,v+.136],.084,pole,8,.083,false)
    f.rod([x,-.371,v+.132],[x,-.371,v+.147],.066,M.black,8)
  }
  for(const k of [-1,1]){
    const x=k*w*.2934
    f.rod([x,.862,b-.18],[x,.862,b+.17],.021,M.iron)
    buoy(f,x,.628,b+.153,.286)
    if(f.level===2)gauge(f,x-2.36,b+.114)
  }
}
