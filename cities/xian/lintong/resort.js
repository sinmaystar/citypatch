import {gallery,landing,longyin,shelter} from './lakefront.js'
// First vertices of the surveyed building parts replaced below. Several
// connected footprints contain more than one hall and its covered walks.
const first=(x,z)=>x+131072*z
const parcels=new Set([
  first(24307.625,-11584.625),first(24278.375,-11653.625),first(24340,-11625.75),
  first(24368.625,-11610),first(24401.125,-11560.75),first(24291.375,-11397.375),
  first(24311.25,-11477.375),first(24415.75,-11427.25),first(24434.5,-11424.75),
  first(24444.125,-11420.75),first(24413.375,-11411.25),first(24439.875,-11406.125),
  first(24422.75,-11507.5),first(24450.875,-11448.5),first(24334.25,-11451.625),
  first(24325.875,-11400.625),first(24482.25,-11440),first(24339.625,-11375.375),
  first(24358.875,-11384),first(24375.125,-11406),first(24422.75,-11485.125),
  first(24356.875,-11482.75),first(24231.375,-11440.5),first(24260.875,-11489.125),
  first(24246,-11405.125),first(24242,-11492.875),first(24181.125,-11478.5),
  first(24162.125,-11510.75),first(24165.875,-11470.625)
])

export const claimsResort=(x,z)=>parcels.has(first(x,z))

const {PI,sin,cos,ceil}=Math
const ring=[0,1,2,3]

export function sides(p,fn){
  for(const i of ring){
    const w=i%2?p.d:p.w,d=i%2?p.w:p.d
    const gap=p.doors?.includes(i)?p.gap:0
    const bays=i%2?p.ends:p.bays
    fn(i,w,d,gap,bays)
  }
}

export function hall(s,u,v,w,d,eave,options={}){
  const {angle=0,y,...spec}=options
  const {doors,plaqueId,storey}=spec
  const p=s.add('hall',u,v,w,d,y,angle)
  p.terrace=v>111&&u> -16&&u<113
  s.halls.push(p)
  const ridge=eave+(options.rise??d*.23+.73)
  Object.assign(p,{eave,ridge,gap:2.46,bays:2*ceil(w/9)-1,ends:d<6?1:3,hip:!!storey,...spec})
  const {area}=s
  // Floor height here is the finished stone. Closed buildings follow the
  // hill near the rear so that no pavilion floats above the terraces.
  if(!doors){
    area.block(p,0,0,w,d,ridge,-17)
    if(p.terrace)area.block(p,0,-d/2-.34,w+.719,.773,.976,-17)
    return p
  }
  s.cuts.push(p)
  area.deck(p,0,0,w,d,p.y)
  area.roof(p,0,0,w,d,ridge,eave-1.01)
  sides(p,(i,a,b,gap)=>{
    const t={...p,angle:p.angle+i*PI/2}
    const top=eave-.4
    if(!gap)area.block(t,0,b/2-.14,a,.28,top)
    else{
      const span=(a-gap)/2
      for(const j of [-1,1])area.block(t,j*(span+gap)/2,b/2-.14,span,.28,top)
      area.block(t,0,b/2-.14,gap,.28,top,3.13)
    }
  })
  if(p.gallery){
    const z=-d/2
    const porch={u,v:v+z-1.46,w,d:2.92}
    s.cuts.push(porch)
    area.deck(p,0,z-1.46,w,2.92,p.y)
    for(const j of [-1,1]){
      area.block(p,j*(w/2-.25),z-1.19,.37,.37,eave-.5)
      area.block(p,j*3.21,2.08,1.47,2.74,.94)
    }
    area.block(p,0,2.364,4.72,.81,3.116)
  }
  if(plaqueId==='longyin')area.block(p,0,.29,6.61,.59,2.55)
  if(plaqueId==='five')for(const j of [-1,1]){
    area.block(p,j*7.38,1.27,7.48,3.6,1.12)
    area.block(p,j*8.16,-2.47,5.9,1.15,1.1)
  }
  return p
}

function bath(s,name,u,v,w,d,a,b,doors,angle=0){
  const p=hall(s,u,v,w,d,4.57,{doors,angle,bays:5,plaqueId:name,bath:true,hip:true,rise:3.05})
  const cut=s.add('spring',u,v,a,b,p.y)
  cut.name=name
  // The conservation rail is only waist-high. Its footprint prevents a
  // character falling into the ruins and leaves the camera free to tilt.
  s.area.rail(cut,0,0,a+.47,b+.47,0)
  p.excavation=cut
}

export function pavilion(s,u,v,r,options={}){
  const p=s.add('pavilion',u,v,r*2,r*2,options.y)
  Object.assign(p,{r,sides:6,eave:r*1.37,rise:r*.93,...options})
  s.halls.push(p)
  const {area}=s
  area.roof(p,0,0,1.87*r,1.87*r,p.eave+p.rise,p.eave-.56)
  const n=p.sides
  for(let i=0;i<n;i++){
    const t=(i+.5)*2*PI/n
    const x=r*sin(t),z=r*cos(t)
    area.block(p,x,z,.286,.286,p.eave)
    if(i%3!==2){
      const edge={...p,angle:p.angle-(i+1)*2*PI/n}
      area.block(edge,0,r*cos(PI/n),r*2*sin(PI/n),.27,.81)
    }
  }
  return p
}

function gateways(s){
  // North approach and screen, followed by Chenxiang Hall and its wings.
  const gateway=s.data.grade(...s.point(-52,-96))+.48
  hall(s,-69,-99,16,16,5.11,{y:gateway,hip:true})
  hall(s,-52,-93,17.6,13,6.16,{y:gateway+.38,storey:true,bays:5,rise:5.04})
  hall(s,-30,-99,20,5.14,3.96,{y:gateway})
  const screen=s.add('screen',-3.1,-95.35,19.83,1.34,gateway)
  s.area.block(screen,0,0,19.83,1.34,5.69,-3)
  hall(s,22.58,-88.3,7.9,6.7,4.36,{y:gateway,hip:true})
  hall(s,-50.63,-54.65,9.7,8.7,4.1,{y:459.29})
  hall(s,-40.79,-54.43,9.52,4.74,3.93,{y:459.19})
  hall(s,-30.89,-53.78,9.98,10.23,4.88,{y:459.34,plaqueId:'chenxiang',hip:true})
  hall(s,81.24,-66.24,37.88,17.8,7.18,{y:458.54,hip:true,bays:9,storey:true,rise:6.4})
  for(const i of [-1,1])hall(s,81.24+18.43*i,-48.51,14.71,7.42,4.27,{y:458.83,angle:PI/2})
}

function western(s){
  // Longyin Pavilion faces the water stage. The two small hexagonal
  // shelters stand below its terrace, framing the view across the lake.
  const {centre,spacing,pavilions,h}=landing
  for(const i of [-1,1]){
    const y=s.height(centre,32)+h
    pavilion(s,centre+spacing*i,pavilions,shelter.r,{y,double:true,...shelter})
  }
  hall(s,longyin.u,longyin.v,longyin.w,longyin.d,longyin.eave,
    {doors:[2],gap:2.51,bays:5,storey:true,rise:longyin.rise,plaqueId:'longyin'})
  // The additional west terrace is inferred from the view across the
  // lake. Keep the surveyed walking path to its east open.
  const {u,v,w,d,eave,rise}=gallery
  hall(s,u,v,w,d,eave,{y:s.height(-32,21)+.151,doors:[2],gap:2.378,bays:3,hip:true,rise,gallery:true})
  hall(s,43.93,28.85,22.51,17.43,6.53,{bays:7,storey:true,hip:true,rise:6.94,plaqueId:'yuwang',y:461.15})
  hall(s,116.22,-.55,46.4,10.21,6.77,{bays:11,hip:true})
  hall(s,97.87,23.44,5.4,5.27,3.92,{y:463.16})
  hall(s,141.38,53.44,18.9,5.47,4.82)
  hall(s,164.47,34,36.84,15.1,6.45,{y:466.77,hip:true,bays:9})
  hall(s,167.27,51.9,26.78,8.4,4.57,{y:468.04,hip:true})
}

function hotSprings(s){
  // Tang royal baths. Haitang and Lianhua are independently pinned by
  // the place survey. The other two share the long southern roof.
  bath(s,'haitang',75.5,57.29,15.22,11.91,9.31,6.7,[0,1])
  bath(s,'lotus',94.49,70.18,16.23,12.21,10.86,7.98,[1,2])
  bath(s,'kitchen',43.05,99.29,12.13,10.27,6.83,5.72,[2])
  bath(s,'stars',59.28,102.51,15.57,13.58,9.86,8.3,[2,3])
  hall(s,80.62,104.34,21.41,12.65,5.22,{bays:5,hip:true})
  hall(s,24.52,74.38,15.81,6.83,4.25,{y:467.19,hip:true})
  const p=s.add('statue',49,81.41,3.34,3.048)
  s.area.block(p,0,0,p.w,p.d,1.21)
  s.area.block(p,0,0,.96,.87,3.52)
  const screen=s.add('poolWall',40.22,85.93,50.13,.28)
  screen.gaps=[[18.92,26.07],[28.93,37.07],[40.93,47.07],[54.93,64.07]]
}

function hill(s){
  hall(s,-4.42,131.94,19.78,12.08,5.12,{y:484.96,hip:true})
  hall(s,27.83,121.52,14.82,12.03,5.08,{y:479.06,hip:true})
  hall(s,46.41,120.73,18.63,7.31,4.38,{y:479.13})
  hall(s,44.98,145.09,15.98,11.71,5.26,{y:491.39,storey:true})
  hall(s,77.31,130.61,40.84,11.62,5.16,{y:485.23,bays:9})
  hall(s,99.91,134.31,12.08,8.41,4.62,{y:486.22})
}

// The survey contains two U-shaped compounds west of the lake. Break
// each into wings, keeping their courtyards and the ravine between them.
function westSlope(s){
  const wing=(u,v,w,d,h,hip=false)=>hall(s,u,v,w,d,h,{hip,y:s.data.grade(...s.point(u,v))+d*.119})
  wing(-51.98,101.46,11.48,6.08,4.36)
  wing(-52.07,111.02,22.87,6.39,4.31)
  wing(-52.35,133.44,17.61,14.83,5.13,true)
  wing(-67.68,121.97,10.29,14.26,3.89)
  wing(-37.5,120.38,9.67,12.18,3.89)
  wing(-60.54,52.3,5.34,5.33,4.21,true)
  wing(-73.71,49.66,15.57,10.25,4.89,true)
  wing(-73.06,81.12,18.82,8.68,5.06,true)
  wing(-73.47,102.75,19.74,11.43,5.24,true)
  wing(-60.71,92.85,6.09,10.48,3.93)
  wing(-109.57,70.1,38.24,15.32,5.03,true)
  wing(-109.82,103.56,24.02,9.59,5.16,true)
  for(const j of [-1,1])wing(-109.24+j*16.87,92.01,8.02,26.75,4.11)
  wing(-153.29,49.4,19.23,9.54,4.62,true)
  wing(-144.96,68.01,15.64,18.83,4.15)
  wing(-160.51,92.81,26.39,12.56,4.84,true)
}

function huanyuan(s){
  hall(s,115.3,108.82,25.86,8.66,4.2,{plaqueId:'five',doors:[2],bays:5,hip:false})
  hall(s,134.85,102.57,10.73,3.84,3.52)
  hall(s,104.17,91.8,5.52,10.82,4.08,{y:469.67,plaqueId:'yangfei'})
  hall(s,115.33,80.88,8.31,6.17,4.12,{plaqueId:'hehua',hip:true})
  hall(s,134.51,80.98,8.27,8.76,4.45,{plaqueId:'bailian',hip:true})
  pavilion(s,144.16,81.08,2.21,{eave:3.47,rise:2.76})
  pavilion(s,148.24,108.64,2.61,{eave:3.78,rise:3.29})
  s.walk(102.72,100.13,139,100.13,469.54,2.3)
}

export function buildings(s){
  gateways(s)
  western(s)
  hotSprings(s)
  hill(s)
  westSlope(s)
  huanyuan(s)
}
