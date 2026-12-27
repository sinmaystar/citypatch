// Preserve the two distinct OSM loops per pavilion. A building footprint
// and the outer perimeter of its shore link are separate physical objects.
import {sg,city} from '../../../../test/sg-build-data.mjs'
import {writeFileSync} from 'node:fs'
const data={}
for(const [key,name] of [['north','Crystal Pavilion North'],['south','Apple Marina Bay Sands']]){
  const f=city.find(f=>f.name===name)
  if(!f)throw Error('Missing '+name)
  const X=f.x,Z=f.z
  const pier=sg.ways.find(q=>q.flags&32 && q.left<X&&q.right>X&&q.top<Z&&q.bottom>Z)
  const polygon=g=>Array.from({length:g.pts.length/2},(_,i)=>[
      +(g.pts[2*i]-X).toFixed(3),+(g.pts[2*i+1]-Z).toFixed(3)
  ])
  const wall=polygon(f),deck=polygon(pier).slice(0,-1)
  data[key]={name,X,Z,wall,deck,bounds:[pier.left,pier.right,pier.top,pier.bottom]}
}
writeFileSync(new URL('./island-survey.json',import.meta.url),JSON.stringify(data)+'\n')
