import {CanvasTexture} from 'three'
import schedule from './board.json' with {type:'json'}

const two=v=>String(v).padStart(2,'0')
const time=m=>two(Math.floor(m/60)%24)+':'+two(m%60)

// Simulated services have stable identities as the clock rolls over.
export function departures(minute){
  const next=Math.floor(minute/10)*10+20
  return Array.from({length:9},(_,i)=>{
    const t=next+i*10,index=t/10%144
    const status=t-minute<27?'boarding':t-minute<=35?'closing':t-minute<=80?'checkin':'later'
    return {at:time(t),flight:'CP '+(3100+index*13%610),city:schedule.cities[index%schedule.cities.length],
      desk:'EFGHJKLM'[index%8],gate:10+index*17%87,status}
  })
}

export function display(){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=512
  const ctx=canvas.getContext('2d',{alpha:false})
  const texture=new CanvasTexture(canvas)
  texture.flipY=false
  texture.anisotropy=4
  const x=[18,148,294,569,731,868],ice='#d6ecff',gold='#ffce60',white='#f4f9fc'
  const colours={boarding:'#80e796',closing:'#ffc652',checkin:'#77c9ff',later:'#a8b3cd'}
  function write(label,x,y,size,color){
    ctx.fillStyle=color
    ctx.font='600 '+size+'px "Noto Sans CJK SC",sans-serif'
    ctx.fillText(label,x,y)
  }
  let last
  function update(hour){
    const minute=Math.floor(hour*60)
    if(minute===last)return
    last=minute
    ctx.fillStyle='#0c1521'
    ctx.fillRect(0,0,1024,512)
    ctx.fillStyle='#155690'
    ctx.fillRect(0,58,1024,40)
    write(schedule.title,19,41,34,gold)
    write(schedule.local,690,38,24,ice)
    write(time(minute),875,42,38,white)
    schedule.columns.forEach((label,i)=>write(label,x[i],85,19,white))
    departures(minute).forEach(({at,flight,city:[name,en],desk,gate,status},i)=>{
      const y=98+i*46
      ctx.fillStyle=i%2?'#0e2136':'#18314b'
      ctx.fillRect(0,y,1024,44)
      write(at,x[0],y+33,29,white)
      write(flight,x[1],y+31,24,ice)
      write(name,x[2],y+21,22,white)
      write(en,x[2],y+40,16,ice)
      write(desk,x[3]+44,y+33,30,gold)
      write(gate,x[4]+28,y+33,30,white)
      write(schedule[status],x[5],y+32,24,colours[status])
    })
    texture.needsUpdate=true
  }
  return {texture,update}
}
