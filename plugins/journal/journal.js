import {escapeText as escape} from '../../src/engine/markup.js'
// The journal is a menu. Opening a page or previewing a point has no effect on progress.
const pad=n=>String(n).padStart(2,'0')
const icon=walk=>'<svg viewBox="0 0 40 40" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+escape(walk.mark)+'"/></svg>'
export function hint(stop,touch,t){
  return touch?stop.touch??t('hintTouch'):stop.keyboard??t('hintKeyboard')
}
const jpeg=src=>src?.startsWith('data:image/jpeg;base64,')

function loadCovers(document,pictures,urls){
  for(const [key,url] of Object.entries(urls)){
    if(pictures.has(key))continue
    const image=document.createElement('img')
    image.alt=''
    image.src=url
    pictures.set(key,image)
  }
}

// Keep camera originals in the photo library. Use its contact prints for this postcard.
async function postcard(document,walk,number,details){
  const {cover,photos,edition,names,t}=details
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=1360
  const c=canvas.getContext('2d')
  const thumbnailSources=walk.stops.map(stop=>photos[stop.photo]?.src).filter(jpeg)
  const images=await Promise.all([cover,...thumbnailSources].map(async src=>{
    if(!src)return null
    const im=document.createElement('img')
    im.src=src
    try{await im.decode();return im}catch{return null}
  }))
  function pic(im,x,y,width,height,anchor=.5){
    if(!im)return
    const k=Math.max(width/im.width,height/im.height)
    c.drawImage(im,(im.width-width/k)/2,(im.height-height/k)*anchor,width/k,height/k,x,y,width,height)
  }
  c.fillStyle='#f0e7d4';c.fillRect(0,0,canvas.width,canvas.height)
  c.fillStyle='#0d2634';c.fillRect(44,44,1960,866)
  pic(images.shift(),44,44,1960,866,walk.align==='top'?0:.5)
  const fade=c.createLinearGradient(0,460,0,910)
  fade.addColorStop(0,'#0a2b3300');fade.addColorStop(1,'#001018cc')
  c.fillStyle=fade;c.fillRect(44,460,1960,450)
  const font='"Avenir Next","PingFang SC","Noto Sans SC",sans-serif'
  c.fillStyle='white';c.font='700 36px '+font
  c.fillText([edition,walk.en].filter(Boolean).join('   /   '),113,705,1740)
  c.font='750 116px '+font;c.fillText(walk.name,104,845,1780)
  c.fillStyle='#244343'
  c.font='750 34px '+font;c.fillText(t('postcardTitle',{number:pad(number)}),82,1017)
  c.font='520 32px '+font;c.fillText(names.join('    ·    '),84,1085,1492)
  const width=Math.min(262,1420/Math.max(1,images.length))
  images.forEach((im,i)=>pic(im,83+i*(width+14),1139,width,148))
  c.translate(1770,1127);c.rotate(-.167)
  c.strokeStyle=c.fillStyle='#984e31'
  for(const r of [150,164]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=r>150?6:2;c.stroke()
  }
  c.textAlign='center';c.font='bold 24px '+font;c.fillText([...edition].join(' '),0,107,260)
  c.font='bold 22px '+font;c.fillText('•    '+pad(number)+'    •',0,-95)
  c.scale(4.86,4.86);c.translate(-20,-20)
  c.lineWidth=1.62;c.lineJoin=c.lineCap='round';c.stroke(new Path2D(walk.mark))
  const a=document.createElement('a');a.download='CityPatch - '+pad(number)+' '+walk.name+'.jpg'
  a.href=canvas.toDataURL('image/jpeg',.953);a.click()
}

export function journal(el,{open,close},model){
  const {pages,selected,resolve,labelFor,label,postcard:edition,t,touch,covers,urls,disabled}=model
  const sc=(key,params)=>escape(t(key,params))
  const doc=el.ownerDocument
  let page=selected
  const available=entry=>entry.next??entry.rows.find(row=>row.available)
  let row=page.rows.find(({stop,available})=>available&&stop.key===model.lastStop)??available(page)
  const index=pages.filter(page=>page.sealed).length
  el.innerHTML=`<div class="jrShell"><nav class="jrNav"><button type="button" data-journal-back>${sc('map')}</button>
    <button type="button" data-journal-album>${sc('album')}</button><button type="button" data-journal-close aria-label="${sc('close')}">×</button></nav>
    <section class="journal"><aside><div class="jrVolume"><b>${sc('title')}</b><small>${sc('stampProgress',{current:index,total:pages.length})}</small></div>
    <div class="jrLibrary"></div></aside><article></article></section></div>`
  const $=s=>el.querySelector(s)
  const list=$('.jrLibrary'),paper=$('.journal article')
  $('[data-journal-back]').onclick=()=>open('atlas')
  $('[data-journal-album]').onclick=()=>open('book')
  $('[data-journal-close]').onclick=close
  loadCovers(doc,covers,urls??{})
  for(const [i,entry] of pages.entries()){
    const {walk,count,sealed,active}=entry
    const button=doc.createElement('button')
    button.type='button'
    button.dataset.walk=walk.id
    button.style.setProperty('--paper',walk.ink)
    button.innerHTML='<i>'+icon(walk)+'</i><span><strong>'+escape(walk.name)+'</strong><small>'+pad(i+1)+'　'+escape(walk.en)+'</small></span>'+
      '<b>'+(sealed?'✓':active?'● ':sc('stopCount',{current:count,total:walk.stops.length}))+'</b>'
    button.onclick=()=>{
      page=entry
      row=available(entry)
      model.remember(walk.id,row?.stop.key)
      showPage()
    }
    list.append(button)
  }
  function showPage(){
    const {walk,rows,count,sealed,active}=page
    for(const button of list.children)button.setAttribute('aria-current',String(button.dataset.walk===walk.id))
    const ordinal=pages.indexOf(page)+1
    const point=row&&resolve(walk,row.stop)
    const unavailable=rows.some(row=>!row.available)
    paper.style.setProperty('--paper',walk.ink)
    paper.innerHTML=`<header>
      <div><small>${escape(label)}　 /　 ${pad(ordinal)}　　 ${escape(walk.en)}</small>
      <h2>${escape(walk.name)}</h2><span>${sc('routeProgress',{travel:walk.travel??t('shortItinerary'),current:count,count:rows.length})}</span></div>
      ${sealed?`<button type="button" id="souvenir" aria-label="${sc('download')}">${icon(walk)}<strong>${sc('savePostcard')}</strong></button>`:''}
      </header>
      <div class="jrBody"><div class="jrStops"></div>
      <div class="jrDetails"><div><small></small><p></p></div>
      <div class="jrActions">
        <button type="button" data-trip-map>${sc('viewMap')}</button>
        <button type="button" data-trip-guide>${sc(row?.done?'revisit':'route')}</button>
        <button type="button" data-trip-go>${sc('visit')}</button>
      </div></div></div>
      <footer><span>${sc(sealed?'complete':active?'following':unavailable?'unavailable':'chooseStop')}</span>
      ${active?`<button type="button" id="stoptrip">${sc('endGuidance')}</button>`:''}</footer>`
    const cover=covers.get(walk.cover)
    if(cover){
      cover.style.objectPosition=walk.align==='top'?'center top':'center'
      paper.querySelector('header').prepend(cover)
    }
    if(row){
      $('.jrDetails small').textContent=t('stopHint',{status:row.done?t('completed'):row.stop.kind,hint:hint(row.stop,touch,t)})
      $('.jrDetails p').textContent=row.stop.extendedCopy??row.stop.copy
    }else $('.jrDetails p').textContent=t('noStop')
    for(const [i,entry] of rows.entries()){
      if(!entry.available)continue
      const b=doc.createElement('button')
      b.type='button'
      b.dataset.leg=entry.stop.key
      b.setAttribute('aria-pressed',String(entry===row))
      b.innerHTML='<i>'+(entry.done?'✓':String(i+1))+'</i><strong></strong><small></small>'
      b.querySelector('strong').textContent=entry.stop.name
      b.querySelector('small').textContent=labelFor(entry)
      b.onclick=()=>{
        row=entry
        model.remember(walk.id,row.stop.key)
        showPage()
        paper.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
      }
      $('.jrStops').append(b)
    }
    if(active)$('#stoptrip').onclick=()=>{
      model.cancel(page)
      list.querySelector('[aria-current=true] b').textContent=t('stopCount',{current:count,total:rows.length})
      showPage()
    }
    if(sealed)$('#souvenir').onclick=async()=>{
      const button=$('#souvenir')
      const details=$('.jrDetails p')
      button.disabled=true
      try{
        await postcard(doc,walk,ordinal,{cover:urls?.[walk.cover],photos:model.thumbnails(),
          edition,t,names:rows.map(row=>row.stop.name)})
      }catch{details.textContent=t('exportFailed')}
      finally{button.disabled=false}
    }
    const preview=$('[data-trip-map]'),guide=$('[data-trip-guide]'),go=$('[data-trip-go]')
    $('.jrActions').hidden=!point
    guide.disabled=go.disabled=disabled
    if(disabled)$('footer span').textContent=t('resumeLater')
    preview.onclick=()=>open('atlas',point)
    guide.onclick=()=>{if(model.select(page,row,'guide'))close()}
    go.onclick=()=>model.visit(point,go,()=>{if(model.select(page,row,'visit'))close()})
  }
  showPage()
  list.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
  return {
    key(event){
      if(event.code==='KeyM'&&event.shiftKey)close(event)
    }
  }
}
