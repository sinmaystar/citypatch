import {M} from './finishes.js'

const sides=[-1,1]
const {abs,max,round}=Math

export function hall(f,x,z,w,d,h,y,detail=false){
  const eave=y+h*.62,top=y+h,edge=w+.18,depth=d+.18,ridge=max(.1,w-d*.78)
  // Model scale. A full bay is only half a metre, the walls a few centimetres thick.
  for(const k of sides){
    const face=z+k*d
    f.wall(x-k*w,y,x+k*w,eave,face,M.framing,[0,0,max(1,round(w*1.3)),1])
    f.quad(M.framing,[x+k*w,y,z-d],[x+k*w,y,z+d],[x+k*w,eave,z+d],[x+k*w,eave,z-d])
    const count=f.level>0?2:1
    const point=(i,t)=>[
      x+i*(ridge+(edge-ridge)*t),
      eave+(top-eave)*(1-t)**1.4+.046*abs(i)**3*t,
      z+k*depth*t
    ]
    const across=detail?4:1
    for(let i=0;i<across;i++){
      const a=i*2/across-1,b=(i+1)*2/across-1
      for(let j=0;j<count;j++){
        const l=j/count,r=(j+1)/count
        f.quad(M.shingle,point(a,r),point(b,r),point(b,l),point(a,l),
          [a*edge,r,b*edge,r,b*edge,l,a*edge,l])
      }
    }
    for(let j=0;j<count;j++){
      const side=(u,t)=>{
        const p=point(k,t)
        p[2]=z+u*depth*t
        return p
      }
      const a=j/count,b=(j+1)/count
      f.quad(M.shingle,side(-1,a),side(-1,b),side(1,b),side(1,a),[0,a,0,b,depth*2,b,depth*2,a])
    }
    if(f.level<1)continue
    f.wall(x-w-.12,eave-.044,x+w+.12,eave+.018,z+k*(depth-.041),M.frame)
    if(!detail)continue
    for(const b of sides)f.box(x+k*w,y,z+b*d,.056,.63*h,.056,M.frame)
    f.beam(x+k*(ridge-.044),top,x+k*(ridge+.03),top+.12,z,.061,.056,M.slate)
    f.box(x,eave-.084,face,2*w+.04,.059,.097,M.frame)
  }
  if(f.level>0)f.box(x,top-.011,z,ridge*2+.1,.069,.083,M.shingle)
}

function plinth(f,x,z,w,d,h){
  f.floor(x-w,z-d,x+w,z+d,h,M.cap)
  for(const k of sides){
    const a=w+.16,b=d+.16
    f.quad(M.ash,[x-a,0,z+k*b],[x+a,0,z+k*b],[x+w,h,z+k*d],[x-w,h,z+k*d])
    f.quad(M.brick,[x+k*a,0,z-b],[x+k*a,0,z+b],[x+k*w,h,z+d],[x+k*w,h,z-d])
  }
}

export function model(f,s){
  const {w,d,h,court}=s
  f.box(0,-.52,0,2*w,.52,2*d,M.grass)
  if(court===2){
    plinth(f,0,-1.72,3.43,1.72,.62)
    hall(f,0,-1.72,3.07,1.42,.71,.62)
    hall(f,0,-1.72,2.61,1.11,h-1.29,1.29,f.level===2)
  }else{
    hall(f,0,-1.72,court===4?2:2.76,1.14,h,0,court===1&&f.level===2)
  }
  if(f.level<1)return
  for(const k of sides){
    f.box(k*(w-.087),0,0,.174,.38,d*2,M.plaster)
    f.box(k*(w-.087),.38,0,.21,.044,d*2,M.shingle)
    f.box(0,0,k*(d-.091),2*w,.37,.182,M.plaster)
  }
  if(f.level===2){
    f.floor(-.72,-.92,.72,d-.16,.012,M.stone)
    hall(f,0,d-.58,court%2?.82:1.42,.49,.76,0)
    if(court===0||court===5)for(const k of sides)hall(f,2.68*k,1.88,.88,.73,.7,0)
    if(court===1||court===3){
      hall(f,0,1.55,1.67,.84,.74,0)
      f.floor(-1.9,.55,1.9,2.55,.025,M.stone)
    }
  }
}

export function modelGate(f,s){
  for(const k of sides){
    f.box(k*3.43,-.21,0,3.35,.96,.47,M.brickwork)
    if(f.level>0)for(let j=0;j<11;j++){
      f.box(k*(1.86+.302*j),.75,.15,.165,.16,.17,M.ash)
    }
  }
  plinth(f,0,0,1.79,.8,.98)
  hall(f,0,0,1.52,.601,1.18,.98,f.level>0)
  if(f.level<1)return
  for(const k of sides){
    for(let i=-1;i<=1;i++){
      const x=i*.93,z=k*.986
      f.box(x,0,z-k*.092,.442,.62,.184,M.frame)
      f.wall(x-.194,.01,x+.194,.56,z+.006*k,M.screen)
      f.quad(M.plaster,[x-.231,.62,z],[x+.231,.62,z],[x+.145,.74,z],[x-.145,.74,z])
      for(const a of sides){
        const lo=x+.231*a,hi=x+.145*a
        f.quad(M.frame,[lo,.62,z],[lo,.62,z-k*.18],[hi,.74,z-k*.18],[hi,.74,z])
      }
      for(const a of sides)f.beam(x+a*.233,.617,x+a*.145,.73,z,.027,.051,M.rust)
      f.box(x,.73,z-k*.082,.31,.034,.22,M.rust)
    }
    f.box(0,1.136,k*.811,3.57,.024,.024,M.frame)
    for(let i=-5;i<=5;i++)f.box(.353*i,.97,k*.811,.02,.206,.025,M.frame)
  }
}

export function overlook(f,s){
  const {w,d,rise}=s
  f.box(0,rise-.326,0,2*w,.312,2*d,M.steel)
  f.floor(-w,-d,w,d,rise,M.stone)
  for(const [x,z] of s.legs){
    f.box(x,-.8,z,.22,rise+.48,.22,M.truss)
    if(f.level<1)continue
    f.box(x,rise-.47,z,.43,.15,.43,M.steel)
    for(const k of sides)f.beam(x,rise-1.71,x+k*1.42,rise-.46,z,.15,.14,M.truss)
  }
  if(f.level<0)return
  for(const k of sides){
    f.box(0,rise-.18,k*d,2*w,.21,.106,M.truss)
    for(const h of [.19,.37,.57,.77,1.04])f.box(0,rise+h,k*(d-.06),2*w,.031,.041,M.truss)
  }
}
