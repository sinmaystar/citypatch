import {MathUtils,Vector3} from 'three'

const {clamp}=MathUtils
const fonts='system-ui,"PingFang SC","Microsoft YaHei",sans-serif'
const nameFont='750 13px '+fonts,replyFont='550 15px '+fonts
const accent='#ffd48c',paper='#fff8ec',edge='#f1c483'

function wrap(c,text,width,segmenter){
  const rows=[]
  let row=''
  for(const {segment} of segmenter.segment(text)){
    const next=row+segment
    if(row&&c.measureText(next).width>width){
      rows.push(row.trimEnd())
      row=segment.trimStart()
    }else row=next
  }
  if(row)rows.push(row.trimEnd())
  return rows
}

export function speechCard(locale){
  const point=new Vector3()
  const words=new Intl.Segmenter(locale,{granularity:'word'})
  return (c,w,h,view,person,name,reply)=>{
    const {x,y,z,speechHeight}=person
    point.set(x,y+speechHeight,z).project(view)
    if(point.z<=0||point.z>=1||Math.abs(point.x)>.94||Math.abs(point.y)>.83)return false
    const anchorX=(1+point.x)*w/2,anchorY=(1-point.y)*h/2
    const maxWidth=Math.min(w-36,368),pad=reply?15:11
    c.font=nameFont
    const nameWidth=c.measureText(name).width
    c.font=replyFont
    const limit=maxWidth-2*pad
    let rows=reply?wrap(c,reply,limit,words):[]
    if(rows.length>1){
      const balanced=wrap(c,reply,Math.min(limit,1.16*c.measureText(reply).width/rows.length),words)
      if(balanced.length===rows.length)rows=balanced
    }
    const width=Math.min(maxWidth,2*pad+Math.max(nameWidth,...rows.map(row=>c.measureText(row).width)))
    const height=reply?38+21*rows.length:29
    const left=clamp(anchorX-width*.5,18,w-18-width)
    const above=anchorY-height-16
    const top=above>(w<560?149:111)?above:anchorY+17
    if(top+height>h-(w<560?154:118))return false
    const rim=top>anchorY?top:top+height
    const tailX=clamp(anchorX,left+12,left+width-12)

    c.beginPath();c.moveTo(tailX,rim);c.lineTo(anchorX,anchorY)
    c.strokeStyle='#141c20';c.lineWidth=3.5;c.stroke()
    c.strokeStyle=edge;c.lineWidth=1.15;c.stroke()
    c.beginPath();c.arc(anchorX,anchorY,2.9,0,Math.PI*2)
    c.strokeStyle='#141c20';c.lineWidth=2.6;c.stroke();c.fillStyle=accent;c.fill()
    c.beginPath();c.roundRect(left,top,width,height,7)
    c.fillStyle='#172025f7';c.fill();c.strokeStyle='#b18c5a';c.lineWidth=1;c.stroke()
    c.textAlign='left';c.textBaseline='middle';c.font=nameFont;c.fillStyle=accent
    c.fillText(name,left+pad,top+(reply?17:15),width-2*pad)
    c.font=replyFont;c.fillStyle=paper
    rows.forEach((row,i)=>c.fillText(row,left+pad,top+39+21*i,width-2*pad))
    return true
  }
}
