import {at,front,footprint,frame,roundCorners,rectangle} from './plan.js'
import {SMOKED,LIMESTONE,LOBBY,LOUVRE,METAL,WARM} from './finishes.js'

const {atan2,hypot,round}=Math
const ash=0xc8bfb1,ivory=0xddd4c4,sill=0x8b847c,steel=0x56646d
const crown=54.24,lintel=5.51,levels=12,step=(crown-lintel)/levels

// OSM way 1015411628 fixes the outer walls. The view east from the
// platform resolves a curved glass bay on the corner nearest the train.
function wall(p,a,b,hotel,advert){
  const width=hypot(a[0]-b[0],a[1]-b[1])
  const side=front(a,b,0),angle=atan2(side.s,side.c)
  const n=round(width/5.41),bay=width/n
  const x=i=>(i/n-.5)*width
  function panel(u,v,w,d,lo,hi,colour,kind=METAL){
    p.slab(...at(side,u,v),w,d,lo,hi,colour,kind,angle)
  }
  for(let i=0;i<=n;i++){
    const major=i%3===0||i===n
    const w=major?1.02:.57
    const depth=major?.59:.335
    panel(x(i),depth*.44,w,depth,.12,crown+.52,major?ivory:ash,LIMESTONE)
    if(i===n||p.level<1)continue
    panel(x(i),depth+.007,w*.65,.064,.21,.79,sill)
    for(const u of [-.5,.5]){
      panel(x(i+.5)+u,.107,.062,.17,.31,lintel-.55,steel)
    }
    panel(x(i+.5),.176,bay-.66,.36,4.14,4.64,steel)
    panel(x(i+.5),.374,bay-1.11,.05,4.21,4.38,0xf3e0bc,WARM)
  }
  for(let j=0;j<=levels;j+=2){
    const h=lintel+j*step
    panel(0,.125,width,.274,h-.47,h+.18,j===0?sill:ash,LIMESTONE)
    if(p.level>0){
      panel(0,.262,width,.097,h+.176,h+.239,ivory)
      panel(0,.249,width,.073,h-.516,h-.455,steel)
    }
  }
  if(advert){
    const u=x(.65)
    panel(u,.295,3.66,.796,lintel-.07,crown+.48,ash,LIMESTONE)
    panel(u,.697,3.12,.118,lintel+.56,crown-.633,0xb1a79c,LIMESTONE)
    const letters=['fitness1','fitness2','fitness3','fitness4']
    for(let k=0;k<letters.length;k++){
      p.sign(frame(...at(side,u,.786),angle),letters[k],crown-5.52-k*3.51,2.11,2.286)
    }
  }
  if(hotel){
    const u=x(n-1.32)
    panel(u,.29,7.83,.61,crown-5.79,crown-.55,0x324455)
    p.sign(frame(...at(side,u,.652),angle),'hanting',crown-5.05,6.21,3.85,0xffffff)
    const centre=x(n-2.5)
    panel(centre,1.76,12.94,3.59,4.732,5.18,steel)
    panel(centre,3.563,12.93,.156,4.748,4.936,0xf4dfbe,WARM)
    p.sign(frame(...at(side,centre,3.701),angle),'chongli',5.1,9.36,1.376)
  }
}

function lantern(p,corner){
  const base=lintel-.08
  for(let i=1;i<corner.length;i++){
    const a=corner[i-1],b=corner[i]
    p.face(p.p(a,base),p.p(b,base),p.p(b,crown-.55),p.p(a,crown-.55),SMOKED,0x829ba2,1,19)
  }
  for(let i=0;i<corner.length;i+=2){
    const q=corner[i]
    p.link(q,base,q,crown-.45,.123,steel,METAL,.146)
  }
  if(p.level<0)return
  for(let i=1;i<=19;i++){
    const h=base+(crown-.55-base)*i/19
    for(let j=1;j<corner.length;j++){
      p.link(corner[j-1],h,corner[j],h,.094,0x36434d,METAL,.098)
    }
  }
}

function forecourt(site,ring){
  const edge=front(ring[3],ring[0],0),flank=front(ring[0],ring[1],0)
  for(const f of [edge,flank]){
    const front=f===edge,angle=atan2(f.s,f.c)
    const depth=front?20.38:22.14
    site.yard(...at(f,0,depth*.5+.11),front?77.52:38.96,depth,angle,undefined,0xada89f)
    const stops=front?[-32,-21,-8,3,31]:[-12,1,14]
    for(const u of stops){
      site.hedge(...at(f,u,depth-3.17),6.32,1.96,angle,front?'scholar':'plane')
      site.post(...at(f,u+3.88,depth-3.14),3.65)
    }
  }
  for(const u of [5.7,26.6]){
    site.hedge(...at(edge,u,5.61),3.46,1.58,atan2(edge.s,edge.c),null)
  }
  site.pool(...at(edge,15.7,2.91),10.85,.87,.23)
}

export function chongli(site,f){
  const ring=footprint(f)
  const wrap=roundCorners(ring,[10.8,.71,.71,.71],10)
  const corner=wrap.slice(0,11)
  const shape=[...corner,...ring.slice(1)]
  site.solid(shape,0,lintel,LOBBY,0x72858a,1,1.83)
  site.solid(shape,lintel,crown,SMOKED,0x304354,levels,1.39,0x888683)
  const [a,b]=[ring[3],corner[0]],frontage=front(a,b,0)
  const angle=atan2(frontage.s,frontage.c),width=hypot(a[0]-b[0],a[1]-b[1])
  const [x,z]=at(frontage,width*.5-2.5*width/round(width/5.41),1.76)
  site.block(rectangle(x,z,12.94,3.59,angle),4.732,5.18)
  forecourt(site,ring)
  const core=rectangle(site.x,site.z,14.6,11.9,angle)
  site.solid(core,crown,crown+3.34,LOUVRE,0x8e908d,1,2)
  site.detail=p=>{
    const outer=corner.map(([x,z])=>[x-.231,z+.028])
    lantern(p,outer)
    for(let i=0;i<4;i++){
      const a=i===0?corner.at(-1):ring[i],b=i===3?corner[0]:ring[i+1]
      if(p.level>=0||i===0||i===3)wall(p,a,b,i===3,i===0)
    }
    if(p.level<0)return
    p.trim(shape,crown+.252,.48,ash,LIMESTONE,.64)
    p.trim(shape,crown+.564,.12,ivory,METAL,.697)
    for(const side of [1,-1])for(let i=0;i<6;i++){
      const pt=at(frame(site.x,site.z,angle),(i-2.5)*5.19,side*10.82)
      p.slab(...pt,3.86,2.29,crown,crown+.26,0x636466,METAL,angle)
      p.slab(...pt,3.39,1.96,crown+.26,crown+1.54,0xa3a6a2,LOUVRE,angle)
      p.slab(...pt,3.47,2.08,crown+1.54,crown+1.624,0xcecdc6,METAL,angle)
    }
    if(p.level<1)return
    for(let i=0;i<4;i++)p.link(core[i],crown+3.28,core[i],crown+4.98,.048,steel,METAL,.059)
  }
}
