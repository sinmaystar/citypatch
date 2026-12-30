// Curb returns sit between the ten surveyed motor lanes and the
// separate arcs for non-motor traffic. The southbound and northbound
// approaches have different widths south of the signal.
const corners=[
  [-108.2,4048.025,-1,-1,10.7],[-66.55,4048.025,1,-1,10.35],
  [-108.19,4072.225,-1,1,10.2],[-69.75,4072.225,1,1,13.9]
]

export function turning(x,z,pad=0){
  if(x< -122||x> -53||z<4034||z>4088)return false
  const [a,b,dx,dz,r]=corners[(z>4060?2:0)+(x> -88?1:0)]
  const h=r-(x-a)*dx,v=r-(z-b)*dz
  return h>=0&&h<=r+pad&&v>=0&&v<=r+pad&&h*h+v*v>=(r-pad)**2
}

export function curbReturns(data,k,level){
  const count=level>0?15:7
  const at=(x,z,h)=>[x,data.land(x,z)+h,z]
  for(const [x,z,dx,dz,r] of corners){
    const point=(i,offset=0,height=.081)=>{
      const t=i*Math.PI/(2*count)
      const a=r-(r-offset)*Math.cos(t),b=r-(r-offset)*Math.sin(t)
      return at(x+dx*a,z+dz*b,height)
    }
    const toe=at(x-dx*.083,z-dz*.058,.081)
    const fan=v=>dx*dz>0?v:[v[0],v[2],v[1]]
    const face=(ink,a,b,c,d,tint)=>dx*dz<0?k.stone.face(ink,a,b,c,d,tint):k.stone.face(ink,d,c,b,a,tint)
    for(let i=0;i<count;i++){
      const a=point(i),b=point(i+1)
      k.bed.court(0x595959,fan([toe,a,b]),0)
      if(level<1)continue
      const c=point(i,0,.124),d=point(i+1,0,.124)
      const e=point(i,.208,.116),f=point(i+1,.208,.116)
      const tint=1+.06*Math.sin(i*2.86+x)
      face(0x998f7f,c,d,f,e,tint)
      face(0x777266,c,a,b,d,tint)
      face(0x79756e,e,f,point(i+1,.208,-.062),point(i,.208,-.062),tint)
    }
  }
}
