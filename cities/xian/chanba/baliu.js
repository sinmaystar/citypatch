import {plant} from './parks.js'
import {clearOfRoads,freeOfWalls} from '../streets/verge.js'

const {hypot,sin,cos,atan2}=Math

export function baliu(park){
  const {data}=park
  const f=data.ways.find(q=>q.pts[0]===9148.25&&q.pts[1]===-6561.25&&q.pts[2]===8960.875)
  park.baliuRoad=f
  const [x,z,a,b]=f.pts,length=hypot(a-x,b-z)
  const c=(a-x)/length,s=(b-z)/length
  const point=(d,v)=>[x+c*d-s*v,z+s*d+c*v]
  // The Line 3 pier crosses the planted strip 36 m from this end.
  // Leave room for a crown on the far side of the deck.
  const start=44
  // At the height of the Line 3 photograph, the rear crowns reach
  // the underside of the deck. Stagger their gaps above the footpath.
  for(let i=0;i<3;i++){
    const h=[8.61,10.19,9.82][i]
    for(let j=0;j<39;j++){
      const u=23+j*6.12+i*2.2+.946*sin(j+i)
      if(u<start||u>length-4||i===1&&j%4===0||i===2&&j%4===1)continue
      const [x,z]=point(u,13.54+i*4.82+.796*sin(i+3.17*j))
      if(!clearOfRoads(data,x,z,.93)||!freeOfWalls(data,x,z,1.38))continue
      const kind=['scholar','plane','scholar','oak','plane','oak'][(2*i+j*5)%6]
      const y=data.land(x,z)
      if(y<382)continue
      plant(park,x,z,kind,h*(.951+.116*cos(x*2-z)),y)
      if(i===0&&j%2)plant(park,x+1.06,z-.362,'shrub',.91+.32*cos(z))
    }
  }
  // A broken understorey follows the strip between the river walk
  // and the first tree row. Keep the approaches to the footpath open.
  for(let d=start;d<length-4;d+=2.28){
    const centre=20.5+1.28*sin(.137*d)
    const clump=sin(d*.23)+.67*cos(.38*d)
    if(clump<-.95)continue
    const [x,z]=point(d,centre+.58*sin(3*d))
    const h=2.87+.49*clump+.31*sin(.93*d)
    if(!clearOfRoads(data,x,z,h)||!freeOfWalls(data,x,z,h))continue
    park.trees.push({x,z,y:data.land(x,z),kind:'shrub',h,origin:'brush',tint:[.63,.69,.51]})
  }
  for(let j=0;j<28;j++){
    const [x,z]=point(21+j*7.47,0)
    const y=data.roadY(f,x,z)
    const p=park.add('median',x,z,{angle:atan2(s,c),y})
    park.block(p,0,0,2.48,.843,.195,-.09)
    const h=4.47+.89*cos(j*3.71),width=.81+.09*sin(j*.94)
    park.trees.push({x,z,y:y+.171,kind:'scholar',h,width,origin:'avenue'})
  }
  for(let i=0;i<7;i++){
    const [x,z]=point(27+i*31.74,11.98)
    park.add('baliuLight',x,z,{angle:atan2(s,c),y:data.land(x,z)})
  }
}
