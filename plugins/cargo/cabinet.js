import {BoxGeometry,Group,Mesh,MeshStandardMaterial} from 'three'
import {plinth} from './plinth.js'

// A tabletop gantry. All cabinets in the same city share the three score lights.
export function install({physics,sites,stage}){
  const unit=new BoxGeometry(),model=new Group(),materials=[]
  function paint(color){
    const surface=new MeshStandardMaterial({color,roughness:.54,metalness:.16})
    materials.push(surface)
    return surface
  }
  const hull=paint(0x164156),rail=paint(0xffb126),edge=paint(0xffe9b1),wire=paint(0x182636)
  const cargo=[paint(0xe55238),paint(0x16a68a),paint(0x5877da)]
  const lights=cargo.map(()=>paint(0x163342))
  function box(mat,x,y,z,w,h,d){
    const mesh=new Mesh(unit,mat)
    mesh.scale.set(w,h,d)
    mesh.position.set(x,y,z)
    mesh.castShadow=mesh.receiveShadow=true
    model.add(mesh)
  }
  box(wire,0,.045,0,.77,.15,.58)
  box(hull,0,.46,0,.69,.74,.5)
  box(rail,0,.18,0,.7,.055,.51)
  box(edge,0,.84,0,.85,.085,.6)
  box(hull,0,.91,0,.85,.065,.6)
  for(const side of [-1,1]){
    box(rail,side*.37,1.26,0,.06,.65,.11)
    box(wire,side*.37,1,0,.082,.12,.14)
    box(wire,.1+side*.082,1.42,0,.011,.27,.011)
  }
  box(rail,0,1.59,0,.9,.106,.18)
  box(wire,.1,1.54,0,.23,.096,.21)
  box(edge,.1,1.3,0,.244,.033,.156)
  for(let i=0;i<3;i++){
    const x=i===2?.1:i===1?.148:-.15,y=i===2?1.222:1.008
    box(cargo[i],x,y,0,.26,.124,.15)
    for(let n=-2;n<=2;n++)box(cargo[i],x+.044*n,y,.076,.012,.1,.012)
    box(wire,(i-1)*.18,.63,.26,.144,.124,.036)
    box(lights[i],(i-1)*.18,.63,.284,.104,.083,.015)
  }
  box(wire,-.15,.97,.2,.027,.08,.027)
  box(cargo[0],-.15,1.016,.2,.059,.057,.059)
  box(rail,.16,.956,.2,.086,.028,.086)
  const cabinets=sites.map(site=>{
    const footprint=plinth(site)
    physics.block(...footprint)
    const cabinet=model.clone()
    cabinet.rotation.y=-(site.yaw??0)
    cabinet.position.set(footprint[0],site.y,footprint[1])
    stage.add(cabinet)
    return cabinet
  })
  return {
    display(best){
      lights.forEach((m,i)=>m.emissive.setHex(best[i]?0x62ffd8:0))
    },
    dispose(){
      for(const cabinet of cabinets)stage.remove(cabinet)
      for(const item of [unit,...materials])item.dispose()
    }
  }
}
