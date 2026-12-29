import {at,frame,front,footprint,rectangle,oval} from './plan.js'
import {deck,local,waterfront} from './waterfront.js'
import {METAL,CELADON,SLATE,LIMESTONE,LOBBY,SOFFIT,WARM} from './finishes.js'

const {max,min,round,atan2,hypot}=Math
const grey=0x8b8a80,trim=0x5c6863,ochre=0xad8656,jade=0x498e74,teal=0x4e8d94
// South and north edges of each cross-section, then their two heights.
// Origin is near the northwest corner. The pier positions follow the
// survey. The interior alleys, slopes and entrance recesses are estimated.
const ridges=[
 [[125,42,128,29,8,11],[155,56,164,48,18,22],[195,59,191,39,27,25],[224,47,220,36,17,21],[271,39,270,26,7,11]],
 [[43,39,48,20,9,13],[85,53,83,32,14,20],[132,74,123,54,25,17],[173,93,189,68,29,22],[224,103,224,79,16,20]],
 [[39,68,42,45,8,9],[89,77,88,58,17,12],[130,95,136,80,23,26],[166,111,177,99,14,18]],
 [[36,100,37,76,7,10],[81,111,86,82,15,21],[117,117,131,100,24,19],[169,141,165,118,22,27],[179,138,175,132,18,19],[201,131,196,121,8,13]],
 [[37,132,36,109,9,7],[82,148,87,121,18,13],[129,161,138,142,24,22],[186,165,187,152,12,21],[252,165,251,151,9,7]],
 [[44,166,42,141,12,8],[88,177,89,157,20,16],[134,184,142,169,25,22],[193,191,192,175,17,23]],
 [[66,218,53,178,9,12],[101,215,100,188,14,20],[137,212,134,193,23,27],[177,216,177,198,13,18],[235,217,234,197,7,10]],
 [[104,271,77,230,8,12],[111,260,97,224,15,20],[124,243,119,222,21,23],[149,232,144,219,9,11]]
]

const span=([x,z],[a,b])=>hypot(x-a,z-b)
const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t)

function facet(site,a,b,c,lo){
  const u=b[0]-a[0],v=b[1]-a[1],r=c[0]-a[0],s=c[1]-a[1]
  const m=b[2]-a[2],n=c[2]-a[2],div=u*s-v*r
  const dx=(m*s-n*v)/div,dz=(u*n-r*m)/div
  const part=site.block([a,b,c].map(q=>q.slice(0,2)),lo,max(a[2],b[2],c[2]))
  part.roofY=(x,z)=>site.y+a[2]+dx*(x-a[0])+dz*(z-a[1])
}

function wall(p,a,b,lo,tint){
  const base=lo===deck?2.65:lo
  const bottom=y=>[p.p(a,y),p.p(b,y)]
  p.face(...bottom(base),p.p(b,b[2]),p.p(a,a[2]),CELADON,tint)
  if(lo===deck)p.face(...bottom(deck),p.p(b,base),p.p(a,base),LIMESTONE,grey)
  if(p.level<0)return
  p.link(a,a[2],b,b[2],.42,trim,METAL,.29)
  p.link(a,a[2]-.34,b,b[2]-.34,.274,0xffd995,WARM,.085)
  if(lo>deck)return
  const face=front(a,b),w=span(a,b),n=round(w/9)
  if(n<2)return
  for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*w
    const y=5.27+(j%3)*.85
    const h=a[2]+(b[2]-a[2])*(j+.5)/n
    if(h<y+2.58)continue
    const size=j%3===1?.88:.53
    p.panel(face,u-size,u+size,p.site.y+y,p.site.y+y+size*2,0,METAL,0x20312d)
    if(p.level>=1){
      p.panel(face,u-size+.175,u+size-.175,p.site.y+y+.18,p.site.y+y+size*2-.18,.026,LOBBY,0x668881)
      p.link(at(face,u-size-.08,.012),y,at(face,u+size+.08,.012),y,.33,trim,METAL,.134)
    }
  }
}

function notice(site,face,u,title){
  const angle=atan2(face.s,face.c)
  const center=at(face,u,3.67)
  const sign=frame(...center,angle)
  const base=rectangle(...center,1.43,.58,angle)
  site.block(base,deck,deck+2.39)
  site.pool(...center,4.6,.32,.67)
  return p=>{
    p.prism(base,deck,deck+.24,METAL,trim)
    p.slab(...center,1.31,.29,deck+.24,deck+2.39,ochre,METAL,angle)
    const edge=d=>frame(...at(sign,0,d),angle)
    p.panel(sign,-.581,.581,site.y+deck+.31,site.y+deck+2.32,.16,METAL,0x173135)
    p.sign(edge(.18),title,deck+1.973,1.106,.31)
    p.sign(edge(.18),'theatre',deck+.46,1.086,.237)
    if(p.level<1)return
    for(let i=0;i<8;i++){
      const a=-.48+i*.12,y=deck+.855
      const t=Math.sin(i*.74)
      p.link(at(sign,a,.19),y,at(sign,a+.089,.19),y+.57+t*.27,.074,
        i%3===0?0xffda88:0x69b3a1,i%3===0?WARM:METAL)
    }
  }
}

function shelter(site,exit,end){
  const seats=[]
  const a=mix(exit[0],exit[1],.5),b=mix(end[0],end[1],.5)
  const lights=[.24,.74]
  for(const t of lights){
    const [x,z]=mix(a,b,t)
    site.pool(x,z,8.17,.66,.39)
  }
  for(const t of [.138,.862]){
    const start=mix(exit[0],exit[1],t),finish=mix(end[0],end[1],t)
    const angle=atan2(finish[1]-start[1],finish[0]-start[0])
    const [x,z]=mix(start,finish,.51)
    const axis=frame(x,z,angle),size=min(5.4,span(start,finish)*.47)
    site.block(rectangle(x,z,size,.76,angle),deck,deck+.512)
    site.pool(x,z,5.27,.02,.86)
    seats.push({x,z,axis,angle,size})
  }
  return p=>{
    if(p.level<0)return
    for(const {x,z,axis,angle,size} of seats){
      p.slab(x,z,size-.12,.69,deck+.31,deck+.43,trim,METAL,angle)
      for(const s of [-1,1]){
        const foot=at(axis,s*size*.37,0)
        p.slab(...foot,.317,.617,deck,deck+.32,grey,LIMESTONE,angle)
      }
      if(p.level===0)continue
      for(let i=-2;i<=2;i++){
        const q=at(axis,0,i*.15)
        p.slab(...q,size,.134,deck+.43,deck+.514,0xad7653,METAL,angle)
      }
    }
    for(const t of [.18,.5,.82]){
      const a=mix(exit[0],exit[1],t),b=mix(end[0],end[1],t)
      for(const h of lights){
        const [x,z]=mix(a,b,h)
        p.prism(oval(x,z,.213),4.512,4.68,METAL,trim)
        p.prism(oval(x,z,.144),4.501,4.515,WARM,0xffe1bc)
      }
    }
  }
}

function portal(site,a,b,title){
  const face=front(a,b),w=span(a,b)
  const angle=atan2(face.s,face.c),width=min(10.43,w*.77)
  const vestibule=rectangle(...at(face,0,.31),width,.91,angle)
  site.block(vestibule,deck,4.68)
  site.pool(...at(face,0,2.6),w*.89,1.24,.36)
  const placard=title?notice(site,face,width*.5+.195,title):null
  return p=>{
    p.face(p.p(a,deck),p.p(b,deck),p.p(b,4.68),p.p(a,4.68),LOBBY,0x919b8e,round(w/1.51))
    if(p.level<0)return
    p.prism(vestibule,deck,4.68,LOBBY,0x677b78,1,1.28)
    const n=round(width/1.46)
    for(let i=0;i<=n;i++){
      const u=width*(i/n-.5)
      const q=at(face,u,.85)
      p.link(q,deck,q,4.47,.14,ochre)
      if(i<n&&p.level>0){
        const door=at(face,u+.21,.936)
        p.link(door,deck+.54,door,deck+1.73,.059,ochre)
      }
    }
    p.link(at(face,-width/2,.88),3.71,at(face,width/2,.88),3.71,.19,ochre)
    if(title){
      placard(p)
      p.link(at(face,-3.3,.939),4.17,at(face,3.3,.939),4.17,.216,trim,METAL,.894)
      p.sign({...face,x:face.x-face.s*1.074,z:face.z+face.c*1.074},title,3.71,5.4,.93)
    }
  }
}

function hall(site,line,index){
  const sections=line.map(([x,z,u,v,m,n])=>[[...local(x,z),m],[...local(u,v),n]])
  const [a,b]=sections
  const [c,d]=sections.slice(-2)
  const [peakSouth,peakNorth]=sections[2]
  site.lake.edges.push([a[0],peakSouth],[peakSouth,d[0]],[d[0],d[1]],[d[1],peakNorth],[peakNorth,a[1]])
  const entry=enter(a,b,.21),exit=enter(d,c,.36)
  function enter(start,next,t){
    return start.map((v,j)=>mix(v,next[j],t))
  }
  const frontDoor=portal(site,entry[1],entry[0],index===3?'theatre':null)
  const shoreDoor=portal(site,exit[0],exit[1],index===4?'concert':index===1?'opera':null)
  const seats=span(exit[0],d[0])>11?shelter(site,exit,d):null
  sections.splice(1,0,entry)
  sections.splice(sections.length-1,0,exit)
  const blocks=[]
  for(let i=1;i<sections.length;i++){
    const [a,d]=sections[i-1],[b,c]=sections[i]
    const lo=i===1||i===sections.length-1?4.68:deck
    facet(site,a,b,c,lo)
    facet(site,a,c,d,lo)
    blocks.push({a,b,c,d,lo})
  }
  const piers=[]
  for(const end of [a,d]){
    for(const t of [.079,.921]){
      const q=mix(end[0],end[1],t).slice(0,2)
      site.block(oval(...q,.38),deck,4.68)
      piers.push(q)
    }
  }
  const tone=index%3===2?teal:jade
  return p=>{
    for(const {a,b,c,d,lo} of blocks){
      const roof=q=>p.p(q,q[2])
      p.face(roof(a),roof(b),roof(c),null,SLATE,0x5a6d69)
      p.face(roof(a),roof(c),roof(d),null,SLATE,0x536663)
      if(p.level>=0)p.link(a,a[2],d,d[2],.28,trim)
      if(p.level===2){
        for(const t of [.25,.5,.75]){
          const u=mix(a,b,t),v=mix(a,c,t),w=mix(d,c,t)
          p.link(u,u[2],v,v[2],.105,trim)
          p.link(v,v[2],w,w[2],.105,trim)
        }
      }
      wall(p,a,b,lo,tone)
      wall(p,c,d,lo,tone)
      if(lo>deck){
        const ring=[a,b,c,d]
        p.cap(ring,lo,0x70573c,true,SOFFIT)
        if(p.level>0)for(let i=1;i<7;i++){
          const t=i/7
          p.link(mix(a,d,t),lo-.078,mix(b,c,t),lo-.078,.178,ochre)
        }
      }
    }
    wall(p,a[1],a[0],4.68,tone)
    wall(p,d[0],d[1],4.68,tone)
    frontDoor(p)
    shoreDoor(p)
    seats?.(p)
    if(p.level<0)return
    for(const q of piers)p.prism(oval(...q,.38),deck,4.68,METAL,trim)
  }
}

export function theatre(site,f){
  const plan=footprint(f)
  site.lake={edges:[],y:site.y}
  const plaza=waterfront(site,plan)
  const volumes=ridges.map((row,i)=>hall(site,row,i))
  site.detail=p=>{
    plaza(p)
    for(const draw of volumes)draw(p)
  }
}
