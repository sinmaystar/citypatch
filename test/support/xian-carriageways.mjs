import assert from 'node:assert/strict'
import {laneCount} from '../../cities/xian/transit/signals.js'

// These IDs address the in-game bus network, after the obsolete barbican
// walkway has been removed. Check the whole approach at the market, the
// terminal, footbridges and survey boundary as well as under each gate.
const approaches=[25812,25832,88454,70614,33649,29783,53015,20910,37084,45764,46307,46313]

export function carriageways(data){
  const paths=new Set(approaches.map(i=>data.ways[i]))
  for(const f of data.ways){
    if(f.type<=18&&!(f.flags&2)&&f.gate&&!f.bore)paths.add(f)
  }
  for(const i of [45764,46307,46313])assert.equal(laneCount(data.ways[i]),2)
  let samples=0
  for(const f of paths){
    const p=f.pts,count=f.h<5.1?1:laneCount(f)
    for(let k=2;k<p.length;k+=2){
      const x=p[k-2],z=p[k-1],dx=p[k]-x,dz=p[k+1]-z,d=Math.hypot(dx,dz)
      if(!d)continue
      const n=Math.ceil(d/.54)
      for(let j=0;j<=n;j++)for(let lane=0;lane<count;lane++){
        const v=f.h*((lane+.5)/count-.5)
        const a=x+j*dx/n-v*dz/d,b=z+j*dz/n+v*dx/d
        const blocked=data.push({x:a,z:b},data.roadY(f,a,b),1.33,3.44,.18)
        assert.equal(blocked,false,'Traffic lane meets a wall at '+[a,b])
        samples++
      }
    }
  }
  assert.ok(samples>14000)
  console.log('Xi’an lane clearances',{paths:paths.size,samples})
}
