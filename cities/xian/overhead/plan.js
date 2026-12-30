import {local,position} from './survey.js'

const {min,max,abs}=Math

export function railPlan(site){
  site.track=site.datum+.065-site.y
  site.low=site.track<10.55||site.line===0
  site.underside=site.track-(site.low?1.34:5.51)
  site.platform=site.track+(site.line?1.24:1.02)
  site.eave=site.track+(site.line?6.62:5.67)
  if(site.id===70){
    site.gallery=site.track+6.35
    site.eave=site.gallery+4.74
  }
  site.rise=min(site.line===14?4.63:site.line?3.18:1.83,site.d*.118)
}

export function tollPlan(data,site,roads){
  // Road surfaces on a skewed interchange need not have the same ground
  // level as the centre of the long canopy.
  let high=site.y
  for(const f of roads){
    if(f.type>19)continue
    const p=f.pts
    for(let i=2;i<p.length;i+=2){
      const [a,b]=local(site,p[i-2],p[i-1]),[c,d]=local(site,p[i],p[i+1])
      if(max(a,c)<-site.w*.5||min(a,c)>site.w*.5)continue
      for(let j=-2;j<=2;j++){
        const v=site.d*j/4
        if((b<v)===(d<v))continue
        const u=a+(c-a)*(v-b)/(d-b)
        if(abs(u)>site.w*.5)continue
        const [x,z]=position(site,u,v)
        high=max(high,data.roadY(f,x,z))
      }
    }
  }
  site.underside=high-site.y+6.65
  site.eave=site.underside+1.24
  site.rise=1.48
}
