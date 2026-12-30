const {max,min,ceil}=Math
const shell=0xf6e2bf,soffit=0xcebb98,cap=0xfee9c3

// In the view from Baliu West Road the two first clear openings are
// longer and deeper than the repeated short spans across the channel.
export function baSpan(run,d){
  return run.line===3&&d>2510&&d<3115
}
export function clearOpening(d){
  return d>2570&&d<2648||d>2669&&d<2713
}

// Sample both line profiles along the beam. A straight chord here would
// show daylight at the curve and at the change of grade over the bank.
function connectBeam(data,left,right,frame){
  if(!left||!left.river||!right.river)return
  const length=right.d-left.d,n=2*ceil(length/3.2)
  const sections=[]
  for(let i=0;i<=n;i++){
    const p=i===0?left:i===n?right:frame(left.d+i*length/n)
    const {x,y,z,twin,c,s}=p
    const t=i/n
    const h=.524+max(0,1-2*t)**2*(left.haunch-.524)+max(0,2*t-1)**2*(right.haunch-.524)
    const w=twin*.5+2.267
    const a={x,y,z,c,s,w,h}
    if(i){
      const b=sections[i-1]
      const at=(p,v)=>[p.x+p.c*(p.w-.882)*v,p.z+p.s*(p.w-.882)*v]
      const outline=[...at(b,-1),...at(a,-1),...at(a,1),...at(b,1)]
      const base=min(y,b.y)-20
      data.obstacle(outline,base,max(y,b.y)-base+.91,min(y-h,b.y-b.h)-base)
    }
    sections.push(a)
  }
  left.girder=sections
}

export function riverColumn(k,q,level){
  const {columns,x,y,z,yaw,girder:beam}=q
  const p=columns[0],w=q.twin+2.37
  const top=y-q.haunch-.215,r=p.r
  k.box(soffit,p.x,(top+p.y)*.5,p.z,r*1.91,top-p.y+.14,r*1.43,yaw)
  k.box(shell,x,top-.339,z,w,.872,2.782,yaw)
  k.box(0x68675f,x,top+.136,z,w-.362,.24,2.416,yaw)
  if(level>0){
    for(const side of [-1,1]){
      const t=side*r*.717
      k.box(0xb0a38a,p.x-q.s*t,(p.y+top)*.5-.42,p.z+q.c*t,
        r*1.24,top-p.y-.376,.054,yaw)
      for(const v of [-.648,.648]){
        const u=r*v
        k.box(shell,p.x+q.c*u-q.s*t,(p.y+top)*.5-.48,p.z+q.s*u+q.c*t,
          .124,top-p.y-.083,.123,yaw)
      }
    }
  }
  if(!beam)return
  let last
  for(let i=0;i<beam.length;i++){
    const {x,y,z,c,s,w,h}=beam[i]
    const at=(v,t)=>[x+c*v,y+t,z+s*v]
    const section=[
      at(-w+.947,-h),at(w-.947,-h)
    ]
    for(const side of [-1,1]){
      const point=(r,t)=>at(side*(w+r),t)
      section.push(point(-.947,-h),point(-.947,.377),
        point(.042,.568),point(.042,1.202),point(.044,1.88))
    }
    if(last){
      function panel(a,b,color){
        k.face(color,last[a],last[b],section[b],section[a])
      }
      panel(0,1,soffit)
      for(const j of [2,7]){
        panel(j,j+1,shell)
        panel(j+1,j+2,soffit)
        panel(j+2,j+3,cap)
        panel(j+3,j+4,0x067f89)
      }
    }
    last=section
  }
}

export function riverBeams(data,poles,frame){
  for(let i=1;i<poles.length;i++){
    const a=poles[i-1],b=poles[i]
    const h=min(5.55,.83+(b.d-a.d)*.046)
    a.haunch=max(a.haunch,h)
    b.haunch=max(b.haunch,h)
  }
  for(let i=1;i<poles.length;i++)connectBeam(data,poles[i-1],poles[i],frame)
}
