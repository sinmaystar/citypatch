const paper='#fff7df',brass='#f9cf89',muted='#e3dfc7'
const fonts='system-ui, "PingFang SC", "Noto Sans CJK SC", sans-serif'

function lines(c,text,limit){
  const rows=[]
  let line=''
  for(const word of text.match(/[\p{Script=Han}][，。！？]?|[a-zA-Z]+[’a-zA-Z]*[,.]?|./gu)){
    if(line&&c.measureText(line+word).width>limit){
      rows.push(line.trim())
      line=''
    }
    line+=word
  }
  if(line)rows.push(line.trim())
  return rows
}

export function menuCard(c,w,h,d){
  const compact=w<590||h<460
  const x=compact?12:25,y=compact?14:26
  const width=Math.min(w-2*x,compact?368:364)
  const left=x+16,right=x+width-16,span=right-left
  const font=(size,weight)=>{c.font=weight+' '+size+'px '+fonts}
  function text(message,u,v,size,weight,tone=paper,align='left',limit=span){
    font(size,weight)
    c.fillStyle=tone
    c.textAlign=align
    c.textBaseline='middle'
    c.fillText(message,u,v,limit)
  }
  const bodySize=compact?13:14,lineHeight=bodySize+6
  font(bodySize,500)
  const flavour=lines(c,d.flavour,span)
  const info=lines(c,[d.info,d.health].filter(Boolean).join(' · '),span)
  const height=111+lineHeight*(flavour.length+info.length)+(d.action?29:0)
  c.fillStyle='#112c2af2'
  c.fillRect(x,y,width,height)
  c.fillStyle='#ba4934'
  c.fillRect(x,y,4,height)
  c.fillStyle='#eac18a'
  c.fillRect(x+4,y,width-4,2)
  text(d.name,left,y+21,13,650,brass,'left',span-50)
  text(d.selected,right,y+21,12,650,muted,'right',48)
  text(d.dish,left,y+52,compact?21:24,740,paper,'left',span-77)
  text(d.price,right,y+54,14,700,brass,'right',72)
  let v=y+80
  for(const line of flavour){
    text(line,left,v,bodySize,500,muted)
    v+=lineHeight
  }
  for(const line of info){
    text(line,left,v,bodySize,650,d.error?'#ffbaab':brass)
    v+=lineHeight
  }
  c.fillStyle='#fce2a667'
  c.fillRect(left,v-3,span,1)
  text(d.stamps,left,v+14,12,650,paper,'left',span*.34)
  text(d.history,left+span*.5,v+14,12,550,muted,'center',span*.304)
  text(d.wallet,right,v+14,12,650,paper,'right',span*.335)
  if(d.action)text(d.action,left,v+41,13,600,brass)
}
