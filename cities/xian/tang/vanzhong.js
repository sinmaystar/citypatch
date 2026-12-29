import {foyer} from './foyer.js'

// Split the single C-shaped surveyed podium at its three internal corners.
// x, z and an estimated roof-edge height in metres above each entrance.
// The extra interior points set the creases in the sloping crowns.
const hotel=[
  [3707.25,6913.5,27.98],[3813,6894.75,87.45],[3824.25,6962,61.83],[3795.25,6969.875,45.9],
  [3789,6970.5,45.9],[3750.625,6944.375,36.19],[3748.625,6934.125,39.95],[3740.375,6936.625,37.15],
  [3732,6914,51.24],[3799,6911.5,90.93]
]
const west=[
  [3706.375,7179,84.97],[3773.875,7166.875,40.94],[3776.375,7163.375,39.05],
  [3762.75,7118.25,22.45],[3763,7112.25,22.12],[3742.5,7085.25,29.65],
  [3739.75,7085.125,30.12],[3739.625,7075.375,27.21],[3708.375,7059,22.12],
  [3723,7145,91.83],[3721,7091,50.27]
]
const east=[
  [3776.375,7163.375,39.05],[3811.25,7158,67.18],[3809.375,7152.375,67.18],
  [3859.375,7143.375,84.49],[3841.375,7061.25,22.12],[3810.625,7089.625,22.12],
  [3791.875,7113.5,33.28],[3762.75,7118.25,22.45],[3828,7124,93.46],[3820,7109,72.39]
]
const shops=[
  [3795.25,6969.875],[3824.25,6962],[3830.375,6960.875],[3845.25,7038.875],
  [3842.375,7039.625],[3845.875,7060.25],[3841.375,7061.25],[3810.625,7089.625],
  [3803.25,7057.125],[3796.25,7058.125],[3784.25,6989.75],[3787.75,6989.125],[3796,6975.875]
].map(point=>[...point,22.12])

function plane([[x,z,y],[a,b,h],[e,f,k]]){
  const u=a-x,v=b-z,i=e-x,j=f-z,det=u*j-v*i
  return (xx,zz)=>{
    const r=((xx-x)*j-(zz-z)*i)/det,s=((zz-z)*u-(xx-x)*v)/det
    if(r<-.00001||s<-.00001||r+s>1.00001)return -Infinity
    return y+r*(h-y)+s*(k-y)
  }
}

function tower(t,block,x,z,y,points,n,triangles,shared){
  const ring=points.slice(0,n).map(([u,v])=>[u,v])
  const faces=triangles?triangles.split(' ').map(tri=>[...tri].map(ch=>points[ch.charCodeAt(0)-65])):[]
  const p=t.add('vanzhong',x,z,{block,y,points,ring,faces,shared})
  const planes=faces.map(plane)
  const h=Math.max(...points.map(v=>v[2]))
  const crown=block===0?.77:0
  const body=t.data.obstacle(ring.flat(),y,h+crown,block===0?17:block===3?5.05:0)
  body.roofY=(x,z)=>{
    if(crown&&(x-points[9][0])**2+(z-points[9][1])**2<=7.39**2)return p.y+h+crown
    for(const surface of planes){
      const y=surface(x,z)
      if(y>0)return p.y+y
    }
    return p.y+h
  }
  if(body.bot>0)t.shelter(body)
  t.towers.push(body)
  return p
}

export function vanzhong(t){
  t.towers=[]
  const p=tower(t,0,3765,6933,458.24,hotel,8,'BCJ CDJ DEJ EFJ FGJ GIJ GHI HAI ABJ AJI',[2])
  tower(t,1,3731,7131,463.11,west,9,'ABJ BCJ CDJ DEJ EKJ EFK FGK GHK HIK IAK AJK',[2])
  tower(t,2,3816,7122,463.11,east,8,'ABC ACI CDI DEI EJI EFJ FGJ GHI GIJ HAI',[4,7])
  const row=tower(t,3,3818,7023,461.18,shops,shops.length,'',[0,6])
  atrium(t,p)
  arcade(t,row)
  foyer(t)
}

function atrium(t,hotel){
  const r=22.61,d=36.71
  const p=t.add('atrium',3769.8125,6957.4375,{r,d,angle:Math.atan2(26.125,38.375),y:hotel.y})
  const room=[[r,0],[r,-d],[-r,-d],[-r,0]].map(([u,v])=>t.point(p,u,v))
  const wall=[...hotel.ring]
  wall.splice(5,0,...room)
  t.data.obstacle(wall.flat(),p.y,17)
  t.block(p,0,-d*.5,2*r,d,0,-5.71).platform=true
  t.plot({...p,...centre(t,p,0,-d*.5)},2*r,d,()=>p.y)
  const door=4.427
  p.door=door
  for(const s of [-1,1])t.block(p,s*(r+door)*.5,-.19,r-door,.427,17)
  t.block(p,0,-.19,door*2,.427,17,5.418)
  p.screen=[[door+.276,.319,5.39],[8.811,.811,5.39],[11.627,.513,5.356],[13.212,.143,4.622]]
  for(const s of [-1,1]){
    const front=p.screen.map(([u,v])=>t.point(p,s*u,v))
    front.push(t.point(p,s*p.screen.at(-1)[0],0),t.point(p,s*p.screen[0][0],0))
    t.data.obstacle(front.flat(),p.y,5.39,-.413)
  }
  p.desks=[-11.82,0,11.82]
  for(const x of p.desks)t.block(p,x,-29.83,6.75,1.314,1.187)
  p.seats=[]
  for(const s of [-1,1])for(const v of [-6.915,-12.766,-22.938]){
    p.seats.push([s*14.2,v,s])
    t.block(p,s*14.2,v,6.411,1.492,.89)
  }
  ramp(t,p,16.277)
  t.roof(p,0,2.122,22.91,4.244,5.89,5.418)
  for(const s of [-1,1])t.block(p,s*9.311,3.759,.486,.486,5.492,-3.7)
  t.walk(t.point(p,0,-27),t.point(p,0,-2),()=>p.y,10.527,'park')
  t.walk(t.point(p,-15,-17.98),t.point(p,15,-17.98),()=>p.y,11.23,'park')
}

function centre(t,p,u,v){
  const [x,z]=t.point(p,u,v)
  return {x,z}
}

// The courtyard falls across the building as well as towards the road.
// Match both ends of the sill to the court so the ramp cannot leave an
// open seam on the left or disappear under the paving on the right.
function ramp(t,p,d){
  const r=p.door
  const entry={...p,...centre(t,p,0,d*.5)}
  const left=t.data.land(...t.point(p,-r,d))+.148
  const right=t.data.land(...t.point(p,r,d))+.148
  const c=Math.cos(p.angle),s=Math.sin(p.angle)
  const height=(u,v)=>p.y+(left-p.y+(right-left)*(.5+.5*u/r))*v/d
  const grade=(x,z)=>height((x-p.x)*c+(z-p.z)*s,(z-p.z)*c-(x-p.x)*s)
  p.ramp={d,height}
  t.plot(entry,2*r,d,grade)
  const deck=t.block(p,0,d*.5,2*r,d,0,-4.23)
  deck.platform=true
  deck.roofY=grade
  for(const s of [-1,1]){
    const rail=t.block(p,s*(r+.198),d*.5,.398,d,1.107,-2.41)
    rail.roofY=(x,z)=>grade(x,z)+1.016
  }
}

// The west face of the east podium is a little over 69 m long. A pair
// of ramped doors lets visitors enter the display gallery at either end.
function arcade(t,row){
  const angle=Math.atan2(68.375,12),r=23.728,d=14.112
  const p=t.add('arcade',3790.25,7023.9375,{angle,r,d,y:460.51,ceiling:5.72})
  const room=[[r,0],[r,-d],[-r,-d],[-r,0]].map(([u,v])=>t.point(p,u,v))
  const wall=[...row.ring]
  wall.splice(10,0,...room)
  t.data.obstacle(wall.flat(),p.y,p.ceiling)
  t.block(p,0,-d*.5,2*r,d,0,-5.16).platform=true
  t.plot({...p,...centre(t,p,0,-d*.5)},2*r,d,()=>p.y)
  const door=3.168
  p.entries=[]
  let left=-r
  for(const [u,depth] of [[-9.017,14.673],[7.562,14.399]]){
    const entry={...centre(t,p,u,0),u,y:p.y,angle,door}
    ramp(t,entry,depth)
    p.entries.push(entry)
    t.block(p,(left+u-door)*.5,-.173,u-door-left,.38,p.ceiling)
    t.block(p,u,-.173,door*2,.38,p.ceiling,3.981)
    left=u+door
  }
  t.block(p,(left+r)*.5,-.173,r-left,.38,p.ceiling)
  p.cases=[-17.03,-5.78,5.52,16.91]
  for(const x of p.cases){
    t.block(p,x,-12.811,9.71,1.971,3.678)
    t.block(p,x,-8.989,5.371,1.311,1.376)
  }
  for(const s of [-1,1])t.block(p,s*19.128,-3.981,3.886,1.359,.898)
  t.walk(t.point(p,-20,-6.187),t.point(p,20,-6.187),()=>p.y,9.687,'park')
}
