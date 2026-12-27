import {t as msg} from './messages.js'
import {MathUtils} from 'three'

const {clamp}=MathUtils

export function finder(c,w,h,{touch,shutter,caption,info}){
 const m=w/2,b=h/2
 const col='#fff8e4'
 const portrait=w<h
 const edge=touch&&!portrait?64:22
 c.save()
 const label=(s,x,y,width,size,color=col,bottom=false)=>{
   if(!s)return
   c.font='700 '+size+'px "Avenir Next","PingFang SC",sans-serif'
   c.textAlign='left';c.textBaseline='middle'
   c.shadowBlur=0
   const lines=[]
   let line=''
   for(const word of s.match(/\S+\s*/g)??[]){
     const next=line+word
     if(line&&lines.length<2&&c.measureText(next.trimEnd()).width>width-24){lines.push(line.trimEnd());line=word}
     else line=next
   }
   lines.push(line.trimEnd())
   const length=Math.min(width,24+Math.max(...lines.map(text=>c.measureText(text).width)))
   const row=size+5,height=lines.length*row+12
   const top=bottom?y-height:y
   c.fillStyle='#021623e3';c.beginPath();c.roundRect(x,top,length,height,6);c.fill()
   c.fillStyle=color
   lines.forEach((text,i)=>c.fillText(text,x+12,top+6+(i+.5)*row,width-24))
 }
 c.strokeStyle=col;c.lineWidth=2.1;c.shadowColor='#052337';c.shadowBlur=3
 for(const i of [-1,1]){
   c.beginPath();c.moveTo(m+i*18,b-11);c.lineTo(m+i*24,b-11);c.lineTo(m+i*24,b+11);c.lineTo(m+i*18,b+11);c.stroke()
 }
 const width=portrait?w-2*edge:Math.min(390,w*.49-edge)
 const top=touch?(portrait?136:85):22
 label(shutter>0?caption:info,edge,top,width,16,shutter>0?'#ffde62':col)
 if(!touch)label(msg('finderKeys'),edge,h-22,width,13,col,true)
 if(shutter>.78){
   c.globalAlpha=clamp((shutter-.78)*2.14,0,1)
   c.fillStyle='white';c.fillRect(0,0,w,h)
 }
 c.restore()
}
