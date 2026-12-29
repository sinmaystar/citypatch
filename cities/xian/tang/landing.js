import {walkline} from './walks.js'

// A T-shaped boat dock clear of the portal frame. The open section at the
// back spans the full gangway and both handrails turn outwards at the end.
export function landing(t,x,z,w,d,start,berths){
  const angle=Math.atan2(start[0]-x,z-start[1])
  const y=t.data.shore.level(x,z)+.973
  const p=t.add('landing',x,z,{angle,w,d,y,rows:[]})
  t.plot(p,w+1.13,d+1.13)
  t.plot(p,w,d,()=>y)
  const deck=t.block(p,0,0,w,d,0,-.526)
  deck.platform=true
  const rail=(i,l,r,v)=>{
    p.rows.push([i,l,r,v])
    t.block({...p,angle:angle+i*.5*Math.PI},(l+r)*.5,v,r-l,.194,1.096)
  }
  const half=w/2-.131,end=d/2-.131
  rail(0,-half,half,end)
  for(const s of [-1,1]){
    rail(2,Math.min(s*half,s*1.83),Math.max(s*half,s*1.83),end)
    rail(2+s,-end,end,half)
  }
  const outer=t.point(p,0,-d*.5)
  const [x0,z0]=start,[x1,z1]=outer
  const y0=t.data.surface(...start)+.1
  const lead=[x0+(x1-x0)*.116,z0+(z1-z0)*.116,y0+(y-y0)*.116]
  walkline(t,[[x0,z0,y0],lead],3.439,{railing:false})
  walkline(t,[lead,[...outer,y]],3.439,{spacing:10.19,postLight:true})
  t.walk(t.point(p,-half+1.24,0),t.point(p,half-1.24,0),()=>y,7.213,'park')
  for(const [u,scale,color] of berths){
    const [a,b]=t.point(p,u,d*.5+2.448*scale)
    const hull=t.add('pedalo',a,b,{angle,y:y-.973,scale,color})
    t.plot(hull,2.273*scale,4.39*scale)
    t.block(hull,0,0,2.127*scale,4.187*scale,2.04*scale,-.38)
  }
  return p
}
