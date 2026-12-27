import {t as msg} from '../engine/messages.js'
// Full-resolution prints go into IndexedDB, outside the small JSON save.
// A reduced print in the save keeps the log useful even in private windows.
let db
function storage(){
 if(!db)db=new Promise(resolve=>{
   try{
     const req=indexedDB.open('CityPatch prints',1)
     req.onupgradeneeded=()=>req.result.createObjectStore('photos')
     req.onsuccess=()=>resolve(req.result)
     req.onerror=req.onblocked=()=>resolve(null)
   }catch{resolve(null)}
 })
 return db
}
// Capture immediately, then commit in shutter order. A slower JPEG must
// never overwrite a newer best shot. A gallery opened on the next frame
// should also wait for the matching original, even on a cold database.
const pending=new Map()
function store(key,canvas,thumb){
 const blob=new Promise(ok=>canvas.toBlob(ok,'image/jpeg',.943)).catch(()=>null)
 const write=Promise.all([pending.get(key),storage(),blob]).then(([,base,photo])=>{
   if(!base||!photo)return
   return new Promise((resolve,reject)=>{
     const tx=base.transaction('photos','readwrite')
     tx.oncomplete=()=>resolve()
     tx.onabort=()=>reject(tx.error)
     tx.objectStore('photos').put({photo,thumb},key)
   })
 }).catch(()=>{}).finally(()=>{if(pending.get(key)===write)pending.delete(key)})
 pending.set(key,write)
}
export function rememberFrame(canvas,key,compact=false){
 // Snapshot synchronously. Chrome recycles the drawing buffer after presentation.
 const small=document.createElement('canvas'),w=canvas.width,h=canvas.height
 const size=compact?Math.min(1,320/w,214/h):Math.min(1,424/w,292/h)
 small.width=Math.round(w*size);small.height=Math.round(h*size)
 small.getContext('2d').drawImage(canvas,0,0,small.width,small.height)
 const thumb=small.toDataURL('image/jpeg',compact?.749:.782)
 store(key,canvas,thumb)
 return thumb
}
async function expand(a,key,thumb){
 const badge=document.createElement('span')
 badge.className='printSize'
 badge.textContent=msg('photo.loading')
 a.appendChild(badge)
 a.setAttribute('aria-busy','true')
 let entry
 try{
   await pending.get(key)
   const base=await storage()
   if(base)entry=await new Promise((ok,bad)=>{
     const req=base.transaction('photos').objectStore('photos').get(key)
     req.onsuccess=()=>ok(req.result)
     req.onerror=()=>bad(req.error)
   })
 }catch{/* Local saves retain a labelled fallback when the database is unavailable. */}
 if(!a.isConnected)return
 a.removeAttribute('aria-busy')
 a.href=thumb
 if(entry?.thumb!==thumb||!(entry.photo instanceof Blob)){
   a.dataset.size='preview'
   badge.textContent=msg('photo.preview')
   a.download=a.download.replace(/\.jpg$/, ' - '+msg('photo.filename')+'.jpg')
   return
 }
 a.dataset.size='original'
 badge.textContent=msg('photo.full')
 a.onclick=e=>{
   e.preventDefault()
   const link=document.createElement('a')
   link.href=URL.createObjectURL(entry.photo);link.download=a.download
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),20000)
 }
}
export function mountPrint(root,key,name,photo,detail=''){
 const ready=photo?.src?.startsWith('data:image/jpeg;base64,')
 const card=document.createElement(ready?'a':'div')
 card.className='photo-card'
 if(ready){
   const img=new Image()
   img.alt=name;img.src=photo.src
   card.download='CityPatch - '+name+'.jpg'
   card.appendChild(img);expand(card,key,photo.src)
 }
 const b=document.createElement('b')
 b.textContent=name
 const extra=document.createElement('small')
 extra.textContent=detail;b.appendChild(extra)
 card.appendChild(b);root.appendChild(card)
 return card
}
