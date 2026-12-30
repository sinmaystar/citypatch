const {abs,atan2,cos,sin,min,max}=Math

// Longitudinal position increases towards Bahe East Road. The two
// surveyed carriageways have slightly different levels and tangents.
const x=9283,z=-6839,angle=atan2(-797,277)
const c=cos(angle),s=sin(angle)
const along=(a,b)=>(a-x)*c+(b-z)*s
const across=(a,b)=>(b-z)*c-(a-x)*s
const rib=[-17.86,.29,18.48]
const centre=-61

// The central span and its two neighbours are a single assembly. Keep
// the regular supports on the approaches and on both service bridges.
export function guangyunSpan(f,a,b){
  return f.type===16&&f.profile&&abs(along(a,b)-centre)<142.9&&abs(across(a,b))<20
}

export function crown(span,d){
  return span.rise*max(0,1-(d/span.half)**2)
}

function arches(park,p,head,tail){
  const {half,height}=p
  const base={...p,y:p.y-18}
  for(const t of [head,tail]){
    if(t==null)continue
    const top=height(t)+18
    park.block(base,t,0,5.84,37.72,top-1.03,top-4.19)
    for(const v of [-14.61,-5.25,5.25,14.61]){
      park.block(base,t,v,3.37,2.95,top-4.08)
    }
  }
  for(let i=-4;i<=4;i++){
    const u=i*half/6,h=height(u)+18+crown(p,u)
    park.block(base,u,.31,1.282,36.34,h+.641,h-.641)
  }
  for(let i=0;i<16;i++){
    const a=(i/8-1)*half,b=a+half/8,t=(a+b)*.5
    const level=height(t)+18
    const slab=park.block(base,t,.31,b-a+.016,37.42,level+.07,level-1.99)
    slab.roofY=(x,z)=>p.y+height(along(x,z)-p.t)-.081
    slab.platform=true
    for(const v of rib){
      park.block(base,t,v,b-a,1.16,level+1.08,level-.186)
      const h=crown(p,a),k=crown(p,b)
      park.block(base,t,v,b-a,1.14,level+max(h,k)+1.16,level+min(h,k)-.67)
    }
    if(i>0)for(const v of rib){
      const d=height(a)+18
      park.block(base,a,v,.127,.127,d+crown(p,a),d+.776)
    }
  }
}

export function guangyun(park){
  const {data}=park
  const roads=data.ways.filter(f=>f.type===16&&f.profile&&
    abs(along(f.x,f.z))<325&&abs(across(f.x,f.z))<19)
  // Index by north/south of the seam and by lateral offset. A layer or
  // name match alone would also select the adjoining slips.
  const lanes=[]
  for(const f of roads)lanes[+(along(f.x,f.z)>0)*2+(across(f.x,f.z)>0)]=f
  function level(t){
    const j=+(t>0)*2
    const a=x+c*t,b=z+s*t
    return .5*(data.roadY(lanes[j],a+s*10,b-c*10)+data.roadY(lanes[j+1],a-s*10,b+c*10))
  }
  for(const j of [-1,0,1]){
    const half=j?43.75:55,t=centre+j*98.75,y=level(t)
    const height=d=>level(t+d)-y
    const p=park.add('guangyun',x+c*t,z+s*t,
      {angle,y,t,height,half,rib,rise:j?16.79:26.71})
    arches(park,p,-half,j===1?half:null)
  }
}
