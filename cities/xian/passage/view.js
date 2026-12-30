import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {granite} from '../render/finishes.js'
import {wayfinding} from './signs.js'
import {finish} from './material.js'
import {box,point,stair} from './stairs.js'
import {drawShelters} from './shelter.js'
import {boards} from './boards.js'

const metal=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
const lamps=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
const {min}=Math

function shell(hall,k){
  const {base,roof,boundary}=hall
  const shape=boundary.map(([x,z])=>new T.Vector2(x,z))
  for(const corners of T.ShapeUtils.triangulateShape(shape,[])){
    const p=y=>corners.map(i=>[shape[i].x,y,shape[i].y])
    k.floor.face(0xada89b,...p(base))
    k.ceiling.face(0xffffff,...p(roof))
  }
  for(const line of hall.walls){
    const {len}=line
    const strip=(kit,d,y,h,color)=>{
      const a=base+y,b=a+h
      kit.face(color,point(line,0,d,a),point(line,len,d,a),point(line,len,d,b),point(line,0,d,b))
    }
    strip(k.wall,0,0,roof-base,0xe1dbce)
    for(const side of [-1,1]){
      strip(k.wall,side*.017,0,.36,0x4f5659)
      strip(k.rail,side*.018,.36,.028,0x957847)
      strip(k.rail,side*.017,2.79,.144,0x805533)
      strip(k.rail,side*.024,2.83,.035,0xdebc7c)
    }
    if(len<.08)continue
    box(k.rail,0x554539,line,len*.5,0,roof-.13,.21,.22,len+.035)
    box(k.light,0xffeac4,line,len*.5,0,roof-.246,.169,.027,len+.009)
  }
}

export function guide(k,f,base){
  // Narrow raised bars and a field of studs at the next junction.
  function strip(a,b,u,v,h,color){
    const p=(t,c)=>point(f,t,c,base+h)
    k.rail.face(color,p(a,u),p(b,u),p(b,v),p(a,v))
  }
  const end=f.len-.195
  strip(.185,end,-.157,.157,.006,0xb39a60)
  for(let i=-2;i<=2;i++){
    const c=i*.059
    strip(.197,end-.011,c-.013,c+.013,.011,0xdbc386)
  }
  for(const j of [0,f.len]){
    strip(j-.201,j+.201,-.201,.201,.009,0xcab072)
    for(let i=-2;i<=2;i++){
      const c=i*.078
      strip(j-.15,j+.15,c-.018,c+.018,.014,0xedd091)
    }
  }
}

function directory(f,t,words,roof,k,signs){
  const width=3.34,y=roof-.49
  box(k.rail,0x243031,f,t,0,y,width+.084,.675,.141)
  for(const side of [-1,1]){
    box(k.rail,0x41403e,f,t,1.17*side,roof-.144,.051,.303,.066)
    signs?.sign(f,t-side*.076,y,width,words[side===1?0:1],0,side)
  }
}

function station({line:f,code},base,k,signs){
  const n=code==='213'?2:6
  const accent=n===2?0xc12b2c:0x54348a
  box(k.rail,0x17232a,f,7.86,0,base+1.64,5.82,3.28,.166)
  box(k.rail,0x1b3841,f,7.76,0,base+1.66,4.76,2.21,.06)
  for(let j=-2;j<=2;j++){
    const c=j*1.15
    box(k.rail,0xbcc1bf,f,7.6,c,base+1.35,.159,2.7,.205)
    box(k.rail,accent,f,7.52,c,base+1.86,.184,.31,.033)
    box(k.rail,0x5d666c,f,7.46,c,base+.443,.21,.882,.632)
    box(k.rail,0xabb4b5,f,7.46,c,base+.926,.222,.096,.641)
    box(k.light,0x6bf4b0,f,7.106,c,base+.77,.124,.071,.029)
  }
  box(k.rail,accent,f,7.67,0,base+1.17,5.42,.139,.136)
  box(k.light,0xffeeca,f,7.48,0,base+2.27,4.74,.07,.28)
  box(k.rail,0x263133,f,5.5,0,base+2.795,5.82,.995,.331)
  box(k.light,accent,f,5.5,0,base+3.32,5.82,.123,.361)
  signs?.sign(f,5.318,base+2.799,4.82,'metro',0,1,n)
}

function gallery(root,hall,k,signs){
  const {tracks,base,roof}=hall
  shell(hall,k)
  boards(root,hall,k)
  for(const f of tracks)guide(k,f,base)
  for(const route of hall.rails)station(route,base,k,signs)
  for(const f of tracks){
    if(f.len<33)continue
    const words=f.z>0?(f.x< -40?['southstreet','square']:['eaststreet','southstreet']):
      f.x< -50?['tower','north']:['northstreet','eaststreet']
    directory(f,min(9.8,f.len*.28),words,roof,k,signs)
  }
  for(const [part,title,kind] of [
    ['floor','Polished underpass floor','paving'],
    ['ceiling','Perforated metal ceiling and light wells','soffit'],
    ['wall','Limestone dado and skirting','quarry']
  ]){
    const m=finish(kind,hall)
    const piece=k[part].put(root,title,false,m)
    piece.geometry.addEventListener('dispose',()=>m.dispose())
  }
}

export function drawPassage(root,data,level,u){
  const hall=data.passage
  const k={}
  for(const key of ['floor','ceiling','wall','lining','outer','metal','rail','light'])k[key]=new CityKit()
  const detail=level>0
  const signs=detail&&wayfinding(root)
  if(detail)gallery(root,hall,k,signs)
  for(const f of hall.stairs)stair(f,hall.roof,k,detail,signs)
  drawShelters(root,u,hall.stairs,k,level,signs)
  const material=finish('stairs',hall)
  const steps=k.lining.put(root,'Bell Tower stairways',false,material)
  steps.geometry.addEventListener('dispose',()=>material.dispose())
  if(level>=0){
    k.outer.put(root,'Granite parapets',detail,granite(u))
    k.metal.put(root,'Stair guards',detail)
  }
  if(detail){
    k.rail.put(root,'Bronze trim, guiding paths and handrails',false,metal)
    k.light.put(root,'Passage lighting',false,lamps)
    signs?.put()
  }
}
