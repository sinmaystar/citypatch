// All display type at Jewel, including the two transfer halls, is laid
// out once in a shared atlas. Letters sit just clear of a physical fascia.
import * as T from 'three'

const styles={
 bank:['#0a336a','800 82px Arial,sans-serif'],
 logoRed:['#ce1a2e','800 83px Arial,sans-serif'],
 ink:['#202421','800 79px Arial,sans-serif'],
 way: ['#fffbed','600 74px "Helvetica Neue",Arial,sans-serif'],
 serif:['#fff1d6','500 86px Georgia,serif'],
 bakery:['#ffdaa4','italic 75px Georgia,serif'],
 dark:['#2b211e','600 76px Arial,sans-serif'],
 dining:['#f7ddbe','700 75px Arial,sans-serif'],
 red:['#ffb8a6','500 79px Georgia,serif'],
 light:['#eaf5f8','500 78px "Helvetica Neue",Arial,sans-serif'],
 transit:['#ffde75','600 76px "Helvetica Neue",Arial,sans-serif'],
}
export function airSigns(root,items,close=false){
 if(typeof document==='undefined'||!items.length)return
 const canvas=document.createElement('canvas')
 // Allow the mip chain to filter the blank outer guard before it
 // touches a neighbouring directory entry at grazing angles.
 const g=canvas.getContext('2d'),row=118
 const names=new Map(),verts=[],uv=[],idx=[]
 for(const [name,,,,,style] of items){
    const token=style+' '+name
    if(names.has(token))continue
    const [paint,font]=styles[style]||styles.way
    g.font=font
    const track=name.length<10&&style!=='serif'&&style!=='bakery'
    const letters=track?[...name].join('\u2009'):name
    const dx=Math.ceil(Math.min(850,g.measureText(letters).width+13))
    names.set(token,{letters,paint,font,dx})
 }
 // Allocate ink extents, so one-digit doors do not pay for a full
 // line of text. Long strips go first and shorter ones fill the ends
 // of each shelf. The canvas stays inside a 2048² texture on mobile.
 const glyphs=[...names.values()].sort((a,b)=>b.dx-a.dx)
 const shelves=[]
 const span=close?880:3600
 for(const field of glyphs){
   let i=shelves.findIndex(x=>x+field.dx+16<=span)
   if(i<0){i=shelves.length;shelves.push(0)}
   field.u=shelves[i]+8+field.dx/2
   field.v=i*row
   shelves[i]+=field.dx+16
 }
 const maxHeight=row*shelves.length
 const scale=Math.min((close?1536:2048)/span,2048/maxHeight)
 canvas.width=Math.ceil(span*scale)
 canvas.height=Math.ceil(maxHeight*scale)
 g.scale(canvas.width/span,canvas.height/maxHeight)
 g.textBaseline='middle';g.textAlign='center'
 for(const {letters,paint,font,dx,u,v} of glyphs){
    g.font=font;g.fillStyle=paint
    g.fillText(letters,u,v+row*.544,dx-10)
 }
 for(const [name,[x,y,z],a,w,h,style] of items){
   const {u,v,dx}=names.get(style+' '+name)
   const width=Math.min(w,h*dx/82)
   const first=verts.length/3
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     verts.push(x-i*width*.5*Math.cos(a),y+j*h*.5,z-i*width*.5*Math.sin(a))
     uv.push((u+i*dx*.5)/span,1-(v+.5*row-j*46)/maxHeight)
   }
   idx.push(first,first+1,first+2,first,first+2,first+3)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=8
 const mat=new T.MeshBasicMaterial({map,alphaTest:.125,transparent:true,depthWrite:false})
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(idx)
 const signs=new T.Mesh(geo,mat)
 signs.name=close?'Jewel • engraved finger-board titles':'Jewel • directory and shop signs'
 signs.renderOrder=1
 root.add(signs)
 return signs
}

