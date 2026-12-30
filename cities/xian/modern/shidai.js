import {closest,contains} from '../../../src/engine/survey/data.js'
import {random,tau} from '../../../src/engine/sampling.js'
import {at,frame,oval,rectangle} from './plan.js'
import {GRAVEL,METAL,PAVING,WARM} from './finishes.js'

const {abs,cos,sin,hypot,PI}=Math
const garden=frame(-7234,10266,-.647)
const position=(u,v)=>at(garden,u,v)
const height=(s,x,z)=>s.data.land(x,z)+.096
const point=(a,t)=>position(89*t*cos(a),60*t*sin(a))
const poles=Array.from({length:12},(_,i)=>point((i+.32)*tau/12,.356))

function meadow(site){
  const {data}=site
  const pts=Array.from({length:72},(_,j)=>point(tau*j/72,1)).flat()
  const deck={pts,left:garden.x-91,right:garden.x+91,top:garden.z-91,bottom:garden.z+91,
    roofY:(x,z)=>height(site,x,z)}
  site.yards.push({...garden,w:179,d:121,deck})
  const rails=data.ways.filter(f=>f.left< -7103&&f.right> -7347&&f.top<10377&&f.bottom>10154)
  // Keep crowns out of the path of trains over the north lawn.
  function clear(x,z,r){
    return contains(deck,x,z)&&!data.inside(x,z)&&!rails.some(f=>closest(f,x,z,(f.h*.5+r)**2))
  }
  function plant(u,v,h,kind,width,tint){
    const [x,z]=position(u,v)
    // Shrubs spread further than the trees for a given height.
    const radius=h*width*(kind==='shrub'?.82:.5)
    if(!clear(x,z,radius))return
    // Retain this undergrowth in the distant tree pass over the bend.
    const origin=kind==='shrub'?'brush':'designed'
    site.trees.push({x,z,y:height(site,x,z)-.071,h,kind,width,tint,origin})
  }
  plant(-51,-13,20,'plane',.84,[.34,.32,.295])
  plant(44,42,19.3,'pine',.76,[.68,.68,.61])
  plant(44,7,20.6,'pine',.78,[.68,.68,.61])
  // The approach looks through two layers of low planting on the
  // western verge. Leave the gap between them open across the path.
  for(const [u,v,h,kind,width] of [
    [-41,-51,7.16,'pine',1.13],[-43,-47,7.94,'scholar',1.03],
    [-44,-43,6.51,'oak',.97],[-52,-41,6.28,'pine',1.14],
    [-68,-29,6.57,'oak',1.16],[-69,-25,5.69,'pine',1.23],[-68,-21,5.85,'scholar',1.18]
  ]){
    plant(u,v,h,kind,width,[.68,.63,.57])
    plant(u-1.46,v+1.33,3.11,'shrub',1.28,[.47,.44,.42])
    plant(u+1.47,v-.27,2.54,'shrub',1.39,[.56,.52,.43])
  }
  const rnd=random(246285613)
  for(let i=-11;i<=11;i++)for(let j=-7;j<=7;j++){
    const u=(i+rnd()*.68-.34)*7.94,v=(j+rnd()*.79-.395)*7.74
    const r=hypot(u/89,v/60)
    if(r>.973||r<.467||abs(r-.73)<.06||abs(u)<4||abs(v)<4)continue
    const [x,z]=position(u,v)
    if(!clear(x,z,6.2))continue
    const y=height(site,x,z)-.071
    const k=rnd(),kind=k<.28?'pine':k<.55?'scholar':k<.77?'plane':'ginkgo'
    const opening=u<0&&v<0&&v> -37
    const h=opening?7.34+3.51*rnd():kind==='pine'?13.68+5.94*rnd():10.1+6.91*rnd()
    site.trees.push({x,z,y,h,kind})
    if(rnd()<.48)site.trees.push({x:x+1.41,z:z-.72,y,h:1.11+1.21*rnd(),kind:'shrub'})
  }
}

function soil(p){
  const n=p.level>0?68:48
  function vertex(a,t,kind,tint){
    const [x,z]=point(a,t)
    p.pavingVertex(x,height(p.site,x,z),z,kind,tint)
  }
  function strip(a,b,lo,hi,kind,tint,outerA=a,outerB=b){
    const k=p.pos.length/3
    vertex(a,lo,kind,tint)
    vertex(b,lo,kind,tint)
    vertex(outerA,hi,kind,tint)
    vertex(outerB,hi,kind,tint)
    p.indices.push(k,k+1,k+3,k,k+3,k+2)
  }
  const rings=[0,.146,.308,.321,.367,.386,.466,.583,.701,.756,.869,1]
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1],b=rings[j]
    for(let i=0;i<n;i++){
      const start=tau*i/n,end=tau*(i+1)/n
      if(b<=.386||a===.701){
        strip(start,end,a,b,PAVING,j===3||j===5?0x89847b:0xc1b8a6)
        continue
      }
      const before=i%(n/4)===0,after=(i+1)%(n/4)===0
      const da=before?1.61/(i%(n/2)?89:60):0
      const db=after?1.61/((i+1)%(n/2)?89:60):0
      if(before)strip(start,start+da/a,a,b,PAVING,0xb4aa98,start,start+da/b)
      if(after)strip(end-db/a,end,a,b,PAVING,0xb4aa98,end-db/b,end)
      strip(start+da/a,end-db/a,a,b,GRAVEL,0x727e47,start+da/b,end-db/b)
    }
  }
}

// A circular open frame supports the white masts above the square.
// The photo gives their skyline. The plan and ties below are inferred.
function truss(p){
  const ivory=0xe8e7de,steel=0xa09e96
  for(let i=0;i<poles.length;i++){
    const a=poles[i],b=poles[(i+1)%poles.length]
    const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
    const foot=height(p.site,...a)-p.site.y
    p.link(a,foot,a,11.4,.338,ivory)
    p.link(a,11.29,a,21.62,.241,ivory)
    p.link(a,21.54,a,27.21,.139,ivory)
    p.link(a,11.3,b,11.3,.253,ivory)
    p.link(a,12.96,b,12.96,.148,ivory)
    p.link(a,11.3,mid,12.96,.105,ivory)
    p.link(b,11.3,mid,12.96,.105,ivory)
    p.link(a,15.24,b,11.3,.067,ivory)
    p.link(b,15.24,a,11.3,.067,ivory)
    p.link(a,12,b,12,.064,ivory)
    for(const k of [-1,1]){
      const l=[a[0]+k*.836,a[1]]
      p.link(a,13.68,l,13.68,.152,ivory)
      p.prism(oval(...l,.185),13.64,13.98,METAL,steel)
    }
    if(p.level<0)continue
    p.link(a,11.15,b,11.15,.083,0xffda94,WARM)
    p.prism(oval(...a,.398),foot-.11,foot+.46,METAL,0x74716a)
    for(const y of [11.1,13.18,15.24,21.52])p.prism(oval(...a,.21),y,y+.19,METAL,steel)
  }
}

export function shidai(site){
  meadow(site)
  for(const point of poles){
    site.block(oval(...point,.37),-1.2,27.21)
    site.pool(...point,6.37,.32,.28)
  }
  const seats=[]
  for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4
    const [x,z]=point(a,.424),angle=Math.atan2(60*cos(a),-89*sin(a))-.647
    const y=height(site,x,z)-site.y
    site.block(rectangle(x,z,3.14,.653,angle),y-.13,y+.93)
    seats.push({...frame(x,z,angle),y,angle})
    site.post(...point(a,.666),4.4)
  }
  site.detail=p=>{
    soil(p)
    truss(p)
    if(p.level<0)return
    for(const s of seats){
      const {x,z,y,angle}=s
      for(let i=-1;i<=1;i++)p.slab(...at(s,0,i*.192),3.14,.176,y+.403,y+.465,0x995e35,METAL,angle)
      p.slab(...at(s,0,.243),3.14,.094,y+.57,y+.91,0x945936,METAL,angle)
      for(const u of [-1.22,1.22]){
        p.slab(...at(s,u,0),.18,.54,y-.193,y+.412,0x454e50,METAL,angle)
        p.slab(...at(s,u,.26),.128,.111,y+.41,y+.83,0x454e50,METAL,angle)
      }
    }
  }
}
