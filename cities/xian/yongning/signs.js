import * as T from 'three'
import words from './inscriptions.json' with {type:'json'}
import {point} from '../passage/stairs.js'

const white='#fffdf3',ink='#162124',amber='#f9ce5a',red='#c9242c'
const locations={A1:'square',D1:'square',A2:'west',D2:'east'}

export function directory(root){
  if(typeof document==='undefined')return
  const page=document.createElement('canvas')
  page.width=2048
  page.height=1024
  const c=page.getContext('2d')
  c.textBaseline='middle'
  c.textAlign='center'
  const labels=new Map(),verts=[],uv=[],indices=[]
  const w=682,h=127
  function pair([cn,en],x,width,ink,large=51,small=26){
    c.fillStyle=ink
    c.font='650 '+large+'px system-ui,sans-serif'
    c.fillText(cn,x,44,width)
    c.font='550 '+small+'px system-ui,sans-serif'
    c.fillText(en,x,98,width)
  }
  function label(ref,arrow){
    const key=ref+'-'+arrow
    if(labels.has(key))return labels.get(key)
    const x=(labels.size%3)*w,y=Math.floor(labels.size/3)*h
    const street=arrow===undefined,metro=ref==='metro',station=ref==='in'
    c.save()
    c.translate(x,y)
    c.fillStyle=street?red:ink
    c.fillRect(0,0,w,h)
    if(street){
      c.fillStyle=ink
      c.fillRect(122,0,387,h)
      pair(words.station,315,355,white,65,28)
      c.strokeStyle=white
      c.lineWidth=6
      c.beginPath()
      c.arc(61,63,42,0,2*Math.PI)
      c.stroke()
      c.fillStyle=white
      c.font='750 73px system-ui,sans-serif'
      c.fillText('2',61,67)
    }else{
      c.save()
      c.translate(66,63)
      c.rotate(arrow*Math.PI/2)
      c.lineWidth=11
      c.strokeStyle=metro||station?white:amber
      c.beginPath()
      c.moveTo(0,37)
      c.lineTo(0,-35)
      c.moveTo(-32,-4)
      c.lineTo(0,-36)
      c.lineTo(32,-4)
      c.stroke()
      c.restore()
      pair(words[locations[ref]??ref],335,414,white)
    }
    if(street){
      c.fillStyle=white
      c.font='700 86px system-ui,sans-serif'
      c.fillText(ref,595,65,145)
    }else{
      c.fillStyle=station||metro?red:amber
      c.fillRect(550,3,129,121)
      c.fillStyle=station||metro?white:ink
      if(station||metro||locations[ref]){
        c.font='700 75px system-ui,sans-serif'
        c.fillText(station||metro?'2':ref,614,66,115)
      }else pair(words.out,614,116,ink,41,26)
    }
    c.restore()
    const tile=[(x+2)/page.width,(x+w-2)/page.width,1-(y+h-2)/page.height,1-(y+2)/page.height]
    labels.set(key,tile)
    return tile
  }
  function sign(f,t,y,width,ref,arrow,side=1,c=0){
    const [l,r,b,a]=label(ref,arrow)
    const i=verts.length/3,u=width*.5*side,v=width*h/w*.5
    verts.push(...point(f,t,c-u,y-v),...point(f,t,c+u,y-v),...point(f,t,c+u,y+v),...point(f,t,c-u,y+v))
    uv.push(l,b,r,b,r,a,l,a)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  function put(){
    const atlas=new T.CanvasTexture(page)
    atlas.colorSpace=T.SRGBColorSpace
    atlas.anisotropy=4
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    const m=new T.MeshBasicMaterial({map:atlas})
    g.addEventListener('dispose',()=>{m.dispose();atlas.dispose()})
    const mesh=new T.Mesh(g,m)
    mesh.name='Yongningmen exit signs'
    root.add(mesh)
  }
  return {sign,put}
}
