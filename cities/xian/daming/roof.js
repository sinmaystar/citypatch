const {abs,max,min,cos,sin}=Math

// Four curving surfaces meet at the hips. The same function sets tile
// elevations and the contact height beneath a descending player.
export const eave={x:38.85,z:19.92,ridge:15.61,lip:23.44,crest:33.1}

export function profile(front,u,t){
  const camber=front?abs(u)**4:1-(1-abs(u)**4)*t
  return eave.lip+(eave.crest-.63-eave.lip)*max(0,1-t)**1.54+camber*(.37+t*.77)
}

export function roofHeight(s){
  const c=cos(s.angle),r=sin(s.angle)
  return (x,z)=>{
    const u=abs((x-s.x)*c+(z-s.z)*r),v=abs((z-s.z)*c-(x-s.x)*r)
    if(v<=.36&&u<=15.85)return s.y+eave.crest
    const a=v/eave.z,b=(u-eave.ridge)/(eave.x-eave.ridge)
    const t=min(1,max(a,b))
    const along=a>=b?u/(eave.ridge+(eave.x-eave.ridge)*t):a/t
    return s.y+profile(a>=b,min(1,along),t)
  }
}
