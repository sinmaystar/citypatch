const west=2030.72,east=2076.12,north=5257.448,south=5294.8675
const lip=431.671
const {min,max,PI,abs}=Math
const mix=(a,b,t)=>a+(b-a)*max(0,min(1,t))

// The north arm of the survey water mask is a shallow mirror. Ease the
// surround up from the street and join the stone crossing on the main
// axis. Keep the service turn on the north edge at its original level.
export function forecourt(t){
  const height=(x,z)=>{
    const verge=t.data.grade(x,z)+.107
    const centre=mix(lip,431.905,(z-5291.29)/(south-5291.29))
    const rise=mix(verge,centre,(z-5259.74)/7.12)
    const left=mix(verge,rise,(x-west)/(2035.6-west))
    return mix(left,verge,(x-2071.2)/(east-2071.2))
  }
  const p=t.add('approach',(west+east)/2,(north+south)/2,{y:0,w:east-west,d:south-north,
    height})
  // The west edge eases up to the original north/south channel crossing.
  // Its south end meets the diagonal right of way at street level.
  const lipWest=t.add('paving',(west+2035.6)/2,south+8.82,{y:0,w:2035.6-west,d:17.64,
    height,stride:1.163,lights:[]})
  t.plot(lipWest,lipWest.w,lipWest.d,height)
  t.plot(p,p.w,p.d,height)
  const deck=t.block({...p,y:lip},0,0,p.w,p.d,.235)
  deck.platform=true
  deck.roofY=height
  const pool=t.add('glassPool',2047.437,5279.19,{w:23.374,d:24.2,y:lip+.023})
  const r=pool.w/2,s=pool.d/2
  t.plot(pool,pool.w,pool.d,()=>pool.y)
  for(const a of [-1,1]){
    t.block(pool,a*r,0,.181,pool.d,.089)
    t.block(pool,0,a*s,pool.w,.181,.349)
  }
  for(let j=-2;j<=2;j++){
    const v=t.add('ideogram',2049.815,5279.19+5.06*j,{letter:2-j,y:pool.y,angle:PI/2})
    t.block(v,0,0,2.376,1.145,3.197)
  }
  booths(t,height)
  for(const [x,z,h] of [[2076.3,5279.33,8.067],[2077.84,5274.233,6.164],[2081.41,5274.91,5.14],
    [2103.12,5280.43,8.627],[2099.793,5283.59,7.77],[2096.273,5280.483,6.126]]){
    const y=x<2090?t.data.grade(x,z)+.093:t.data.land(x,z)+.109
    t.trees.push({x,z,h,y,kind:h>7?'scholar':'ginkgo'})
  }
  for(const [a,b] of [[2034.441,2046.57],[2046.57,2058.947],[2058.947,2070.428]]){
    t.walk([a,5292.812],[b,5292.812],height,10.217,'park')
  }
  for(const z of [5267.221,5279.21])t.walk([2062.883,z],[2062.883,z+11.989],height,10.173,'park')
}

// The ten small parcels keep their plan dimensions. The glazing and
// low planters in the foreground of the north shoulder are estimates.
function booths(t,height){
  const xs=[2039.3125,2044.6875,2050.1875,2055.5625,2061.0625,2066.4375,2071.9375]
  function hut(x,z,w=2.375,d=w){
    const y=height(x,z)
    const garden=z>5261
    const p=t.add('courtHut',x,z,{w,d,y,garden,angle:w>3?PI/2:0})
    t.block(p,0,0,w,d,garden?.883:3.147,-1.4)
    if(!garden)return
    const n=Math.ceil(d/1.93),m=Math.ceil(w/1.68)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+d*((i+.5)/n-.5),v=z+w*((j+.5)/m-.5)
      t.trees.push({x:u,z:v,y:y+.297,kind:'shrub',h:1.229+.183*Math.cos(u+v)})
    }
  }
  for(const x of xs)hut(x,5259.3125)
  for(const x of xs.slice(-2))hut(x,5265.0625)
  hut(2070.75,5270.9375,5.375,7.5)
}

export function flank(t,axis,s){
  // Z offsets follow the three shoulders of each return in the survey.
  for(const [offset,w,d,terrace,soffit,crown] of [
    [40.75,16.625,12,8.12,4.01,3.196],
    [51.0625,4,10.5,6.25,3.65,2.767],
    [55.0,3.875,9,4.56,3.47,2.49]
  ]){
    const x=2084.25,z=axis+s*offset
    const y=t.data.grade(x,z)+terrace
    const p=t.add('watch',x,z,{y,w,d,angle:PI/2,terrace,soffit,crown})
    t.plot(p,w+1,d+1)
    t.plot(p,w,d,()=>y)
    const tilt=min(.76,w*.087)
    const wall=t.block(p,0,0,w+2*tilt,d+2*tilt,0,-terrace-.55)
    wall.platform=true
    wall.roofY=(u,v)=>y-terrace*min(1,max(0,abs(u-x)-d/2,abs(v-z)-w/2)/tilt)
    t.roof(p,0,0,w,d,soffit+crown,soffit-.62)
    for(const side of [-1,1]){
      t.block(p,0,side*(d/2-.181),w,.213,1.027)
      t.block(p,side*(w/2-.181),0,.213,d,1.027)
    }
    const toward=Math.max(1,Math.ceil((w*.5-1.32)*.679))
    const outer=Math.max(1,Math.ceil((d*.5-1.32)*.679))
    for(const side of [-1,1]){
      for(let i=0;i<toward;i++){
        const u=(i/toward-.5)*(w-2.64)
        t.block(p,u*side,side*(d/2-1.38),.348,.348,soffit)
      }
      for(let i=0;i<outer;i++){
        const v=(i/outer-.5)*(d-2.64)
        t.block(p,side*(w/2-1.38),v*side,.348,.348,soffit)
      }
    }
  }
}
