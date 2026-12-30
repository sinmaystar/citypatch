import {palmCourt,lobbyGlass} from './palms.js'
import {arrivals} from './arrival.js'
import {faculty} from './faculty.js'
import {languageLab,facultyDoor} from './seminar.js'
import {offset} from './campus.js'
import {grove,pavers,limewash} from './glade.js'
import {accessSlope,studentCentre,latticeGlass} from './union.js'
import {unionWing,studentServices,cardOffice,cardTerminal,unionShop} from './kiosks.js'
import {pitch,goal,corner} from './pitch.js'
import {workout,bleacherRail} from './fitness.js'
import {arena} from './arena.js'
import {teamBench,bleachers,kitRoom} from './terrace.js'
import {directory,noticeCase,pot,drinksMachine} from './commons.js'
import {oval,tennis,storage} from './track.js'
import {arcadeGate,canopy,slab,support} from './arcade.js'
import {campusKiosk} from './counters.js'
import {lounge,direction,outlet,lockers,islandSeat} from './halls.js'
import {netting} from './net.js'
import {acrylic,volleyball,wire,flood} from './fields.js'
import {gym,bollard} from './gym.js'
import {marketGround,marketGate,festoon,dinner} from './lanterns.js'
import {stand} from './carts.js'
import {pavilion,tablet,booth} from './pavilion.js'
import {gateFence,steelLamp,fountainCourt} from './avenue.js'
import {drum,flagCourt,stairBorder} from './rotunda.js'
import {cafe} from './atrium.js'
import {Group,DoubleSide,MeshLambertMaterial} from 'three'
import {streetLight,kerbPost,westGate,campusWall} from './west.js'
import {parked} from '../kerbside/cycles.js'
import {windshield,bays,stopper,parkingSign} from './parking.js'
import {siteDetail} from '../render/site-detail.js'
import {Masonry} from '../heritage/mesh.js'
import {contacts} from '../cultural/shade.js'
import {P,material,inscriptionDepth} from './material.js'
import {pad,deck,step,bench,hedge,lamp} from './courts.js'
import {academicFace} from './wing-view.js'
import {snnu,lobby} from './normal-library.js'
import {pool,fan,islet,boulder,stoneBook,mast} from './garden.js'
import {nwu,teaching,seal,northGate} from './portico.js'
import {reading,classroom} from './inside.js'

const draw={
  faculty,languageLab,facultyDoor,palmCourt,
  grove,pavers,limewash,
  accessSlope,unionWing,studentServices,studentCentre,cardOffice,cardTerminal,unionShop,
  pitch,goal,corner,workout,bleacherRail,
  arena,teamBench,bleachers,kitRoom,
  directory,noticeCase,pot,drinksMachine,
  oval,tennis,storage,arcadeGate,slab,support,campusKiosk,lounge,direction,outlet,lockers,islandSeat,
  acrylic,volleyball,wire,flood,gym,bollard,
  marketGround,marketGate,festoon,dinner,stand,
  streetLight,kerbPost,westGate,campusWall,parked,bays,stopper,parkingSign,
  pavilion,tablet,booth,gateFence,steelLamp,fountainCourt,
  drum,flagCourt,stairBorder,cafe,pad,deck,step,bench,hedge,lamp,nwu,teaching,seal,northGate,reading,classroom,
  snnu,lobby,pool,fan,islet,boulder,stoneBook,mast,academicFace
}
const rooms=new Set(['palmCourt','facultyDoor','languageLab','cardOffice','unionShop','arena','teamBench','bleachers','kitRoom',
  'campusKiosk','lounge','direction','lockers','islandSeat','reading','classroom','lobby','cafe'])
const vinyl=new MeshLambertMaterial({color:0xc3d7e2,opacity:.174,transparent:true,depthWrite:false,side:DoubleSide,flatShading:true})
const minLevel={
  facultyDoor:0,languageLab:0,palmCourt:0,
  grove:0,pavers:0,limewash:1,
  cardOffice:0,cardTerminal:0,unionShop:0,
  goal:0,corner:0,workout:0,bleacherRail:0,
  arena:0,teamBench:0,bleachers:0,kitRoom:0,
  directory:0,noticeCase:0,pot:0,drinksMachine:0,
  tennis:0,campusKiosk:0,lounge:0,direction:0,outlet:0,lockers:0,islandSeat:0,
  acrylic:0,volleyball:0,wire:0,flood:0,bollard:0,pad:0,dinner:0,stand:0,festoon:0,
  bays:0,stopper:1,parkingSign:0,
  marketGround:0,parked:1,streetLight:1,kerbPost:1,gateFence:0,steelLamp:0,
  fountainCourt:0,bench:1,lamp:1,hedge:0,reading:0,classroom:0,lobby:0,cafe:0
}
function batch(sites,level,uniforms){
  const b=new Masonry(level)
  let clear,fabric,goals
  for(const s of sites){
    if(level<(minLevel[s.kind]??-2))continue
    const g=b.facade(s)
    if(s.blocks)for(const [x,y,z,w,h,d,p] of s.blocks)g.box(x,y,z,w,h,d,P[p])
    let panel
    if(level>=1&&(s.kind==='wire'||s.kind==='tennis'||s.kind==='volleyball')){
      fabric??=new Masonry(level)
      panel=fabric.facade(s)
    }
    if(level>=1&&s.kind==='goal'){
      goals??=new Masonry(level)
      panel=goals.facade(s)
    }
    draw[s.kind](g,s,panel)
    if(level>=1&&s.kind==='palmCourt'){
      clear??=new Masonry(level)
      lobbyGlass(clear.facade(s))
    }
    if(level>=1&&s.kind==='studentCentre'){
      clear??=new Masonry(level)
      latticeGlass(clear.facade(s))
    }
    if(level>=1&&s.kind==='arcadeGate'){
      clear??=new Masonry(level)
      canopy(clear.facade(s),s)
    }
    if(level===2&&s.canopy){
      clear??=new Masonry(level)
      windshield(clear.facade(s))
    }
  }
  if(!b.used)return
  const mesh=b.mesh(material(uniforms))
  if(level>=0)mesh.customDepthMaterial=inscriptionDepth(mesh.customDepthMaterial,uniforms)
  if(clear){
    const panels=clear.mesh(vinyl)
    panels.castShadow=panels.receiveShadow=false
    panels.name='Guodu / glazing'
    mesh.add(panels)
  }
  if(fabric)mesh.add(netting(fabric))
  if(goals)mesh.add(netting(goals,true))
  mesh.name='Guodu'
  return mesh
}

export function drawGuodu(root,data,tile,level,uniforms){
  const sites=data.guodu.tiles.get(tile.id)
  if(!sites)return
  if(level<2){
    const mesh=batch(sites,level,uniforms)
    if(mesh)root.add(mesh)
    return
  }
  const groups=new Map(),shade=[]
  const emitters=root.userData.emitters??=[]
  for(const s of sites){
    const {x,y,z,kind}=s
    const room=rooms.has(kind)
    const id=room?kind:Math.floor(x/64)+4096*Math.floor(z/64)
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(s)
    if(kind==='flood')emitters.push({x,y,z,r:17.32,gain:1.19,k:1})
    if(kind==='steelLamp')emitters.push({x,y,z,r:9.1,gain:.78,k:1})
    if(kind==='lamp'){
      emitters.push({x,y,z,r:7.4,gain:.72,k:1})
      shade.push(s)
    }
    if(kind==='stand'||kind==='dinner')shade.push({...s,kind:'bed'})
    if(kind==='stand')emitters.push({x,y,z,r:5.62,gain:.79,k:2})
    if(kind==='parked')shade.push({...s,kind:'bed',w:1.45,d:.51})
    if(kind==='bench')shade.push({...s,kind:'bed',w:1.17,d:.48})
    if(kind==='studentCentre'){
      if(uniforms.xaMonth)root.add(arrivals(s,2,uniforms))
      for(const dz of [4.1,12.08,25.91,34.49])emitters.push({x,y,z:z+dz,r:10.62,gain:.91,k:1})
    }
    if(kind==='palmCourt'){
      for(const v of [-6.926,-16.223,-24.961])emitters.push({...offset(s,0,v),y,r:14.438,gain:.949,k:1})
    }
    if(kind==='languageLab'){
      for(const v of [-4.61,-12.81,-21.74])emitters.push({...offset(s,0,v),y,r:13.93,gain:.82,k:1})
    }
    if(kind==='arena'){
      for(const dx of [-8.21,8.21])for(const dz of [-21,-7,7,21]){
        emitters.push({x:x+dx,y,z:z+dz,r:21.3,gain:.99,k:1})
      }
    }else if(room)emitters.push({x,y,z,r:10.4,gain:.67,k:2})
  }
  contacts(root,data,shade)
  for(const list of groups.values()){
    const near=batch(list,2,uniforms)
    const room=rooms.has(list[0].kind)
    const mid=batch(list,room?1:0,uniforms)??new Group()
    root.add(siteDetail(near,mid,uniforms.xaRaster,room?.096:.244))
  }
}
