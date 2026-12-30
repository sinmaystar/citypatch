import {local,position,nearestRail} from './survey.js'

const {min,max,abs,hypot}=Math

// Survey grades include the terrain ripple below the viaduct. Bring both
// running rails to one level at the stopping position. Blend the two
// approaches into the existing bridge profile on the same sample lattice.
function levelTracks(data,site,rails){
  for(const f of rails){
    const p=f.pts,{starts,y}=f.profile
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1]
      const a=starts[i/2-1],b=starts[i/2]
      for(let j=a;j<=b-(i<p.length-2?1:0);j++){
        const t=(j-a)/(b-a||1),x=p[i-2]+t*dx,z=p[i-1]+t*dz
        const [u,v]=local(site,x,z)
        const gap=hypot(max(0,abs(u)-site.w*.5-7),max(0,abs(v)-site.d*.5-1)*3)
        if(gap>=142||y[j]<.024)continue
        const q=gap/142
        const r=min(1,y[j]/3.1)*(1-q*q*(3-2*q))
        y[j]+=(site.y+site.track-data.grade(x,z)-.065-y[j])*r
      }
    }
  }
}

export function railPlan(data,site){
  const rails=site.rails
  const spans=[-.45,-.28,0,.28,.45]
  const samples=spans.map(t=>nearestRail(data,site,rails,t*site.w)).filter(Boolean)
  const levels=samples.map(t=>t.y).sort((a,b)=>a-b)
  site.track=levels[levels.length>>1]-site.y
  site.low=site.track<10.55||site.line===0
  site.underside=site.track-(site.low?1.34:5.51)
  site.platform=site.track+(site.line?1.24:1.02)
  site.eave=site.track+(site.line?6.62:5.67)
  site.rise=min(site.line===14?4.63:site.line?3.18:1.83,site.d*.118)
  levelTracks(data,site,rails)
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
