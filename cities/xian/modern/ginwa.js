import {roofPlant} from './business.js'
import {at,frame,front,footprint,oval,rectangle} from './plan.js'
import {BEACON,COOL,GRANITE,LANTERN,LIMESTONE,LOBBY,METAL,PORCELAIN,PRISM,SMOKED,SOFFIT,WARM} from './finishes.js'

const {PI,cos,sin,hypot,max,min}=Math
const stone=0xbab4a6,granite=0x655f5a,glass=0x3b4852,brass=0xab8357,light=0xffbd62
const ledge=16.95
// Both roof outlines are visible from the parapet. Their storey pitches,
// entrance floors and roof heights differ. See ginwa.md for the photo fit.
const drum={x:-402.71,z:1017.5,r:16.18,eave:70.56}
const east=-335.95,west=-373.06,middle=(east+west)/2
const axis=1060.3,span=east-west,radius=5.97,spring=57.14
const rim=(r,n)=>oval(drum.x,drum.z,r,n,r,0)
const radial=(r,t)=>[drum.x+r*cos(t),drum.z+r*sin(t)]
const silver=0xa2a29e

// Walkable roof of the shallow dome. Bound each change in slope separately
// so the aerials don't make the whole building a hundred metres high.
const dome=[[10.16,75.44],[10.16,76.68],[9.09,78.19],[6.91,80.36],[3.87,81.96],[1.39,82.56]]
function crown(site){
  site.block(rim(17.69,48),74.92,75.44)
  for(let i=1;i<dome.length;i++){
    const [r,y]=dome[i-1],[s,h]=dome[i]
    const roof=site.block(rim(r,48),y,h)
    if(s<r)roof.roofY=(x,z)=>site.y+y+(h-y)*min(1,max(0,(r-hypot(x-drum.x,z-drum.z))/(r-s)))
  }
  const masts=[[drum.x+.72,drum.z+1.28,99.68],[drum.x-.72,drum.z-1.28,98.29]]
  for(const [x,z,h] of masts){
    site.block(oval(x,z,.33),81.7,85.32)
    site.block(oval(x,z,.134),85.32,h)
  }
  return p=>{
    const n=p.level<0?24:48
    const ring=r=>rim(r,n)
    const flare=(a,y,b,h,color,kind=METAL)=>p.skin(ring(a),y,ring(b),h,kind,color)
    flare(15.63,70.53,16.13,71.03,brass)
    flare(16.13,71.03,16.27,71.67,0xedb867,WARM)
    flare(16.27,71.67,16.64,73.61,0xb78b56,COOL)
    flare(16.64,73.61,16.81,74.64,0xeac77e,WARM)
    flare(16.81,74.64,17.69,74.92,light,WARM)
    flare(17.69,74.92,17.69,75.44,0xd9b577)
    p.cap(ring(17.69),75.44,0x726752)
    for(let i=1;i<dome.length;i++){
      const [r,y]=dome[i-1],[s,h]=dome[i]
      flare(r,y,s,h,i<2?0xe0ab5b:0x4b555f,i<2?WARM:METAL)
    }
    p.cap(ring(1.39),82.56,granite)
    for(const [x,z,h] of masts){
      p.prism(oval(x,z,.33),81.67,85.32,METAL,granite)
      p.slab(x,z,.249,.249,85.32,h,0x505253)
      p.slab(x,z,.203,.203,h-.27,h+.017,0xd0312c,BEACON)
    }
    for(let i=0;i<32;i++){
      const t=i*PI/16
      p.link(radial(16.16,t),70.99,radial(16.98,t),74.89,.203,0xffe2ac,WARM)
      if(p.level>=0)p.link(radial(10.21,t),76.69,radial(3.9,t),82,.081,0x676e76)
    }
  }
}

// A continuous UV grid around the curved wall keeps the blinds and light
// pattern independent of the tessellation used at each viewing distance.
function circularHotel(p){
  const {x,z,r,eave}=drum,n=p.level>0?48:24,pitch=(eave-ledge)/15
  function vertex(i,y,u,v){
    const t=-i*2*PI/n,c=cos(t),s=sin(t)
    p.vertex(x+c*r,p.site.y+y,z+s*r,c,0,s,LANTERN,glass,u,v+.56)
  }
  for(let i=0;i<n;i++){
    const first=p.pos.length/3
    vertex(i,ledge,i*72/n,0)
    vertex(i+1,ledge,(i+1)*72/n,0)
    vertex(i+1,eave,(i+1)*72/n,15)
    vertex(i,eave,i*72/n,15)
    p.index(first)
  }
  const outer=rim(r+.114,n),inside=rim(r-.018,n)
  // The strip facing the wall falls off along the curve and towards
  // the podium. Sample the light at each radial, including coarser LODs.
  function band(j,y,i){
    const [x,z]=outer[j%n],angle=j*2*PI/n
    const t=min(1,max(0,(angle-.61)*1.49))*(.78+.22*i/14)
    const colour=0x65595c+(Math.round(89*t)<<16)+(Math.round(78*t)<<8)+Math.round(58*t)
    p.vertex(x,p.site.y+y,z,cos(angle),0,-sin(angle),COOL,colour,0,0)
  }
  for(let i=0;i<15;i++){
    const low=ledge+i*pitch,high=low+pitch*.466
    // The brightest stone faces the northwest.
    for(let j=0;j<n;j++){
      const a=outer[j],b=outer[(j+1)%n],angle=(j+.5)*2*PI/n
      if(angle>.63&&angle<1.73){
        const k=p.pos.length/3
        band(j,low,i)
        band(j+1,low,i)
        band(j+1,high,i)
        band(j,high,i)
        p.index(k)
      }else p.face(p.p(a,low),p.p(b,low),p.p(b,high),p.p(a,high),PORCELAIN,0x968b80)
    }
    if(p.level>=0){
      p.skin(outer,high,inside,high+.037,METAL,0x625d58)
      p.skin(inside,low-.123,outer,low,METAL,granite)
    }
  }
  p.cap(rim(r,n),eave,0x5a5e5f)
  const t=.064,[a,b]=radial(r-.2,t),q=frame(a,b,t-PI/2)
  p.slab(a,b,4.88,.89,ledge,eave+1.97,0x55514c,METAL,t-PI/2)
  for(const side of [-1,1]){
    const [u,v]=at(q,side*2.91,.61)
    p.slab(u,v,1.57,.51,ledge,eave-.15,0x898477,METAL,t-PI/2)
    for(let i=1;i<=15;i++){
      const y=ledge+i*pitch-.85
      p.slab(u,v,1.66,.678,y,y+.237,light,WARM,t-PI/2)
    }
  }
  const face=frame(...radial(r+.109,-.492),-PI/2-.492)
  p.sign(face,'ginwa',eave-2.27,7.67,1.37,0xf0ebff)
}

function barrel(site){
  // Keep the transverse profile for both the curved skin and ground().
  const section=i=>[axis+radius*sin(PI*(i/20-.5)),spring+radius*cos(PI*(i/20-.5))]
  for(let i=0;i<20;i++){
    const [a,y]=section(i),[b,h]=section(i+1)
    const roof=site.block(rectangle(middle,(a+b)*.5,span,b-a),spring-.03,max(y,h))
    roof.roofY=(_,z)=>site.y+y+(z-a)*(h-y)/(b-a)
  }
  return p=>{
    const point=(x,i,extra=0)=>{
      const [z,h]=section(i)
      return [x,p.site.y+h+extra,z]
    }
    for(let i=0;i<20;i++){
      const n=i+1
      const shade=min(i,19-i)
      const tint=[0xffdf9a,0xfedfa6,0xeab46a,0xc98c48,0xa07648][shade]
      p.face(point(east,i),point(west,i),point(west,n),point(east,n),tint?WARM:METAL,tint||0x737982)
      for(const x of [west,east]){
        p.face([x,p.site.y+spring,axis],point(x,i),point(x,n),null,LIMESTONE,stone,1,1,x===west)
        if(p.level<0)continue
        const dir=x===east?-1:1
        for(const step of [.13,1.32,2.56,3.76,5.04]){
          const u=x+dir*step
          p.beam(point(u,i,.088),point(u,n,.088),.236,granite,METAL,.247)
        }
      }
    }
    p.sign(frame(east+.102,axis,-PI/2),'ginwa',spring+1.17,6.45,1.83,0x726450)
  }
}

// Ceiling fixtures in the shared window shader sit above a low sill.
// These spandrels mask the top of the room so the luminaire must be
// offset with the course, leaving light visible through the blinds.
function glazing(p,ring,lo,hi,count){
  for(let j=0;j<ring.length;j++){
    const a=ring[j],b=ring[(j+1)%ring.length]
    const w=hypot(b[0]-a[0],b[1]-a[1]),f=front(a,b,0)
    p.panel(f,-w/2,w/2,p.site.y+lo,p.site.y+hi,0,SMOKED,glass,max(1,Math.round(w/1.37)),count+.56,0,.56)
  }
}

function rooms(p){
  const y=56.04,d=11.94,pitch=(y-ledge)/13
  const wall=rectangle(middle,axis,span,d),outer=rectangle(middle,axis,span+.287,d+.287)
  glazing(p,wall,ledge,y,13)
  p.skin(outer,y,outer,spring,LIMESTONE,stone)
  for(let i=0;i<13;i++){
    const lo=ledge+i*pitch,hi=lo+pitch*.482
    p.skin(outer,lo,outer,hi,LIMESTONE,stone)
    const wash=0xa58d7e+0x030303*i
    p.panel(frame((west+middle)/2,axis-d/2,PI),-span/4+2.46,span/4,p.site.y+lo,p.site.y+hi,.168,COOL,wash)
    if(p.level>=0){
      p.skin(outer,hi,wall,hi+.075,METAL,granite)
      p.skin(wall,lo-.104,outer,lo,METAL,granite)
    }
  }
  // The lift slot on the east gable aligns with the ridge. The hotel
  // name is on the first bay of the north side facing the city wall.
  p.slab(east+.13,axis,.345,d-.678,ledge,spring,stone,LIMESTONE)
  p.slab(east+.333,axis,.16,2.13,ledge,spring-.397,glass,PRISM)
  for(const z of [axis-4.41,axis+4.41])glazing(p,rectangle(east+.42,z,.339,1.18),ledge,y,13)
  const north=axis-d*.5,x=east-3.16
  p.slab(middle,north-.254,.884,.787,ledge,y,granite)
  p.slab(x,north-.282,4.07,.771,ledge,spring,0x7a7165)
  for(let i=0;i<13;i++){
    const y0=y-(i+.094)*pitch
    p.slab(x,north-.71,4.1,.407,y0-.205,y0,light,WARM)
    if(i>0&&i<=9)p.sign(frame(x,north-.899,PI),'ginwa'+i,y0-2.889,2.928,2.958,0xfff8e9)
  }
}

function base(p,outline){
  p.skin(outline,-1.26,outline,5.09,LOBBY,glass,1,1.64)
  p.skin(outline,5.09,outline,6.36,GRANITE,granite)
  p.skin(outline,6.36,outline,14.91,SMOKED,glass,2,1.51)
  p.skin(outline,14.91,outline,ledge,LIMESTONE,stone)
  p.cap(outline,ledge,0x706b65,false,PORCELAIN)
  p.trim(outline,ledge+.051,.2,silver,METAL,.141)
  if(p.level<0)return
  p.trim(outline,5.96,.144,brass)
  p.trim(outline,15.11,.113,silver)
  for(let i=0,j=outline.length-1;i<outline.length;j=i++){
    const a=outline[j],b=outline[i],w=hypot(a[0]-b[0],a[1]-b[1])
    if(w<3.3)continue
    const n=Math.ceil(w/4.21),f=front(a,b,.083)
    for(let k=0;k<=n;k++){
      const [x,z]=at(f,w*(k/n-.5),0)
      p.slab(x,z,.38,.36,-.9,5.16,silver,METAL,Math.atan2(f.s,f.c))
    }
  }
}

function doors(site,x,z,width,reach){
  const y=site.data.land(x,z-1)-site.y+.112
  const front=z-reach
  const cover=rectangle(x,z-reach*.5,width,reach+.04)
  site.block(cover,4.46,5.49)
  site.block(rectangle(x,z-.364,7.14,.786),-.74,4.48)
  site.pool(x,front,width*.72,.74,.5)
  return p=>{
    p.prism(cover,4.46,5.49,METAL,0x574f48)
    const fascia=frame(x,front-.068,PI)
    p.sign(fascia,'ginwa',4.51,width*.773,.91)
    if(p.level<0)return
    p.trim(cover,5.49,.144,brass)
    p.trim(cover,4.518,.083,light,WARM)
    p.cap(cover,4.429,silver,true,SOFFIT)
    p.slab(x,z-.442,7.14,.607,-.68,4.456,glass,PRISM)
    for(const sign of [-1,1]){
      p.slab(x+sign*3.68,z-.361,.394,.86,-.62,4.496,silver)
      p.slab(x+sign*2.826,z-.867,.076,.059,y,3.02,brass)
    }
    for(const h of [y+.106,2.83,4.31])p.slab(x,z-.821,7.43,.108,h,h+.131,brass)
    for(let i=-3;i<=3;i++)p.slab(x+i*.938,z-.815,.062,.084,y,4.415,silver)
    for(const i of [-1,1]){
      const point=[x+i*.174,z-.942]
      p.link(point,y+.837,point,y+1.463,.048,brass)
      for(const h of [.837,1.463])p.link(point,y+h,[point[0],z-.785],y+h,.043,brass)
    }
    const n=Math.floor(width/1.61)
    for(let i=0;i<n;i++){
      const u=x+((i+.5)/n-.5)*width
      p.slab(u,front+.424,.263,.271,4.379,4.47,light,WARM)
    }
  }
}

export function ginwa(site,f){
  f.h=82.56
  const outline=footprint(f)
  site.block(outline,-1.26,ledge)
  site.block(rim(drum.r,48),ledge,drum.eave)
  site.block(rim(16.81,48),drum.eave,74.92)
  site.block(rectangle(middle,axis,span,2*radius),ledge,spring)
  const cupola=crown(site),vault=barrel(site)
  const road=doors(site,-411.11,976.539,12.68,1.88)
  const court=doors(site,-366.86,1033.91,14.46,2.93)
  const plant=[roofPlant(site,-397,1049,ledge,6),roofPlant(site,-393,1058,ledge,3),roofPlant(site,-413,986,ledge,3)]
  site.detail=p=>{
    base(p,outline)
    road(p)
    court(p)
    for(const draw of plant)draw(p)
    circularHotel(p)
    cupola(p)
    rooms(p)
    vault(p)
  }
}
