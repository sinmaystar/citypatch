import {spotSeed} from '../../../src/engine/sampling.js'
import {block} from '../mall/shape.js'
import {basement,roof,street,terrace,rectangle} from './decks.js'

const {PI,hypot}=Math
const basementShops=[
  [1301.6,4738.8,1324.26,4765.9],
  [1333.17,4738.8,1358.76,4766.65],
  [1298.1,4788.21,1317.61,4795.21],
  [1333.1,4788.21,1353.41,4795.21]
]
const supports=[
  [1263.5,4737.25],[1263.5,4746.56],[1263.5,4761.49],[1263.5,4767.61],
  [1296.75,4737.25],[1296.75,4753.75],[1296.75,4767.61],
  [1317.86,4737.25],[1317.86,4767.61],[1324.36,4737.25],[1324.36,4767.61],
  [1343.27,4767.61],[1362.45,4767.61],
  [1381.52,4767.61],[1392.37,4767.61],[1392.37,4753.75],
  [1263.5,4782.48],[1296.75,4782.48],[1317.86,4782.48],[1324.36,4782.48],
  [1343.27,4782.48],[1362.45,4782.48],[1381.52,4785.99],[1392.37,4785.99],
  [1381.52,4737.25],[1381.52,4713.81],[1380.48,4695.7],
  [1363.19,4695.28],[1381.52,4681.75],[1363.19,4681.75],
  [1345.54,4813.51],[1362.45,4813.51],[1381.52,4813.51],[1392.37,4813.51]
]

function lower(data,site){
  const [l,t,r,b]=[1254.65,4729.54,1367.42,4796.4]
  site.arcade=[rectangle(l,t,r,b)]
  for(const [a,c,d,e] of basementShops){
    block(data,(a+d)/2,(c+e)/2,d-a,e-c,basement,street-.42)
    site.arcade.push(rectangle(a,c,d,e).reverse())
  }
  for(const [x,z,w,d] of [
    [(l+r)/2,t-1.17,r-l+5.1,2.34],[(l+r)/2,b+1.24,r-l+5.1,2.48],
    [l-1.27,(t+b)/2,2.54,b-t],[r+1.25,(t+b)/2,2.5,b-t]
  ])block(data,x,z,w,d,basement,street-.43)
  site.supports=supports.map(([x,z])=>{
    const top=x>1340&&z<4734?terrace:roof
    const y=x>1367||z>4796||z<4730?street:basement
    block(data,x,z,.794,.794,y,top)
    return {x,y,z,top}
  })
}

export function court(data,site){
  lower(data,site)
  const audience=[],rows=[]
  const styles=[0,3,4,6,16,17,11,12]
  function rest(x,y,z,yaw,seatHeight){
    const seed=spotSeed(x*100,z*100)
    const style=styles[seed%styles.length]
    audience.push({x,y,z,yaw,seatHeight,role:'seated',style,seed})
  }
  const {a,b,count,start,end,z}=site.runs.find(f=>f.stairs)
  const dx=(end-start)/count,height=(a-b)/count
  for(let i=2;i<count;i+=3)for(const s of [-1,1]){
    const w=dx*Math.min(3,count-i),x=start+i*dx+w/2,d=3.67
    const y=a-(i-.5)*height,v=z+s*4.156
    const tree=(i===5||i===17||i===29)&&s>0||s<0&&(i===8||i===23)
    const pot=tree?v+s*1.26:0
    rows.push({x,y,z:v,w,d,pot})
    block(data,x,v,w,d,y-.718,y)
    if(tree)block(data,x,pot,w-.143,.91,y,y+.419)
    if(tree||i+3>=count)continue
    const number=(i+3*s+18)%7
    if(number>4)continue
    const u=x+w*.5-.271
    rest(u,y-height*3,v+.38*s,PI/2,height*3)
    if(number===0||number===3)rest(u-.051,y-height*3,v-.462*s,PI/2,height*3)
  }
  site.seating=rows
  for(const [i,{x,y,z,s}] of site.benches.entries()){
    if(i%3===1)continue
    rest(x+.26,y,z+s*.046,s>0?PI:0,.486)
    if(!(i%2))rest(x-.56,y,z+s*.076,s>0?PI:0,.486)
  }
  return {
    vendorLimit:audience.length,
    vendors(visible,p,hour){
      if(hour<10||hour>=22||p.x<1171||p.x>1484||p.z<4588||p.z>4844)return
      for(const person of audience){
        const {x,y,z,seed}=person
        if((hour<11||hour>=21)&&seed%3||hypot(x-p.x,z-p.z,y-p.y)>65)continue
        visible.push(person)
      }
    }
  }
}
