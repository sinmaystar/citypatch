import {random} from '../../../src/engine/sampling.js'
import {contains} from '../../../src/engine/survey/data.js'
import {escarpment} from './escarpment.js'
import {slab} from '../cuihua/stone.js'
import {brush} from '../cuihua/woods.js'
import {guanyin,lingying,wenshu,western} from './terraces.js'
import exposures from './exposures.json' with {type:'json'}

const {min,max,floor,atan2,hypot}=Math

function rock(area,x,z,w,d,angle,h,seed,lean,tilt,pale){
  const low=area.soil(x,z)-h*(.32+.17*seed())
  return slab(area,x,z,w,d,angle,{
    low,top:low+h,lean,tilt,pad:1.4,shade:.89+.09*seed(),
    dip:.163+.32*seed(),rake:.27*(seed()-.5),
    quartz:seed()<pale?floor(3*seed()):undefined
  })
}

function faces(area){
  const seed=random(1471685610)
  for(const pts of Object.values(exposures)){
    const x=pts.filter((_,i)=>i%2===0),z=pts.filter((_,i)=>i%2===1)
    const face={pts,left:min(...x),right:max(...x),top:min(...z),bottom:max(...z)}
    for(let j=face.top;j<=face.bottom;j+=9)for(let i=face.left;i<=face.right;i+=9){
      const x=i+seed()*6,z=j+seed()*6
      if(!contains(face,x,z))continue
      const dx=area.terrain(x+3,z)-area.terrain(x-3,z)
      const dz=area.terrain(x,z+3)-area.terrain(x,z-3)
      const rate=hypot(dx,dz)/6,h=(7+seed()*7)*min(1.4,.32+rate)
      if(rate<.27&&seed()<.81)continue
      rock(area,x,z,9+seed()*8,7+seed()*7,atan2(dz,dx),h,seed,h*.19,0,.192)
    }
  }
}

// Across the saddle a pale face cuts diagonally through the woodland.
// Beds are inferred from the two opposing views, not an OSM rock polygon.
function spur(area){
  const seed=random(29723)
  const point=(u,v)=>area.point(lingying,u,v)
  area.lip=escarpment(area)
  for(let i=0;i<196;i++){
    const u=seed()*91-62,v=seed()*123-84
    const [x,z]=point(u,v)
    if(!area.clear(x,z,2.97)||area.lip.bare(x,z))continue
    const bed=area.soil(x,z)
    const h=min(5.8+seed()*9.2,1650-bed)
    if(h<2)continue
    area.tree(x,z,h,seed()<.69?'oak':'tabuliformis')
  }
  for(let j=0;j<35;j++){
    const u=-18+seed()*32,v=-12+seed()*31
    const [x,z]=point(u,v)
    if(!area.clear(x,z,2.31)||area.lip.bare(x,z))continue
    brush(area,x,z,'shrub',2.95+seed()*2.2)
  }
  // Woody cover follows fractures and the less exposed toe of the cliff.
  for(let i=0;i<287;i++){
    const u=seed()*84-62,v=seed()*129-97
    const north=v< -41
    const upper=u> -17&&v<11
    const cracks=Math.abs(Math.sin((v-.347*u)*.254))
    if(!north&&!upper&&cracks>.34&&u> -46)continue
    const [x,z]=point(u,v)
    if(!area.clear(x,z,2.87))continue
    const y=area.lip.surface(x,z,area.soil(x,z))
    const h=north?min(1641-y,6.14+seed()*9.34):upper||u< -46?5.24+seed()*6.78:1.25+seed()*3.86
    if(h<1.2)continue
    const kind=h<4.3?'shrub':seed()<.53?'oak':'tabuliformis'
    area.trees.push({x,y:y-.132,z,h,kind,tint:[.83,.94,1.06]})
  }
  const [x,z]=point(-1,-54)
  area.plot({x,z,angle:lingying.angle},28,28)
  for(const [u,v,h] of [[-10,-38,16],[-9.9,-31,17],[-13.8,-27.5,17.3],[-12,-5,15],
    [-8,8,14],[6.6,10.5,10.2],[15.47,-30.1,16.1],[16.3,-23.86,19.7],[9.9,-36,11.4]]){
    const [x,z]=point(u,v)
    area.tree(x,z,h,seed()<.66?'tabuliformis':'oak')
  }
}

// In both 2_5 and 8_3, foliage reaches the eaves but leaves three
// distinct roofs in view. Keep the low growth on these exposed lips.
function skyline(area){
  function stand(site,u,v,w,d,high,positions){
    const [x,z]=area.point(site,u,v)
    area.plot({x,z,angle:site.angle},w,d)
    for(const [a,b,kind,ceiling=high] of positions){
      const [x,z]=area.point(site,a,b)
      if(!area.clear(x,z,1.3))continue
      const h=min(13.4,ceiling-area.soil(x,z))
      if(h>3)area.tree(x,z,h,kind)
    }
  }
  stand(wenshu,31,-4.7,11,21,1648,[
    [29.9,2.1,'oak'],[31.1,-3.7,'oak'],[33.4,-12.6,'oak']
  ])
  stand(wenshu,14.5,-.12,17.5,23,1658.1,[
    [18.3,10.3,'oak',1656.4],[6.6,-10.8,'tabuliformis',1659.9],
    [13.2,-8.95,'tabuliformis'],[15.49,-5.66,'oak',1651.3]
  ])
  stand(western,16,-7.1,8,12.8,1653.5,[
    [14.2,-3.1,'tabuliformis'],[16.3,-9.2,'tabuliformis']
  ])
  stand(guanyin,10.75,-15.82,21.5,20,1686.2,[
    [.52,-25.1,'tabuliformis'],[3.3,-19.6,'tabuliformis'],
    [15.6,-18.4,'tabuliformis'],[18.2,-7.6,'tabuliformis'],
    [14.4,-10.63,'tabuliformis',1689.1],[14.8,-5.3,'oak',1688.4],
    [8.9,-16.9,'tabuliformis',1685.8]
  ])
}

function shoulder(area){
  const seed=random(30062)
  for(let j=0;j<261;j++){
    const u=seed()*58-51,v=seed()*37-19
    const [x,z]=area.point(guanyin,u,v)
    if(!area.clear(x,z,.48))continue
    const rise=area.soil(x,z)
    const space=min(1688-rise,9.47)
    if(space<.3)continue
    if(seed()<.24&&area.clear(x,z,2.24)){
      const h=space*(.84+seed()*.51)
      const kind=seed()<.56?'tabuliformis':'oak'
      if(area.clear(x,z,h*.41))area.tree(x,z,h,kind)
      else brush(area,x,z,'shrub',h*.48)
    }else{
      const h=min(space,1.38+seed()*3.12)
      brush(area,x,z,'shrub',h,.84)
    }
  }
}

function undergrowth(area){
  const seed=random(835738485)
  for(const sites of area.tiles.values())for(const s of sites){
    if(s.style!=='ridge'||s.w<.8)continue
    const side=s.d*.5
    for(const k of [-1,1]){
      for(let i=seed()*1.46;i<s.w;i+=1.53+seed()*1.31){
        const v=.46+seed()*1.82
        const [x,z]=area.point(s,i-s.w*.5,k*(side+v))
        if(!area.clear(x,z,.37)||area.data.road(x,z,3.1))continue
        const drop=s.y+s.rise*i/s.w-area.soil(x,z)
        if(drop>3.74||drop<-.93)continue
        const h=.61+seed()*1.24+max(0,drop)*.72
        brush(area,x,z,'shrub',h,min(1,(v+.21)/h))
        if(seed()<.46)brush(area,x+s.c*.51,z+s.s*.51,'grass',.54+.42*seed())
      }
    }
  }
}

export function outcrops(area){
  faces(area)
  spur(area)
  shoulder(area)
  skyline(area)
  undergrowth(area)
}
