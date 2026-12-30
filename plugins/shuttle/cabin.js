import {Group} from 'three'
import {batch,finishes} from './shapes.js'
import {body,seats,doorway,leaf} from './interior.js'
import {placards} from './placards.js'
import {cab} from './cab.js'
import {floor,displays} from './displays.js'

function geometry(root,mats){
  const fixed=batch(root,mats)
  const doors=[]
  body(fixed)
  seats(fixed)
  cab(fixed)
  for(const side of [-1,1]){
    doorway(fixed,side)
    for(const k of [-1,1]){
      const wing=new Group()
      const panels=batch(wing,mats)
      leaf(panels,side,k)
      panels.put()
      doors.push({side,k,wing})
      root.add(wing)
    }
  }
  fixed.put()
  return doors
}

export function cabin(ctx,names){
  const root=new Group()
  const materials=finishes()
  const doors=geometry(root,materials)
  floor(root)
  placards(root,doors,ctx.t)
  const update=displays(root,ctx.t,names)
  root.visible=false
  ctx.stage.add(root)
  function draw(r){
    const p=r?.pose
    root.visible=!!(p&&(r.phase!=='platform'||r.queued&&r.second>=r.current.at-.14))
    if(!root.visible)return
    root.position.copy(p)
    root.rotation.set(p.roll,p.yaw,p.slope,'YZX')
    for(const {side,k,wing} of doors){
      const gap=side===r.current.side?p.aperture:0
      wing.position.z=side*.164*Math.min(1,gap/.178)
      wing.position.x=k*.794*Math.max(0,(gap-.178)/.822)
    }
    update(r)
  }
  function dispose(){
    ctx.stage.remove(root)
    const textures=new Set(),coats=new Set()
    root.traverse(m=>{
      m.geometry?.dispose()
      if(!m.material)return
      coats.add(m.material)
      if(m.material.map)textures.add(m.material.map)
    })
    for(const t of textures)t.dispose()
    for(const m of coats)m.dispose()
  }
  return {draw,dispose}
}
