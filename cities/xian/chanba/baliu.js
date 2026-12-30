import {plant} from './parks.js'
import {clearOfRoads,freeOfWalls} from '../streets/verge.js'

const {hypot,sin,cos,atan2}=Math

export function baliu(park){
  const {data}=park
  const f=data.ways.find(q=>q.pts[0]===9148.25&&q.pts[1]===-6561.25&&q.pts[2]===8960.875)
  const [x,z,a,b]=f.pts,length=hypot(a-x,b-z)
  const c=(a-x)/length,s=(b-z)/length
  const point=(d,v)=>[x+c*d-s*v,z+s*d+c*v]
  // Three staggered stands on the bank between the carriageway and
  // the mapped river walk. Leave the lane to the ring road unobstructed.
  for(let i=0;i<3;i++){
    const h=[8.946,11.291,9.479][i]
    for(let j=0;j<39;j++){
      const u=23+j*6.12+i*2.2+.946*sin(j+i)
      if(u>length-4||i===1&&(j%4===0||j%7===3)||i===2&&j%4<=1)continue
      const [x,z]=point(u,13.54+i*4.82+.796*sin(i+3.17*j))
      if(!clearOfRoads(data,x,z,.93)||!freeOfWalls(data,x,z,1.38))continue
      const kind=['scholar','plane','scholar','oak','plane','oak'][(2*i+j*5)%6]
      const y=data.land(x,z)
      if(y<382)continue
      plant(park,x,z,kind,h*(.951+.116*cos(x*2-z)),y)
      if((i+j)%2)plant(park,x+1.06,z-.362,'shrub',1.13+.352*cos(z))
    }
  }
  for(let j=0;j<28;j++){
    const [x,z]=point(21+j*7.47,0)
    const y=data.roadY(f,x,z)
    const p=park.add('median',x,z,{angle:atan2(s,c),y})
    park.block(p,0,0,2.48,.843,.195,-.09)
    plant(park,x,z,'scholar',5.46+.55*cos(j*3.71),y+.171)
  }
  for(let i=0;i<7;i++){
    const [x,z]=point(27+i*31.74,11.98)
    park.add('baliuLight',x,z,{angle:atan2(s,c),y:data.land(x,z)})
  }
}
