import {Group,Matrix4,Vector3} from 'three'
import {surveyView} from '../../engine/survey/stream.js'
import {contains,key,ringContains} from '../../engine/survey/data.js'
import {blastContacts,sceneContact,solidContact} from '../../engine/destruction/structure-contact.js'
import {pierFace,pierStrength,severPier} from '../../engine/destruction/structure-piers.js'
import {breachSteps,localRoof,structureFloors,structureLayout,structureWalls,wallPane,wallPosition} from '../../engine/destruction/structure-layout.js'
import {fallingSections,leanLimit,moveSection,startSection,structurePose,tiltStructure} from '../../engine/destruction/structure-collapse.js'
import {loosenRuin,settleRuin,structureRuin} from '../../engine/destruction/structure-ruin.js'
import {blockStyle} from '../survey/blocks.js'
import {drawDamageMarks,drawSections,drawStructure,releaseStructureArt} from './structure-art.js'
import {rubbleProps} from './rubble-props.js'

const {abs,floor,hypot,max,min,sqrt}=Math
const material={
  stone:{breach:155,stress:1,effect:'chip'},
  brick:{breach:124,stress:1.15,effect:'chip'},
  metal:{breach:188,stress:.79,effect:'metal'},
  wood:{breach:103,stress:1.24,effect:'chip'},
  glass:{breach:118,stress:1.1,effect:'glass'}
}
const cell=x=>floor(x/1024)
const identity=new Matrix4()

function distanceToPlan(p,{f,roof}){
  return hypot(max(0,f.left-p.x,p.x-f.right),max(0,f.top-p.z,p.z-f.bottom),max(0,p.y-roof-28)*.67)
}

function planCells(plan,visit){
  const {f}=plan
  for(let i=cell(f.left);i<=cell(f.right);i++){
    for(let j=cell(f.top);j<=cell(f.bottom);j++)visit(key(i,j))
  }
}

function openingContains(record,mark){
  if(mark.edge?.pier)return mark.edge.pier.broken
  if(!mark.edge)return record.deckHoles.some(hole=>hole.level===mark.level)&&
    !record.floors.some(piece=>piece.level===mark.level&&ringContains(piece.pts,mark.x,mark.z))
  return record.openings.some(hole=>hole.edge===mark.edge&&breachSteps(record.plan,mark.edge,hole).some(cut=>
    mark.u>=cut.left-.05&&mark.u<=cut.right+.05&&mark.y>cut.y-.05&&mark.y<cut.top+.05))
}

function directionOf(record,edge){
  const {leanX,leanZ}=record
  const length=hypot(leanX,leanZ)
  return length>.001?{x:leanX/length,z:leanZ/length}:{x:-edge.nx,z:-edge.nz}
}

function accumulate(cells,limit,region,hit,energy){
  if(region){
    region.energy+=energy
    return region
  }
  // Openings own their geometry for the rest of the session. A full
  // damage history only retires the oldest local energy accumulator.
  if(cells.length>=limit)cells.shift()
  const cell={...hit,energy}
  cells.push(cell)
  return cell
}

function deckHit(record,contact,energy){
  const p=contact.position
  const region=record.deckDamage.find(c=>c.level===contact.level&&hypot(c.x-p.x,c.z-p.z)<1.32)
  return accumulate(record.deckDamage,24,region,{x:p.x,z:p.z,level:contact.level},energy)
}

function wallHit(record,edge,contact,energy,pane){
  const {y}=contact.position,u=contact.u
  const region=record.wallDamage.find(c=>c.edge===edge&&hypot(c.u-u,c.level-y)<1.28&&
    (pane?c.pane?.left===pane.left&&c.pane.bottom===pane.bottom:!c.pane))
  return accumulate(record.wallDamage,64,region,{edge,u,level:y,pane},energy)
}

// A weak round sheds energy locally. Repeated hits only pass that load
// to the frame if they break the same piece. A blast loads the whole bay.
function frameLoad(cell,energy,strength,explosive,pane){
  if(cell.broken||cell.hole&&cell.hole.kind!=='pane'){
    const held=cell.held??0
    cell.held=0
    return energy+held
  }
  if(explosive)return energy
  if(pane)return max(0,energy-strength*.5)
  if(energy>=strength*.5)return energy
  cell.held=(cell.held??0)+energy
  return 0
}

export function structures({data,space,scene,solids,emit,blast,refresh,rubbleLoader}){
  const records=new Map(),bins=new Map(),moving=new Set(),visible=new Set(),dirty=new Set()
  const attached=new WeakSet()
  let version=0
  const structureKey=f=>data.structureKey?.(f)??f
  const lookup=f=>records.get(structureKey(f))
  const root=new Group()
  root.name='Damaged buildings and ruins'
  scene.add(root)
  const styleFor=f=>data.destructionBuildingStyle?data.destructionBuildingStyle(f):
    blockStyle(f,data.software||data.compact?1:2)
  let lastEye,propsDirty=false,lastCraterRev=0,lastFixtureRev=0
  const rubble=rubbleProps({
    root,
    compact:!!(data.compact||data.software),
    ...(rubbleLoader?{loadBytes:rubbleLoader}:{}),
    onReady:()=>{propsDirty=true}
  })

  function recordFor(f,style){
    const existing=lookup(f)
    if(existing)return existing
    const plan=structureLayout(data,f,style)
    if(!plan)return
    const r={plan,phase:'marked',stress:0,leanX:0,leanZ:0,lean:0,marks:[],openings:[],deckHoles:[],
      wallDamage:[],deckDamage:[],capacity:240+(plan.roof-plan.floor0)*15+sqrt(plan.area)*17,
      pose:identity}
    records.set(structureKey(f),r)
    lastEye=undefined
    planCells(plan,id=>{
      let cell=bins.get(id)
      if(!cell){cell=new Set();bins.set(id,cell)}
      cell.add(r)
    })
    return r
  }

  function show(r,detail,fine){
    if(!r.art){
      const group=new Group(),frame=new Group(),body=new Group(),marks=new Group(),base=new Group(),imprints=new Group()
      group.name=r.plan.f.name||'Survey building'
      frame.matrixAutoUpdate=false
      frame.add(body,marks)
      group.add(frame,base,imprints);root.add(group)
      r.art={group,frame,body,marks,base,imprints,detail,pieces:[],stage:-1}
      visible.add(r)
    }
    r.art.detail=detail
    r.art.fine=fine
    r.bodyDirty=r.marksDirty=true
    dirty.add(r)
  }

  function retire(r){
    releaseStructureArt(r.art.group)
    r.art.group.removeFromParent()
    r.art=undefined
    visible.delete(r)
  }

  function cull(p){
    const next=new Map()
    const {view,blocks,threshold}=surveyView(data,p)
    const maxView=view+128*Math.SQRT2
    for(let i=cell(p.x-maxView);i<=cell(p.x+maxView);i++){
      for(let j=cell(p.z-maxView);j<=cell(p.z+maxView);j++){
        for(const r of bins.get(key(i,j))??[]){
          if(next.has(r))continue
          const distance=distanceToPlan(p,r.plan)
          const close=r.art?.detail
          const near=distance<(r.phase==='ruin'?(close?86:68):(close?350:312))
          if(near){next.set(r,distance);continue}
          if(r.phase==='marked')continue
          const f=r.plan.f
          const tile=data.tile(f.x,f.z)
          const range=r.phase==='ruin'?680:f.h>threshold?view:blocks
          if(hypot(p.x-tile.x-128,p.z-tile.z-128)<range)next.set(r,Infinity)
        }
      }
    }
    for(const r of visible)if(!next.has(r))retire(r)
    for(const [r,distance] of next){
      const detail=distance<Infinity
      const limit=r.phase==='ruin'?(r.art?.fine?48:34):(r.art?.fine?64:48)
      const fine=r.phase!=='marked'&&distance<limit
      if(!r.art||detail!==r.art.detail||r.phase!=='falling'&&fine!==r.art.fine)show(r,detail,fine)
    }
  }

  function recolor(r){
    const a=r.art
    if(!a)return
    const {phase,plan,drop}=r
    if(r.bodyDirty){
      releaseStructureArt(a.body)
      releaseStructureArt(a.base)
      const view={detail:a.detail,fine:a.fine,anchor:a.base}
      if(phase==='falling'){
        const resting=new Group()
        a.body.add(resting)
        a.resting=resting
        a.stage=0
        if(r.floors.length)drawStructure(resting,plan,r.floors,view)
      }else{
        a.resting=undefined
        if(r.walls)drawStructure(a.body,plan,stationary(r),
          {...view,openings:r.openings,deckHoles:r.deckHoles})
      }
      const sections=activeSections(r)
      a.pieces=sections?drawSections(a.body,plan,sections,a.detail,a.fine):[]
    }
    if(r.marksDirty){
      releaseStructureArt(a.marks)
      releaseStructureArt(a.imprints)
      if(a.detail&&phase!=='falling'&&phase!=='ruin')drawDamageMarks(a,r,m=>openingContains(r,m))
    }
    if(phase==='falling'||r.loose){
      if(drop)while(a.stage<drop.stage)drawStructure(a.resting,plan,stationary(r,drop.waves[a.stage++]),{detail:false})
      for(const {batch,instance,section} of a.pieces){
        if(section.landed)batch.setVisibleAt(instance,false)
        else batch.setMatrixAt(instance,section.pose)
      }
    }
    a.frame.matrix.copy(phase==='falling'?identity:r.pose)
    a.frame.matrixWorldNeedsUpdate=true
  }

  function updatePieces(r){
    const replacing=r.phase==='marked'
    r.walls=structureWalls(r.plan,r.openings).concat(r.plan.piers)
    r.floors=structureFloors(r.plan,r.deckHoles)
    r.solidPieces=r.walls.concat(r.floors)
    r.tilt=undefined
    if(replacing)r.phase='open'
    publish(r)
    r.bodyDirty=r.marksDirty=true
    dirty.add(r)
    if(replacing){
      const {f}=r.plan,{x,z}=data.tile(f.x,f.z)
      version++
      for(const part of r.plan.style.attachments??[])attached.add(part)
      refresh(x+128,z+128)
      lastEye=undefined
    }
  }

  function stationary(r,pieces=r.solidPieces){
    return r.loose?pieces.filter(p=>!r.loose.has(p)):pieces
  }

  function activeSections({drop,loose}){
    if(!drop)return loose?.values()
    return loose?drop.sections.concat(...loose.values()):drop.sections
  }

  function publish(r){
    if(r.phase==='falling'){
      const {drop}=r
      const resting=r.floors.concat(...drop.waves.slice(0,drop.stage))
      solids.set(r.plan.f,stationary(r,resting),activeSections(r))
    }else if(r.lean>0&&r.phase!=='ruin'){
      const pieces=tiltStructure(r.solidPieces)
      r.tilt={pieces,pose:r.pose}
      solids.set(r.plan.f,r.floors.filter(p=>p.foundation),[r.tilt])
    }else solids.set(r.plan.f,stationary(r),r.loose?.values())
  }

  function turn(r,event,point,energy){
    const p=r.plan
    const {edge}=point
    const horiz=hypot(event.direction?.x??0,event.direction?.z??0)
    if(horiz>.1){
      r.leanX+=event.direction.x/horiz*energy
      r.leanZ+=event.direction.z/horiz*energy
    }
    if(!edge||point.y>p.floor0+max(4.2,p.floorHeight*1.65))energy*=.57
    r.stress+=energy
    if(r.phase==='marked'||r.phase==='failing')return
    const ratio=r.stress/r.capacity
    if(ratio>.54){
      if(r.phase==='open'){
        r.phase='straining'
        r.direction=directionOf(r,edge??r.entry?.edge??p.edges[0])
        r.maxLean=leanLimit(p,r.direction)
        emit('creak',point.world??point.position,1,event.direction)
      }
      r.leanGoal=r.maxLean*(.14+(ratio-.54)*.66)
      if(ratio>=1){
        r.phase='failing';r.age=0;r.leanGoal=r.maxLean
        r.chainDepth=event.kind==='collapse'?(event.chain??0)+1:0
        if(!r.entry&&edge&&!edge.pier)r.entry={edge,u:point.u}
      }
      moving.add(r)
    }
  }

  function scar(r,edge,point,event,pane,explosive,energy){
    const {x,y,z}=point.position
    const kind=explosive?'scorch':pane||r.plan.style.material==='glass'?'glass':'chip'
    const size=explosive?min(1.1,.31+energy*.0027):
      (event.kind==='rifle'?.19:event.kind==='cannon'?.145:event.kind==='melee'?.075:.098)*max(.56,1-(event.distance??0)/1300)
    const inside=edge&&!edge.pier&&(x-edge.x)*edge.nx+(z-edge.z)*edge.nz< -r.plan.thickness*.5
    const side=(edge?inside:event.direction?.y>0)?-1:1
    const existing=r.marks.find(m=>m.edge===edge&&m.side===side&&hypot(m.x-x,m.y-y,m.z-z)<size*.56)
    if(existing){
      existing.size=min(1.3,max(size,existing.size*1.07))
      if(explosive)existing.kind=kind
    }
    else{
      if(r.marks.length===54)r.marks.shift()
      r.marks.push({edge,u:point.u,x,y,z,kind,size,level:point.level,roof:point.roof,foundation:point.foundation,side})
    }
    r.marksDirty=true;dirty.add(r)
  }

  function damage(r,event,point,explosive=false){
    const {plan}=r
    const light=event.kind==='melee'
    const energy=(event.damage*(.48+.52*point.incidence)+(event.force??0)*(explosive?.29:.12))*(point.scale??1)
    if(energy<1)return false
    // A city may provide roof art while keeping a flat survey prism.
    if(point.roof&&plan.slopes&&!point.world){
      const {x,z}=point.position
      point.position=new Vector3(x,localRoof(plan,x,z),z)
    }
    if(point.underside)point.level=plan.first
    if(point.pier!=null){
      const pier=plan.piers[point.pier]
      if(!pier||pier.broken)return true
      const {edge,u}=pierFace(pier,point.position)
      const broken=!light&&severPier(pier,energy)
      if(broken)updatePieces(r)
      else scar(r,edge,{...point,u},event,null,explosive,energy)
      emit(broken?'breach':'chip',point.world??point.position,min(2.4,.38+energy/112),event.direction)
      const load=light?0:frameLoad(pier,energy,pierStrength(pier),explosive)
      if(load>0)turn(r,event,{...point,edge,u,y:point.position.y},load*1.38)
      return true
    }
    const edge=plan.edges.find(e=>e.i===point.edgeId)
    const response=material[edge?plan.style.material:point.roof&&plan.style.metalRoof?'metal':'stone']
    if(edge&&point.u===undefined){
      point.u=max(0,min(edge.width,(point.position.x-edge.x)*edge.dx+(point.position.z-edge.z)*edge.dz))
    }
    const pane=edge&&wallPane(plan,edge,point.u,point.position.y)
    const cell=edge?wallHit(r,edge,point,light&&!pane?0:energy,pane):deckHit(r,point,light?0:energy)
    scar(r,edge,point,event,pane,explosive,energy)
    emit(pane?'glass':response.effect,point.world??point.position,min(2,.38+energy/132),event.direction)
    let gained=false
    if(edge){
      if(!light&&cell.energy>=response.breach){
        const ground=plan.f.bot===0&&cell.level<=data.land(point.position.x,point.position.z)+2.34
        if(!cell.hole||cell.hole.kind==='pane'){
          if(cell.hole)r.openings.splice(r.openings.indexOf(cell.hole),1)
          cell.hole={kind:'breach',edge,u:cell.u,level:cell.level,ground,energy:cell.energy}
          r.openings.push(cell.hole)
          if(!r.entry&&ground)r.entry=cell.hole
          gained=true
        }else if(cell.energy-cell.hole.energy>=36&&cell.hole.energy<545){
          cell.hole.energy=cell.energy;gained=true
        }
      }else if(pane&&!cell.hole&&cell.energy>=12){
        const {left,right,bottom,top}=pane
        cell.hole={kind:'pane',edge,left,right,bottom,top}
        cell.pane=pane
        r.openings.push(cell.hole);gained=true
      }
    }else if(!light&&cell.energy>=response.breach*1.11){
      if(!cell.hole){
        cell.hole={x:cell.x,z:cell.z,level:cell.level,energy:cell.energy}
        r.deckHoles.push(cell.hole);gained=true
      }else if(cell.energy-cell.hole.energy>=52&&cell.hole.energy<545){
        cell.hole.energy=cell.energy;gained=true
      }
    }
    if(gained){
      if(explosive)cell.hole.scorched=true
      updatePieces(r)
      emit(edge&&cell.hole.kind==='pane'?'glass':'breach',point.world??point.position,min(2.5,.59+energy/117),event.direction)
      if(explosive&&energy>=124)emit('fire',point.world??point.position,min(2.5,energy/108),event.direction)
    }
    const load=light?0:frameLoad(cell,energy,response.breach,explosive,pane)
    if(load>0)turn(r,event,{...point,edge,y:point.position.y},load*response.stress)
    return true
  }

  function impact(event){
    if(!(event.damage>0))return false
    if(event.solid){
      const r=lookup(event.owner)
      if(!r)return false
      if(r.phase==='falling'||r.phase==='ruin'){
        emit(r.phase==='ruin'?'gravel':'chip',event.position,min(1.7,.46+event.damage/144),event.direction)
        return true
      }
      return damage(r,event,solidContact(r,event))
    }
    const hit=sceneContact(data,event.position,event.direction,lookup,styleFor)
    if(!hit)return false
    const r=recordFor(hit.f,hit.style)
    return r?damage(r,event,hit):false
  }

  function explode(event){
    if(!(event.radius>0&&event.damage>0))return
    const run=()=>blastContacts(data,space,lookup,styleFor,event)
    const contacts=event.originOwner&&solids.without?solids.without(event.originOwner,run):run()
    for(const {point,style} of contacts){
      const r=recordFor(point.f,style)
      if(r)damage(r,{...event,direction:point.direction},point,true)
    }
  }

  function support(r,x,z){
    const grade=space.height(x,z,r.plan.floor0+.53)
    const base=r.floors.find(s=>ringContains(s.pts,x,z))
    return base?max(grade,base.top):grade
  }

  function beginFall(r){
    const {plan,pose}=r
    const direction=r.direction
    const sections=fallingSections(plan,r.walls,r.floors.filter(s=>!s.foundation),direction)
    r.floors=r.floors.filter(s=>s.foundation)
    const ground=(x,z)=>support(r,x,z)
    for(const section of sections)startSection(section,pose,ground)
    const ruin=structureRuin(ground,plan,r.entry,direction),waves=[[],[],[]]
    for(const part of ruin)waves[part.wave??0].push(part)
    r.drop={sections,waves,ruin,elapsed:0,stage:0,landed:0,nextFloor:0,nextDust:0,nextSplit:0}
    r.phase='falling';r.bodyDirty=r.marksDirty=true
    r.tilt=undefined
    publish(r)
    dirty.add(r)
  }

  function undercut(x,z,reach){
    if(!records.size)return
    for(let i=cell(x-reach);i<=cell(x+reach);i++)
    for(let j=cell(z-reach);j<=cell(z+reach);j++){
      for(const r of bins.get(key(i,j))??[]){
        if(r.phase!=='ruin'&&!r.drop)continue
        const {f}=r.plan
        if(f.left>x+reach||f.right<x-reach||f.top>z+reach||f.bottom<z-reach)continue
        const ground=(u,v)=>support(r,u,v)
        if(r.drop)for(const s of r.drop.sections){
          if(!s.landed&&(s.landX-x)**2+(s.landZ-z)**2<=reach*reach)s.land=ground(s.landX,s.landZ)
        }
        const loose=r.loose??new Map()
        if(!loosenRuin(r.drop?.ruin??r.walls,ground,x,z,reach,loose,r.drop?.stage))continue
        r.loose=loose;moving.add(r)
        r.bodyDirty=true;dirty.add(r)
        publish(r)
      }
    }
  }

  function stepRuin(r,dt){
    if(settleRuin(r.loose,dt)){
      r.loose=undefined
      if(!r.drop)moving.delete(r)
      r.bodyDirty=true
      publish(r)
    }else if(!r.drop)solids.refit(r.plan.f)
    dirty.add(r)
  }

  function shock(r,wave=0){
    const {plan,direction}=r
    const edge=plan.edges.reduce((a,b)=>a.nx*direction.x+a.nz*direction.z>b.nx*direction.x+b.nz*direction.z?a:b)
    const span=min(38,sqrt(plan.area)),height=min(90,plan.roof-plan.floor0)
    const out=wave?min(5.2,1.5+max(0,height-24)*.08):.84
    const [x,,z]=wallPosition(edge,edge.width*.5,0,out)
    const position=new Vector3(x,space.height(x,z,plan.floor0+.53)+1.06,z)
    const chain=r.chainDepth??0
    const atten=.85**min(4,chain)
    const baseRadius=min(22,8.8+span*.28+min(6,height*.085))
    const baseDamage=min(285,138+span*2.4+height*1.35)*atten
    const baseForce=min(32,13+height*.24)*atten
    const radius=wave?baseRadius*.88:baseRadius
    const damage=wave?baseDamage*.58:baseDamage
    const force=wave?baseForce*.72:baseForce
    emit('collapse',position,min(3,(wave?.82:1.02)+plan.f.h/24),new Vector3(direction.x,.18,direction.z).normalize())
    // A falling storey lands on occupants even at the sheltered end of
    // the building. Use one event so nobody also takes the street shock.
    const sourceAt=wave?undefined:({x,y,z})=>{
      if(y>plan.roof+.4||!contains(plan.f,x,z))return
      const bottom=plan.f.bot?plan.floor0:min(plan.floor0,data.land(x,z))
      if(y<bottom-.45)return
      return new Vector3(x-direction.x*.18,y+1.24,z-direction.z*.18)
    }
    const dispatch=()=>blast({kind:'collapse',position,radius,damage,force,sourceAt,chain,originOwner:plan.f})
    if(solids.without)solids.without(plan.f,dispatch)
    else dispatch()
  }

  function finishFall(r){
    const {f,roof,floor0}=r.plan
    r.phase='ruin';r.pose=identity
    lastEye=undefined
    r.walls=r.drop.ruin;r.solidPieces=r.walls.concat(r.floors)
    r.openings=[];r.deckHoles=[];r.marks=[];r.wallDamage=[];r.deckDamage=[]
    r.drop=undefined
    r.bodyDirty=r.marksDirty=true
    if(!r.loose)moving.delete(r)
    dirty.add(r)
    publish(r)
    emit('ember',new Vector3(f.x,support(r,f.x,f.z)+.24,f.z),min(2.2,.85+(roof-floor0)/36))
  }

  function stepCollapse(r,dt){
    const {drop}=r
    const previous=drop.elapsed,elapsed=drop.elapsed+=dt
    for(const section of drop.sections){
      if(section.landed)continue
      moveSection(section,r.pose,elapsed)
      if(r.art?.fine&&!section.slab&&elapsed>=drop.nextSplit&&previous<=section.delay&&elapsed>section.delay){
        const panel=section.pieces.find(p=>p.kind==='wall'&&p.w>.76&&p.top-p.y>1)
        if(panel){
          const {edge,left,w,y}=panel
          const split=new Vector3(...wallPosition(edge,left+w*.18,y+.16,.07)).applyMatrix4(section.pose)
          emit('debris',split,1.12,new Vector3(-edge.nx,.17,-edge.nz))
          drop.nextSplit=elapsed+.082
        }
      }
      if(!section.landed)continue
      drop.landed++
      if(!r.art)continue
      if(section.slab&&elapsed>=drop.nextFloor){
        emit('floor',section.center,min(2.34,1.24+sqrt(section.weight)*.087))
        drop.nextFloor=elapsed+.095
      }else if(elapsed>=drop.nextDust){
        emit('debris',section.center,min(2.12,.86+sqrt(section.weight)*.146))
        drop.nextDust=elapsed+.064
      }
    }
    const first=drop.stage===0&&drop.landed>0
    const fraction=drop.landed/drop.sections.length
    const stage=!drop.landed?0:fraction<.42?1:fraction<.84?2:3
    const settled=stage!==drop.stage
    drop.stage=stage
    const second=settled&&stage>=2&&!drop.aftershock&&(r.plan.roof-r.plan.floor0)>=24&&(r.chainDepth??0)<2
    if(second)drop.aftershock=true
    if(drop.landed===drop.sections.length){
      finishFall(r)
      if(first)shock(r,0)
      else if(second)shock(r,1)
      return
    }
    if(settled)publish(r)
    else solids.refit(r.plan.f)
    if(first)shock(r,0)
    else if(second)shock(r,1)
    dirty.add(r)
  }

  function stepLean(r,dt){
    const {plan}=r
    const delta=r.leanGoal-r.lean
    r.lean+=delta*min(1,dt*(r.phase==='failing'?3.8:2.6))
    if(abs(delta)<r.maxLean*.003&&r.phase==='straining'){
      r.lean=r.leanGoal
      moving.delete(r)
    }
    const {direction}=r
    const {f,floor0}=plan
    r.pose=structurePose(f.x,floor0,f.z,direction,r.lean)
    if(r.phase==='failing'&&(r.age+=dt)>.74)beginFall(r)
    else if(!r.tilt)publish(r)
    else{
      r.tilt.pose=r.pose
      solids.refit(f)
    }
    dirty.add(r)
  }

  function advance(dt){
    for(const r of moving){
      if(r.loose)stepRuin(r,dt)
      if(r.drop)stepCollapse(r,dt)
      else if(r.phase!=='ruin')stepLean(r,dt)
    }
  }

  function present(p,extras,budgetMs=Infinity){
    if(!p)return
    const craterRev=extras?.craterRevision??0
    const fixtureRev=extras?.fixtureRevision??0
    const hasExtras=craterRev>0||fixtureRev>0
    if(!records.size&&!hasExtras)return
    if(craterRev!==lastCraterRev||fixtureRev!==lastFixtureRev){
      lastCraterRev=craterRev
      lastFixtureRev=fixtureRev
      propsDirty=true
    }
    if(!lastEye||lastEye.distanceToSquared(p)>8**2){
      if(records.size)cull(p)
      lastEye=new Vector3().copy(p)
      propsDirty=true
    }
    if(dirty.size){
      let geometryChanged=false
      if(Number.isFinite(budgetMs)&&dirty.size>1){
        const heavy=[],light=[]
        for(const r of dirty)(r.bodyDirty?heavy:light).push(r)
        for(const r of light){
          recolor(r)
          r.marksDirty=false
          dirty.delete(r)
        }
        if(heavy.length){
          if(heavy.length>1)heavy.sort((a,b)=>distanceToPlan(p,a.plan)-distanceToPlan(p,b.plan))
          const start=performance.now()
          for(let i=0;i<heavy.length;i++){
            if(i>0&&performance.now()-start>=budgetMs)break
            const r=heavy[i]
            recolor(r)
            r.bodyDirty=r.marksDirty=false
            dirty.delete(r)
            geometryChanged=true
          }
        }
      }else{
        for(const r of dirty){
          if(r.bodyDirty)geometryChanged=true
          recolor(r)
          r.bodyDirty=r.marksDirty=false
        }
        dirty.clear()
      }
      if(geometryChanged)propsDirty=true
    }
    if(propsDirty){
      propsDirty=false
      rubble.sync(visible,p,(r,x,z)=>support(r,x,z),extras)
    }
  }

  function step(dt,p,extras){
    advance(dt)
    present(p,extras)
  }

  function encloses(f,y=-Infinity){
    const r=lookup(f)
    if(!r||r.phase==='marked'||r.phase==='ruin'||y>=r.plan.roof)return false
    if(r.phase==='falling'||r.phase==='failing')return true
    return !f.bot&&!f.voidDeck&&!r.entry
  }

  function hides(f){
    const r=lookup(f)
    return r?r.phase!=='marked':attached.has(f)
  }
  return {impact,explode,advance,present,step,undercut,encloses,rubble,hides,
    get version(){return version},owner:f=>lookup(f)?.plan.f??f}
}
