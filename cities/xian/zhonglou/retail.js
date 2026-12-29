import {face,position} from '../heritage/layout.js'
import {walkLevel} from './northWalk.js'
import {spotSeed} from '../../../src/engine/sampling.js'

const shops=[
  ['camera',.32,11.7,1.38],
  ['phone',11.7,26.8,1.65],
  ['gifts',26.8,36.5,1.26]
]

export function installStores(data,site){
  const pts=site.f.pts,edge=13,j=2*edge
  const x=pts[j],z=pts[j+1]
  const angle=Math.atan2(pts[j+3]-z,pts[j+2]-x)
  const row=face({x,y:site.y,z,angle},0)
  const at=(u,v)=>position(row,u,v)
  const start=shops[0][1],end=shops.at(-1)[2],back=-6.46,head=3.496
  const ceiling=site.y+head,paths=[],clerks=[]
  // The hotel still occupies the complete upper floors. Indent the
  // original footprint along one edge only below the first floor slab.
  const body=[...pts.slice(0,j+2),...at(start,0),...at(start,back),
    ...at(end,back),...at(end,0),...pts.slice(j+2)]
  data.obstacle(pts,site.y,site.h,head)
  data.obstacle(body,site.y-1,head+1)
  const stores=shops.map(([id,l,r,opening])=>{
    const mid=(l+r)*.5
    const y=walkLevel(data,...at(mid,.05))+.069
    const fixtures=[]
    function block(a,b,u,v,top=ceiling-y,base=0){
      return data.obstacle([...at(a,u),...at(b,u),...at(b,v),...at(a,v)],y-.11,top+.11,base?base+.11:0)
    }
    function place(kind,c,d,w,depth,height){
      fixtures.push({kind,c,d,w,depth,height})
      block(c-w/2,c+w/2,d-depth/2,d+depth/2,height)
    }
    block(l,l+.161,back,.126)
    block(r-.161,r,back,.126)
    block(l,mid-opening,-.065,.126)
    block(mid+opening,r,-.065,.126)
    block(mid-opening,mid+opening,-.1,.51,ceiling-y,2.59)
    place('rear',mid,back+1.284,r-l-.46,.637,1.04)
    const [cashX,cashZ]=at(mid+.166*(r-l),back+.483)
    clerks.push({x:cashX,y,z:cashZ,role:'vendor',yaw:angle+Math.PI,
      style:id==='gifts'?8:7,seed:spotSeed(cashX*16,cashZ*16)})
    for(const dir of [-1,1]){
      const shelf=mid+dir*((r-l)*.5-.477)
      place('side',shelf,-3.04,.54,4.93,2.34)
      const wide=id==='phone'?2.63:1.89
      place('table',mid+dir*(opening+wide*.5+.49),-2.654,wide,.837,.94)
    }
    const line=(v,seed)=>({
      from:at(l+1.27,v),to:at(r-1.27,v),height:()=>y,seed,open:9,close:21.6,indoor:true,
      spacing:5.63,kind:'market',browse:[angle-Math.PI/2,angle+Math.PI/2]
    })
    paths.push(line(-4.032,paths.length+1))
    return {id,l,r,y,mid,opening,ceil:ceiling-y,base:y-site.y,fixtures}
  })
  function room(a,b){
    if(a<site.f.left||a>site.f.right+1||b<site.f.top||b>site.f.bottom+1)return
    const dx=a-x,dz=b-z
    const u=row.c*dx+row.s*dz,v=row.c*dz-row.s*dx
    if(u<start||u>end||v<back||v>.194)return
    return stores.find(s=>u>=s.l&&u<=s.r)
  }
  function vendors(visible,p,hour){
    if(hour<9||hour>=21.6)return
    for(const person of clerks){
      const distance=(person.x-p.x)**2+(person.y-p.y)**2+(person.z-p.z)**2
      if(distance<29**2)visible.push(person)
    }
  }
  return site.retail={edge,start,end,head,back,row,stores,paths,room,vendors,vendorLimit:clerks.length,inside(p){
    if(p.y<site.y-1||p.y>=ceiling)return false
    const s=room(p.x,p.z)
    return !!s&&p.y>=s.y-.233
  }}
}
