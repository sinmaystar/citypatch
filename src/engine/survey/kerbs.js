import {key} from './data.js'

const {abs,floor,hypot,max,min}=Math
export const kerbWidth=.27,kerbInner=.123,kerbOuter=.055,streetLift=.07,kerbSection=3.2

export function hasKerb({type,flags,h,noKerb}){
  return !noKerb&&type>=16&&type<19&&!(flags&3)&&h>4
}

function topOfStrip(data,x,z,ux,uz,len,along,inner,outer,across){
  const count=Math.ceil(len/kerbSection),length=len/count
  const start=min(count-1,floor(along/length))*length,end=start+length
  const u=(along-start)/length,v=across/kerbWidth
  const height=(d,s,lift)=>data.land(x+ux*d-uz*s,z+uz*d+ux*s)+streetLift+lift
  const a=height(start,inner,kerbInner),c=height(end,outer,kerbOuter)
  // The rendered quad splits from its start at the carriageway to its
  // end at the verge, including where the DEM changes grade under it.
  if(u>=v)return (1-u)*a+(u-v)*height(end,inner,kerbInner)+v*c
  return (1-v)*a+u*c+(v-u)*height(start,outer,kerbOuter)
}

// The raised edge is a section of the street, independent of which
// streamed mesh is currently drawn. Its footprint ends at each segment cap.
export function kerbHeight(data,x,z,upTo,base){
  const ways=data.lines?.get(key(floor(x/64),floor(z/64)))
  if(!ways)return base
  let y=base
  for(const way of ways){
    if(!hasKerb(way))continue
    const {pts,h,left,right,top,bottom}=way,half=h*.5,pad=half+kerbWidth
    if(x<left-pad||x>right+pad||z<top-pad||z>bottom+pad)continue
    for(let i=2;i<pts.length;i+=2){
      const a=pts[i-2],b=pts[i-1],c=pts[i],d=pts[i+1]
      if(x<min(a,c)-pad||x>max(a,c)+pad||z<min(b,d)-pad||z>max(b,d)+pad)continue
      const dx=c-a,dz=d-b,len=hypot(dx,dz)
      if(len<.03)continue
      const u=x-a,v=z-b,along=(u*dx+v*dz)/len
      if(along<0||along>len)continue
      const signed=(v*dx-u*dz)/len,across=abs(signed)-half
      if(across<0||across>kerbWidth)continue
      if(data.land(a,b)<-.5&&data.land(c,d)<-.5)continue
      const side=Math.sign(signed)
      if(data.openKerb?.(way,i,along/len,side))continue
      const lip=topOfStrip(data,a,b,dx/len,dz/len,len,along,side*half,side*pad,across)
      if(lip<=upTo)y=max(y,lip)
    }
  }
  return y
}
