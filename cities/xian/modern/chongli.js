import {at,front,footprint,frame,roundCorners,rectangle,oval} from './plan.js'
import {SMOKED,LANTERN,LIMESTONE,LOBBY,LOUVRE,METAL,WARM} from './finishes.js'

const {atan2,hypot,round}=Math
const ash=0xc8c3ba,ivory=0xe2dfd7,sill=0x89847c,steel=0x444d55
const crown=54.24,lintel=5.51,levels=12,step=(crown-lintel)/levels

function shops(p,side,x,n,bay,hotel){
  const y=p.site.y
  const bar=(u,w,lo,hi,d,tint)=>p.band(side,u-w/2,u+w/2,y+lo,y+hi,d-.084,d,tint,true)
  for(let i=0;i<n;i++){
    const u=x(i+.5),entry=hotel&&i===n-3
    bar(u,bay-.51,.15,.33,.139,sill)
    bar(u,bay-.48,2.68,2.79,.145,steel)
    bar(u,bay-.43,3.98,4.62,.363,steel)
    bar(u,bay-.52,4.62,4.77,.392,sill)
    for(const s of [-1,1]){
      bar(u+s*bay*.228,.086,.16,3.98,.138,steel)
      bar(u+s*bay*.23,.049,.16,3.98,.171,ash)
      if(!entry&&i%2)continue
      bar(u+s*.116,.052,.96,1.8,.214,ivory)
    }
    bar(u,.079,.16,2.76,.144,steel)
    p.panel(side,u-bay*.36,u+bay*.36,y+4.01,y+4.072,.378,WARM,0xffe4bc)
    p.panel(side,u-bay*.37,u+bay*.37,y+1.04,y+1.115,.075,METAL,0xb2aba1)
  }
}

// OSM way 1015411628 fixes the outer walls. The platform photo resolves
// fins at the north end of the hotel, then a grid two storeys high.
function wall(site,a,b,hotel,advert){
  const width=hypot(a[0]-b[0],a[1]-b[1])
  const side=front(a,b,0),angle=atan2(side.s,side.c)
  const n=advert?8:hotel?12:round(width/5.41),bay=width/n
  const x=i=>(i/n-.5)*width
  const count=hotel?3:0
  const piers=[]
  for(let i=count;i<=n;i++){
    const major=i%3===0||i===n
    const w=major?1.28:.796,d=major?.994:.638
    piers.push({u:x(i),w,d})
    site.block(rectangle(...at(side,x(i),d*.5),w,d,angle),0,crown)
  }
  const entrance=x(n-2.5)
  const fins=[]
  if(hotel){
    for(let i=0;i<5;i++){
      const u=x((i+.43)*.6)
      fins.push(u)
      site.solid(rectangle(...at(side,u,.692),1.745,1.622,angle),lintel,crown-.611,LOUVRE,i%2?0x44505d:0x566170)
    }
    site.solid(rectangle(...at(side,entrance,1.76),12.94,3.59,angle),4.732,5.18,METAL,steel)
    site.pool(...at(side,entrance,2.38),9.74,.71,.25)
  }
  return p=>{
    const y=site.y
    function panel(u,v,w,d,lo,hi,tint,kind=METAL){
      p.slab(...at(side,u,v),w,d,lo,hi,tint,kind,angle)
    }
    function stone(u,w,d,lo,hi,tint){
      p.band(side,u-w/2,u+w/2,y+lo,y+hi,0,d,tint,true,LIMESTONE)
    }
    p.panel(side,-width/2,width/2,y+lintel,y+crown,0,SMOKED,0x304354,round(width/1.39),levels)
    for(const {u,w,d} of piers){
      stone(u,w,d,-.63,crown,w>1?ivory:ash)
      if(p.level>0){
        panel(u,d+.02,w+.06,.086,-.19,.61,sill)
        panel(u-w*.43,d+.023,.068,.071,.62,crown-.3,ivory)
      }
    }
    const span=x(n)-x(count),mid=(x(n)+x(count))*.5
    // The first lintel visible below the crown spans three floors.
    for(const j of [0,3,5,7,9]){
      const h=lintel+j*step
      stone(mid,span,.516,h-.58,h+.31,j===0?sill:ash)
      if(p.level>=0){
        panel(mid,.521,span,.137,h+.301,h+.412,ivory)
        panel(mid,.512,span,.091,h-.651,h-.574,steel)
      }
    }
    stone(mid,span,.75,crown-1.27,crown+.37,ash)
    for(let i=count;i<n;i++){
      stone(x(i+.5),bay*.476,.594,crown-3.55,crown-1.198,ivory)
      if(p.level>=0)panel(x(i+.5),.634,bay*.56,.216,crown-1.69,crown-1.53,steel)
    }
    if(hotel){
      for(const u of fins)panel(u-.634,1.497,.123,.119,lintel,crown-.636,ash)
      const u=x(n-1.238)
      panel(u,.612,6.491,.971,crown-6.58,crown-3.36,0x293742)
      p.sign(frame(...at(side,u,1.218),angle),'hanting',crown-6.26,5.96,2.632,0xffffff)
      panel(entrance,3.563,12.93,.156,4.748,4.936,0xf4dfbe,WARM)
      panel(entrance,3.462,11.63,.397,5.,6.67,0x444b50)
      p.sign(frame(...at(side,entrance,3.701),angle),'chongli',5.1,9.36,1.376)
      if(p.level>=0){
        for(const s of [-1,1]){
          const u=entrance+s*5.443
          p.link(at(side,u,.28),8.15,at(side,u,3.279),5.14,.122,sill)
        }
        for(let i=-5;i<=5;i++){
          panel(entrance+i*1.123,2.25,.077,2.51,4.693,4.742,sill)
        }
      }
    }
    if(advert){
      const u=x(1.06)
      stone(u,4.34,1.076,lintel-.07,crown-.384,ash)
      panel(u,1.115,3.538,.113,lintel+.71,crown-2.67,0xadaaa1,LIMESTONE)
      const letters=['fitness1','fitness2','fitness3','fitness4']
      for(let k=0;k<letters.length;k++){
        p.sign(frame(...at(side,u,1.287),angle),letters[k],crown-17.6-k*3.51,2.07,2.192,0xffffff)
      }
    }
    if(p.level>0)shops(p,side,x,n,bay,hotel)
  }
}

// Keep the glass normals continuous across the angled frame members.
function lantern(p,corner){
  const base=lintel,top=crown+.36
  for(let i=0;i<corner.length;i++){
    const a=corner[i-1]??corner[0],b=corner[i+1]??corner.at(-1)
    const {c,s}=front(a,b)
    const k=p.pos.length/3,[x,z]=corner[i]
    p.vertex(x,p.site.y+base,z,-s,0,c,LANTERN,0x90a5ae,i,0)
    p.vertex(x,p.site.y+top,z,-s,0,c,LANTERN,0x90a5ae,i,19)
    if(i)p.indices.push(k-2,k,k+1,k-2,k+1,k-1)
  }
  for(let i=0;i<corner.length;i++){
    p.link(corner[i],base,corner[i],top,.088,steel,METAL,.116)
    if(p.level>0){
      p.link(corner[i],-.4,corner[i],base,.154,steel)
      if(i){
        const a=corner[i-1],b=corner[i]
        p.link(a,.12,b,.12,.33,sill,METAL,.67)
        p.link(a,1.062,b,1.062,.104,ash,METAL,.075)
        p.link(a,2.73,b,2.73,.175,steel,METAL,.102)
        p.link(a,4.391,b,4.391,.387,steel,METAL,.557)
        p.link(a,4.747,b,4.747,.614,ash,METAL,.14)
      }
    }
  }
  for(let i=0;i<=19;i++){
    if(p.level<0&&i!==0&&i!==19)continue
    const h=base+(top-base)*i/19
    for(let j=1;j<corner.length;j++){
      p.link(corner[j-1],h,corner[j],h,.116,0x35434b,METAL,i%5?.081:.157)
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
  // The glass drum occupies about one sixth of the apparent width
  // from the station. Follow both surveyed walls to these tangents.
  const corner=roundCorners(ring,[8.2,.71,.71,.71],10).slice(0,11)
  const shape=[...corner,...ring.slice(1)]
  site.solid(shape,0,lintel,LOBBY,0x72858a,1,1.83)
  site.block(shape,lintel,crown)
  const walls=ring.map((a,i)=>{
    const b=i===3?corner[0]:ring[i+1]
    return wall(site,i===0?corner.at(-1):a,b,i===3,i===0)
  })
  forecourt(site,ring)
  const frontWall=front(ring[3],ring[0])
  const angle=atan2(frontWall.s,frontWall.c)
  const core=rectangle(site.x,site.z,14.6,11.9,angle)
  site.solid(core,crown,crown+3.34,LOUVRE,0x8e908d,1,2)
  const plant=[]
  for(const side of [1,-1])for(let i=0;i<6;i++){
    const pt=at(frame(site.x,site.z,angle),(i-2.5)*5.19,side*10.82)
    site.solid(rectangle(...pt,3.39,1.96,angle),crown,crown+1.54,LOUVRE,0xa3a6a2)
    plant.push(pt)
  }
  site.detail=p=>{
    p.cap(shape,crown,0x888683)
    lantern(p,corner)
    for(const draw of walls)draw(p)
    if(p.level<0)return
    p.trim(shape,crown+.252,.48,ash,LIMESTONE,.64)
    p.trim(shape,crown+.564,.12,ivory,METAL,.697)
    if(p.level<1)return
    for(const pt of plant){
      p.slab(...pt,3.86,2.29,crown,crown+.26,0x636466,METAL,angle)
      p.slab(...pt,3.47,2.08,crown+1.54,crown+1.624,0xcecdc6,METAL,angle)
      for(const s of [-1,1]){
        const fan=at(frame(...pt,angle),s*.816,0)
        p.prism(oval(...fan,.672,12),crown+1.625,crown+1.69,METAL,steel)
      }
    }
    for(let i=0;i<4;i++)p.link(core[i],crown+3.28,core[i],crown+4.98,.048,steel,METAL,.059)
  }
}
