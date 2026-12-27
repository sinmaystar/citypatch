import {Group,Mesh,MeshStandardMaterial,CylinderGeometry,BoxGeometry} from 'three'
import {stand} from './stand.js'

// Miniature lighthouse. Each solved chart lights another glass band.
export function install({stage,physics,sites}){
  const materials=[],shapes=[],models=[]
  const paint=(color,metalness=.15)=>{
    const m=new MeshStandardMaterial({color,metalness,roughness:.43})
    materials.push(m)
    return m
  }
  const teal=paint(0x123f42),red=paint(0xc33f2d),ivory=paint(0xffe0af)
  const brass=paint(0xc58a45,.46)
  const bands=[0,1,2].map(()=>paint(0x164c50))
  const lens=paint(0xffbc40)
  lens.emissive.setHex(0xf58916)
  const prototype=new Group()
  const part=(geometry,material,x,y,z)=>{
    shapes.push(geometry)
    const m=new Mesh(geometry,material)
    m.position.set(x,y,z)
    m.castShadow=m.receiveShadow=true
    prototype.add(m)
  }
  const rim=(y,r,h,mat,top=r)=>part(new CylinderGeometry(top,r,h,20),mat,0,y,0)
  rim(.041,.265,.15,teal)
  rim(.14,.247,.05,brass)
  rim(.285,.211,.24,teal,.174)
  rim(.445,.174,.08,brass,.168)
  rim(.565,.168,.16,ivory,.153)
  rim(.725,.153,.16,red,.138)
  rim(.877,.138,.144,ivory,.125)
  for(const [i,band] of bands.entries()){
    rim(.96+i*.075,.159,.024,brass)
    rim(.997+i*.075,.149,.051,band)
  }
  rim(1.212,.192,.075,teal,.237)
  rim(1.264,.237,.029,brass)
  rim(1.391,.139,.224,lens)
  for(let i=0;i<8;i++){
    const a=i*Math.PI*.25
    part(new BoxGeometry(.018,.241,.018),teal,.166*Math.cos(a),1.394,.166*Math.sin(a))
  }
  rim(1.516,.189,.046,teal)
  rim(1.614,.242,.15,red,.037)
  rim(1.703,.039,.055,brass)
  for(const site of sites){
    const volume=stand(site)
    physics.block(...volume)
    const model=prototype.clone()
    model.position.set(volume[0],site.y,volume[1])
    stage.add(model)
    models.push(model)
  }
  return {
    set(n){
      bands.forEach((m,i)=>{
        m.emissive.setHex(i<n?0x5ce8cc:0)
      })
    },
    dispose(){
      for(const model of models)stage.remove(model)
      for(const resource of [...materials,...shapes])resource.dispose()
    }
  }
}
