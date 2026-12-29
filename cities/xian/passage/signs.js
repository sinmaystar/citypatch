import * as T from 'three'
import words from './inscriptions.json' with {type:'json'}

const {PI}=Math

export function wayfinding(root){
  if(typeof document==='undefined')return
  const page=document.createElement('canvas')
  page.width=2048
  page.height=2048
  const c=page.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  function type(label,x,y,w,h,color='#f8fcff'){
    c.fillStyle=color
    c.font='600 '+h+'px system-ui,sans-serif'
    c.fillText(label,x,y,w)
  }
  const rows=new Map()
  const vertices=[],uv=[],triangles=[]
  const h=126,w=682
  function label(word,arrow,number){
    const key=word+'-'+arrow+'-'+number
    if(rows.has(key))return rows.get(key)
    const y=Math.floor(rows.size/3)*h,x=rows.size%3*w
    const entry=word==='entry',metro=word==='metro',warning=word==='caution'
    const gold='#ffce5e'
    c.save()
    c.translate(x,y)
    c.fillStyle=entry?'#174953':'#131f28'
    c.fillRect(0,0,w,h)
    c.fillStyle=metro?'#b41d2b':entry?'#0d333c':'#26393d'
    c.fillRect(3,2,108,122)
    if(metro){
      type(words.access,56,45,91,39)
      type(words.metroEn,56,90,92,24)
    }else{
      c.save()
      c.translate(57,59)
      c.rotate(arrow*PI*.5)
      c.strokeStyle=gold
      c.lineWidth=10
      c.beginPath()
      c.moveTo(-34,2)
      c.lineTo(0,-32)
      c.lineTo(34,2)
      c.moveTo(0,-32)
      c.lineTo(0,42)
      c.stroke()
      c.restore()
    }
    const [ch,en]=words[word]
    type(ch,336,42,400,ch.length>6?51:59)
    type(en,336,96,403,27,'#d5e1df')
    c.fillStyle=metro?'#cf202a':entry?'#f0bb59':'#f3cb6f'
    c.fillRect(558,3,121,120)
    if(metro){
      type(number,618,38,109,55)
      type(words.line,618,94,108,32)
    }else if(entry||warning){
      type(warning?'!':'M',620,66,99,83,'#122832')
    }else{
      type(words.exit,618,43,103,45,'#122832')
      type(words.exitEn,618,94,104,26,'#122832')
    }
    c.restore()
    const rect=[(x+2)/2048,(x+w-2)/2048,1-(y+h-2)/2048,1-(y+2)/2048]
    rows.set(key,rect)
    return rect
  }
  function sign(f,t,y,width,word,arrow=0,direction=1,number){
    const [l,r,b,a]=label(word,arrow,number)
    const u=width*.5*direction,v=width*h/w*.5
    const [x,z]=f.point(t,-u),[X,Z]=f.point(t,u)
    const start=vertices.length/3
    vertices.push(x,y-v,z,X,y-v,Z,X,y+v,Z,x,y+v,z)
    uv.push(l,b,r,b,r,a,l,a)
    triangles.push(start,start+1,start+2,start,start+2,start+3)
  }
  function put(){
    const texture=new T.CanvasTexture(page)
    texture.colorSpace=T.SRGBColorSpace
    texture.anisotropy=4
    const m=new T.MeshBasicMaterial({map:texture})
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(triangles)
    g.addEventListener('dispose',()=>{texture.dispose();m.dispose()})
    const mesh=new T.Mesh(g,m)
    mesh.name='Illuminated passage directories'
    root.add(mesh)
  }
  return {sign,put}
}
