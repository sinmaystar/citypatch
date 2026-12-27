import * as T from 'three'
import {t as msg} from '../messages.js'

// The three small displays share one texture and one draw. They are
// refreshed at instrument rate when the aircraft's visible state changes.
const mint='#8fffd8',sea='#355f84',ochre='#78513c',white='#e4ece2',gold='#ffbc57'
const {PI,round,sin,cos}=Math
export function instruments(root){
 if(typeof document==='undefined')return ()=>{}
 const c=document.createElement('canvas')
 c.width=576;c.height=192
 const g=c.getContext('2d'),surface=new T.CanvasTexture(c)
 surface.colorSpace=T.SRGBColorSpace;surface.anisotropy=2
 const material=new T.MeshBasicMaterial({map:surface,toneMapped:false})
 const points=[],uv=[],index=[]
 const angle=-.202
 for(let i=0;i<3;i++){
   const k=points.length/3
   for(let y of [-1,1])for(let x of [-1,1]){
     const a=.06*y
     points.push((i-1)*.177+x*(i===1?.054:.061),.144+cos(angle)*a,(i===1?-.48:-.487)+sin(angle)*a)
     uv.push((i+.5+.484*x)/3,.5+.484*y)
   }
   index.push(k,k+1,k+3,k,k+3,k+2)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(index)
 const display=new T.Mesh(geo,material)
 display.name='Flight • instruments'
 root.add(display)
 let prev='',last=-1
 const line=(colour,w,...p)=>{
   g.beginPath();g.strokeStyle=colour;g.lineWidth=w
   for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
   g.stroke()
 }
 const rect=(colour,...p)=>{g.fillStyle=colour;g.fillRect(...p)}
 const label=(s,x,y,colour=mint,n=12)=>{
   g.fillStyle=colour;g.font='bold '+n+'px monospace'
   g.textAlign='center';g.fillText(s,x,y)
 }
 const roundel=(x,y,value,letter)=>{
   const a=PI*(.74+1.52*value)
   for(let j=0;j<=20;j++){
     const b=PI*(.74+1.52*j/20)
     const inner=j%5?28:24
     line(j>18?'#e97446':j<=20*value?white:'#729c99',2,x+cos(b)*inner,y+sin(b)*inner,x+cos(b)*32,y+sin(b)*32)
   }
   line(mint,2,x,y,x+cos(a)*28,y+sin(a)*28)
   label(letter,x,y+17,white,10)
   label(msg.number(round(100*value)),x,y+46)
 }
 return (t,speed,power,bank,pitch,gear,boost)=>{
   if(last>=0&&t>=last&&t-last<1/19)return
   const state=[round(speed),round(power*100),round(bank*76),round(pitch*64),round(gear*100),boost].join()
   if(state===prev)return
   prev=state;last=t
   rect('#0c1e23',0,0,c.width,c.height)
   for(let j=0;j<3;j++){
     g.save();g.translate(192*j,0)
     rect('#163336',4,4,184,20)
     label(msg(['stationSystems','stationFlight','stationPower'][j]),96,19,white,13)
     if(j===0){
       label(msg('stationGear'),96,48)
       const col=gear>.994?mint:gear<.006?'#568683':gold
       line('#4b7777',2,96,64,96,107,50,107,50,121)
       line('#4b7777',2,96,107,142,107,142,121)
       for(const [x,y] of [[96,77],[51,121],[141,121]]){
          g.beginPath();g.arc(x,y,12,0,PI*2);g.strokeStyle=col;g.lineWidth=3;g.stroke()
          rect(col,x-4,y-5,8,10)
       }
       label(msg(gear>.994?'gearDown':gear<.006?'gearUp':'gearMoving'),96,165,col,16)
     }
     if(j===1){
       g.save();g.beginPath();g.rect(13,29,166,106);g.clip()
       g.translate(96,83);g.rotate(-bank);g.translate(0,pitch*71)
       rect(sea,-220,-220,440,220);rect(ochre,-220,0,440,220)
       line(white,2,-133,0,133,0)
       for(let k=-7;k<=7;k++)if(k){
          const w=k%2?12:25
          line(white,1.4,-w,12*k,w,12*k)
          if(!(k%2))label(msg.number(-k*5),w+13,k*12+4,white,10)
       }
       g.restore()
       line(gold,3,29,81,65,81,65,89,80,89,96,81,112,89,127,89,127,81,163,81)
       label(msg('stationSpeed',{speed:msg.number(round(speed))}),96,169,mint,20)
     }
     if(j===2){
       roundel(54,73,power,msg('stationThrottle'));roundel(138,73,Math.min(1,speed/142),msg('stationVelocity'))
       label(msg(boost?'stationBoost':'stationCruise'),96,148,boost?gold:mint,13)
       for(let k=0;k<22;k++)rect(k<22*power?mint:'#224f4c',22+k*6.7,159,5,12)
     }
     g.restore()
   }
   surface.needsUpdate=true
 }
}
