import {overlook} from './mirror.js'
import {terraceGarden} from './terrace.js'
import {square} from './square.js'
import {plantRooms} from './upper.js'
import {hips} from './roof.js'
import {Masonry} from '../heritage/mesh.js'
import {envelope} from './envelope.js'
import {decks,interiors,stalls} from './interior.js'
import {surface} from './material.js'

export function* drawJoy(root,data,tile,level,uniforms){
  const {joy}=data
  const site=joy.tiles.get(tile.id)
  if(!site)return
  const structure=new Masonry(level),rail=new Masonry(level)
  square(root,structure,data,site)
  terraceGarden(root,structure,site,uniforms)
  if(level>0)overlook(root,data,structure,uniforms)
  yield
  yield* envelope(structure,rail,site)
  yield
  yield* hips(structure,site.roofs)
  yield* plantRooms(structure,site)
  yield
  decks(structure,site,level===2)
  yield
  const shell=structure.mesh(surface(uniforms,joy))
  shell.name='Qujiang Joy City'
  root.add(shell)
  if(rail.used){
    const glass=rail.mesh(surface(uniforms,joy,true))
    glass.name='Joy City gallery and terrace glass'
    glass.castShadow=false
    root.add(glass)
  }
}

export function* gallery(root,data,uniforms){
  const {joy}=data
  const {site}=joy
  function add(batch,title,clear=false){
    const mesh=batch.mesh(surface(uniforms,joy,clear))
    mesh.name='Joy City / '+title
    mesh.castShadow=mesh.receiveShadow=false
    root.add(mesh)
  }
  const structure=new Masonry(2),glass=new Masonry(2)
  interiors(structure,glass,site)
  add(structure,'landings')
  yield
  for(let i=0;i<=4;i++){
    const shops=new Masonry(2)
    yield* stalls(shops,glass,site,i)
    add(shops,'shops '+i)
    yield
  }
  add(glass,'railings and shop windows',true)
}
