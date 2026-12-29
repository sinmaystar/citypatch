import {position} from '../heritage/layout.js'

// The public viewing platform is on the fifth floor. An interpreted stair
// fits behind the gold counter on the upper gallery. Local coordinates are
// along the shopfront and back from the shopfront into the department store.
const first=23.28,last=30.56,outer=33.76
const front=28.44,divider=32.44,back=36.44
const door=34.26,opening=3.02
const riseCount=6,treads=21

export function installLookout(data,frame,block,gallery){
  const {site,c,s}=frame
  const {y,h}=site,step=(h-gallery)/riseCount
  const at=(u,d)=>position(frame,u,-d)
  site.openParapet=28
  const well=[[20,back],[outer,back],[outer,front],[20,front]]
  site.well=well.map(p=>at(...p))
  const floors=[],runs=[],rails=[],beds=[],seats=[],lanterns=[]
  const low=door-opening/2,high=door+opening/2
  function box(a,b,v,w,base,top){
    return block((a+b)/2,-(v+w)/2,b-a,w-v,top,base)
  }
  function deck(a,b,v,w,base,top){
    floors.push({a,b,v,w,base,top})
    return box(a,b,v,w,base,top)
  }
  function rail(a,b,d,e,base){
    rails.push({a,b,d,e,base})
    box(a-.062,b+.062,d-.062,e+.062,base,base+1.16)
  }
  // Close the shaft beneath the gallery and above the final landing.
  box(20,outer,front,back,0,gallery)
  box(20,outer,front,back,h+3.73,h+4.04)
  box(20,20.16,front,low,gallery,h+3.73)
  box(20,20.16,high,back,gallery,h+3.73)
  box(20,20.16,low,high,gallery+3.19,h+3.73)
  box(outer-.16,outer,front,back,gallery,h+3.73)
  box(20,outer,back-.16,back,gallery,h+3.73)
  box(20,outer,front,front+.16,gallery,h)
  box(20,20.54,front,front+.16,h,h+3.73)
  box(22.95,outer,front,front+.16,h,h+3.73)
  box(20.54,22.95,front,front+.16,h+3.08,h+3.73)
  box(first,last,divider-.097,divider+.097,gallery,h+1.04)
  rail(first,first,front,divider,gallery)
  rail(first,first,divider,back,h)
  for(let i=0;i<=riseCount;i++){
    const reverse=i%2===1,base=gallery+i*step
    const a=reverse?last:20,b=reverse?outer:first
    const landing=deck(a,b,front,back,base-.282,base)
    // The walking capsule reaches a landing before its centre gets there.
    // Outside the slab continue the adjoining slope for the contact test.
    landing.roofY=(x,z)=>{
      const u=c*(x-site.x)+s*(z-site.z)
      return y+base-step*Math.max(0,a-u,u-b)/(last-first)
    }
    if(i===riseCount)break
    const v=reverse?front:divider,w=reverse?divider:back
    const start=reverse?last:first,end=reverse?first:last
    const sign=reverse?-1:1
    const run={v,w,start,end,base,step,treads}
    runs.push(run)
    const height=(x,z)=>y+base+step*sign*(c*(x-site.x)+s*(z-site.z)-start)/(last-first)
    for(let j=0;j<treads;j++){
      const x=first+j*(last-first)/treads
      const low=base+step*(reverse?treads-1-j:j)/treads
      const tread=box(x,x+(last-first)/treads,v,w,low-.246,low+step/treads)
      tread.roofY=height
    }
  }
  // The higher service penthouses stand outside the route to the view.
  box(-1.91,1.91,37,39.02,h,h+3.84)
  box(26.5,41.5,40.4,49.6,h,h+3.34)
  box(7,17,26.85,33.15,h,h+2.01)
  data.obstacle([41,54.5,105,54.5,105,111.5,41,111.5],y,30.47,h)
  for(let i=-1;i<=1;i++){
    const u=73+17*i
    data.obstacle([u-7.15,75.855,u+7.15,75.855,u+7.15,82.145,u-7.15,82.145],y,32.37,30.46)
  }
  deck(39.6,57.48,-1.26,8.24,h,h+.054)
  rail(39.6,57.48,-1.18,-1.18,h+.054)
  rail(39.6,39.6,-1.18,8.22,h+.054)
  rail(57.48,57.48,-1.18,8.22,h+.054)
  rail(39.6,42.12,8.22,8.22,h+.054)
  rail(46.1,57.48,8.22,8.22,h+.054)
  for(const [u,d,w,base=h,rotated=false] of [
    [-2.56,30.2,8.84,h,true],[4.11,20.51,10.63],[16.55,20.51,8.17],[30.83,20.51,11.46],
    [29.29,27.73,8.56],[38.91,27.68,6.36],[48.48,17.42,11.38,h,true],
    [41,6.85,1.85,h+.054],[52.82,7.44,7.11,h+.054]
  ]){
    const a=rotated?.44:w/2,b=rotated?w/2:.44
    box(u-a,u+a,d-b,d+b,base,base+.621)
    beds.push({u,d,w,base,rotated})
  }
  for(const [u,d,base=h] of [[8.28,21.56],[16.27,21.56],[31.6,21.56],
    [50,6.55,h+.054],[54.91,6.55,h+.054]]){
    seats.push({u,d,base})
    box(u-1.305,u+1.305,d-.314,d+.314,base,base+.431)
  }
  for(const [u,d,sign] of [[1.949,34],[1.949,27.39,true],[5.75,25.85],[13.28,25.85],[19.6,25.85],
    [24.13,25.85,true],[35.75,25.85],[42.22,22.29],[42.22,15.54],[42.22,9.33],[46.57,9.33]]){
    lanterns.push({u,d,sign})
    box(u-.158,u+.158,d-.158,d+.158,h,h+(sign?2.13:.952))
    if(sign)box(u-1.405,u+1.405,d-.075,d+.075,h+2.13,h+2.67)
  }
  site.lookout={runs,floors,rails,beds,seats,lanterns,front,back,outer,divider,first,last,door,low,high,gallery}
  const subject={x:-60.625,z:-1.3125}
  const watch={
    kind:'tower',social:true,y:y+h+.054,subject,open:9.5,close:22.17,
    canStand(x,z,r){
      const dx=x-site.x,dz=z-site.z
      const u=dx*c+dz*s,d=dx*s-dz*c
      return d>r-1&&d<5.94-r&&u>39.77+r&&u<57.31-r
    }
  }
  return {
    paths:[
      {...watch,from:at(40.53,.61),to:at(45.07,.61),spacing:1.56,waiting:-.415},
      {...watch,from:at(48.69,.45),to:at(55.24,.45),spacing:1.654,waiting:-.351},
      {...watch,from:at(55.9,3.21),to:at(40.84,3.48),spacing:4.24}
    ],
    inside(p){
      if(p.y<y-1||p.y>=y+h+3.73)return false
      const dx=p.x-site.x,dz=p.z-site.z
      const u=c*dx+s*dz,d=s*dx-c*dz
      return Math.abs(u)<20&&d>2&&d<37&&p.y<y+12.58||
        u>=20&&u<outer&&d>=front&&d<back&&p.y>=y+gallery-.1
    },
    floor(u,d,limit,ground){
      if(u>=20&&u<=outer&&d>=front&&d<=back){
        const n=Math.floor((limit-y-gallery+.00001)/step)
        if(n<0)return ground
        let f=gallery
        if(u<=first||u>=last){
          const i=Math.min(n,riseCount)
          const a=u<=first?i-i%2:i-1+i%2
          if(a>=0)f+=step*a
        }else{
          const t=(u-first)/(last-first)
          const pos=d<divider?2-t:t
          const i=Math.min(2,Math.floor(((limit-y-gallery)/step-pos+.000001)/2))
          if(i>=0)f+=(i*2+pos)*step
        }
        return Math.max(ground,y+f)
      }
      if(u>39.59&&u<57.49&&d>=-1.27&&d<=8.24&&limit>=y+h+.054)return Math.max(ground,y+h+.054)
      if(u>=-3&&u<=57.49&&d>2.1&&d<36.99&&limit>=y+h)return Math.max(ground,y+h)
      return ground
    }
  }
}
