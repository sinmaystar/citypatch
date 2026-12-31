import {block} from '../mall/shape.js'
import {terrace} from './decks.js'

const {max,abs,min}=Math

function stepHeight(depth){
  return terrace+max(0,.5+depth/.406)*.159
}

function stage(data,x,z,w,d,steps){
  const treads=[]
  for(let i=0;i<steps;i++){
    const y=terrace+.159*i
    const width=w-i*.812,depth=d-i*.812
    const cap=block(data,x,z,width,depth,y-.07,y+.159)
    cap.roofY=(a,b)=>min(cap.h,stepHeight(min(w/2-abs(a-x),d/2-abs(b-z))))
    treads.push({w:width,d:depth,y})
  }
  return {x,z,w,d,treads,h:steps*.159}
}

export function garden(data,site){
  site.stages=[stage(data,1371.72,4667.26,36.16,10.51,6),stage(data,1373.61,4716.33,39.13,22.14,10)]
  const boxes=[],benches=[],visitors=[]
  function plant(x,z,w,d,h,kind){
    const y=gardenDeck(site,x,z,terrace)
    block(data,x,z,w,d,y-.012,y+h)
    boxes.push({x,y,z,w,d,h})
    if(kind)site.trees.push({x,y:y+h-.06,z,h:kind==='cypress'?3.46:4.53,kind})
  }
  function bench(x,z,w,s){
    const y=gardenDeck(site,x,z,terrace)
    block(data,x,z,w,.665,y,y+.494)
    block(data,x,z-s*.303,w,.093,y+.494,y+.9)
    benches.push({x,y,z,w,s})
  }
  const subject={x:1512.6875,z:4570.65625}
  function lane(a,b,c,d,spacing){
    const y=gardenDeck(site,a,b,terrace)
    visitors.push({from:[a,b],to:[c,d],y,spacing,open:9.98,close:22,kind:'tower',subject,social:true})
  }
  for(const x of [1344.62,1350.53,1356.44,1362.35,1368.26,1374.17,1380.08,1385.99]){
    plant(x,4660.52,5.62,.616,.483)
  }
  for(const z of [4681.63,4687.02,4692.41,4697.8,4703.19,4708.58,4713.97,4719.36,4724.75,4730.14]){
    plant(1406.16,z,.562,5.16,.477)
  }
  for(const x of [1357.96,1385.48])plant(x,4667.43,2.89,2.94,.581)
  for(const x of [1362.55,1380.38])bench(x,4670.024,4.25,-1)
  for(const z of [4668.16,4673.56,4681.16,4693.47,4701.42,4716.6,4726.1]){
    plant(1343.73,z,2.785,3.573,.57,'fruit')
  }
  for(const z of [4702.68,4712.21,4721.74,4731.27])plant(1398.34,z,2.417,3.76,.662,'ginkgo')
  for(const x of [1361.21,1374.13,1386.79]){
    plant(x,4717.37,3.72,2.99,.593,'scholar')
    bench(x,4715.46,3.77,-1)
    bench(x,4719.28,3.77,1)
  }
  lane(1351.77,4661.38,1388.75,4661.38,2.738)
  lane(1360.68,4665.971,1382.75,4665.971,3.43)
  lane(1390.47,4663.02,1391.79,4671.8,2.25)
  lane(1404.69,4681,1404.69,4728,3.367)
  lane(1393.9,4684.43,1394.67,4727.67,5.43)
  lane(1349.49,4663.37,1349.49,4726,6.2)
  lane(1354.31,4701.7,1391.71,4701.7,4.78)
  lane(1361.13,4711.43,1386.32,4711.43,4.25)
  lane(1360.36,4721.43,1387.01,4721.43,5.182)
  Object.assign(site,{boxes,benches})
  return visitors
}

export function gardenDeck(site,x,z,y){
  if(y<terrace||x<1353||x>1394||z<4661||z>4728)return y
  for(const f of site.stages){
    const dx=f.w/2-abs(x-f.x),dz=f.d/2-abs(z-f.z)
    const margin=min(dx,dz)
    if(margin<0)continue
    return max(y,min(terrace+f.h,stepHeight(margin)))
  }
  return y
}
