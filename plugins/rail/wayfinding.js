import * as T from 'three'
import {t as msg} from './messages.js'
import {color,departingService} from './network.js'

export function heading(service,q){
  if(!service.loop)return msg('direction',{station:service.last.zh})
  const first=service.byCode.get(q.code)
  let call=first.next
  while(call!==q&&!call.other)call=service.byCode.get(call.code).next
  return msg('loopVia',{station:(call===q?first.next:call).zh})
}

export function platformGuide(service,q){
  const next=service?.byCode.get(q.code)?.next
  if(!next)return
  const arrival=service.arrival(q)
  return {
    direction:heading(service,q),
    next:msg('displayNextStop',{station:next.zh}),
    arrival:arrival.docked?msg('trainAtPlatform'):msg('trainArrival',{count:arrival.seconds})
  }
}

export function platformSigns(stage){
  const root=new T.Group()
  root.name='MRT platform departure boards'
  stage.add(root)
  const plane=new T.PlaneGeometry()
  const slots=new Map()
  let station

  function panel(dir){
    let slot=slots.get(dir)
    if(slot)return slot
    const canvas=document.createElement('canvas')
    canvas.width=768;canvas.height=176
    const paint=canvas.getContext('2d')
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    slot={paint,map,material:new T.MeshBasicMaterial({map}),key:''}
    slots.set(dir,slot)
    return slot
  }

  function update(view){
    const q=view?.station
    if(q!==station){
      root.clear()
      station=q
      for(const mount of q?.signMounts??[]){
        const {dir,layer,x,y,z,yaw,width,height}=mount
        const mesh=new T.Mesh(plane,panel(dir).material)
        mesh.position.set(x,y,z)
        mesh.scale.set(width,height,1)
        mesh.rotation.y=yaw
        mesh.layers.set(layer)
        if(!q.sub)mesh.layers.enable(5)
        mesh.userData.dir=dir
        root.add(mesh)
      }
    }
    if(!root.children.length)return
    for(const dir of [-1,1]){
      const guide=platformGuide(departingService(q,dir,view.loop),q)
      for(const mesh of root.children)if(mesh.userData.dir===dir)mesh.visible=Boolean(guide)
      if(!guide)continue
      const {direction,next,arrival}=guide,slot=panel(dir)
      const key=JSON.stringify([q.code,direction,next,arrival])
      if(key===slot.key)continue
      slot.key=key
      const c=slot.paint
      c.fillStyle='#102834';c.fillRect(0,0,768,176)
      c.fillStyle=color(q.route);c.fillRect(0,0,10,176)
      c.textBaseline='middle'
      c.font='750 50px system-ui,sans-serif'
      c.fillStyle='#f4faff';c.fillText(direction,29,53,708)
      c.font='650 38px system-ui,sans-serif'
      c.fillStyle='#ffd986';c.fillText(next,30,111,702)
      c.font='650 24px system-ui,sans-serif'
      c.fillStyle='#b1eee1';c.fillText(arrival,30,155,702)
      slot.map.needsUpdate=true
    }
  }

  update.dispose=()=>{
    stage.remove(root)
    for(const {map,material} of slots.values()){map.dispose();material.dispose()}
    plane.dispose()
  }
  return update
}
