import {eachWall,frame,shell,tablet} from '../zhonglou/architecture.js'
import {P,paint} from '../zhonglou/material.js'
import {glassBay} from './elevation.js'
import {lantern} from './west-plans.js'

const {PI,sin,cos,round,max}=Math
const lead=paint(0x2a343f,.107,0,.426)
const bronze=paint(0x695e51,.186,0,.58)
const blue=paint(0x253043,.928,2,.71,14)
const curtain=paint(0x344356,1.16,2,.658,12)
const striped=paint(0x2c394b,1.113,2,.67,15)
const dotted=paint(0x314153,1.158,2,.61,16)
const stone=paint(0xc3b6a7,.118,1,.067)
const lintel=paint(0x988d7d,.086,1,.103)
const metal=paint(0x887e6e,.189,0,.56)
const green=paint(0x239570,2.68,0,.15,2)

function podium(m,w,h,i,bank){
  if(w<1.4||m.level<0)return
  const n=max(1,round(w/1.87))
  glassBay(m,4.92,h-.96,n,bank?4:3,bank?blue:curtain,i*29)
  const wide=w/2-.18
  m.wall(-wide,.21,wide,4.21,.081,curtain,[i+72,1,i+72+n,2])
  if(m.level===0)return
  const step=wide*2/n
  for(let j=0;j<=n;j++){
    const x=step*j-wide
    m.box(x,.067,.126,.166,4.18,.21,j%4?lead:bank?stone:metal)
  }
  m.box(0,4.21,.21,w-.089,.65,.464,bank?lintel:lead)
  if(w<9)return
  const t=2*step
  m.box(0,3.51,.42,2*t+.72,.347,.98,lead)
  if(bank)tablet(m,'agriculture',0,4.265,.484,9.88,.464,0xf5f9f7,3.25)
  else m.wall(-t,3.577,t,3.653,.917,P.white)
  for(const s of [-1,1]){
    m.box(t*s,.08,.231,.322,3.471,.475,bronze)
    m.box(.15*s,1.16,.206,.056,.78,.081,P.aluminum)
  }
}

// A glazed arch spans several floors. The stone spandrels follow
// the same curved head, so only daylight above the arch is blocked.
function archedBay(m,w,i){
  const end=lantern.eaves-5.38,base=21.73,r=w*.276
  const bottom=end-r-1.88,n=m.level>=0?16:8
  const point=(j,d=0)=>[(r+d)*cos(j*PI/n),bottom+(r+d)*sin(j*PI/n),.253]
  m.wall(-r,base,r,end,.085,blue,[i*21,0,i*21+9,12])
  for(let j=0;j<n;j++){
    const a=point(j),b=point(j+1)
    m.quad(stone,a,b,[b[0],end,.253],[a[0],end,.253])
    if(m.level>=0){
      const lift=([x,y])=>[x,y,.373]
      m.quad(lintel,lift(a),lift(b),lift(point(j+1,.421)),lift(point(j,.421)))
    }
  }
  m.wall(-w*.5,end,w*.5,end+4.926,.121,lead)
  if(i!==0){
    m.rod([-9.92,end+2.48,.149],[-9.92,end+2.48,.296],1.574,green,16)
    tablet(m,'agriculture',1,end+1.631,.256,w-6.7,2.043,0xf0f4ff,5.78)
    tablet(m,'agricultureEn',1,end+.924,.258,w-6.7,.588,0xdee7f8,4.41)
  }
  if(m.level<0)return
  for(const s of [-1,1]){
    m.box(s*(r+.26),base,.194,.52,bottom-base,.424,lintel)
    const j=s*w*.406
    m.wall(j-1.185,base,j+1.185,end-1.34,.15,curtain,[6*i,0,6*i+2,12])
    m.box(s*w*.478,base,.067,.49,end-base,.368,stone)
  }
  for(let j=1;j<11;j++){
    const y=base+(end-base)*j/12
    m.wall(-r,y-.41,r,y+.11,.159,lead)
    if(m.level>0)m.wall(-r,y-.19,r,y-.072,.173,metal)
  }
  if(m.level>0)for(let j=-4;j<=4;j++){
    const x=r*2*j/9
    m.wall(x-.043,base,x+.043,end,.143,bronze)
  }
}

function pyramidalRoof(batch,y){
  const {x,z,eaves,ridge,hatch,tip}=lantern
  const m=frame(batch,x,y,z)
  for(let i=0;i<4;i++){
    const face=frame(batch,x,y,z,i*PI*.5)
    const base=[-12.81,eaves,12.81],top=[-1.99,ridge,1.99]
    face.quad(blue,base,[12.81,eaves,12.81],[1.99,ridge,1.99],top,[0,0,11,4])
    face.rod(base,top,.316,bronze,5,.161)
    face.wall(-1.97,ridge,1.97,hatch,1.97,blue,[i,0,i+2,4])
    if(batch.level<0)continue
    face.box(-1.9,ridge,1.9,.241,hatch-ridge,.241,lead)
    for(let j=0;j<4;j++){
      const h=ridge+j*(hatch-ridge)/4
      face.box(0,h,1.99,4.069,.321,.277,lead)
    }
    for(let j=-4;j<=4;j++){
      const v=j/5
      face.rod([12.81*v,eaves,12.81],[1.99*v,ridge,1.99],.098,lead,4,.069)
    }
  }
  m.box(0,hatch-.3,0,4.14,.31,4.14,lead)
  m.rod([0,hatch,0],[0,tip,0],.24,lead,7,.089)
  if(batch.level>=0)m.rod([0,tip-.206,0],[0,tip+.023,0],.174,P.red,5)
}

function panels(m,w,i,h,base){
  const high=h-3.94,n=max(1,round(w/1.526))
  const l=-w*.5,r=w*.5,ink=i===1||i===2||i===3||i===4?dotted:i===0?blue:striped
  m.wall(l,base,r,high,.081,ink,[37*i,0,37*i+n,21])
  m.wall(l,high,r,h-.113,.122,lead)
  if(m.level<0)return
  m.wall(l,h-.27,r,h-.091,.181,metal)
  for(let j=0;j<n;j++){
    const x=w*(j/n-.5)
    m.wall(x-.032,base,x+.032,high,.136,lead)
  }
  if(m.level>0&&w>=1)for(let j=0;j<21;j++){
    const y=base+(high-base)*j/21
    m.wall(l,y,r,y+.18,.141,lead)
  }
}

export function westTower(batch,site){
  const {id,upper,h,cap}=site,bank=id==='agriculture',p=upper.flat()
  shell(batch,site,bank?stone:lead)
  eachWall(batch,site,(m,w,i)=>podium(m,w,h,i,bank))
  shell(batch,site,bank?stone:lead,h-.25,cap,p)
  eachWall(batch,site,(m,w,i)=>{
    if(bank)archedBay(m,w,i)
    else panels(m,w,i,cap,h)
  },p)
  if(bank)pyramidalRoof(batch,site.y)
}
