import {t as msg} from '../engine/messages.js'
import {pickPin} from './atlas-pins.js'
import {clamp} from '../engine/math.js'

const basemaps=new WeakMap()
const colors=[[20,67,87],[72,119,97],[77,105,105],[46,96,81],[151,145,114],[38,102,130],[94,119,124]]
function raster(data){
  if(basemaps.has(data))return basemaps.get(data)
  const {width,height}=data.grid
  const bg=document.createElement('canvas'),c=bg.getContext('2d')
  const step=Math.max(1,Math.ceil(Math.max(width,height)/2048))
  const w=bg.width=Math.ceil(width/step),h=bg.height=Math.ceil(height/step)
  const field=c.createImageData(w,h)
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
    const n=j*step*width+i*step
    const kind=data.classes[n]
    const a=Math.max(0,n-(i?step:0)-(j?step*width:0))
    const b=Math.min(data.dem.length-1,n+(i+1<w?step:0)+(j+1<h?step*width:0))
    const slope=(data.dem[b]-data.dem[a])/step
    const bank=!kind&&(data.classes[a]||data.classes[b])
    const light=kind?clamp(1+slope*.105+data.dem[n]*.00069,.67,1.4):bank?1.53:1.1-data.dem[n]*.00071
    const [r,g,blue]=colors[kind]??colors[2]
    field.data[k++]=r*light;field.data[k++]=g*light;field.data[k++]=blue*light;field.data[k++]=255
  }
  c.putImageData(field,0,0)
  basemaps.set(data,bg)
  return bg
}
function line(c,f,close=false){
  c.moveTo(f.pts[0],f.pts[1])
  for(let i=2;i<f.pts.length;i+=2)c.lineTo(f.pts[i],f.pts[i+1])
  if(close)c.closePath()
}
export function surveyVectors(c,data,x,z,w,h,s){
  const buckets=Array.from({length:7},()=>[])
  const whole=s<.09
  const add=way=>{
    const {type,flags,left,right,top,bottom}=way
    if((flags&2)||left>x+w||right<x||top>z+h||bottom<z)return
    if(type<16){if(s>.92)buckets[0].push(way)}
    else if(type<=17||type===21||type===18&&s>.084||type<21&&s>.51||type===22&&s>.22)
      buckets[Math.min(type-15,6)].push(way)
  }
  if(whole){
    const ways=data.arteries??=data.ways.filter(f=>f.type<=18||f.type===21)
    ways.forEach(add)
  }else{
    for(let j=Math.floor(z/256)-2;j<=Math.ceil((z+h)/256)+2;j++){
      for(let i=Math.floor(x/256)-2;i<=Math.ceil((x+w)/256)+2;i++){
        const tile=data.blocks.get(i+j*4096)
        if(!tile)continue
        tile.ways.forEach(add)
        if(s>.92)tile.buildings.forEach(add)
      }
    }
  }
  c.lineJoin='round'
  for(const f of buckets[0]){
    c.beginPath();line(c,f,true)
    c.fillStyle=f.type===5?'#859d99':'#304e57'
    c.fill()
  }
  for(let i=6;i>=1;i--){
    c.beginPath()
    for(const f of buckets[i])line(c,f)
    c.strokeStyle=i===6?'#162f4177':i<=2?'#ffe0a488':'#bfdbd588'
    c.lineWidth=Math.max((i<=2?1.64:.95)/s,[0,9,7,4,3,1.56,2.7][i])
    c.stroke()
  }
}

export function surveyChart(game,select,repaint){
  const root=document.querySelector('#chart'),canvas=root.querySelector('canvas')
  const data=game.map.data
  const overview=data.overview?.()??data,g=overview.grid
  const bg=raster(overview),spanX=g.width*g.step,spanZ=g.height*g.step
  const x0=g.x+spanX/2,z0=g.z+spanZ/2
  const nav=document.createElement('div')
  root.querySelector('.navigator')?.remove()
  nav.className='navigator'
  root.append(nav)
  let scale=1,x=x0,z=z0,drag,point,focus
  const redraw=()=>repaint(focus)
  function zoom(k,u=canvas.width/2,v=canvas.height/2){
    const next=clamp(scale*k,1,512)
    const unit=(1-scale/next)/point.s
    x+=(u-canvas.width/2)*unit
    z+=(v-canvas.height/2)*unit
    scale=next
    redraw()
  }
  for(const [key,icon,name,fn] of [
    ['in','＋',msg('atlas.in'),()=>zoom(2)],['out','−',msg('atlas.out'),()=>zoom(.5)],
    ['centre',msg('atlas.me'),msg('atlas.centre'),()=>{x=game.p.x;z=game.p.z;scale=96;redraw()}],
    ['overview',msg('atlas.all'),msg('atlas.overview'),()=>{x=x0;z=z0;scale=1;focus=null;redraw()}]
  ]){
    const b=document.createElement('button')
    b.dataset.chart=key
    b.type='button';b.textContent=icon;b.title=name;b.setAttribute('aria-label',name)
    b.onclick=fn
    nav.append(b)
  }
  canvas.style.touchAction='none'
  canvas.setAttribute('aria-label',msg('atlas.interact'))
  canvas.onwheel=e=>{
    e.preventDefault()
    zoom(e.deltaY>0?.68:1.47,e.offsetX*2,e.offsetY*2)
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId)
    drag={x,z,u:e.clientX,v:e.clientY}
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const dx=e.clientX-drag.u,dz=e.clientY-drag.v
    if(!drag.moved&&Math.hypot(dx,dz)<3)return
    drag.moved=true
    x=drag.x-dx*2/point.s;z=drag.z-dz*2/point.s;redraw()
  }
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved){
      const pin=pickPin(chart.targets,e.offsetX*2,e.offsetY*2)
      if(!pin)zoom(2,e.offsetX*2,e.offsetY*2)
      else if(pin.row)select(pin.row)
      else{
        const [u,v]=pin.anchor??[pin.x,pin.y]
        x+=(u-canvas.width/2)/point.s
        z+=(v-canvas.height/2)/point.s
        scale=Math.min(512,scale*4)
        redraw()
      }
    }
    drag=null
  }
  canvas.onpointercancel=()=>{drag=null}
  function frame(c,w,h){
    const s=Math.min(w/spanX,h/spanZ)*scale
    x=clamp(x,g.x,g.x+spanX)
    z=clamp(z,g.z,g.z+spanZ)
    const fx=u=>(u-x)*s+w*.5,fz=v=>(v-z)*s+h*.5
    point={s,fx,fz}
    c.save()
    c.translate(fx(0),fz(0));c.scale(s,s)
    c.drawImage(bg,g.x,g.z,spanX,spanZ)
    surveyVectors(c,data,x-w*.5/s,z-h*.5/s,w/s,h/s,s)
    c.restore()
    const bar=[5,10,20,50,100,200,500,1000,2000,5000,10000].filter(v=>v*s<w*.24).at(-1)??5
    const key=[0,h-67,Math.max(142,bar*s+38),67]
    c.fillStyle='#092731ca';c.fillRect(...key)
    c.fillStyle='#e8f8f6';c.fillRect(18,h-18,bar*s,3)
    c.font='600 20px system-ui'
    const kilometers=bar>=1000
    c.fillText(msg.number(kilometers?bar/1000:bar,{style:'unit',unit:kilometers?'kilometer':'meter'}),18,h-30)
    const boxes=[key]
    if(overview.groupPins)for(const el of root.querySelectorAll('.navigator,.survey-credit,span')){
      if(el.offsetWidth)boxes.push([el.offsetLeft*2,el.offsetTop*2,el.offsetWidth*2,el.offsetHeight*2])
    }
    return {point:p=>[fx(p.x),fz(p.z)],s,x,z,boxes}
  }
  const chart={
    frame,targets:[],
    grouped:overview.groupPins,
    highlight(row,scope){
      focus=row
      if(scope?.length){
        const xs=scope.map(p=>p.x),zs=scope.map(p=>p.z),{min,max}=Math
        x=(min(...xs)+max(...xs))/2;z=(min(...zs)+max(...zs))/2
        scale=clamp(min(spanX*.75/(max(...xs)-min(...xs)+180),spanZ*.75/(max(...zs)-min(...zs)+180)),1,512)
      }else if(row&&scale>1){
        x=row.x;z=row.z
      }
      redraw()
    }
  }
  return chart
}
