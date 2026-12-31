const {abs,max,min,cos,sin}=Math

// The protective shell is wider than the dig. The Northwest Design
// Institute gives an 80 × 39 m podium, 7 m central bays, 6.2 m flanking
// bays and 23.9 m eaves. The batter, hip curve and crest are estimates
// from the two axial views. All spans below are measured from the axis.
export const podium={w:40,d:19.5,h:12.5,batter:.117,retreat:3.5,leaf:17.27}
export const hall={w:34.5,d:15.9,deckX:36.8,deckZ:19.68}
export const eave={x:40.4,z:21.2,ridge:19.32,lip:23.9,crest:35.73}

export const tail=[[0,0],[0,1.66],[-.08,2.15],[-.32,2.54],[-.74,2.78],[-1.19,2.85],
    [-1.68,2.79],[-2.21,2.58],[-2.61,2.31]]

export function profile(front,u,t){
  const camber=front?abs(u)**4:1-(1-abs(u)**4)*t
  return eave.lip+(eave.crest-.84-eave.lip)*max(0,1-t)**1.55+camber*(.33+t*1.09)
}

export function ridgeHeight(u){
  return eave.crest+.33*(u/eave.ridge)**4
}

export function roofHeight(s){
  const c=cos(s.angle),r=sin(s.angle)
  return (x,z)=>{
    const u=abs((x-s.x)*c+(z-s.z)*r),v=abs((z-s.z)*c-(x-s.x)*r)
    if(v<=.46&&u<=eave.ridge){
      const x=u-eave.ridge
      if(v<=.39&&x>=tail.at(-1)[0])for(let i=2;i<tail.length;i++){
        const [l,a]=tail[i-1],[h,b]=tail[i]
        if(x>=h)return s.y+ridgeHeight(eave.ridge)-.46+a+(b-a)*(x-l)/(h-l)
      }
      return s.y+ridgeHeight(u)
    }
    const a=v/eave.z,b=(u-eave.ridge)/(eave.x-eave.ridge)
    const t=min(1,max(a,b))
    const along=a>=b?u/(eave.ridge+(eave.x-eave.ridge)*t):a/t
    return s.y+profile(a>=b,min(1,along),t)
  }
}
