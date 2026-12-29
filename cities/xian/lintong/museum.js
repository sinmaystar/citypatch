// Pit One. The roof follows the long axis of the mapped shed. Coordinates
// under the vault are relative to the lower visitor circuit. The vestibule
// and eastern balcony are above it, the excavation is below it.
export const pit={x:30404.1875,z:-13751.53125,angle:.03407,w:194.5,d:69.8,y:487.45}
export const balcony=1.56,bed=-4.94
export const doors=[-10,-5,0,5,10]
export const vestibule=[
  {x:97.04,open:true,piers:[-12.5,-7.5,7.5,12.5]},
  {x:127.45,piers:[-12.5,-7.5,-2.5,2.5,7.5,12.5]}
]
export const lawn={x:150,half:11,start:6.19,end:180,rail:1.12}
const {abs,sin,cos,PI,max,min}=Math
const c=cos(pit.angle),s=sin(pit.angle)

export function excavation(area,x,z,y){
  if(abs(x-pit.x)>186||abs(z-pit.z)>56)return y
  const u=(x-pit.x)*c+(z-pit.z)*s,v=(z-pit.z)*c-(x-pit.x)*s
  // Clear the interpolated 8 m terrain triangles at the edges of the dig.
  // The promenade and its surroundings have their own finished floors.
  if(abs(u)<96.5&&abs(v)<37.7)return pit.y+bed-2.15
  if(abs(u)<107&&abs(v)<49)return min(y,area.apron.height(x,z)-.16)
  if(abs(u-158)<23&&abs(v)<32)return min(y,area.court.height(x,z)-.151)
  return y
}

export function vault(z){
  return 19.65-12.32*(z/35)**2
}

function circuit(area,site){
  const y=site.y,top=y+balcony
  area.deck(site,-92.625,0,9.25,69.8,y)
  area.deck(site,90.125,0,14.25,48,top)
  area.deck(site,112.5,0,30.5,27.2,top)
  area.rail(site,-88.45,0,.21,59,0)
  area.rail(site,83.44,0,.27,48,balcony)
  for(const side of [-1,1]){
    area.deck(site,-2.5,32.2*side,171,5.4,y)
    area.deck(site,90.125,31.25*side,14.25,7.3,y)
    area.steps(site,90.125,25.8*side,14.25,10,.36,balcony/10,side<0?PI:0,top)
    area.rail(site,-2.5,side*29.95,172.1,.21,0)
    area.rail(site,83.44,side*26.8,.27,5.65,balcony)
    area.visitors(site,-87,side*31.28,89,side*31.28,()=>y,1.6)
    area.visitors(site,-87,side*32.65,89,side*32.65,()=>y,3.5)
    area.visitors(site,85.09,side*3,85.09,side*23.4,()=>top,1.75)
    area.visitors(site,96,side*5,123,side*5,()=>top,3.2)
  }
  area.visitors(site,-90,28,-90,-28,()=>y,2.3)
  area.visitors(site,90,-21,90,21,()=>top,2.85)
}

function walls(area,site){
  const arc=area.block(site,0,0,194.5,69.8,vault(0),4.8)
  arc.roofY=(x,z)=>site.y+vault((z-site.z)*c-(x-site.x)*s)
  area.shelter(arc)
  area.roof(site,112.5,0,30.5,27.2,10.68,7.85)
  for(const side of [-1,1]){
    area.block(site,0,side*34.69,194.5,.42,7.41,-8)
    area.block(site,97.04,side*23.7,.42,22.4,7.41,-8)
    area.block(site,-97.04,side*19,.42,31.8,7.41,-8)
    area.block(site,112.5,side*13.34,30.5,.52,7.85,-8)
  }
  area.block(site,-97.04,0,.42,6.2,5.3,3.55)
  for(const {x,open,piers} of vestibule){
    if(open)area.block(site,x+.147,0,.139,4.673,5.24,4.312)
    for(const z of piers)area.block(site,x,z,.95,.68,7.85,-8)
    area.block(site,x,0,open?.642:.46,25,7.85,open?5.214:balcony+3.79)
    if(!open)for(const z of doors)for(const side of [-1,1])area.block(site,x,z+side*1.75,.29,.94,5.36,-8)
  }
}

function entry(area,site){
  const top=site.y+balcony
  const at=(u,v)=>area.point(site,u,v)
  const approach=(x,z)=>area.data.grade(x,z)+.136
  const first=approach(...at(139,0))
  const rise=(top-first)/28
  const stair=area.steps(site,133.35,0,27.2,28,.4,rise,-PI/2,top)
  for(const side of [-1,1]){
    const guard=area.rail(stair,side*13.4,0,.4,11.2,0)
    guard.roofY=(x,z)=>first+1.1+rise*max(0,min(28,((139-(x-site.x)*c-(z-site.z)*s)/.4)))
  }
  const court=area.court=area.piece('forecourt',site,158,0,44,63)
  court.height=(x,z)=>{
    const u=(x-site.x)*c+(z-site.z)*s,v=(z-site.z)*c-(x-site.x)*s
    const a=max(0,min(1,max(u-139,abs(v)-13.6)/6))
    return first+(approach(x,z)-first)*a
  }
  area.plot(court,court.w,court.d,court.height)
  area.visitors(site,142,-21,142,21,court.height,2.1,false)
  for(const side of [-1,1])area.visitors(site,149,side*15,180,side*15,court.height,2.9,false)
  court.plinth=court.height(...at(149,0))
  area.block({...site,y:court.plinth},149,0,1.2,12.61,1.89,-4)
  for(const side of [-1,1]){
    const {x,half,start,end,rail}=lawn
    const front=area.rail(site,x,(half+start)*side/2,.12,half-start,0)
    const flank=area.rail(site,(x+end)/2,half*side,end-x,.12,0)
    front.roofY=flank.roofY=(u,v)=>court.height(u,v)+rail
    area.block(site,115.75,side*15.32,24,3.44,6.4,-4)
    area.block(site,112.1,side*21.71,7.1,9.37,5.04,-5)
    area.roof(site,106.4,side*21.66,20.04,11.97,5.83,4.16)
    for(const x of [99.6,106.4])area.block(site,x,side*26.72,.66,.66,4.41,-5)
  }
  for(const side of [-1,1]){
    const plant=(u,v,kind,h)=>{
      const [x,z]=at(u,side*v)
      area.trees.push({x,z,y:court.height(x,z),kind,h})
    }
    for(let i=0;i<7;i++){
      plant(132+7*i,19.87+(i%2)*2.1,i%4===1?'pine':'scholar',10.38+1.53*cos(i*7))
      plant(130+7*i,26.21+(i%2)*2.86,i%3?'plane':'scholar',12.62+.98*sin(i*11))
    }
    for(let i=0;i<17;i++){
      plant(145+1.9*i,18.33,'shrub',1.97+.58*cos(i*2.53))
      plant(150+1.61*i,10.14,'shrub',1.23+.28*cos(i*1.744))
    }
    for(let i=0;i<4;i++)plant(146.8,7.22+i*1.1,'shrub',.93+.24*sin(i*4))
    area.visitors(site,143.7,side*.91,143.7,side*15.5,court.height,1.6,false)
  }
}

export function buildMuseum(area){
  const site=area.add('vault',pit.x,pit.z,pit)
  const apron=area.apron=area.piece('promenade',site,0,0,213,97)
  apron.height=area.gradeAround(site,0,0,195,70,8.88)
  area.plot(site,204,81)
  for(const side of [-1,1]){
    area.approach(site,side*101.875,0,9.25,97,apron.height)
    area.approach(site,0,side*41.7,194.5,13.6,apron.height)
  }
  circuit(area,site)
  walls(area,site)
  entry(area,site)
}
