import * as T from 'three'
import {paintSheet} from '../../../../src/models/materials/source.js'
// One atlas and one draw for all physical lettering at the arts centre.
// Text and graphic programmes are drawn here, not cropped from venue photos.
function paint(c,title,style,W,H){
 const fill=(colour,x=0,y=0,w=1,h=1)=>{c.fillStyle=colour;c.fillRect(x*W,y*H,w*W,h*H)}
 const ink=(text,x,y,height,colour='#fef5de',family='Arial',weight=600,align='center',max=.968)=>{
   c.font=weight+' '+Math.round(height*H)+'px '+family
   c.textBaseline='middle';c.textAlign=align;c.fillStyle=colour
   c.fillText(text,x*W,y*H,W*max)
 }
 const line=(x0,y0,x1,y1,w,color)=>{
   c.beginPath();c.strokeStyle=color;c.lineWidth=H*w
   c.moveTo(x0*W,y0*H);c.lineTo(x1*W,y1*H);c.stroke()
 }
 if(style==='poster'||style==='posterB'){
   const blue=style==='poster'
   fill(blue?'#171e37':'#a23822')
   for(let i=0;i<34;i++){
     const a=Math.PI/4+i*.057
     c.strokeStyle=i%5?blue?'#e26b31':'#8c2228':'#f5c469'
     c.lineWidth=(i%4?.0027:.007)*H
     c.beginPath()
     c.ellipse(W*.536,H*.533,.17*W,.334*H,a,0,Math.PI*2)
     c.stroke()
   }
   fill('#f0eee5',.087,.085,.07,.04)
   ink(/* on sign */'ESPLANADE',.188,.1,.033,'#f7eae4','Arial',700,'left',.66)
   ink(blue?/* on sign */'LIVE AT THE BAY':/* on sign */'THE STUDIO',.09,.189,.056,'#f9eede','Arial',700,'left',.82)
   ink(title,.078,.701,.136,'#ffefc9','Georgia',400,'left',.854)
   ink(blue?/* on sign */'OUTDOOR THEATRE':/* on sign */'VISUAL ARTS',.085,.846,.044,'#fff3e1','Arial',700,'left',.82)
   ink(blue?/* on sign */'The waterfront theatre':/* on sign */'At the Concourse',.09,.909,.028,'#ffeddf','Arial',400,'left',.79)
 }else if(style==='menu'){
   fill('#1c2625')
   ink(title,.069,.136,.104,'#fbe1b8','Georgia',600,'left',.84)
   line(.073,.22,.936,.22,.005,'#bd995e')
   const rows=title.startsWith('Tea')?['Teh C      2.30','Teh O      2.00','Iced Milo      3.50','Barley drink      2.70','Lime juice      3.20','Iced lemon tea      3.10']:
     ['Kaya toast      3.20','Soft-boiled eggs      2.40','Kopi      2.20','Butter toast      2.90','Kopi C kosong      2.40','Pandan cake      3.80']
   for(const [j,row] of rows.entries()){
     const [a,b]=row.split('      ')
     ink(a,.073,.326+j*.104,.055,'#eee6d7','Arial',500,'left',.65)
     ink(b,.928,.326+j*.104,.055,'#ffdc9e','Arial',500,'right',.17)
   }
 }else if(style==='directory'){
   fill('#2a2433')
   ink(/* on sign */'esplanade',.085,.086,.07,'#fbe7d7','Georgia',500,'left',.673)
   for(const [j,row] of title.split('|').entries()){
     const y=.249+j*.164
     line(.075,y-.054,.923,y-.054,.004,'#695873')
     ink(row.slice(0,2),.085,y+.012,.042,'#eda65b','Arial',700,'left',.148)
     ink(row.slice(2),.265,y+.014,.04,'#e9e5db','Arial',500,'left',.682)
   }
 }else if(style==='coffee'){
   ink(title,.5,.533,.781,'#fff3dc','Georgia',600)
 }else if(style==='bar'){
   ink(title,.5,.551,.678,'#ffebb1','Arial',800)
 }else if(style==='studio'){
   ink(title,.5,.53,.682,'#f9eddf','Georgia',400)
 }else if(style==='mall'){
   ink(/* on sign */'esplanade',.401,.425,.743,'#fff4e2','Georgia',400)
   ink(/* on sign */'mall',.728,.577,.773,'#fff4e2','Arial',600)
 }else if(style==='venue'){
   c.shadowBlur=.041*H;c.shadowColor='#11181d'
   c.shadowOffsetX=.038*H;c.shadowOffsetY=.057*H
   ink(title,.5,.498,.96,'#f6f8ff','Arial',600)
 }else if(style==='mark'){
   ink(/* on sign */'esplanade',.5,.366,.543,'#fff1dc','Georgia',400)
   ink(/* on sign */'THEATRES ON THE BAY',.5,.812,.192,'#f0d7ad','Arial',600)
 }else if(style==='guide'){
   ink(title,.5,.533,.653)
 }else if(style==='shop'){
   ink(title,.5,.516,.576,'#f6eec9','Georgia',600)
   line(.156,.901,.849,.901,.014,'#b89758')
 }else{
   ink(title,.5,.558,.719)
 }
}
function slot(name,idx){
 const [title,,a,w,h,style]=name
 let rows=['poster','posterB','directory','menu'].includes(style)?412:104
 const ratio=Math.min(12.88,w/h)
 return {name,idx,width:Math.floor(Math.max(48,rows*ratio)),height:rows,title,a,w,h,style}
}
export function placards(site,items){
 const slots=items.map(slot).sort((a,b)=>b.height-a.height||b.width-a.width)
 const W=4096,edge=6,layout=new Map()
 let u=edge,v=edge,run=0
 for(const item of slots){
   const key=[item.style,item.title,item.width,item.height].join('/')
   const q=layout.get(key)
   if(q){item.x=q.x;item.y=q.y;item.reused=true;continue}
   layout.set(key,item)
   if(u+item.width+edge>W){u=edge;v+=run+edge*2;run=0}
   run=Math.max(item.height,run)
   item.x=u;item.y=v
   u+=item.width+edge*2
 }
 const H=Math.ceil((v+run+edge)/8)*8,canvas=paintSheet(W,H)
 const ctx=canvas.getContext('2d')
 const pos=[],uv=[],indices=[]
 for(const s of slots){
   const {name,title,x,y,a,width,height,w,h,style}=s
   if(!s.reused){
     ctx.save();ctx.translate(x,y)
     ctx.beginPath();ctx.rect(0,0,width,height);ctx.clip()
     paint(ctx,title,style,width,height)
     ctx.restore()
   }
   const [X,Y,Z]=name[1],i=pos.length/3
   for(const [q,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
       pos.push(X-Math.cos(a)*q*w,Y+b*h,Z-Math.sin(a)*q*w)
       uv.push((x+width*(q+.5))/W,1-(y+height*(.5-b))/H)
   }
   indices.push(i,i+1,i+2,i,i+2,i+3)
 }
 const t=new T.CanvasTexture(canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeBoundingSphere()
 const m=new T.MeshBasicMaterial({color:0xf2ebe1,map:t,transparent:true,alphaTest:.078,depthWrite:false})
 const obj=new T.Mesh(g,m)
 obj.name='Esplanade / printed programmes and wayfinding';obj.renderOrder=2
 site.add(obj)
 return obj
}
