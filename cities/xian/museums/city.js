import {drumTop} from './cover.js'

// The glass vestibule projects towards the surveyed steps on the east.
// In this building's frame local +X therefore runs north, towards the lake.
export function cityMuseum(m){
  const x=-683.375,z=2452.625
  const y=m.data.grade(-643.375,z)+2.64
  const hall=m.add('rotunda',x,z,{angle:-Math.PI/2,y})
  m.plot(hall,78,78)
  m.floor(hall,0,0,60.25,60.25)
  m.floor(hall,0,31.5,21.125,2.75)
  m.gate(hall,0,30.1,21.125,6.8,4.32)
  m.steps(hall,0,36.375,21.125,16,.4375)
  for(const s of [-1,1]){
    m.solid('wall',hall,20.32*s,29.83,19.52,.59,6.8)
    m.solid('wall',hall,29.83*s,0,60.25,.59,6.8,{},-s)
    m.solid('wall',hall,31.37*s,0,21.125,2.5,6.8,{recess:true},-s)
    m.room(hall,20.625*s,0,19,60.25,6.4)
    m.room(hall,0,20.625*s,22.25,19,6.4)
  }
  m.room(hall,0,0,22.25,22.25,drumTop-.76)
  m.solid('wall',hall,0,-29.83,60.25,.59,6.8,{},2)
  m.solid('wall',hall,0,-31.37,21.125,2.5,6.8,{recess:true},2)
  cityGalleries(m,hall)

  const square=m.court(-625,z,55,65)
  for(const s of [-1,1]){
    for(const delta of [5.25,7.71,10.17,12.63]){
      const u=-641.81,v=z+s*delta
      const cone=m.add('cone',u,v,{y:square.height(u,v)})
      m.block(cone,0,0,.39,.39,.67)
    }
    for(let i=0;i<4;i++){
      const a=-640+11*i,b=z+s*19
      const lamp=m.add('beacon',a,b,{y:square.height(a,b)})
      m.block(lamp,0,0,.52,.52,2.91)
      m.block(lamp,0,0,.88,.88,3.06,2.91)
    }
    for(const q of [-646,-626,-606]){
      m.garden(q,z+s*26,14,5,7.7,s===1?'ginkgo':'pine')
    }
    m.garden(-647,z+s*14.37,9,4.11,4.8,'scholar')
    m.garden(-649.6,z+s*19.91,4.5,6.8,5.62,'ginkgo')
    for(let i=0;i<9;i++){
      const u=-643.11-i*.296,v=z+s*(13.74+i*1.09)
      m.trees.push({x:u,z:v,kind:'shrub',h:1.433+.18*Math.cos(i*2.71)})
    }
  }
  m.route(hall,2.7,41,14.6,84,10.7,false)
  m.route(hall,-10.82,76,-2.7,42,11.42,false)
  m.route(hall,3.12,25,3.12,11)
  m.route(hall,10,-16,10,14)
  m.route(hall,-10,14,-10,-19)
  m.route(hall,-23,-9,22,-9)

  // West Gate and the path across the lake's southern embankment.
  m.court(-741,2369,16,14)
  for(const [x,z,w,d] of [[-745.1,2359.1,6,4.85],[-745.1,2390.4,7.7,4.75],[-721.06,2347.56,12.4,6.8]]){
    const booth=m.add('booth',x,z,{w,d,angle:w>10?0:Math.PI/2,sign:w>10?'visitor':'west'})
    m.block(booth,0,0,w,d,4.3)
  }
  const west=m.add('west',-745.1,2369,{angle:Math.PI/2})
  m.plot(west,41,26)
  m.block(west,0,0,13.6,4.2,5.7,3.78)
  for(const s of [-1,1])m.block(west,5.65*s,0,.78,2.7,4.1)
  const bank=m.court(-676,2398.9,111,5.1)
  for(let i=0;i<8;i++){
    const u=-728+i*14.6
    const a=m.add('lantern',u,2397.1,{y:bank.height(u,2397.1)})
    m.block(a,0,0,.55,.55,1.78)
    if(i%2)m.trees.push({x:u-4,z:2394.8,h:8.75,kind:'willow'})
  }
}

function cityGalleries(m,hall){
  m.piece('capital',hall,0,0)
  m.solid('panorama',hall,0,-23.4,20,1.15,5.56,{name:'capital'})
  for(const s of [-1,1]){
    m.solid('screen',hall,s*13.7,16,12,1,5.55,{name:s<0?'silk':'han'})
    m.solid('screen',hall,s*20.7,-12,12,1,5.55,{name:s<0?'buddha':'tang'})
    for(const z of [-12,12]){
      m.solid('pillar',hall,s*12,z,.72,.72,6.5)
    }
    m.solid('bench',hall,s*6.9,13.6,4.3,.73,.51)
    m.solid('bench',hall,s*5.6,-13.6,4.3,.73,.51,{},2)
  }
  m.display(hall,16.375,11.7,'cavalry',5.44,2.2)
  m.display(hall,24,5,'tiles',3.8,1.1,1)
  m.display(hall,18,-2,'tripod',2.3,2.3)
  m.display(hall,19,-16.3,'horse',3,1.5,2)
  m.display(hall,-15.9,11,'camel',2.9,1.6)
  m.display(hall,-24,3,'bottles',3.8,1.2,-1)
  m.display(hall,-18,-3,'lotus',2.4,2.4)
  m.display(hall,-19,-16.3,'stele',3.2,1.6,2)
  m.display(hall,0,-18.3,'pagoda',3.1,3.1)
}
