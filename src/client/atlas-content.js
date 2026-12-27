import {t as msg} from '../engine/messages.js'
import {routeLevelHint,routeSummary} from '../engine/navigation.js'

// One activity at a named viewpoint can share its pin. Two activities at
// that pose still need two selectable rows and independent destination IDs.
function mapPins(landmarks,activities){
  const pose=({x,y,z,yaw})=>[x,y,z,yaw].join('/')
  const rows=[...landmarks]
  const vacant=new Map(rows.map((row,index)=>[pose(row),index]))
  for(const entry of activities){
    const key=pose(entry),index=vacant.get(key)
    if(index===undefined)rows.push(entry)
    else{
      const pin=landmarks[index]
      const aliases=[...new Set([pin.en,...(pin.aliases??[]),...(entry.aliases??[])].filter(Boolean))]
      rows[index]={...pin,...entry,pin:pin.id,pinName:pin.name,aliases}
      vacant.delete(key)
    }
  }
  return rows
}

export function mapLandmarks(map,courts=[],tables={}){
  const aliases=key=>[...new Set(Object.values(tables).map(table=>table[key]).filter(Boolean))]
  return [
    {...map.spawn,aliases:aliases('map.spawn.name'),label:msg('atlas.start'),id:'start'},
    ...courts.map(court=>({...court.spawn,id:'court-'+court.osm,name:court.name,court:court.kind,label:msg('atlas.court')})),
    ...(map.stops??[]).map(stop=>({...stop,aliases:aliases('map.stops.'+stop.id+'.name'),
      label:stop.description,stop:stop.id,id:'stop-'+stop.id}))
  ]
}

export function atlasCaption(site){
  const caption=site.detail??site.label??site.tag
  if(site.place&&site.tag&&site.tag!==caption)return [site.tag,caption].filter(Boolean).join(' · ')
  if(site.pinName&&site.pinName!==site.name&&site.pinName!==caption)
    return [caption,site.pinName].filter(Boolean).join(' · ')
  return caption
}

export function atlasSearchKeys(row){
  const values=[row.id,row.pin,row.name,row.pinName,row.en,row.code,row.ref,...(row.aliases??[]),atlasCaption(row)]
  return values.filter(value=>typeof value==='string').map(value=>value.toLocaleLowerCase())
}

export function findMapRow(rows,study){
  if(!study)return
  const identity=row=>!study.plugin||row.plugin===study.plugin
  return (study.id&&(rows.find(row=>row.id===study.id&&identity(row))??rows.find(row=>row.pin===study.id&&identity(row))))||
    rows.find(row=>row.x===study.x&&row.z===study.z&&(study.y===undefined||row.y===study.y))
}

export function collectAtlas(game,landmarks){
  const {plugins,places}=game
  const destinations=plugins.destinations
  const placements=places.list.map(({id,entry,tag})=>({...entry,id:'place-'+id,place:id,tag,label:entry.label??entry.tag}))
  const layers=plugins.atlas
  const decorate=row=>plugins.describe(row)
  const sites=mapPins(landmarks,destinations.filter(row=>!row.minScale)).concat(placements).map(decorate)
  const details=destinations.filter(row=>row.minScale).map(decorate)
  const rowsByLayer=new Map(layers.map(layer=>[layer,(layer.rows??[]).map(decorate)]))
  const rows=[...sites,...rowsByLayer.values()].flat().concat(details)
  return {sites,details,rows,rowsByLayer,layers,planners:layers.filter(layer=>layer.plan),
    menus:plugins.menus.filter(menu=>menu.atlasLabel)}
}

export function atlasPlanner(content,{tools,info,action,choose,open,available,resume,cancel}){
  const {planners,menus,rowsByLayer}=content
  let layer=planners.find(item=>item.active),site,journey
  const buttons=planners.map(item=>{
    const button=document.createElement('button')
    button.type='button'
    button.textContent=item.title
    if(item.id)button.dataset.atlasLayer=item.id
    button.onclick=()=>{
      layer=layer===item?undefined:item
      journey=undefined
      choose()
    }
    tools.append(button)
    return button
  })
  for(const menu of menus){
    const button=document.createElement('button')
    button.type='button'
    button.className='openBook'
    button.dataset.atlasMenu=menu.id
    button.textContent=menu.atlasLabel
    button.onclick=()=>{cancel();open(menu.id)}
    tools.append(button)
  }
  tools.hidden=tools.childElementCount===0
  function clear(except){
    for(const item of planners)if(item!==except)item.clear?.()
  }
  action.onclick=()=>{
    if(!journey?.count||!available())return
    cancel()
    if(layer.start(site,journey)!==false){
      clear(layer)
      resume()
    }
  }
  return {
    get current(){return planners.find(item=>item.current)?.current},
    get active(){return layer},
    get rows(){return rowsByLayer.get(layer)},
    get journey(){return journey},
    clear,
    select(row){
      site=row
      journey=layer?.plan(row)
      info.hidden=action.hidden=!layer
      for(const [i,button] of buttons.entries())button.setAttribute('aria-pressed',String(planners[i]===layer))
      if(!layer)return
      layer.preview(info,journey)
      action.disabled=!journey?.count||!available()
      action.textContent=journey?.label??layer.primaryLabel
    }
  }
}

export function navigateTo(game,site,planner){
  planner.clear()
  game.markRoute(site)
  const level=routeLevelHint(game.p,game.waypoint)
  if(!level||game.plugins.current)game.notify(level||routeSummary(game.guidance.path,game.waypoint))
}

export function atlasHint(touch,interactions){
  return msg(touch?(interactions?'atlas.touch':'atlas.exploreTouch'):(interactions?'atlas.keys':'atlas.exploreKeys'))
}
