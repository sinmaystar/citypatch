import {trail,row,seat,lamp,cluster,disc,tau} from './parks.js'

const {cos,sin,hypot}=Math
export const cloud={x:6419,y:370.6,z:-13690}
export const opera={x:6397,y:373.1,z:-12443}
export const library={x:5431,y:371.23,z:-13107}

function curve(control){
  const n=control.length
  return t=>{
    const q=(t%1+1)%1*n,i=Math.floor(q),u=q-i,v=1-u
    const a=control[(i+n-1)%n],b=control[i],c=control[(i+1)%n],d=control[(i+2)%n]
    const sample=k=>(v**3*a[k]+(3*u**3-6*u*u+4)*b[k]+(3*v**3-6*v*v+4)*c[k]+u**3*d[k])/6
    return [sample(0),sample(1)]
  }
}

const north=curve([[-64,-172],[-59,-179],[21,-197],[29,-194],[42,-162],
  [42,-150],[31,-109],[26,-73],[15,-62],[-28,-76],[-52,-66]])
const south=curve([[-47,6],[-34,-7],[-9,29],[30,58],[43,86],[33,208],
  [30,213],[-15,209],[-40,122],[-46,38]])

export const exhibition=[
  {x:-12,z:-123,outline:north,
    top:(x,z)=>Math.min(53.6,51.8+.021*x-.037*(z+145))},
  {x:-2,z:110,outline:south,
    top:(x,z)=>48.7-.02*x+.044*(z-110)}
]

// The five wind instruments each have a high lip facing out from the lobby.
function instrument(x,z,w,d,angle,height){
  const c=cos(angle),s=sin(angle)
  const outline=t=>{
    const a=t*tau,u=w*cos(a),v=d*sin(a)*(1-.162*cos(a))
    return [x+u*c-v*s,z+v*c+u*s]
  }
  const top=(a,b)=>{
    const t=((a-x)*c+(b-z)*s)/w
    return height*(.51+.49*(.5+.5*t)**2.4)
  }
  return {x,z,outline,top}
}

export const venues=[
  instrument(-38,-35,47,34,-2.52,29),
  instrument(-5,-79,48,24,-2.12,31),
  instrument(45,-102,45,24,-1.29,33),
  instrument(-24,66,58,40,2.51,37),
  instrument(59,134,65,26,.8,27)
]

export function scaled(place,t,r){
  const [a,b]=place.outline(t)
  return [place.x+r*(a-place.x),place.z+r*(b-place.z)]
}

function wall(park,site,plan,r,room){
  const points=[]
  for(let i=0;i<40;i++)points.push(...park.point(site,...scaled(plan,i/40,r)))
  const v=park.data.obstacle(points,site.y,53.6,room)
  v.roofY=(x,z)=>site.y+plan.top(x-site.x,z-site.z)
  if(room)park.shelter(v)
}

export const crossing={x:-42.7,z:-31,angle:-.077,w:18.4,d:98}
export const rotunda={x:16,z:-3,r:26}
export const atrium={x:31,z:55,w:28,d:113}
export const heading={x:-62,z:9}
export const podium={x:-74,z:2.8}

function east(park){
  const centre=park.add('cloud',cloud.x,cloud.z,cloud)
  const atria=park.add('opera',opera.x,opera.z,opera)
  for(const [site,plans,r] of [[centre,exhibition,.841],[atria,venues,.764]]){
    for(const part of plans){
      wall(park,site,part,r,0)
      wall(park,site,part,1,6.67)
    }
  }
  const {x,z,angle,w,d}=crossing
  const [u,v]=park.point(centre,x,z)
  park.roof({x:u,y:centre.y,z:v,angle},0,0,w,d,46.4,32)
  const {x:a,z:b,r}=rotunda
  const box=[]
  for(let i=0;i<24;i++)box.push(...park.point(atria,a+r*cos(i*tau/24),b+r*sin(i*tau/24)))
  park.data.obstacle(box,atria.y,20.7)
  park.block(atria,atrium.x,atrium.z,atrium.w,atrium.d,11.82)
  park.block(centre,heading.x,heading.z,.69,14.92,3.01)
  park.block(atria,podium.x,podium.z,.69,14.92,3.02)
  park.plot(centre,121,414,null)
  park.plot(atria,181,309,null)
  for(const [s,point,radius] of [[centre,[0,-33],45],[atria,[-53,10],26]]){
    const [a,b]=park.point(s,...point)
    disc(park,a,b,radius,'edge',.164)
    disc(park,a,b,radius-4,'stone',.178)
    for(const side of [-1,1]){
      const x=a+side*radius*.72,z=b+7
      seat(park,x,z,0)
      lamp(park,x+2.68,z,0,4.2)
    }
  }
  trail(park,[[6306,-13723],[6508,-13723]],31,'edge')
  trail(park,[[6306,-13723],[6508,-13723]],11,'stone',{spacing:21,offset:.154})
  trail(park,[[6240,-12430],[6357,-12430],[6382,-12432]],7,'stone',{spacing:14,offset:.191})
  trail(park,[[6314,-13986],[6323,-13750],[6336,-13588],[6363,-13407]],9,'path',{curve:2})
  trail(park,[[6247,-12555],[6290,-12516],[6313,-12440],[6268,-12359],[6281,-12228]],6.1,'path',{curve:2,spacing:23})
  trail(park,[[6281,-12228],[6368,-12238],[6407,-12270],[6384,-12319]],4.7,'path',{curve:2})
  trail(park,[[6469,-13888],[6480,-13752],[6491,-13661],[6497,-13564],[6467,-13434]],7.6,'path',{curve:2,spacing:21})
  row(park,[6328,-13897],[6340,-13757],21,'ginkgo',8.1)
  row(park,[6347,-13686],[6364,-13539],21,'plane',8.5)
  for(const [x,z] of [[6478,-13566],[6458,-13752],[6405,-13746],[6355,-13703],
    [6314,-12450],[6320,-12410],[6401,-12583],[6438,-12306]]){
    cluster(park,x,z,10,19,['pine','scholar','grass','shrub'])
  }
}

// Parameterise all four wings with a shared pair of concave sidelines and
// two curled end profiles. Apertures between the wings align at ground level.
export function page(u,v){
  const west=-71-(v<0?3:56)*v*v,east=46+(v<0?58:44)*v*v
  const north=-169+115*u-97*u*u,south=151-30*u+63*u*u
  const x=west+u*(east-west),z=(north+south)*.5+v*(south-north)*.5
  const y=27.41+8.7*v*v+5.4*(2*u-1)**2
  return [x,y,z]
}

export const stems=[]
for(const sign of [-1,1]){
  for(let i=0;i<8;i++){
    stems.push(page((i+.55)/8.1,.964*sign))
  }
  for(let i=0;i<18;i++){
    if(i===8||i===9)continue
    stems.push(page(sign<0?.044:.956,(i-8.5)/10))
  }
}

export const wings=[]
for(const [lo,hi] of [[.092,.434],[.566,.908]]){
  for(const [start,end] of [[-.886,-.101],[.101,.886]]){
    const side=[]
    for(let i=0;i<8;i++)side.push(page(lo,start+(end-start)*i/8))
    for(let i=0;i<5;i++)side.push(page(lo+(hi-lo)*i/5,end))
    for(let i=0;i<8;i++)side.push(page(hi,end-(end-start)*i/8))
    for(let i=0;i<5;i++)side.push(page(hi-(hi-lo)*i/5,start))
    wings.push(side)
  }
}

function west(park){
  const s=park.add('academy',library.x,library.z,library)
  const pt=p=>park.point(s,p[0],p[2])
  for(const ring of wings)park.data.obstacle(ring.flatMap(pt),s.y,26)
  for(const [u,,v] of stems)park.block(s,u,v,1.16,1.16,38)
  const n=12
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const u=i/n,v=2*j/n-1
    const a=page(u,v),b=page(u+1/n,v),c=page(u+1/n,v+2/n),d=page(u,v+2/n)
    const roof=park.data.obstacle([a,b,c,d].flatMap(pt),s.y,42,26)
    roof.roofY=(x,z)=>{
      const p=(x-s.x-a[0])/(b[0]-a[0])
      const q=(z-s.z-a[2])/(d[2]-a[2])
      return s.y+a[1]+p*(b[1]-a[1])+q*(d[1]-a[1])+.83
    }
    park.shelter(roof)
  }
  const centre=page(.5,0)
  const [x,z]=pt(centre)
  park.plot(s,203,317,null)
  disc(park,x,z,32,'slate',.172)
  disc(park,x,z,29,'edge',.186)
  const route=horizontal=>Array.from({length:21},(_,i)=>pt(horizontal?page(i/20,0):page(.5,i/10-1)))
  for(const line of [route(true),route(false)]){
    const [a,b]=line[0],[c,d]=line.at(-1)
    const length=hypot(c-a,d-b),ox=25*(c-a)/length,oz=25*(d-b)/length
    if(b< -13200){
      trail(park,[[5430,-13274],[5430,-13254],[5437,-13247],[5446,-13243]],8.4,'stone',{curve:1,spacing:16})
    }else line.unshift([a-ox,b-oz])
    line.push([c+ox,d+oz])
    if(c>5470)line.push([5538,-13082])
    trail(park,line,21,'stone',{spacing:16})
    trail(park,line,4.8,'edge',{offset:.151})
  }
  park.block(s,68,-11,.69,15,3.01)
  trail(park,[[5388,-13250],[5352,-13194],[5349,-13133],[5345,-13093],[5306,-12986]],5.7,'path',{curve:1})
  trail(park,[[5548,-13206],[5506,-13139],[5515,-13101],[5498,-13024],[5536,-12931]],6.4,'path',{curve:2,spacing:24})
  for(const [u,v] of [[5502,-13130],[5507,-13141],[5530,-13128],[5507,-13056],[5531,-13023],[5337,-13173]]){
    cluster(park,u,v,10,22,['pine','ginkgo','grass','grass','shrub','shrub'])
  }
  row(park,[5488,-13082],[5552,-12963],17,'ginkgo',9.1)
  row(park,[5495,-13144],[5557,-13263],17,'ginkgo',8.77)
  for(const sign of [-1,1]){
    for(const v of [-13,13])seat(park,x+10*sign,z+v,1.571)
    const [u,v]=pt(page(.5,sign))
    for(const side of [-1,1])lamp(park,u+side*12,v,0)
  }
}

export function culture(park){
  east(park)
  west(park)
}
