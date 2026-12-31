import {t as msg} from '../engine/messages.js'
import {groupPins,pinLabel} from './atlas-pins.js'
import {surveyChart} from './survey-chart.js'
import {arrival,identifyPin} from './arrival.js'
import {atlasCaption,atlasHint,atlasPlanner,atlasSearchKeys,collectAtlas,findMapRow,mapLandmarks,navigateTo} from './atlas-content.js'
import {drawAtlasFootprints,drawAtlasMarkers,drawAtlasRoute} from './atlas-drawing.js'
import {plantings} from '../engine/district.js'
import {findArrival,searchSurvey} from '../engine/survey/find.js'

function drawGroup(c,{x,y,count}){
  c.save()
  c.lineWidth=3
  c.beginPath();c.arc(x,y,21,0,Math.PI*2)
  c.fillStyle='#09384c';c.fill()
  c.strokeStyle='#82e9d9';c.stroke()
  c.font='700 21px system-ui'
  c.fillStyle='#f0fffb';c.textAlign='center';c.textBaseline='middle'
  c.fillText(String(count),x,y+1,34)
  c.restore()
}

function chart(game,rows,focus,city,layers,planner){
  const canvas=document.querySelector('#chart canvas'),c=canvas.getContext('2d')
  const w=canvas.width=Math.round(canvas.clientWidth*2),h=canvas.height=Math.round(canvas.clientHeight*2)
  const {north,south,east,west}=game.map.bounds
  let s=Math.min((w-58)/(east-west),(h-50)/(south-north))
  let x=(west+east)/2,z=(south+north)/2
  let boxes
  let point=p=>[w*.5+(p.x-x)*s,h*.5+(p.z-z)*s]
  const px=(x,z)=>point({x,z})
  function rect(site,color){
    c.save();c.translate(...point(site));c.rotate(site.yaw||0)
    c.fillStyle=color
    c.fillRect(-site.width*s*.5,-site.depth*s*.5,site.width*s,site.depth*s)
    c.restore()
  }
  c.fillStyle='#103348';c.fillRect(0,0,w,h)
  if(city){
    const frame=city.frame(c,w,h)
    point=frame.point
    boxes=frame.boxes
    s=frame.s;x=frame.x;z=frame.z
  }
  c.save()
  c.beginPath();c.rect(...px(west,north),(east-west)*s,(south-north)*s);c.clip()
  if(!city){c.fillStyle='#395958';c.fillRect(0,0,w,h)}
  for(const lot of game.map.lots)rect(lot,{street:'#8a9392',asphalt:'#879190',lawn:'#3e685f',
    cycleway:'#74ab99',brick:'#927d68'}[lot.kind]||'#596f72')
  for(const block of game.map.blocks)rect(block,'#263e45')
  for(const place of game.places.list)rect({...place.area,width:place.area.hx*2,depth:place.area.hz*2},'#d7b086')
  for(const court of game.map.courts.all){
    rect({...court,width:court.padWidth,depth:court.padLength},'#7da5a4')
    rect({...court,width:court.width-.85,depth:court.length-.85},'#396779')
  }
  for(const tree of plantings(game.map.plants)){
    c.beginPath();c.fillStyle='#234d43aa';c.arc(...point(tree),1.79*s*tree.scale,0,Math.PI*2);c.fill()
  }
  c.restore()
  const layer=planner.active
  c.save();c.translate(w/2,h/2);c.scale(2,2)
  const view={x,z,scale:s/2,w:w/2,h:h/2}
  drawAtlasFootprints(c,layers,view)
  drawAtlasRoute(c,game,planner,view)
  c.restore()
  const position=row=>point(layer?{x:row.mapX??row.x,z:row.mapZ??row.z}:row)
  const pins=[]
  for(const row of focus&&!rows.includes(focus)?[...rows,focus]:rows){
    if(row!==focus&&city&&s<row.minScale*2)continue
    const [x,y]=position(row)
    pins.push({row,x,y})
  }
  const grouped=city?.grouped&&!layer
  c.font='600 25px system-ui'
  const player=point(game.p)
  const width=focus&&Math.min(w-12,c.measureText(focus.name).width+40)
  const label=focus&&pinLabel(...position(focus),width,w,h,
    grouped?[...boxes,[player[0]-18,player[1]-18,36,36]]:null)
  if(grouped&&label)boxes.push(label)
  // At 18 CSS pixels per 100 m the street-scale view can separate entrances.
  const targets=grouped?groupPins(pins,focus,{player,w,h,boxes,detail:view.scale>=.18}):pins
  if(city)city.targets=targets
  c.lineWidth=2;c.strokeStyle='#a1ede2'
  for(const {x,y,anchor} of targets)if(anchor){
    c.beginPath();c.moveTo(...anchor);c.lineTo(x,y);c.stroke()
  }
  for(const pin of targets){
    const {row,x,y}=pin
    if(!row){drawGroup(c,pin);continue}
    c.beginPath();c.fillStyle=row===focus?'#ffcf53':row.complete?'#8befd1':'#fff1d1'
    c.arc(x,y,row===focus?13:6,0,Math.PI*2);c.fill()
    c.lineWidth=3;c.strokeStyle='#173141';c.stroke()
  }
  const [playerX,playerY]=point(game.p)
  c.save();c.translate(playerX,playerY);c.rotate(game.yaw)
  c.beginPath();c.moveTo(0,-18);c.lineTo(12,13);c.lineTo(0,9);c.lineTo(-12,13);c.closePath()
  c.fillStyle='#77f8ed';c.lineWidth=3;c.strokeStyle='#042431';c.fill();c.stroke();c.restore()
  if(label){
    const [left,top,width]=label
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle='#09212ef0';c.beginPath();c.roundRect(...label,10);c.fill()
    c.fillStyle='#ffcf53';c.fillText(focus.name,left+width/2,top+22,width-18)
  }
  c.save();c.translate(w/2,h/2);c.scale(2,2)
  drawAtlasMarkers(c,layers,view)
  c.restore()
}

export function populateAtlas(game,close,open,study){
  const el=document.querySelector('#places'),tip=document.querySelector('#tip')
  const hint=atlasHint(game.touch,game.plugins.hasInteraction)
  const feedback=message=>{tip.textContent=message||hint}
  tip.setAttribute('role','status')
  const transfer=arrival(game,entry=>{
    game.notify(msg('atlas.arrived',{place:entry.name}))
    close()
  },feedback)
  const content=collectAtlas(game,mapLandmarks(game.map,game.map.courts.all,game.pack.labels?.tables))
  const order=row=>(row.pin??row.id)==='start'?0:row.place?1:row.court?2:row.stop?4:row.plugin?3:5
  const {layers}=content,rows=content.rows.sort((a,b)=>order(a)-order(b))
  const actions=document.createElement('div')
  actions.className='atlas-options'
  actions.innerHTML='<div class="atlasLayers"></div><div class="itinerary" hidden></div><div class="atlas-commands"><button class="atlasAction" hidden></button><button id="travel" hidden></button><button id="unmark" hidden></button></div>'
  const previous=tip.parentNode.querySelector('.atlas-options')
  previous?.remove()
  tip.after(actions)
  const query=document.createElement('input'),list=document.createElement('div')
  query.type='search'
  query.setAttribute('aria-label',msg('atlas.search'))
  query.placeholder=msg('atlas.placeholder')
  query.maxLength=72
  query.autocomplete='off'
  list.className='atlas-rows'
  const $=s=>actions.querySelector(s)
  const unmark=$('#unmark'),travel=$('#travel')
  unmark.textContent=msg('atlas.clearRoute')
  travel.textContent=msg('atlas.fastTravel')
  let buttons=new Map(),focus
  const available=()=>game.plugins.canTravel&&!game.down
  const city=game.map.data?surveyChart(game,row=>{
    select(row)
    buttons.get(row)?.focus()
  },paint):null
  const planner=atlasPlanner(content,{tools:$('.atlasLayers'),info:$('.itinerary'),action:$('.atlasAction'),
    choose(){
      browse()
      select(planner.active?.current??planner.rows?.[0]??focus)
    },open,available,resume:close,cancel:transfer.cancel})
  function paint(row=focus){
    chart(game,[...buttons.keys()],row,city,layers,planner)
  }
  function redraw(){
    if(city)city.highlight(focus,planner.journey?.scope)
    else paint()
  }
  function select(row){
    if(!row||row.blocked)return
    if(focus!==row){transfer.cancel();feedback('')}
    focus=row
    for(const [key,button] of buttons)button.classList.toggle('selected',key===row)
    planner.select(row)
    unmark.hidden=!game.waypoint&&!planner.current
    travel.hidden=!planner.active
    travel.disabled=!available()
    redraw()
  }
  function visit(button,entry){
    if(!available()){
      tip.textContent=msg('atlas.end')
      return
    }
    transfer.visit(button,entry)
  }
  function navigate(entry){
    transfer.cancel()
    navigateTo(game,entry,planner)
    close()
  }
  function rowButton(entry){
    const row=document.createElement('div'),button=document.createElement('button')
    row.className='atlas-row'
    identifyPin(button,entry)
    button.classList.add('atlas-entry')
    button.textContent=entry.name
    if(entry.complete)button.classList.add('complete')
    const caption=atlasCaption(entry)
    if(caption&&caption!==entry.name){
      const label=document.createElement('span')
      label.textContent=caption
      button.append(label)
    }
    button.disabled=!!entry.blocked
    row.append(button)
    if(!entry.blocked){
      button.onpointerenter=()=>{if(!planner.active)select(entry)}
      button.onfocus=()=>{if(!planner.active)select(entry)}
      button.onclick=()=>planner.active?select(entry):visit(button,entry)
      const route=document.createElement('button')
      route.className='atlas-navigate'
      route.textContent=msg('atlas.navigate')
      route.setAttribute('aria-label',msg('atlas.navigateTo',{place:entry.name}))
      if(entry.id)route.dataset.route=entry.id
      route.onclick=()=>navigate(entry)
      row.append(route)
      buttons.set(entry,button)
    }
    return row
  }
  function browse(filter=false){
    transfer.cancel()
    const value=query.value.trim().toLocaleLowerCase()
    const directory=planner.rows??rows
    let entries=value?directory.filter(row=>atlasSearchKeys(row).some(key=>key.includes(value))):directory
    if(value&&!planner.active&&game.map.data){
      const names=new Set(entries.map(row=>row.name))
      const surveyed=searchSurvey(game.map.data,value,game.p).filter(row=>!names.has(row.name)).map(({name,x,z})=>
        findArrival(game.space,name,x,z)??{name,label:msg('atlas.noSafe'),blocked:true})
      entries=[...entries,...surveyed]
    }
    buttons=new Map()
    list.replaceChildren(...entries.map(rowButton))
    if(!entries.length)list.textContent=msg('atlas.noResults')
    el.scrollTop=0
    if(filter&&city?.grouped&&!planner.active&&!buttons.has(focus)){
      const first=buttons.keys().next().value
      if(first)select(first)
      else{focus=null;redraw()}
    }else paint()
  }
  travel.onclick=()=>visit(travel,focus)
  unmark.onclick=()=>{
    planner.clear()
    game.markRoute(null)
    select(focus)
  }
  query.oninput=()=>browse(true)
  el.replaceChildren(...(game.map.data?[query,list]:[list]))
  feedback('')
  browse()
  const target=study??planner.current??game.waypoint
  const match=findMapRow(rows,target)
  select(match??target??planner.rows?.[0]??content.sites[0])
  if(study&&match)buttons.get(match)?.focus()
  return {dispose:transfer.cancel}
}
