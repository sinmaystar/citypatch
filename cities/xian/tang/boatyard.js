import {nineBends} from './bends.js'
import {walkline} from './walks.js'

const sides=[-1,1]

// The long axis and two pairs of projecting arms follow the landing by
// Longfang. Leave the centre of the afterdeck clear for the gangplank.
function mooring(t){
  const x=2149.85,z=5116.31,angle=-.1644
  const y=t.data.shore.level(x,z)+1.76
  const p=t.add('barge',x,z,{w:38.5,d:8.12,angle,y,h:10.31,canopy:3.26,double:true,
    reflect:true,garden:true,posts:[],benches:[]})
  t.plot(p,p.w,p.d,()=>y)
  t.block(p,0,0,p.w,p.d,0).platform=true
  t.roof(p,0,0,27.24,7.64,p.h,p.canopy)
  for(const s of sides){
    t.block(p,0,s*3.91,p.w,.178,1.13)
    t.block(p,-19.09,s*2.93,.175,2.04,1.13)
    for(let i=-3;i<=3;i++){
      const u=i*4.17,v=s*3.06
      p.posts.push([u,v])
      t.block(p,u,v,.366,.366,p.canopy)
      if(i<3&&i!==0){
        p.benches.push([u+2.085,v])
        t.block(p,u+2.085,v,3.33,.614,.92)
      }
    }
  }
  t.block(p,19.09,0,.175,7.88,1.13)
  t.block(p,17.92,0,3.08,2.7,4.68)
  const aft=t.point(p,-19.25,0)
  const start=[2103.2,5109.1]
  walkline(t,[[...start,t.data.land(...start)+.091],[2118,5121.45,y],[...aft,y]],3.73,
    {spacing:6.89})
  t.walk(t.point(p,-16.87,1.06),t.point(p,15.39,1.06),()=>y,6.68,'park')
  t.walk(t.point(p,14.13,-1.52),t.point(p,1.35,-1.52),()=>y,7.41,'park')
  walkline(t,[[2101.21,5107.52],[2103.2,5109.1]],3.71,{raised:false,paving:.119})
  walkline(t,[[2091.51,5144],[2095.1,5111.08],[2101.21,5107.52],[2127,5098.68],[2131.92,5074.625]],
    3.33,{raised:false,spacing:7.38})
  walkline(t,[[2057.39,5130.5],[2058.68,5126.21],[2060.26,5122.29],[2062.68,5118.61],
    [2065.78,5115.4],[2069.36,5112.82],[2073.26,5110.81]],2.28,
  {raised:false,roof:true})
}

export function boatyard(t){
  mooring(t)
  nineBends(t)
}
