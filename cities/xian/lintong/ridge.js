import {ropeway} from './ropeway.js'
import {beacon} from './beacon-site.js'
import {Incline} from './incline.js'
import {hall,pavilion} from './resort.js'

const {PI}=Math
const k=(x,z)=>x+131072*z
const parcels=new Set([
  k(24515,-11379.625),k(24472.875,-11359.375),
  k(24141.375,-11445.75),k(24455.375,-10907.375),k(24520.125,-10865.125),k(24527,-10844.625),
  k(24527.375,-10841.5),k(24517,-10888.375),k(24513.25,-10893.25),
  k(24543.375,-10893.125),k(24560,-10878.875)
])
export const claimsHill=(x,z)=>parcels.has(k(x,z))

// Footprints, gate and pavilion sites are surveyed. Between them the
// survey has no mapped hiking line. These switchbacks follow the terrain,
// keeping the historic sites, streambeds and wooded shoulders in place.
function foot(h){
  const spring=h.area.spring
  const stair=(u,v,y,r)=>h.node(...spring.point(u,v),y,r)
  h.up=[
    stair(151.94,99.39,469.54,0),stair(158.33,99.39,473.33,1.6),
    stair(158.33,86.41,478.66,1.72),stair(171.65,86.41,484.41,1.72),
    h.node(24482,-11397.625,490.52,2.17),stair(179.86,111.5,495.95,1.84),
    h.node(24494,-11367.25,503.63,2.26),h.node(24498.125,-11352.375,509.51,2.33),
    ...h.along([[24521,-11337],[24544,-11316],[24566,-11289],[24596,-11275],
      [24620,-11253],[24640,-11245]]),
    h.node(24665.75,-11229.875,579.31,7.12),
    ...h.along([[24683,-11210],[24659,-11182],[24634,-11169],[24607,-11156],[24576,-11141],
      [24605,-11124],[24636,-11111],[24674,-11091],[24691,-11074],[24664,-11059],
      [24630,-11044],[24597,-11031],[24569,-11018],[24545,-11004],[24513,-10984],
      [24532,-10960],[24516,-10936],[24494,-10914],[24496,-10891]]),
    h.node(24493.48,-10862.91,764.14),h.node(...h.area.point(h.temple,-23,0),h.temple.y,0)
  ]
  h.route(h.up)
  h.east=[
    h.node(...h.area.point(h.temple,47,0),h.temple.y,0),
    ...h.along([[24598,-10879],[24619,-10863],[24654,-10846],[24673,-10820],
      [24692,-10795],[24718,-10770],[24748,-10753],[24765,-10732],
      [24777,-10707],[24800,-10691],[24831,-10668],[24807,-10640],
      [24782,-10616],[24796,-10594],[24825,-10580],[24850,-10554],
      [24874,-10540],[24885,-10517]]),
    h.node(24889,-10504,913.6,0)
  ]
  h.route(h.east,2.17)
}

function cloister(h){
  const t=h.temple
  h.origin=t
  h.pad(...h.area.point(t,12,-7),70,89,t.angle,t.y)
  hall(h,.1,17.37,19.83,11.11,5.61,{bays:5,plaqueId:'laomu',hip:true,rise:3.89})
  hall(h,0,30.73,18.99,8.97,4.73,{bays:5})
  hall(h,-.31,-13.84,24.31,15.44,5.17,{bays:7,doors:[0,2],gap:3.14,hip:true,plaqueId:'lishan'})
  hall(h,-17.04,18.7,30.81,5.68,3.76,{angle:-PI/2,bays:9})
  hall(h,18.34,-12.27,17.66,6.12,4.06,{angle:PI/2,bays:5})
  hall(h,18.67,17.92,29.89,6.35,4.1,{angle:PI/2,bays:7})
  hall(h,34.52,17.13,23.66,11.43,4.25,{angle:PI/2,bays:5,hip:true})
  hall(h,-1.8,-47.59,33.84,6,4.77,{bays:7,storey:true,doors:[0,2],plaqueId:'gate',rise:4.86})
  for(const i of [-1,1])hall(h,i*18.87,-36.36,14.71,4.63,3.63,{bays:3,angle:i*PI/2})
  for(const v of [3.02,8.31,-24.72,-41.9])h.area.visitors(t,-12,v,12,v,()=>t.y,6.11,false)
  for(const u of [-8.21,7.27])for(const v of [-37.68,-29.61,6.65]){
    h.plant(u,v,8.98+1.37*(v<0),'pine')
  }
  h.wall(12,37.221,69.4)
  h.wall(33.59,-51.131,26.1,0,true)
  h.wall(-20.33,-51.131,4.89,0,true)
  for(const x of [-22.76,46.76]){
    h.wall(x,-26.74,48.51,PI/2,x>0)
    h.wall(x,19.93,34.04,PI/2,x>0)
  }
  for(const x of [-18.94,19.72])h.gate(x,0,x<0?'temple':'peak',PI/2)
}

function hillside(h){
  const {area,up}=h
  h.origin=up[4]
  h.gate(0,0,'kaiyang',-.229)
  h.origin=up[6]
  h.gate(0,0,'zhaoyang',-.294)
  h.origin={x:24525.75,z:-11399.375,y:496.84,angle:-.553}
  hall(h,0,0,38.2,35.74,9.51,{bays:9,hip:true,plaqueId:'yaoguang',storey:true,rise:9.83})
  h.origin={x:24480.1,z:-11358.5,y:506.19,angle:-.368}
  hall(h,0,0,10.87,6.61,3.98,{bays:3})
  const p=up[14]
  h.origin=p
  const shelter=h.add('memorial',0,0,2.5,2.5,p.y,-.889)
  area.roof(shelter,0,0,3.04,3.04,4,3.384)
  for(const i of [-1,1])for(const j of [-1,1]){
    area.block(shelter,i*1.056,j*1.056,.432,.432,3.6)
  }
  const rock=h.add('cleft',10.625,-4,17,6,p.y,PI*.5)
  area.block(rock,-4.5,0,7.81,3.41,6.62,-8)
  area.block(rock,4.5,0,7.81,3.41,6.74,-8)
  for(const [u,v] of [[-8.54,3.36],[3.76,8.52],[-1.11,-8.22]]){
    const [x,z]=area.point(p,u,v)
    area.trees.push({x,z,y:area.data.grade(x,z),kind:'pine',h:12.17})
  }
}

export class Ridge extends Incline{
  halls=[]
  cuts=[]
  constructor(area){
    super(area)
    this.data=area.data
    this.temple={x:24533,z:-10869,y:768.51,angle:-.153}
    foot(this)
    hillside(this)
    cloister(this)
    beacon(this)
    ropeway(this)
  }
  along(points){
    return points.map(([x,z])=>this.node(x,z,this.data.grade(x,z)+3.18))
  }
  add(kind,u,v,w,d,y=this.origin.y,angle=0){
    const [x,z]=this.area.point(this.origin,u,v)
    return this.area.add(kind,x,z,{u,v,w,d,y,palace:true,angle:angle+this.origin.angle})
  }
  gate(u,v,plaqueId,angle=0){
    const p=this.add('hillGate',u,v,4.71,1.94,undefined,angle)
    p.plaqueId=plaqueId
    for(const i of [-1,1])this.area.block(p,i*1.72,0,.452,.46,3.71,-5.5)
    this.area.roof(p,0,0,4.71,1.94,5.38,3.37)
  }
  wall(u,v,w,angle=0,fence=false){
    const p=this.add('enclosure',u,v,w,.49,undefined,angle)
    p.fence=fence
    this.area.block(p,0,0,w,fence?.18:.44,fence?1.104:2.61)
  }
  plant(u,v,h,kind){
    const [x,z]=this.area.point(this.origin,u,v)
    this.area.trees.push({x,z,y:this.origin.y,h,kind})
  }
  shelter(u,v,r,eave,rise){
    pavilion(this,u,v,r,{eave,rise})
  }
}
