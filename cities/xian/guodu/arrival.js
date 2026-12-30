import {LOD} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {P,letters,material,inscriptionDepth} from './material.js'

// The information stand remains outside the through lane year-round.
// In September a red runner and an extra face mark the intake.
export function arrivals(s,level,uniforms){
  const b=new Masonry(level)
  const g=b.facade(s)
  g.floor(-1.73,-8.516,1.372,.793,.016,P.carmine)
  for(const u of [-1.623,1.271])g.floor(u,-8.516,u+.033,.793,.024,P.brass)
  g.box(-3.37,.007,-4.112,3.126,.176,.712,P.carmine)
  g.wall(-4.824,.163,-1.916,.606,-3.854,P.ink)
  letters(g,'welcome',-3.37,.272,-3.833,2.708,.231,P.gold)
  g.box(-1.19,2.607,-35.708,6.456,.65,.052,P.carmine)
  letters(g,'welcome',-1.19,2.713,-35.655,5.813,.443,P.paper)
  const south=b.facade(s,2)
  letters(south,'welcome',1.19,2.713,35.756,5.813,.443,P.paper)
  const group=new LOD(),mesh=b.mesh(material(uniforms))
  mesh.customDepthMaterial=inscriptionDepth(mesh.customDepthMaterial,uniforms)
  mesh.name='September at XISU'
  group.add(mesh)
  group.layers.enableAll()
  group.update=()=>{mesh.visible=uniforms.xaMonth.value===9}
  group.update()
  return group
}
