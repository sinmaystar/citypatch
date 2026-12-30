import {Group} from 'three'
import {Fabric} from '../stations/mesh.js'
import {body} from './body.js'
import {equipment} from './equipment.js'
import {finish} from './finish.js'
import {lengths,doors} from './formation.js'
import fleet from './fleet.json' with {type:'json'}

export {lengths,doors}

// Each root is halfway between coupling planes. The route controller
// pitches and turns all roots in the direction of travel, including the tail.
export function rolling(line,level,uniforms,outbound=true){
  const formation=lengths(line),offsets=doors(line)
  const material=finish(line,fleet[line],uniforms,outbound)
  const cars=[],geometries=new Set()
  for(const [i,length] of formation.entries()){
    const root=new Group()
    const tail=i===formation.length-1,cab=i===0||tail
    const rear=i>=formation.length/2
    if(rear&&!cab){
      root.add(cars[formation.length-1-i].root.children[0].clone())
    }else{
      const m=new Fabric({x:0,y:0,z:0,c:1,s:0},level)
      const car={line,cab,tail,length,doors:offsets[tail?0:i],pantograph:i===1&&line!==0}
      body(m,car)
      equipment(m,car)
      const mesh=m.put(root,material,m.close?1:-1)
      mesh.name=line?'Xi’an Metro '+line:'Gaoxin SkyShuttle'
      geometries.add(mesh.geometry)
    }
    if(rear)root.children[0].rotation.y=Math.PI
    cars.push({root,length})
  }
  return {cars,dispose(){
    for(const g of geometries)g.dispose()
    material.dispose()
  }}
}
