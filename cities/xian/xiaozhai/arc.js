const {hypot,min,max}=Math

// Use one station along the curved wall, in metres, for the stone
// joints, the fascia lettering and the outdoor screen.
export function frontage(points){
  let length=0
  const rail=points.map(([x,z],i)=>{
    const [a,b]=points[max(0,i-1)]
    const [u,v]=points[min(points.length-1,i+1)]
    const l=hypot(u-a,v-b)
    length+=hypot(x-a,z-b)
    return {x,z,s:length,nx:(b-v)/l,nz:(u-a)/l}
  })
  function at(s,y,r=0){
    let i=1
    while(rail[i].s<s&&i+1<rail.length)i++
    const a=rail[i-1],b=rail[i]
    const t=(s-a.s)/(b.s-a.s)
    const mix=k=>a[k]+t*(b[k]-a[k])
    return [mix('x')+r*mix('nx'),y,mix('z')+r*mix('nz')]
  }
  function strip(g,p,a,b,low,high,r=0,R=r,uv=[0,0,1,1]){
    const [l,v,h,t]=uv,u=s=>l+(h-l)*(s-a)/(b-a)
    const pt=(s,y,d)=>at(s,y,typeof d==='number'?d:d(s))
    for(let i=1;i<rail.length;i++){
      const start=max(rail[i-1].s,a),end=min(rail[i].s,b)
      if(end-start<1e-5)continue
      g.quad(p,pt(start,low,r),pt(end,low,r),pt(end,high,R),pt(start,high,R),[u(start),v,u(end),t])
    }
  }
  return {length,at,strip}
}
