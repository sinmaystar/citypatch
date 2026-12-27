import {languageURL,placementName,t} from './messages.js'

// This script is included only by the local single-district preview.
const version=document.getElementById('studio-version').content
const title=document.getElementById('title')
const updates=document.getElementById('studio-updates')
const notice=document.getElementById('studio-change')
const announcement=document.getElementById('studio-announcement')
const repair=document.getElementById('studio-repair')
const detail=document.getElementById('studio-detail')
for(const node of repair.querySelectorAll('[data-studio-text]'))node.textContent=t(node.dataset.studioText)
notice.onclick=()=>notice.dataset.status==='rejected'?repair.showModal():location.reload()
repair.addEventListener('keydown',event=>event.stopPropagation())
if(!document.querySelector('.citypatch-preview')){
  const mark=document.createElement('div')
  mark.className='citypatch-preview'
  mark.textContent=t('preview.workspace')
  document.body.append(mark)
}
const badge=document.querySelector('.citypatch-preview')
const {draft,draftExpired}=document.documentElement.dataset
if(draft){
  const pack=JSON.parse(document.querySelector('#city-pack').textContent)
  const item=pack.placements.find(place=>place.id===draft)
  badge.textContent+=' · '+t('preview.trial',{place:placementName(pack,item)})
}
if(draftExpired!==undefined)badge.textContent+=' · '+t('preview.expired')
updates.prepend(badge)
const nav=title.querySelector('.aux')
const plan=document.createElement('a')
plan.id='studio-plan'
plan.href=languageURL('/plan.html')
plan.style.cssText='background:#14382fe8;border:1px solid #cee7d590;font-size:14px;color:white;border-radius:22px;font-weight:600;padding:9px 16px;text-decoration:none'
plan.textContent=t(draft?'preview.back':'plan.title')
nav.append(plan)
if(draft){
  const reset=plan.cloneNode()
  reset.href=languageURL('/')
  reset.id='studio-original'
  reset.textContent=t('preview.original')
  reset.onclick=()=>sessionStorage.removeItem(JSON.parse(document.querySelector('#studio-meta').textContent).key)
  nav.prepend(reset)
}
function showUpdate(status,label,error=''){
  if(!error&&repair.open)repair.close()
  if(detail.textContent!==error)detail.textContent=error
  notice.dataset.status=status
  if(error)notice.setAttribute('aria-haspopup','dialog')
  else notice.removeAttribute('aria-haspopup')
  if(notice.textContent!==label)notice.textContent=label
  notice.hidden=!label
  const message=error?t('preview.alert'):label
  if(announcement.textContent!==message)announcement.textContent=message
}
async function check(){
  try{
    const res=await fetch('/_studio.json',{cache:'no-store'})
    if(!res.ok)throw Error('Closed')
    const state=await res.json()
    const changed=version!==state.version
    if(state.error)showUpdate('rejected',t('preview.repairDetails'),state.error)
    else if(changed){
      if(!title.hidden)return location.reload()
      showUpdate('ready',t('preview.reload'))
    }else showUpdate('','')
  }catch{
    showUpdate('offline',t('preview.offline'))
  }
  setTimeout(check,1100)
}
check()
