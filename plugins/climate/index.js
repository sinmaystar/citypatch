import {escapeText} from '../../src/engine/markup.js'
const glyph={
 auto:'M5 6a8 8 0 1 1-1.1 9M5 2v5h5',
 clear:'M12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5M18.5 5.5 20 4',
 cloud:'M6.8 18a4.9 4.9 0 0 1-.5-9.7 6.6 6.6 0 0 1 12.3 1.9A4 4 0 0 1 18 18Z',
 squall:'M6 14A4.1 4.1 0 0 1 6.4 6 6.5 6.5 0 0 1 18 7.4 3.4 3.4 0 0 1 18.8 14M9 14l-2 5M13 16l-2 5M18 16l-2 5',
 damp:'M7 17h10a3.5 3.5 0 0 0 .2-7 5.1 5.1 0 0 0-9.9.7A3.2 3.2 0 0 0 7 17ZM2 21h20M19 2v2M22 6h-2M15 3l1 1'
}
function settings({hour,rate,mode,month}){
 const out={hour,rate,mode}
 if(Number.isInteger(month)&&month>=1&&month<=12)out.month=month
 return out
}

function lightingMenu(at,msg){
 if(!at.months?.includes(at.month))return ''
 const format=new Intl.DateTimeFormat(msg.locale,{month:'short',timeZone:'UTC'})
 const title=escapeText(msg('clock.month'))
 const items=at.months.map(m=>'<option value="'+Number(m)+'">'+
   escapeText(format.format(Date.UTC(2025,m-1,19)))+'</option>')
 return '<label class="solar-month"><span>'+title+'</span><select id="sunmonth" aria-label="'+title+'">'+items.join('')+'</select></label>'
}

export function create(ctx){
 const {clock,config,t:msg}=ctx
 const saved=ctx.save.read()
 if(Number.isFinite(saved.hour)&&Number.isFinite(saved.rate)&&typeof saved.mode==='string'){
   const restore=settings(saved)
   if(restore.month&&!clock.read().months?.includes(restore.month))delete restore.month
   clock.set(restore)
 }
 function mount(el,{close,requestFrame}){
   const at=clock.read(),prev=settings(at)
   const quick=['morning','noon','day','sunset','dusk']
   const names=[msg('clock.dawn'),msg('clock.noon'),msg('clock.day'),msg('clock.sunset'),msg('clock.dusk')]
   const headings=['north','northEast','east','southEast','south','southWest','west','northWest'].map(key=>msg(key))
   const climates={auto:msg('weather.auto'),clear:msg('weather.clear'),cloud:msg('weather.cloud'),squall:msg('weather.squall'),damp:msg('weather.damp')}
   const velocity=v=>v===0?msg('weather.fixed'):v===1?msg('weather.realtime'):msg.number(v)+'×'
   const presets=ctx.events.collect('weather.presets').flat().filter(row=>typeof row?.label==='string'&&Number.isFinite(row.hour)&&row.hour>=0&&row.hour<24)
   const jumps=[...quick.map((key,i)=>({label:names[i],hour:config.moments[key]})),...presets]
   const captions={auto:msg('weather.shortAuto'),clear:msg('weather.shortClear'),cloud:msg('weather.shortCloud'),squall:msg('weather.shortSquall'),damp:msg('weather.shortDamp')}
   el.innerHTML='<div class="clock-header"><div><b id="now"></b> <small>'+escapeText(config.zone)+'</small></div><div class="course"><strong id="skystate"></strong><span id="suntrack"></span></div><button id="revert">' +escapeText(msg('clock.reset'))+'</button><button id="accept">'+escapeText(msg('clock.accept'))+'</button></div>'+
   '<div class="clock-timeline"><input id="sundial"  type="range" min="0" max="1439" step="1"><div class="clock-ticks">'+[0,3,6,9,12,15,18,21,24].map(hour=>'<span>'+String(hour).padStart(2,'0')+'</span>').join('')+'</div></div>'+
   '<div class="hour-jumps">'+jumps.map(({label,hour,id})=>'<button data-hour="'+hour+'"'+(id?' data-preset="'+escapeText(id)+'"':'')+'>'+escapeText(label)+'</button>').join('')+'</div>'+
   '<div class="clock-options"><div>'+at.modes.filter(k=>Object.hasOwn(climates,k)).map(k=>'<button data-sky="'+k+'" aria-label="'+escapeText(climates[k])+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>'+escapeText(captions[k])+'</button>').join('')+'</div>'+
   lightingMenu(at,msg)+
   '<label><span>'+escapeText(msg('clock.pace'))+'</span><select id="pace">'+at.rates.map(rate=>'<option value="'+rate+'">'+escapeText(velocity(rate))+'</option>').join('')+'</select></label></div>'
   const $=q=>el.querySelector(q)
   const slider=$('#sundial'),speed=$('#pace'),month=$('#sunmonth')
   slider.setAttribute('aria-label',msg('clock.time',{zone:config.zone}))
   // Narrow screens hide the visual caption while the selector stays available.
   speed.setAttribute('aria-label',msg('clock.pace'))
   function update(values){
      if(values&&!clock.set(values))return
      const at=clock.read()
      if(month){
        month.value=at.month
        const moments=at.moments??config.moments
        el.querySelectorAll('[data-hour]').forEach((b,i)=>{
          if(i<quick.length)b.dataset.hour=moments[quick[i]]
        })
      }
      $('#now').textContent=at.local
      slider.value=Math.floor(at.hour*60+.0001)
      slider.setAttribute('aria-valuetext',at.local)
      $('#skystate').textContent=climates[at.sky]
      $('#suntrack').textContent=at.altitude>=0?msg('clock.sun',{direction:headings[Math.round(at.bearing/45)%8],angle:Math.round(at.altitude)}):at.twilight?msg('clock.twilight'):msg('clock.night')
      speed.value=at.rate
      el.querySelectorAll('[data-sky]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sky===at.mode)))
      el.querySelectorAll('[data-hour]').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(at.hour-Number(b.dataset.hour))<1/60)))
      requestFrame()
   }
   speed.onchange=()=>update({rate:Number(speed.value)})
   if(month)month.onchange=()=>update({month:Number(month.value)})
   slider.oninput=()=>update({hour:Number(slider.value)/60})
   el.querySelectorAll('[data-hour]').forEach(b=>b.onclick=()=>update({hour:Number(b.dataset.hour)}))
   el.querySelectorAll('[data-sky]').forEach(b=>b.onclick=()=>update({mode:b.dataset.sky}))
   $('#revert').onclick=()=>update(prev)
   $('#accept').onclick=close
   update(null)
   return {dispose(){ctx.save.write(settings(clock.read()))}}
 }
 return {menus:()=>[{id:'weatherbox',label:msg('weather.menu'),shortcut:{code:'KeyN'},order:90,mount}]}
}
