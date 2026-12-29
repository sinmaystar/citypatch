import * as T from 'three'
import {CityKit} from '../../src/models/structures/kit.js'
import {platform} from './platform.js'

function panel(){
  const p=[],uv=[],idx=[]
  function face(x,y,z,w,h,u,v,width,height){
    const i=p.length/3
    p.push(x,y,z,x,y,z+w,x,y+h,z+w,x,y+h,z)
    u/=1536;v=1-v/384;width/=1536;height/=384
    uv.push(u,v-height,u+width,v-height,u+width,v,u,v)
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  face(1.079,.725,-3.02,2.94,1.47,0,0,768,384)
  face(1.079,.725,.08,2.94,1.47,768,0,768,384)
  face(-.944,2.067,-3.167,.556,.263,768,0,213,101)
  face(-.736,2.067,-2.611,-.556,.263,768,0,213,101)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

function sheet(ctx,line,stop){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=384
  const c=canvas.getContext('2d')
  const {stops,number}=line,index=stops.indexOf(stop),n=stops.length
  const teal='#10685c',cream='#f9f6ed',dark='#163e38',red='#ad3424'
  function label(text,x,y,size,max,colour,align='center'){
    c.textAlign=align;c.textBaseline='middle'
    c.font='700 '+size+'px sans-serif'
    c.fillStyle=colour;c.fillText(text,x,y,max)
  }
  c.fillStyle=cream;c.fillRect(0,0,1536,384)
  c.fillStyle=teal;c.fillRect(0,0,1536,101)
  label(ctx.config.name,384,55,57,695,cream)
  label(stop.site.label,384,193,96,713,dark)
  c.fillStyle='#d9e6d9';c.fillRect(0,295,768,89)
  const end=stops.at(-1).site.label
  label(index===n-1?ctx.t('terminal'):ctx.t('direction',{stop:end}),384,342,46,709,teal)
  c.translate(768,0)
  label(number,106,55,72,189,cream)
  label(stops[0].site.label+'  →  '+end,491,55,43,517,cream)
  const step=675/(n-1)
  c.fillStyle='#94aba2';c.fillRect(46,147,675,7)
  c.fillStyle=teal;c.fillRect(46+index*step,147,(n-1-index)*step,7)
  for(const [i,s] of stops.entries()){
    const x=46+step*i
    const ink=i===index?red:i<index?'#6b8078':dark
    c.fillStyle=ink
    c.beginPath();c.arc(x,150,i===index?16:10,0,Math.PI*2);c.fill()
    const text=s.site.label
    if(ctx.t.locale==='en'){
      c.save();c.translate(x+11,185);c.rotate(-1.318)
      label(text,0,0,29,183,ink,'right')
      c.restore()
    }else{
      const size=Math.min(34,171/text.length)
      for(let j=0;j<text.length;j++)label(text[j],x,201+j*size,size,54,ink)
    }
  }
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}

export function shelters(ctx,lines){
  const iron=0x2d4341,rim=0x928162
  const frame=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const surface=panel()
  const groups=[]
  for(const line of lines)for(const stop of line.stops){
    const {site}=stop
    for(const box of platform(site))ctx.physics.block(...box)
    const root=new T.Group(),k=new CityKit()
    root.rotation.y=-site.heading
    root.position.copy(site)
    for(const z of [-3.1,0,3.1]){
      k.box(iron,1.174,1.204,z,.153,2.737,.153)
      k.box(rim,1.174,.11,z,.21,.234,.21)
      k.rod(iron,[1.18,2,z],[-.35,2.58,z],.044)
    }
    k.box(iron,.211,2.573,0,2.261,.136,6.89)
    k.box(rim,.211,2.661,0,2.299,.042,6.914)
    k.box(0x375450,.211,2.738,0,2.179,.134,6.778)
    k.box(iron,1.174,1.39,0,.074,1.878,6.194)
    for(const z of [-1.55,1.55])k.box(rim,1.118,1.461,z,.065,1.547,3.037)
    k.box(iron,-.84,1.181,-2.89,.146,2.726,.146)
    k.box(iron,-.84,2.193,-2.89,.163,.59,.704)
    k.box(0xf1e8cc,-.84,2.193,-2.89,.176,.527,.615)
    k.box(0x165f58,-.84,2.202,-2.89,.199,.232,.449)
    for(const z of [-.988,.831])k.box(iron,.857,.201,z,.45,.481,.122)
    for(let i=0;i<4;i++)k.box(0x946345,.661+i*.124,.472,-.08,.111,.068,2.507)
    k.put(root,'Bus shelter',true,frame)
    ctx.stage.add(root)
    groups.push({root,line,stop})
  }
  function release(group){
    const {root,sign}=group
    if(!sign)return
    root.remove(sign)
    sign.material.map.dispose();sign.material.dispose()
    group.sign=null
  }
  return {
    draw(p,night){
      for(const group of groups){
        const {root,line,stop}=group
        const d=root.position.distanceToSquared(p)
        root.visible=d<340**2
        if(d>225**2)release(group)
        if(d<190**2&&!group.sign){
          const texture=sheet(ctx,line,stop)
          const mat=new T.MeshLambertMaterial({map:texture,emissiveMap:texture,emissive:0xffffff})
          group.sign=new T.Mesh(surface,mat)
          root.add(group.sign)
        }
        if(group.sign)group.sign.material.emissiveIntensity=.14+night*.68
      }
    },
    dispose(){
      for(const group of groups){
        release(group)
        ctx.stage.remove(group.root)
        group.root.children[0].geometry.dispose()
      }
      surface.dispose();frame.dispose()
    }
  }
}
