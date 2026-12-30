import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {granite,luminous} from '../render/finishes.js'
import {finish} from '../passage/material.js'
import {box,point} from '../passage/stairs.js'
import {guide} from '../passage/view.js'
import {directory} from './signs.js'
import {portals} from './portals.js'
import {reliefs} from './reliefs.js'
import {concourse} from './concourse.js'

const satin=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
const glass=new T.MeshPhongMaterial({color:0x89bbc5,shininess:92,opacity:.38,
  transparent:true,depthWrite:false,side:T.DoubleSide})

function gallery(hall,k,signs,open){
  const {base,roof,boundary}=hall
  const shape=boundary.map(([x,z])=>new T.Vector2(x,z))
  for(const indices of T.ShapeUtils.triangulateShape(shape,[])){
    const plane=y=>indices.map(i=>[shape[i].x,y,shape[i].y])
    k.paving.face(0xb1a99b,...plane(base))
    k.soffit.face(0xffffff,...plane(roof))
  }
  for(const f of hall.walls){
    const {len}=f
    function strip(kit,shade,offset,h,b){
      const p=(t,y)=>point(f,t,offset,base+y)
      kit.face(shade,p(0,h),p(len,h),p(len,b),p(0,b))
    }
    strip(k.quarry,0xf3e9dc,0,0,roof-base)
    strip(k.rail,0x373c40,-.012,0,.157)
    strip(k.rail,0xba863d,-.018,.154,.174)
    strip(k.rail,0x7c322c,-.025,2.815,2.97)
    strip(k.rail,0xe3bd88,-.029,2.887,2.912)
    box(k.rail,0x464447,f,len/2,0,roof-.143,.29,.286,len+.032)
    box(k.light,0xffefcf,f,len/2,-.069,roof-.303,.151,.036,len+.02)
  }
  for(const f of hall.tracks)guide(k,f,base)
  reliefs(hall,k)
  concourse(hall,k,signs,open)
}

export function drawYongning(root,data,level,u){
  const hall=data.yongning
  const k={}
  for(const part of ['stone','steel','light','rail','panes','lamps','paving','quarry','soffit','stairs'])k[part]=new CityKit()
  // The farthest canopy is 142 m from the tile centre. Only the
  // nearest band can show the concourse or its signs from a stair.
  const detail=level===2
  const signs=detail?directory(root):undefined
  if(detail)gallery(hall,k,signs,!!data.metro.colours)
  portals(hall,k,signs,level)
  for(const part of ['paving','quarry','soffit','stairs']){
    if(!k[part].p.length)continue
    const m=finish(part,hall)
    const mesh=k[part].put(root,'South Gate passage '+part,false,m)
    mesh.geometry.addEventListener('dispose',()=>m.dispose())
  }
  k.rail.put(root,'Stainless handrails and reliefs',false,satin)
  k.light.put(root,'Underpass lighting',false,lamps)
  k.stone.put(root,'South Gate stone balustrades',detail,granite(u))
  k.steel.put(root,'Yongningmen canopies',detail)
  k.panes.put(root,'Curved glass',false,glass)
  k.lamps.put(root,'Station lamps',false,luminous(u,1.41))
  signs?.put()
}
