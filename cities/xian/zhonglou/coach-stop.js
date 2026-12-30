import {face,position} from '../heritage/layout.js'
import {spotSeed} from '../../../src/engine/sampling.js'

const {abs,atan2,hypot}=Math

// The platform tag is beside two narrow buildings on the south edge of
// the yard. Its ticket window, furniture and doorway are reconstructions.
export function installCoachStop(data,site,rect){
  const {f,y,h}=site
  const [x,z,b,d]=f.pts.slice(4)
  const angle=atan2(d-z,b-x),half=hypot(b-x,d-z)*.5
  const frame=face({x:(x+b)/2,z:(z+d)/2,y,angle},0)
  const {c,s}=frame
  const at=(u,v)=>position(frame,u,v)
  const opening=1.213,head=3.191,back=-5.32
  const fixtures=[]
  function solid(u,v,w,depth,top,bottom=0){
    return rect(data,frame,u,v,w,depth,top,bottom)
  }
  function item(kind,u,v,w,depth,top,bottom=0){
    fixtures.push({kind,u,v,w,depth,top,bottom})
    solid(u,v,w,depth,top,bottom)
  }
  data.obstacle(f.pts,y,h,head)
  for(const side of [-1,1]){
    solid(side*(half-.112),back*.5,.224,-back,head)
    solid(side*(half+opening)*.5,0,half-opening,.24,head)
    solid(side*opening,.35,.098,.71,2.47)
  }
  solid(0,back,half*2,.223,head)
  solid(0,0,opening*2,.24,head,2.53)
  item('visor',0,1.115,9.987,2.353,3.063,2.852)
  item('desk',2.535,-3.63,4.343,.694,1.088)
  item('queue',.587,-3.209,.174,.46,1.071)
  item('chairs',-2.194,-4.653,3.614,.697,.929)
  item('bags',-4.449,-4.667,.717,.511,1.02)
  item('chairs',-3.123,1.027,2.902,.736,.934)
  item('bags',3.763,1.091,1.181,.558,.979)
  item('stop',2.787,3.857,.278,.278,3.512)
  item('bin',4.419,2.241,.541,.533,.935)
  const width=half-.095,front=3.937,lip=front+.81
  function surface(x,z,upTo,ground){
    const dx=x-frame.site.x,dz=z-frame.site.z
    const u=c*dx+s*dz,v=c*dz-s*dx
    if(abs(u)>width||v<back||v>lip)return ground
    const height=v<=front?y:y-.111*(v-front)/(lip-front)
    return height<=upTo?Math.max(ground,height):ground
  }
  function inside(p){
    const dx=p.x-frame.site.x,dz=p.z-frame.site.z
    const u=c*dx+s*dz,v=c*dz-s*dx
    return abs(u)<=half&&v>=back&&v<.146&&p.y>=y-.12&&p.y<=y+head
  }
  const paths=[{
    from:at(-3.81,-2.169),to:at(3.95,-2.169),height:()=>y,
    spacing:4.56,open:7,close:22,seed:883,kind:'market',indoor:true,
    browse:[angle,angle+Math.PI]
  }]
  const [gx,gz]=at(2.427,-4.578)
  const clerk={x:gx,y,z:gz,role:'vendor',style:7,yaw:angle+Math.PI,seed:spotSeed(gx*16,gz*16)}
  const room=site.coach={frame,half,width,front,lip,opening,back,head,fixtures,paths,surface,inside,
    vendorLimit:1,
    vendors(visible,p,hour){
      if(hour<7||hour>=22||abs(p.y-y)>6)return
      if((p.x-gx)**2+(p.z-gz)**2<32**2)visible.push(clerk)
    }}
  // Reserve the indented front for glazing. Shell keeps the other three
  // facades, upper storey and roof on the original four vertices.
  site.retail={edge:2,start:.199,end:half*2-.199,head}
  return room
}
