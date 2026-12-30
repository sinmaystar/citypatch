import {roofLevel} from './pitch.js'

// The three existing building rings and the four connecting wall ways
// have different extents. Carry a short return from each jamb to the wall.
export function templeGate(data,site){
 const {x,z,w,d,y,h,sign}=site
 const main=!!sign
 const gap=main?1.574:.984
 const a=main?5.33:2.217,b=main?3.147:1.26
 const throat=main?1.32:.87
 const clear=main?2.726:2.402,eave=main?3.672:2.937
 const r=main?.167:.126
 const inner=gap+r*1.36
 const columns=main?[-a,-inner,inner,a]:[-inner,inner]
 const posts=[]
 const profile={w,d,eave,run:2.1925,rise:.617,kick:.452,peak:h-.193}
 const approach=main?{w:5.784,d:5.724}:{w:1.276,d:5.073}
 site.portal={main,gap,clear,throat,r,posts,eave,roof:profile,approach}
 Object.assign(site,{a,b,columns,colY:eave-.37})
 function stop(u,v,du,dv,top,low=0){
  const l=x+u-du,t=z+v-dv,q=x+u+du,s=z+v+dv
  data.obstacle([l,t,l,s,q,s,q,t],y,top,low)
 }
 for(const s of [-1,1]){
  stop(s*(gap+a)/2,0,(a-gap)/2,.204,clear)
  stop(s*(gap+.056),throat*.5,.056,throat*.5,clear)
  stop(s*a,0,.213,b-.28,eave)
  stop(s*(w+a)/2,4759.625-z,(w-a)*.5,.238,2.77)
 }
 for(const u of columns)for(const v of [-b,b]){
  posts.push([u,v])
  stop(u,v,r*1.31,r*1.31,eave)
 }
 const pad=stopPad(data,site,approach)
 pad.platform=true
 const span=data.obstacle([x-w,z-d,x+w,z-d,x+w,z+d,x-w,z+d],y,h,eave-.34)
 span.roofY=(u,v)=>roofLevel(site,u,v)
 stop(0,0,a,.213,eave,clear)
 return site
}

function stopPad(data,{x,y,z},{w,d}){
 return data.obstacle([x-w,z-d,x+w,z-d,x+w,z+d,x-w,z+d],y,.179)
}
