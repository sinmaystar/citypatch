import * as T from 'three'

const fonts='system-ui,"Noto Sans CJK SC",sans-serif'
export function lettering(ctx,text,x,y,size,maxWidth,colour,weight=600){
  ctx.font=weight+' '+size+'px '+fonts
  ctx.fillStyle=colour
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillText(text,x,y,maxWidth)
}

export function canvas(w,h){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  const ctx=el.getContext('2d')
  const map=new T.CanvasTexture(el)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return {ctx,map}
}

export function floor(root){
  const {ctx:g,map}=canvas(512,1024)
  const base=g.createLinearGradient(0,0,512,0)
  for(const [at,colour] of [[0,'#414b4f'],[.22,'#828b8a'],[.46,'#a4a8a4'],[.73,'#929996'],[1,'#45505a']]){
    base.addColorStop(at,colour)
  }
  g.fillStyle=base
  g.fillRect(0,0,512,1024)
  let seed=184231
  function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<65020;i++){
    g.fillStyle=i%2?'#e4e3db5b':'#25313142'
    g.fillRect(rnd()*512,rnd()*1024,.84+rnd()*2,.46+rnd())
  }
  g.fillStyle='#34474c96'
  for(const x of [108,400])g.fillRect(x,0,3,1024)
  for(const y of [44,449,678,924])g.fillRect(0,y,512,1)
  const panel=new T.Mesh(new T.PlaneGeometry(2.01,6.89),new T.MeshPhongMaterial({
    map,emissive:0x313335,emissiveMap:map,shininess:17,specular:0x363737
  }))
  panel.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ')
  panel.position.set(-.091,1.021,0)
  root.add(panel)
}

// The in-car route strip advances with the actual calling pattern. Redraw
// only at a stop or when the visitor changes direction.
export function displays(root,t,names){
  const {ctx:g,map}=canvas(1024,144)
  const material=new T.MeshBasicMaterial({map,toneMapped:false})
  const front=new T.Mesh(new T.PlaneGeometry(1.477,.194),material)
  front.position.set(2.887,3.001,0)
  front.rotation.y=-Math.PI/2
  root.add(front)
  const {ctx:h,map:line}=canvas(2048,164)
  const strip=new T.MeshBasicMaterial({map:line,toneMapped:false})
  for(const s of [-1,1]){
    const side=new T.Mesh(new T.PlaneGeometry(1.811,.161),strip)
    side.position.set(-.58,3.006,.864*s)
    if(s>0)side.rotation.y=Math.PI
    root.add(side)
  }
  let previous
  return r=>{
    const here=r.pose.stop===r.current.code
    const p=here?r.current:r.next??r.current
    const key=p.code+' '+here+' '+r.forward
    if(key===previous)return
    previous=key
    g.fillStyle='#101c21'
    g.fillRect(0,0,1024,144)
    g.fillStyle='#216581'
    g.fillRect(164,15,168,114)
    lettering(g,t(here?'now':'next'),248,76,48,150,'#ecf4f6')
    lettering(g,names.get(p.code),596,78,78,461,'#e8bc70')
    h.fillStyle='#f3f3ea'
    h.fillRect(0,0,2048,164)
    h.fillStyle='#c3cdd0'
    h.fillRect(56,70,1936,9)
    const x=i=>56+1936*i/(r.calls.length-1)
    h.fillStyle='#215b70'
    h.fillRect(56,70,x(r.i)-56,9)
    for(const [i,q] of r.calls.entries()){
      const hot=q===p
      const color=hot?'#bc5625':i<=r.i?'#375761':'#536c77'
      h.fillStyle=color
      h.beginPath()
      h.arc(x(i),75,hot?18:12,0,Math.PI*2)
      h.fill()
      lettering(h,names.get(q.code),x(i),i%2?128:30,31,107,color,hot?800:500)
    }
    map.needsUpdate=line.needsUpdate=true
  }
}
