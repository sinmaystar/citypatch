import {paint} from '../../heritage/finishes.js'
import {west,paper,guangji} from '../print.js'
import {stallHeader} from './stalls.js'
import {cable} from '../market.js'

const {min,max,round}=Math
const steel=paint(0x777779,.149,0,.596)
const rim=paint(0xada9a3,.212,0,.56)
const dark=paint(0x292627,.184)
const conduit=paint(0xc7bbae,.18,west.stucco,.22)
const iron=paint(0x4d4945,.218,0,.569)
const shade=paint(0x68584e,.13,paper.canvas,.08)
const rust=paint(0x815141,.15,west.stucco,.198)
const concrete=paint(0xafa99e,.207,west.stucco,.108)
const brass=paint(0xb19b6b,.23,0,.63)
const lamp=paint(0xffdda0,2.264)
const fan=paint(0xffffff,.164,west.unit,.361)
const box=paint(0xd0c9b7,.189,0,.29)
const trims=[steel,rim,rust,iron]

export function compressor(g,x,y,v){
  g.box(x,y,v+.215,.864,.564,.373,box)
  g.wall(x-.432,y,x+.432,y+.564,v+.409,fan,[0,-.657,1,0])
  for(const a of [x-.236,x+.236]){
    g.wall(a-.027,y-.257,a+.027,y+.109,v+.031,rust)
    g.rod([a,y-.236,v+.045],[a,y-.031,v+.37],.018,iron,4,.018,false)
    g.box(a,y-.046,v+.235,.068,.051,.474,steel)
  }
  g.rod([x+.443,y+.1,v+.23],[x+.513,y+.135,v+.122],.023,conduit,4,.023,false)
  g.rod([x+.513,y+.135,v+.122],[x+.49,y+.446,v-.02],.024,conduit,4,.024,false)
}

function grille(g,l,r,b,t,seed){
  const shade=seed%4?rim:iron
  const n=round((r-l)/.118)
  const d=seed%2?.365:.198
  for(const y of [b,b+(t-b)*.34,t])g.wall(l,y-.019,r,y+.019,d,shade)
  for(let i=0;i<=n;i++){
    const a=l+i*(r-l)/n
    g.wall(a-.009,b,a+.009,t,d-.011,shade)
    if(i%2===0)g.floor(a-.009,.096,a+.009,d,b,shade)
  }
  for(const x of [l,r]){
    g.quad(steel,[x,b,.1],[x,b,d],[x,b+.022,d],[x,b+.022,.1])
    g.quad(steel,[x,t,.1],[x,t,d],[x,t+.022,d],[x,t+.022,.1])
  }
}

// A narrow steel visor returns down both sides of a sliding window.
function visor(g,l,r,y,paint){
  const a=l-.146,b=r+.146
  const cap=(x,d)=>[x,y+.127-.284*d,d]
  g.quad(paint,cap(a,0),cap(b,0),cap(b,.554),cap(a,.554))
  g.wall(a,y-.073,b,y-.02,.554,iron)
  for(const x of [a+.19,b-.19]){
    g.rod([x,y-.278,.038],cap(x,.473),.018,rust,3,.019,false)
  }
}

export function windows(g,near,w,y,h,seed,slider){
  const r=w*(seed%3===1?.816:.667)
  const l=-r,b=y+.728,t=y+h-.34,v=seed%3?.069:.222
  const casing=slider?rim:trims[seed%4]
  const lamp=seed%5===2
  const curtain=slider?paint(0xcaccbd,.473,west.glazing,.603):paint(lamp?0xc3b199:seed%3?0x708893:0x92a1a1,lamp?1.18:.165,west.glazing,.49)
  const offset=(seed%2)*.5
  g.wall(l-.091,b-.089,r+.091,t+.091,v-.03,dark)
  g.wall(l,b,r,t,v,curtain,[0,offset,1,offset+.5],[.89,.91,.683,.725])
  if(g.level<1)return
  const jamb=(x,y1,y2)=>g.wall(x-.028,y1,x+.028,y2,v+.045,casing)
  g.wall(l-.083,b-.074,r+.083,b+.027,v+.039,casing)
  g.wall(l-.083,t-.043,r+.083,t+.058,v+.039,casing)
  g.wall(l,t-.401,r,t-.352,v+.037,casing)
  for(const x of [l,0,r])jamb(x,b,t)
  if(!near)return
  near.box(0,b-.103,v*.5,r*2+.309,.109,v+.19,concrete)
  for(const x of [l-.079,r+.079]){
    near.quad(concrete,[x,b-.09,0],[x,b-.09,v+.027],[x,t+.049,v+.027],[x,t+.049,0])
  }
  if(slider){
    for(const x of [l*.5,r*.5])jamb(x,b,t-.4)
    near.wall(l,t-.349,r,t,v+.011,dark)
    visor(near,l,r,t+.091,steel)
    return
  }
  if(seed%5===0){
    // One casement pushed out, showing the edge of the glass.
    const a=[0,b+.13,v+.11],b0=[r*.51,b+.13,v+.449]
    const c=[b0[0],t-.42,b0[2]],d=[0,t-.42,v+.11]
    near.quad(paint(0x395465,.167,0,.82),a,b0,c,d)
    for(const [p,q] of [[a,b0],[b0,c],[c,d]])near.rod(p,q,.023,rim,4,.023,false)
  }else if(seed%5<4)grille(near,l,r,b,t,seed)
  if(seed%4!==1)visor(near,l,r,t+.077,seed%3?shade:steel)
  if(seed%4===1&&w>1.33)compressor(near,(seed%2?-1:1)*(w-.593),y+.042,.049)
}

export function pipe(g,x,top){
  g.rod([x,.135,.118],[x,top,.118],.068,conduit,6,.067,false)
  for(let y=.65;y<top;y+=2.65)g.rod([x,y,.118],[x,y+.071,.118],.075,steel,6,.076,false)
  g.rod([x,.143,.118],[x,.076,.294],.068,conduit,6)
  g.wall(x-.126,.1,x+.126,top,.016,iron)
}

export function utility(batch,s,lights){
  const {post:p,seed}=s
  const g=batch.facade(s)
  const x=p.u,z=p.v,h=p.y-s.y
  const point=(u,v,d)=>[x+u,h+v,z+d]
  g.rod([x,-.22,z],[x,h,z],.141,concrete,8,.083)
  for(const y of [-2.89,-2.22,-1.46,-.847,-.09])g.rod(point(0,y,0),point(0,y+.062,0),.126,steel,6,.124,false)
  g.box(x,h-.749,z,.076,.086,1.64,iron)
  for(const d of [-.74,0,.74]){
    g.rod(point(0,-.681,d),point(0,-.46,d),.051,dark,5,.067)
    g.rod(point(0,-.588,d),point(0,-.54,d),.087,rim,5,.087,false)
  }
  const drop=s.terminal?.807:0
  const extra=s.terminal?.219:0
  const arm=(y,z)=>point(0,y-drop,z)
  g.rod(arm(-2.23,.085),arm(-1.881,1.417+extra),.039,iron)
  g.rod(arm(-1.445,.014),arm(-1.918,1.083+extra),.018,steel,4,.019,false)
  const v=h-1.923-drop,end=z+extra
  g.rod([x,v,end+1.621],[x,v+.127,end+1.621],.224,rim,8,.166)
  g.rod([x,v-.054,end+1.621],[x,v,end+1.621],.167,steel,8,.217)
  g.rod([x,v-.139,end+1.621],[x,v-.054,end+1.621],.097,lamp,8,.172)
  g.box(x,v+.024,end+1.36,.245,.086,.312,rim)
  if(p.plate){
    const a=z+.146,b=z+1.379
    const graphic=paint(0xfffdf6,.975,guangji.road,.39)
    g.box(x,3.324,(a+b)/2,.111,.454,b-a+.024,rim)
    for(const y of [3.348,3.688]){
      g.rod([x,y,z],[x,y+.047,z],.135,steel,8)
      g.box(x,y,z+.149,.076,.047,.107,steel)
    }
    for(const side of [-1,1]){
      const point=(y,d)=>[x+.061*side,y,d]
      const l=side>0?b:a,r=side>0?a:b
      g.quad(graphic,point(3.333,l),point(3.333,r),point(3.768,r),point(3.768,l),[.003,-.364,.997,-.002])
    }
  }
  if(s.terminal){
    // The longer street lamp has a pressed back, glazed bowl and stay.
    g.box(x,v+.039,end+1.45,.289,.085,.535,rim)
    g.rod(arm(-.323,.054),arm(-1.881,1.417+extra),.013,iron,3,.013,false)
    g.wall(x-.081,3.184,x+.081,3.292,z+.123,paint(0xffffff,.231,west.counter,.143),[.004,-.99,.309,-.823])
    for(let j=0;j<6;j++)g.rod([x,2.84+j*.21,z],[x,2.882+j*.21,z],.129,j%2?steel:rust,7,.13,false)
    for(const d of [-1,1]){
      const pt=i=>[x+.091*d+.063*Math.cos(i*.7854),3.469+.121*Math.sin(i*.7854),z+.073+.001*i]
      for(let j=0;j<19;j++)g.rod(pt(j),pt(j+1),.015,dark,3,.015,false)
      g.rod([x,3.526,z],pt(0),.017,dark,3,.017,false)
    }
  }
  lights.push({x:p.x,y:s.y,z:p.z,gain:.674,r:5.7,k:2})
  g.box(x,h-3.9,z-.187,.367,.696,.189,rim)
  g.wall(x-.139,h-3.78,x+.139,h-3.54,z-.084,dark)
  g.box(x,h-3.78,z+.071,.241,.088,.126,brass)
  // Service loops drop from the two lower bands to wall anchors.
  for(const dir of [-1,1]){
    const u=dir>0?s.w-.161:-s.w+.161
    const a=point(0,-2.22,0),b=[u,4.158,.182]
    const mid=[(x+u)/2,4.036,(z+.182)/2]
    g.box(u,4.056,.095,.118,.194,.226,iron)
    g.rod(a,mid,.021,dark,3,.018,false)
    g.rod(mid,b,.018,dark,3,.016,false)
  }
  if(p.across)for(const dh of s.terminal?[-1.88,-1.226,-.471]:[-1.226,-.091]){
    const offset=s.terminal&&dh>-.6?.736:0
    const at=q=>({x:q.x-offset*Math.sin(q.angle),z:q.z+offset*Math.cos(q.angle),y:q.y+dh})
    cable(batch,{a:at(p),b:at(p.across),seed,strands:p.strands})
  }
  const b=p.previous
  if(!b)return
  for(const offset of [-.74,0,.74,.083,-.084]){
    const step=(q,dy)=>({x:q.x-offset*Math.sin(q.angle),z:q.z+offset*Math.cos(q.angle),y:q.y+dy})
    const dy=Math.abs(offset)>.12||offset===0?-.479:offset>0?-1.464:-2.221
    cable(batch,{a:step(b,dy),b:step(p,dy),seed,strands:p.strands})
  }
}

export function fittings(g,s){
  const {w,counter,lintel,shade,seed}=s
  if(s.insulator){
    const {u,y}=s.insulator
    // A low shop carries its service drop on a steel mast clamped
    // to the lintel. On a two-storey facade it fixes to the wall.
    if(!s.upper){
      g.rod([u,s.h-.287,.109],[u,y+.104,.109],.047,steel,6)
      for(const h of [s.h-.246,s.h+.084])g.box(u,h,.088,.15,.092,.187,iron)
    }
    g.box(u,y-.173,.12,.113,.334,.232,iron)
    g.rod([u,y,.098],[u,y,.759],.034,steel,5)
    g.rod([u,y-.134,.157],[u,y,.535],.021,rust,3,.021,false)
    g.rod([u,y,.658],[u,y,.759],.078,dark,5)
  }
  if(s.streetPlate){
    const plate=paint(0xffffff,.427,guangji.dapi,.364)
    const {x,y}=s.streetPlate
    g.box(x,y-.01,.172,1.308,.268,.054,rim)
    g.wall(x-.647,y,x+.647,y+.252,.201,plate,[.004,-.997,.758,-.887])
  }
  if(s.number){
    const plate=paint(0xffffff,.451,guangji.lane,.316)
    const u=s.number===93?.009:.509,x=-w+.369
    g.wall(x-.167,2.021,x+.167,2.269,s.entry?.196:.367,plate,[u,-.993,u+.482,-.632])
  }
  if(s.entry)return
  const head=min(lintel-.088,2.744)
  const x=w-.284,d=max(.46,shade-.223)
  g.rod([x,head+.211,.167],[x,head-.104,d],.017,iron,4,.017,false)
  g.box(x,head-.128,d,.256,.171,.064,dark)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const u=x+(i-1)*.07,v=head-.091+j*.073
    g.wall(u-.027,v-.026,u+.027,v+.026,d+.034,lamp)
  }
  if(s.marquee)return stallHeader(g,s)
  if(!counter||s.kitchen||shade<=1.02||seed%3===0)return
  // A small secondary board above the till, behind the line of prices.
  const u=counter.u,v=counter.d-.083,t=lintel-.52,b=t-.48
  for(const x of [u-.227,u+.227]){
    g.rod([x,t-.064,v],[x,t-.017,counter.d-.213],.014,iron,4,.014,false)
  }
  g.box(u,b,v,.782,.492,.058,steel)
  g.wall(u-.374,b+.021,u+.374,t-.011,v+.032,paint(0xffffff,1.18,s.dish+1,.24,3),[.33,-.99,.98,-.51])
}
