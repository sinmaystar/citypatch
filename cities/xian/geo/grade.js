const {floor,min,max,hypot}=Math
const terraces=[
  [-60.625,-1.3125,86,135],
  [-384.3,-84.5,39,68],
  [1512.6875,4570.65625,46,83],
  [-520.44,2240.625,22,44],
  [1512.75,4832.875,16,47]
]

export function blend(a,b,t){
  const w=min(1,max(0,t))
  return a+(b-a)*w*w*(3-2*w)
}

// Each stored upland increment is 4.25 m. Fit the low-frequency street
// grade to groups of 4 × 4 samples before laying out buildings and kerbs.
export function plain(data){
  const {width,height,x:x0,z:z0}=data.grid
  const w=width/4,h=height/4,coarse=new Float32Array(w*h)
  const temp=new Float32Array(w*h)
  const lut=Float32Array.from({length:256},(_,i)=>i>30?15+(i-30)*4.25:i*.5)
  const {dem}=data
  for(let j=0;j<height;j++){
    const row=(j>>2)*w
    for(let i=0,k=j*width;i<width;i+=4,k+=4){
      coarse[row+(i>>2)]+=(lut[dem[k]]+lut[dem[k+1]]+lut[dem[k+2]]+lut[dem[k+3]])/16
    }
  }
  // The height raster contains roof returns. Increasing the spacing of
  // each filter pass keeps individual towers out of the road gradient.
  for(const stride of [1,2,4,5]){
    for(let j=0;j<h;j++)for(let i=0,k=j*w;i<w;i++,k++){
      const l=min(i,stride),r=min(w-i-1,stride)
      temp[k]=(6*coarse[k]+4*(coarse[k-l]+coarse[k+r])+
        coarse[k-min(2*stride,i)]+coarse[k+min(2*stride,w-1-i)])/16
    }
    for(let j=0;j<h;j++){
      const l=w*min(j,stride),r=w*min(h-j-1,stride)
      const a=w*min(2*stride,j),b=w*min(2*stride,h-j-1)
      for(let i=0,k=j*w;i<w;i++,k++){
        coarse[k]=(6*temp[k]+4*(temp[k-l]+temp[k+r])+temp[k-a]+temp[k+b])/16
      }
    }
  }
  function sample(x,z){
    const u=max(0,min((x-x0-12)/32,w-1.001)),v=max(0,min((z-z0-12)/32,h-1.001))
    const i=floor(u),j=floor(v),a=u-i,b=v-j,n=j*w+i
    return (1-b)*(coarse[n]*(1-a)+coarse[n+1]*a)+b*(coarse[n+w]*(1-a)+coarse[n+w+1]*a)
  }
  const sites=terraces.map(([x,z,low,high])=>({x,z,low,high,y:sample(x,z)}))
  return (x,z)=>{
    let y=sample(x,z)
    if(x>=-600&&x<=1640&&z>=-190&&z<=4880)for(const site of sites){
      const dx=x-site.x,dz=z-site.z
      if(dx*dx+dz*dz<site.high*site.high){
        y=blend(site.y,y,(hypot(dx,dz)-site.low)/(site.high-site.low))
      }
    }
    return y
  }
}
