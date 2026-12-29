import {M} from './finishes.js'
import {apron,deck,outer,ring} from './stadium.js'
import {sign} from './signs.js'

const {ceil}=Math

export function steps(f,s){
  const w=s.w*.5,n=48
  if(f.level>=1){
    for(let i=0;i<n;i++){
      const a=22-44*i/n,b=22-44*(i+1)/n
      const y=apron+(deck-apron)*i/n,h=apron+(deck-apron)*(i+1)/n
      f.floor(b,-w,a,w,h,i%16?M.tread:M.stone)
      f.quad(i%16?M.tread:M.alu,[a,y,-w],[a,y,w],[a,h,w],[a,h,-w])
      if(i%16===0)f.floor(a-.11,-w,a,w,h+.011,M.alu)
    }
  }else{
    f.quad(M.steps,[22,apron,-w],[-22,deck,-w],[-22,deck,w],[22,apron,w])
  }
  f.floor(-36,-w,-22,w,deck+.024,M.stone)
  f.quad(M.edge,[-22,0,-w],[-22,0,w],[-22,deck,w],[-22,deck,-w])
  f.floor(-36,-w,-22,w,deck-1.26,M.slate)
  for(const z of [-w,w]){
    f.wall(-36,deck-1.26,-22,deck,z,M.alu)
    f.quad(M.edge,[22,-.1,z],[-22,-.1,z],[-22,deck,z],[22,apron,z])
    if(f.level<0)continue
    f.beam(-22,deck,22,apron,z,.23,.39,M.alu)
    f.beam(-22,deck+1,22,apron+1,z,.08,.094,M.stainless)
    if(f.level===0)continue
    for(let i=0;i<=32;i++){
      f.box(22-44*i/32,apron+(deck-apron)*i/32,z,.07,1,.074,M.steel)
    }
  }
}

export function ramp(f,s){
  const {length,sign,r}=s,a=-length*sign*.5,b=-a,y=s.low-s.y
  f.quad(M.edge,[-r,0,a],[r,0,a],[r,y,b],[-r,y,b])
  f.quad(M.slate,[-r,-1.21,a],[r,-1.21,a],[r,y-1.21,b],[-r,y-1.21,b])
  for(const d of [-1,1]){
    const x=d*r
    f.quad(M.alu,[x,.23,a],[x,y+.23,b],[x,y-1.21,b],[x,-1.21,a])
    f.rod([x,1.14,a],[x,y+1.14,b],.074,M.steel,4,undefined,false)
    if(f.level>=1){
      f.rod([x,.54,a],[x,y+.54,b],.048,M.stainless,4,undefined,false)
      const n=ceil(length/1.8)
      for(let i=0;i<=n;i++){
        const h=y*i/n,z=a+(b-a)*i/n
        f.rod([x,h,z],[x,h+1.14,z],.06,M.steel,4,undefined,false)
      }
    }
    for(let i=1;i<7;i++){
      const z=a+(b-a)*i/8,h=y*i/8
      f.box(5.3*d,-13,z,1.1,11.78+h,1.1,M.concrete)
      f.box(5.3*d,h-1.58,z,1.65,.37,1.65,M.steel)
    }
  }
}

function floodlight(f,x,z,y,h){
  f.rod([x,y,z],[x,y+h,z],.135,M.alu,6,.087,false)
  const depth=z-.2
  for(let j=0;j<3;j++){
    const high=y+h-j*.63
    f.box(x,high-.063,z,3.35,.098,.13,M.steel)
    if(f.level>=1){
      for(let i=-2;i<3;i++){
        const u=x+i*.64
        f.box(u,high+.02,depth,.44,.42,.36,M.steel)
        f.wall(u-.19,high+.042,u+.19,high+.396,depth+.187,M.flood)
      }
    }else f.wall(x-1.58,high+.02,x+1.58,high+.39,depth,M.light)
  }
}

export function concourse(batch,site,root){
  if(batch.level<0)return
  const f=batch.facade(site)
  for(const a of site.rails){
    const point=(t,y)=>ring(t,...outer,deck+y)
    const end=a+.125
    f.rod(point(a,1.14),point(end,1.14),.061,M.steel,4,undefined,false)
    if(batch.level>=1){
      const post=t=>f.rod(point(t,0),point(t,1.14),.056,M.steel,4,undefined,false)
      post(a)
      post(a+.0625)
      f.quad(M.nets,point(a,0),point(end,0),point(end,1),point(a,1),[0,0,23,5])
    }
  }
  const emitters=root.userData.emitters??=[]
  for(const [i,{upright:depth,fixtures,tents}] of site.entries.entries()){
    const face=batch.facade(site,i-1)
    face.box(0,13.11,depth+.24,10.4,1.41,.49,M.steel)
    face.wall(-2.62,13.14,2.62,14.5,depth+.51,sign(['east','south','west','north'][i]))
    for(const d of [-1,1]){
      face.box(d*6.42,deck,depth+.3,.62,4.88,.71,M.alu)
      face.box(d*6.42,deck+.11,depth+.66,.29,3.76,.04,M.light)
      if(batch.level>=1){
        face.box(d*6.33,deck+.15,depth+5.3,.26,.67,.22,M.steel)
        face.box(d*6.33,deck+.81,depth+5.3,.26,.14,.22,M.light)
      }
    }
    for(const [x,z] of fixtures){
      floodlight(face,x,z,deck,12.1)
      const {site,c,s}=face.frame
      emitters.push({x:site.x+x*c-z*s,z:site.z+x*s+z*c,y:site.y+deck,r:16.8,k:1,gain:.93})
    }
    if(batch.level<1)continue
    for(const [x,z] of tents){
      const w=6.7
      face.box(x,deck+3.2,z,w*2,.21,5.6,M.alu)
      for(const k of [-1,1]){
        face.beam(x,deck+4.3,x+w*k,deck+3.39,z,.17,5.6,M.white)
        face.box(x,deck+3.13,z+k*2.48,11.6,.087,.09,M.light)
        for(let j=-2;j<=2;j++){
          face.box(x+j*3.2,deck,z+k*2.61,.108,3.33,.108,M.alu)
        }
      }
      face.wall(x-3.6,deck+2.62,x+3.6,deck+3.41,z+2.82,sign('field'))
      for(let j=-2;j<=2;j++){
        const u=x+j*2.41
        face.box(u,deck,z,.38,.93,1.32,M.steel)
        face.box(u,deck+.93,z,.4,.09,1.3,M.alu)
        face.box(u,deck+.96,z+.64,.32,.07,.03,M.light)
      }
    }
  }
}
