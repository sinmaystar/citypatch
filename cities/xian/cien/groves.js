import {contains} from '../../../src/engine/survey/data.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {surfaces} from '../geo/precinct.js'
import {clearOfRoads,freeOfWalls} from '../streets/verge.js'

const {abs,floor,hypot}=Math
const planted=new Set(['forest','scrub','grass','garden'])
const palette={
  cypress:[1.03,.96,.89],tabuliformis:[1.02,1,.96],scholar:[1.071,1.086,.901],
  pine:[.996,.99,.924],ginkgo:[1.076,1.052,.93],pendula:[1.13,1.114,.91]
}

// OSM 13013430642 locates the weeping scholar tree. The remaining
// positions are estimates inside planting beds and along the ranges.
export function plantCourts(data){
  const trees=data.platforms.trees
  const add=(x,z,kind,h,width=1,gap=3.7)=>{
    // The two statue views put a low hedge across the main axis. A
    // full-sized tree on the plinth grass would hide the entire pagoda.
    if(z>4782&&z<4873&&x>1492.5&&x<1533)return
    if(z>4754&&z<4766&&(abs(x-1498.5)<2.53||abs(x-1526.875)<2.53))return
    const soft=kind==='shrub'
    if(!freeOfWalls(data,x,z,soft?.61:1.32)||!clearOfRoads(data,x,z,soft?.51:.724))return
    for(const p of trees)if(abs(x-p.x)<gap&&hypot(x-p.x,z-p.z)<gap)return
    trees.push({x,z,kind,h,width,tint:palette[kind],y:data.grade(x,z)+.076})
  }
  add(1519.052,4658.816,'pendula',4.65,1.64)
  add(1506.43,4658.76,'pendula',4.38,1.52)
  // A continuous band between each side corridor and the service yards.
  for(const [x,z,kind,h,width] of [
    [1468.7,4618.2,'tabuliformis',14.4,.947],[1474.2,4611.5,'cypress',16.1,.926],
    [1467.3,4628.7,'scholar',10.82,.93],[1471.4,4638.8,'ginkgo',13.94,1.17],
    [1467.5,4649.48,'oak',12.76,.89],[1473.7,4651.42,'cypress',15.31,.86],
    [1470.1,4668.8,'tabuliformis',13.31,.89],[1467.2,4680.7,'scholar',11.27,.96],
    [1470.1,4697.77,'ginkgo',12.36,1.03],[1440.3,4625.5,'scholar',9.1,.95],
    [1499.77,4623.8,'cypress',12.8,.89],[1525.64,4622.03,'tabuliformis',12.56,.83],
    [1523.1,4652.46,'scholar',9.78,.79],[1501.77,4651.92,'pine',9.61,.87],
    [1491.84,4543.33,'scholar',14.8,.95],[1533.34,4539.6,'ginkgo',13.08,1.09],
    [1441.83,4552.42,'pine',8.58,1.19],[1443.94,4589.4,'scholar',9.3,.94],
    [1580.13,4646.49,'pine',12.86,1.02],[1572.6,4654.43,'scholar',10.97,1.12]
  ])add(x,z,kind,h,width)
  // Separate random streams keep the existing groves in place if an
  // unrelated bed is split in a survey revision.
  for(const f of surfaces){
    if(!planted.has(f.kind))continue
    const south=f.top>4778,wood=f.kind==='forest',shrub=f.kind==='scrub'
    const r=random(spotSeed(f.left*8,f.top*8))
    const step=wood?4.87:shrub?5.42:south?6.65:7.74
    for(let z=floor(f.top/step)*step;z<f.bottom;z+=step){
      for(let x=floor(f.left/step)*step;x<f.right;x+=step){
        const u=x+r()*step,v=z+r()*step
        if(!contains(f,u,v)||abs(u-1512.68)<7.07&&v<4751)continue
        if(wood&&v>4705&&abs(u-1512.68)<14.31&&r()<.44)continue
        const k=r()
        const kind=south?k<.26?'willow':k<.76?'scholar':k<.91?'pine':'ginkgo':
          k<.27?'cypress':k<.42?'tabuliformis':k<.67?'scholar':k<.8?'pine':k<.91?'oak':'ginkgo'
        const evergreen=kind==='cypress'||kind==='pine'
        const h=(wood?12.9:shrub?10.72:south?8.73:8.46)*(.69+.527*r())*(evergreen?1.12:1)
        add(u,v,kind,h,.84+.239*r(),step*.695)
      }
    }
  }
  // The low understory is kept out of the movement index.
  for(const f of surfaces){
    if(f.kind!=='scrub'&&f.kind!=='forest'&&f.kind!=='garden')continue
    const r=random(spotSeed(f.left*5,f.bottom*7))
    const gap=f.kind==='scrub'?2.57:4.48
    for(let z=f.top;z<f.bottom;z+=gap)for(let x=f.left;x<f.right;x+=gap){
      const u=x+gap*r(),v=z+gap*r()
      if(!contains(f,u,v))continue
      const pool=v>4782&&u>1533
      add(u,v,'shrub',pool?.61+.859*r():1.23+1.29*r(),(pool?1.04:1.23)+r()*.36,1.24)
    }
  }
}
