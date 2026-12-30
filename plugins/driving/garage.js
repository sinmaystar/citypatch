import {escapeText} from '../../src/engine/markup.js'
import {t as msg} from './messages.js'
const categories={sedan:msg('sedan'),crossover:msg('crossover'),mpv:msg('mpv'),van:msg('van'),estate:msg('estate'),hatch:msg('hatch'),compact:msg('compact'),coupe:msg('coupe'),sports:msg('sports'),suv:msg('suv')}
const scope=[[msg('allCars'),''],[msg('sedan'),'sedan'],[msg('compact'),'compact hatch'],[msg('suv'),'suv crossover'],[msg('estate'),'estate'],[msg('mpv'),'mpv van'],[msg('sports'),'sports coupe'],[msg('electric'),'ev']]
const colours=[[msg('pearlWhite'),0xefece5],[msg('silver'),0xb5bfc5],[msg('graphite'),0x434950],[msg('obsidian'),0x15191d],[msg('oceanBlue'),0x17457c],[msg('pineGreen'),0x195046],[msg('rougeRed'),0xa92229],[msg('sunsetOrange'),0xd86a2d],[msg('amber'),0xe2b533]]
const hex=v=>'#'+v.toString(16).padStart(6,'0')
const make=q=>q.title.startsWith('Range Rover')?'Range Rover':q.title.split(' ')[0]
const model=q=>q.title.slice(make(q).length+1)
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'"/></svg>'
const star=svg('M12 2L15 8.3L22 9.3L17 14.3L18.2 21.4L12 18L5.8 21.4L7 14.3L2 9.3L9 8.3Z')
const cross=svg('M5 5L19 19M5 19L19 5')
const search=svg('M17 10A7 7 0 1 0 3 10A7 7 0 1 0 17 10M15 15L21 21')
const arrow=svg('M3 12H20M13 5L20 12L13 19')
const wheel=svg('M22 12A10 10 0 1 0 2 12A10 10 0 1 0 22 12M3 11Q12 7 21 11M12 21Q11 15 4 12M12 21Q13 15 20 12')
const gate=svg('M3 10L9 4H21V20H3ZM3 11H21M15 14H18')
const spin=svg('M4 15A9 5.2 0 1 1 9 18M4 15V19M4 15H8M10 13L14 11M12 4V9')
const count=n=>String(n).padStart(2,'0')
const clean=t=>t.toLowerCase().replace(/[\s\-＿_]/g,'')
export function carLibrary(el,{close},garage,{selected,paint:colourFor,canCall,confirm,inspect}){
 const $=s=>el.querySelector(s)
 let spec=selected,colour=0,group=0,items=[],cab=false,door=false
 let raf=0,previous=0,redraw=true,stopped=false
 const pending={},pictures=[]
 el.hidden=false
 el.innerHTML=`
  <div class="car-rail">
   <div class="car-mast">
    <div class="car-logo"><i></i><b>City<span>Patch</span></b></div>
    <div class="car-counter"><span>${escapeText(msg('garage'))}</span><output id="motCount"></output></div>
    <label class="car-search">${search}<input type="search" id="motFind" autocomplete="off" placeholder="${escapeText(msg('searchCars'))}" aria-label="${escapeText(msg('searchCars'))}" spellcheck="false"></label>
    <div id="motFilters" aria-label="${escapeText(msg('filterCars'))}"></div>
   </div>
   <div id="motItems" aria-label="${escapeText(msg('carList'))}" tabindex="0"></div>
  </div>
  <div id="motRoom">
   <div id="motOrbit" tabindex="0" aria-label="${escapeText(msg('orbit'))}"></div>
   <div class="car-info">
    <div id="motMake"></div><div id="motModel"></div>
    <div id="motClass"></div>
   </div>
   <div id="motNone" hidden>${escapeText(msg('noMatches'))}<button id="motReset">${escapeText(msg('resetFilters'))}</button></div>
   <button id="motExit" aria-label="${escapeText(msg('returnGame'))}" title="${escapeText(msg('returnGameEsc'))}">${cross}</button>
   <div class="car-rack">
    <div class="car-controls">
     <div id="motColour"><div class="car-shade">${escapeText(msg('paint'))} <span></span></div><div id="paints" aria-label="${escapeText(msg('paint'))}"></div></div>
     <div class="car-buttons">
      <button id="motDoor" aria-pressed="false">${gate}<span>${escapeText(msg('openDoor'))}</span></button>
      <button id="motCab" aria-pressed="false">${wheel}<span>${escapeText(msg('driverSeat'))}</span></button>
      <button id="motSpin" title="${escapeText(msg('resetOrbit'))}" aria-label="${escapeText(msg('resetOrbit'))}">${spin}</button>
     </div>
    </div>
    <div class="car-specs">
     <dl id="motDims"></dl>
     <div class="car-pick"><button id="motSave" aria-label="${escapeText(msg('setFavorite'))}" title="${escapeText(msg('setFavoriteTitle'))}">${star}<span>${escapeText(msg('setFavorite'))}</span></button><button id="motTake">${escapeText(msg('callCar'))} ${arrow}</button></div>
    </div>
   </div>
  </div>`
 const orbit=$('#motOrbit'),room=$('#motRoom'),list=$('#motItems'),input=$('#motFind')
 const take=$('#motTake'),save=$('#motSave'),leave=$('#motExit')
 const modes=$('#motFilters'),swatches=$('#paints'),dims=$('#motDims')
 const driver=$('#motCab'),handle=$('#motDoor'),studio=inspect(orbit)
 const onFoot=canCall
 take.disabled=!onFoot
 if(!onFoot){save.classList.add('only');take.hidden=true}
 function request(){
    redraw=true
    if(!raf&&!stopped)raf=requestAnimationFrame(draw)
 }
 function draw(now){
   raf=0
   if(stopped||el.hidden)return
   const dt=previous?Math.min(.075,(now-previous)/1000):1/60
   previous=now
   if(redraw)redraw=studio.draw(room.getBoundingClientRect(),dt)
   if(pictures.length&&!redraw){
     const item=pictures.shift()
     if(item.isConnected&&!item.getAttribute('src'))item.src=studio.photo(garage[+item.dataset.car])
   }
   if(redraw||pictures.length)raf=requestAnimationFrame(draw)
 }
 const lazy=new IntersectionObserver(entries=>{
    for(const x of entries)if(x.isIntersecting){pictures.push(x.target);lazy.unobserve(x.target)}
    if(pictures.length)request()
 },{root:list,rootMargin:'80px'})
 const size=new ResizeObserver(request)
 size.observe(room)
 const chooseColour=v=>{
    colour=v;pending[spec.id]=v
    const row=[[msg('originalPaint'),spec.paint],...colours].find(q=>q[1]===v)
    $('.car-shade span').textContent=row?.[0]||msg('customPaint')
    for(const b of swatches.children)b.setAttribute('aria-pressed',b.dataset.hex===String(v))
    studio.paint(v);request()
 }
 const mark=(scroll=true)=>{
    for(const b of list.querySelectorAll('button')){
       const focus=b.dataset.id===spec.id
       b.setAttribute('aria-pressed',focus)
       if(scroll&&focus)b.scrollIntoView({block:'nearest',inline:'nearest'})
    }
 }
 const pick=s=>{
    spec=s
    $('#motMake').textContent=make(spec)
    $('#motModel').textContent=model(spec)
    const order=garage.indexOf(spec)+1
    const drive=spec.eye[0]<0?msg(spec.ev?'leftDriveEv':'leftDrive'):msg(spec.ev?'rightDriveEv':'rightDrive')
    $('#motClass').innerHTML='<b>'+count(order)+'</b> / '+count(garage.length)+'<i></i>'+escapeText(categories[spec.category])+'<i></i>'+escapeText(drive)
    dims.innerHTML=[msg('length'),msg('width'),msg('height'),msg('wheelbase')].map((title,n)=>'<div><dt>'+escapeText(title)+'</dt><dd>'+Math.round([spec.length,spec.width,spec.height,spec.wheelbase][n]*1000)+'<sub> mm</sub></dd></div>').join('')
    swatches.innerHTML=[[msg('originalPaint'),s.paint],...colours].map(([title,v])=>'<button title="'+escapeText(title)+'" aria-label="'+escapeText(title)+'" data-hex="'+v+'"><i style="--hue:'+hex(v)+'"></i></button>').join('')
    const c=pending[s.id]??colourFor(s)
    studio.select(s,c);chooseColour(c)
    mark()
 }
 function availability(){
   const empty=items.length===0
   room.classList.toggle('no-cars',empty)
   orbit.inert=empty
   $('#motNone').hidden=!empty
   $('.car-info').hidden=$('.car-rack').hidden=empty
   save.disabled=empty
   take.disabled=empty||!onFoot
 }
 const refresh=()=>{
    lazy.disconnect();pictures.length=0
    const term=clean(input.value)
    const mask=scope[group][1]
    items=garage.filter(s=>(mask===''||(mask==='ev'?s.ev:mask.split(' ').includes(s.category)))&&
      clean(s.title+categories[s.category]+s.id).includes(term))
    availability()
    $('#motCount').textContent=msg('carCount',{count:items.length})
    for(const b of modes.children)b.setAttribute('aria-pressed',+b.dataset.filter===group)
    list.innerHTML=items.map(s=>'<button data-id="'+escapeText(s.id)+'" aria-label="'+escapeText(s.title)+'"><img width="102" height="40" alt="" data-car="'+garage.indexOf(s)+'"><span><small>'+escapeText(make(s))+'</small>'+escapeText(model(s))+'</span></button>').join('')||'<div class="car-empty">'+escapeText(msg('tryOtherCars'))+'</div>'
    list.querySelectorAll('img').forEach(im=>lazy.observe(im))
    list.scrollTop=list.scrollLeft=0
    if(items.length&&!items.includes(spec))pick(items[0]);else mark()
 }
 modes.innerHTML=scope.map(([name],i)=>'<button data-filter="'+i+'">'+escapeText(name)+'</button>').join('')
 modes.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   group=+b.dataset.filter;refresh()
 }
 list.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   pick(items.find(c=>c.id===b.dataset.id))
 }
 $('#motReset').onclick=()=>{
   group=0;input.value='';refresh()
   orbit.focus({preventScroll:true})
 }
 input.oninput=refresh
 swatches.onclick=e=>{
    const b=e.target.closest('button')
    if(b)chooseColour(+b.dataset.hex)
 }
 handle.onclick=()=>{
    door=!door;studio.door(door)
    handle.setAttribute('aria-pressed',door)
    handle.lastElementChild.textContent=door?msg('closeDoor'):msg('openDoor')
    request()
 }
 driver.onclick=()=>{
    cab=!cab;studio.enter(cab);room.classList.toggle('cabin',cab)
    driver.setAttribute('aria-pressed',cab)
    driver.lastElementChild.textContent=cab?msg('exterior'):msg('driverSeat')
    request()
 }
 $('#motSpin').onclick=()=>{studio.reset();request()}
 const finish=(event,call)=>{
    if(!items.includes(spec)||(call&&!onFoot))return
    close(event)
    confirm(spec,colour,call)
 }
 leave.onclick=close
 take.onclick=e=>finish(e,true)
 save.onclick=e=>finish(e,false)
 const pointers=new Map()
 const gap=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 orbit.onpointerdown=e=>{
    e.preventDefault();orbit.focus({preventScroll:true})
    orbit.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 orbit.onpointermove=e=>{
   const f=pointers.get(e.pointerId);if(!f)return
   const before=gap(),dx=e.clientX-f.x,dy=e.clientY-f.y
   f.x=e.clientX;f.y=e.clientY
   if(before>0)studio.zoom((before-gap())*3.647)
   else studio.move(dx,dy)
   request()
 }
 orbit.onpointercancel=orbit.onlostpointercapture=orbit.onpointerup=e=>pointers.delete(e.pointerId)
 orbit.onwheel=e=>{e.preventDefault();studio.zoom(e.deltaY);request()}
 orbit.ondblclick=()=>{studio.reset();request()}
 const key=e=>{
    const k=e.code
    if(e.isComposing)return
    if(k==='Tab'){
      const sequence=[...el.querySelectorAll('button,input,[tabindex]')].filter(b=>
        b.tabIndex>=0&&!b.disabled&&!b.closest('[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility==='visible')
      const first=sequence[0],last=sequence.at(-1)
      if(!el.contains(e.target))first?.focus()
      else if(e.shiftKey&&first===e.target)last?.focus()
      else if(!e.shiftKey&&last===e.target)first?.focus()
      else return
    }
    else if(k==='Escape'){if(input.value&&input===e.target){input.value='';refresh()}else close(e)}
    else if(!items.length||input===e.target&&k!=='Enter')return
    else if(k==='ArrowUp'||k==='ArrowDown'){
      if(items.length)pick(items[(items.indexOf(spec)+items.length+(k==='ArrowUp'?-1:1))%items.length])
    }else if(k==='ArrowLeft'||k==='ArrowRight'){studio.move(k==='ArrowLeft'?-18:18,0);request()}
    else if(k==='Enter'&&e.target===input){orbit.focus({preventScroll:true})}
    else if((k==='KeyE'||k==='Enter')&&!e.repeat&&!e.target.closest('button'))finish(e,onFoot)
    else if(k==='KeyF'&&!e.repeat)driver.click()
    else if(k==='KeyD'&&!e.repeat)handle.click()
    else return
    e.preventDefault()
 }
 refresh();pick(spec);orbit.focus({preventScroll:true})
 return {key,dispose(){
    cancelAnimationFrame(raf);stopped=true
    lazy.disconnect();size.disconnect();studio.close();el.hidden=true
    el.replaceChildren()
 }}
}
