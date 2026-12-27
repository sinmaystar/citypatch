import {checkLayout} from '../layout.mjs'
import {transformPoint} from '../../src/engine/footprint.js'
import {drawSheet,hitSite} from './sheet.js'
import {restore,transforms} from './draft.js'
import {locale} from '../../src/engine/locale.js'
import {localizePack} from '../../src/engine/city-text.js'
import {languagePicker} from '../../src/client/language.js'
import {languageURL,placementName,t} from './messages.js'

const $=id=>document.getElementById(id)
const pack=JSON.parse($('studio-data').textContent)
const {library,editable,placements,privateMode,city}=pack
// Keep original placement records for exported layout files.
const display=structuredClone({map:pack.map,placements,city,labels:pack.labels,plugins:[],cities:[]})
localizePack(display)
const {map}=display
const drawing={...pack,map}
const title=display.city.title
const canvas=$('sheet')
const {west,north,east,south}=map.bounds
const view={all:true,width:1,height:1,scale:1,x:0,z:0}
const inputs=[$('east'),$('south'),$('angle')]
const round=(n,f=100)=>Math.round(n*f)/f
const degrees=180/Math.PI
let trial,storage=true
try{trial=restore(pack,pack,JSON.parse(sessionStorage.getItem(pack.key)))}catch{storage=false}
const items=trial?.items??placements.map(item=>({...item}))
const available=items.filter(item=>editable.includes(item.id))
let selected=trial?.site??available.find(item=>item.id===pack.place)??available[0]
let stale=false,error='',pan=null,redraw
document.documentElement.lang=locale
document.title=t('plan.document',{city:title})
for(const element of document.querySelectorAll('[data-i18n]'))element.textContent=t(element.dataset.i18n)
for(const element of document.querySelectorAll('[data-i18n-label]'))element.setAttribute('aria-label',t(element.dataset.i18nLabel))
const language=languagePicker(t,'studio-language')
$('language-control').append(language)
language.addEventListener('change',()=>{
  if(!storage||!selected||!transforms(placements,items).length||!validate())return
  try{storeDraft()}catch{warn(t('plan.blockedStorage'))}
},{capture:true})
$('back').href=languageURL('/')
$('live').href=languageURL('/plan.html')
$('scope').textContent=t(privateMode?'plan.private':'preview.workspace')
$('place').textContent=title===city.name?title:title+' / '+city.name
$('serial').textContent=city.id.toUpperCase()
$('district').textContent=title
const format=(value,digits)=>t.number(value,{minimumFractionDigits:digits,maximumFractionDigits:digits})
const dimensions=(width,depth)=>t('plan.dimensions',{width:format(width,1),depth:format(depth,1)})
$('extent').textContent=dimensions(east-west,south-north)
const destination=(privateMode?'.local/':'')+'cities/'+city.id+'/models.json'
$('destination').textContent=destination
$('count').textContent=t('plan.editable',{count:available.length})
for(const item of available)$('selection').add(new Option(placementName(pack,item)+' / '+item.id,item.id))

function updateView(){
  cancelAnimationFrame(redraw)
  redraw=requestAnimationFrame(()=>drawSheet(canvas,drawing,items,selected,view,!!error))
}
function mode(value){
  view.all=value===true
  $('fit').setAttribute('aria-pressed',String(view.all))
  $('focus').setAttribute('aria-pressed',String(value===false))
}
function fit(all){
  mode(all||!selected)
  const {width,height}=view
  const narrow=width<560
  const usable=Math.max(110,height-(narrow?102:175))
  if(view.all){
    view.scale=Math.min((width-(narrow?36:100))/(east-west),usable/(south-north))
    view.x=(east+west)/2;view.z=(north+south)/2
  }else{
    const {bounds:[lo,hi],route}=library[selected.model]
    const points=[...route,...[lo.x,hi.x].flatMap(x=>[lo.z,hi.z].map(z=>({x,y:0,z})))].map(p=>transformPoint(selected,p))
    const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
    const w=Math.min(...xs),e=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs)
    view.scale=Math.min(125,(width-78)/Math.max(4,e-w),usable/Math.max(4,s-n))
    view.x=(w+e)/2;view.z=(n+s)/2
  }
  view.scale=Math.max(.01,view.scale)
  updateView()
}
function resize(){
  view.width=canvas.clientWidth
  view.height=canvas.clientHeight
  fit(view.all)
}
new ResizeObserver(resize).observe(canvas)
function zoom(by,x=view.width/2,z=view.height/2){
  const old=view.scale
  view.scale=Math.min(180,Math.max(.8*Math.min(view.width/(east-west),view.height/(south-north)),old*by))
  view.x+=(x-view.width/2)*(1/old-1/view.scale)
  view.z+=(z-view.height/2)*(1/old-1/view.scale)
  mode(null)
  updateView()
}

function drawInputs(){
  $('selection').disabled=!selected
  $('focus').disabled=!selected
  if(!selected){
    $('model').textContent=t('plan.empty')
    for(const input of inputs)input.disabled=true
    return
  }
  const g=library[selected.model],[lo,hi]=g.bounds
  $('selection').value=selected.id
  $('model').textContent=t('plan.modelSize',{id:selected.model,size:format(g.bytes/1048576,2)})
  $('size').textContent=dimensions(hi.x-lo.x,hi.z-lo.z)
  $('faces').textContent=t.number(g.triangles)
  $('walls').textContent=t.number(g.solids.length)
  $('east').value=selected.x
  $('south').value=selected.z
  $('angle').value=round(selected.yaw*degrees,1000)
}

const explanations=[
  ['Blocked doorway','plan.blocked'],
  ['Overlapping solids','plan.overlap'],
  ['Obstructed parking','plan.parking'],
  ['No safe exit','plan.exit'],
  ['Outside district bounds','plan.outside'],
  ['Obstructed arrival','plan.arrival']
]
function validate(){
  error=''
  if(!selected)error=t('plan.needModel')
  else if(inputs.some(input=>input.value===''||!Number.isFinite(+input.value))||Math.abs(+$('angle').value)>360){
    error=t('plan.invalid')
  }else{
    try{
      checkLayout(map,items.map(item=>({...item,geometry:library[item.model],kind:library[item.model].kind})))
    }catch(issue){
      const reason=explanations.find(([key])=>issue.message.includes(key))?.[1]
      error=t('plan.diagnostic',{message:t(reason??'plan.validationError'),detail:issue.message})
    }
  }
  const changes=transforms(placements,items)
  $('reset').disabled=!selected||(!error&&!changes.some(item=>item.id===selected.id))
  const label=t(library[selected?.model]?.kind==='home'?'plan.checkedHome':'plan.checked')
  $('check').textContent=error||(changes.length?t('plan.unsaved',{check:label,count:changes.length}):label)
  $('check').dataset.error=String(!!error)
  $('save').disabled=!!error||stale
  $('trial').disabled=!!error||stale||!storage
  updateView()
  return !error
}

function select(item){
  selected=item
  drawInputs()
  validate()
}
function change(data){
  if(!selected)return
  Object.assign(selected,data)
  drawInputs()
  validate()
}
$('selection').onchange=()=>{
  select(available.find(item=>item.id===$('selection').value))
  if(!view.all)fit(false)
}
for(const input of inputs)input.oninput=()=>{
  const n=input.valueAsNumber
  if(Number.isFinite(n)){
    if(input===$('angle'))selected.yaw=n/degrees
    else selected[input===$('east')?'x':'z']=n
  }
  validate()
}
$('reset').onclick=()=>{change(placements.find(item=>item.id===selected.id));if(!view.all)fit(false)}
$('fit').onclick=()=>fit(true)
$('focus').onclick=()=>fit(false)
$('out').onclick=()=>zoom(1/1.48)
$('in').onclick=()=>zoom(1.48)
function pointer(e){
  const box=canvas.getBoundingClientRect()
  const u=e.clientX-box.left,v=e.clientY-box.top
  return {u,v,x:view.x+(u-box.width/2)/view.scale,z:view.z+(v-box.height/2)/view.scale}
}
function pick(x,z){
  return available.find(item=>hitSite(item,library[item.model],x,z))
}
canvas.onwheel=e=>{
  e.preventDefault()
  const {u,v}=pointer(e)
  zoom(Math.exp(-Math.sign(e.deltaY)*.195),u,v)
}
canvas.onpointerdown=e=>{
  if(pan||e.button!==0)return
  const p=pointer(e)
  const item=pick(p.x,p.z)
  if(item)select(item)
  pan={...p,id:e.pointerId,item,ox:item?.x??view.x,oz:item?.z??view.z,drag:false}
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  const {x,z,u,v}=pointer(e)
  $('cursor').textContent=t('plan.cursor',{x:format(x,2),z:format(z,2)})
  if(!pan){
    canvas.style.cursor=pick(x,z)?'move':'grab'
    return
  }
  if(pan.id!==e.pointerId)return
  const dx=u-pan.u,dz=v-pan.v
  if(!pan.drag&&Math.hypot(dx,dz)<4)return
  pan.drag=true
  if(pan.item){
    // Snap the delta instead of the origin. Tiny moves must preserve a
    // carefully surveyed centre, including a non-grid placement.
    change({x:round(pan.ox+round(dx/view.scale,20),1e5),z:round(pan.oz+round(dz/view.scale,20),1e5)})
  }else{
    mode(null)
    view.x=pan.ox-dx/view.scale;view.z=pan.oz-dz/view.scale
    updateView()
  }
}
canvas.onpointerleave=()=>{$('cursor').textContent=''}
canvas.onlostpointercapture=e=>{if(pan?.id===e.pointerId)pan=null}
canvas.onpointercancel=e=>{
  if(pan?.id===e.pointerId&&pan.item)change({x:pan.ox,z:pan.oz})
}
canvas.onkeydown=e=>{
  if(!selected||e.altKey||e.metaKey||e.ctrlKey)return
  const offset=({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]})[e.key]
  if(!offset)return
  e.preventDefault()
  const d=e.shiftKey?1:.05
  change({x:round(selected.x+d*offset[0],1e5),z:round(selected.z+d*offset[1],1e5)})
}

function warn(text){
  $('revision').hidden=!text
  $('revision').textContent=text
}
function storeDraft(){
  sessionStorage.setItem(pack.key,JSON.stringify({id:selected.id,changes:transforms(placements,items)}))
}
$('trial').onclick=()=>{
  if(stale||!validate())return
  try{
    storeDraft()
    location.assign(languageURL('/?walk=1'))
  }catch{warn(t('plan.blockedStorage'))}
}
$('save').onclick=()=>{
  if(stale||!validate())return
  const json=JSON.stringify(available,null,2)+'\n'
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([json],{type:'application/json'}))
  link.download='models.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
async function watch(){
  try{
    const res=await fetch('/_studio.json',{cache:'no-store'})
    if(!res.ok)throw Error('Offline')
    const info=await res.json()
    if(info.version!==pack.revision||info.error){
      stale=true
      $('live').hidden=false
      $('trial').disabled=$('save').disabled=true
      warn(info.error?t('plan.rejected',{detail:info.error}):t('plan.stale'))
    }else if(!storage)warn(t('plan.noStorage'))
  }catch{
    stale=true
    $('trial').disabled=$('save').disabled=true
    $('live').hidden=false
    warn(t('plan.offline'))
  }
  setTimeout(watch,1100)
}
resize()
select(selected)
if(trial)fit(false)
watch()
