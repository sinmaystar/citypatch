import signs from './inscriptions.json' with {type:'json'}
import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {granite,luminous} from '../render/finishes.js'

const metal=0xb4b9ba,trim=0x535f64,night=0x172127,red=0xb72231
const glass=new T.MeshPhongMaterial({color:0x76a4a8,shininess:80,opacity:.38,
  transparent:true,depthWrite:false,side:T.DoubleSide})

function fascia(root,g,colours){
  const page=document.createElement('canvas')
  page.width=1024;page.height=512
  const c=page.getContext('2d')
  c.textBaseline='middle';c.textAlign='center'
  function type(label,x,y,w,size,ink='#fff'){
    c.fillStyle=ink
    c.font='600 '+size+'px system-ui,sans-serif'
    c.fillText(label,x,y,w)
  }
  c.fillStyle='#18282d';c.fillRect(0,0,1024,160)
  c.fillStyle='#be1928';c.fillRect(0,0,144,160)
  c.fillStyle='white'
  c.fillRect(30,45,84,40)
  for(let i=0;i<5;i++)c.fillRect(30+18*i,33,12,16)
  c.fillStyle='#be1928';c.beginPath();c.arc(72,72,16,Math.PI,2*Math.PI);c.fill()
  c.fillRect(56,71,32,15)
  type(signs.operator,72,118,126,27)
  type(g.name,431,58,517,73)
  type(g.english,431,121,512,34,'#e4e9ec')
  const count=g.lines.length
  c.fillStyle='#ffdf69';c.fillRect(880,0,144,160)
  for(const [i,n] of g.lines.entries()){
    const h=Math.min(76,144/count),y=80+h*(i-(count-1)*.5)
    type(n+signs.line,784,y,146,Math.min(42,h-6))
  }
  type(g.ref||'M',952,81,114,96,'#18282d')
  c.fillStyle='#cfcec4';c.fillRect(0,160,1024,352)
  c.fillStyle='#242f35';c.fillRect(0,163,1024,198)
  c.strokeStyle='#ffdf69';c.lineWidth=17
  c.save()
  if(g.rising){c.translate(0,512);c.scale(1,-1)}
  c.beginPath();c.moveTo(48,218);c.lineTo(124,294)
  c.moveTo(52,294);c.lineTo(124,294);c.lineTo(124,222);c.stroke()
  c.restore()
  type(signs.inward,273,229,190,81)
  type(signs.trains,273,314,194,43)
  for(const [i,n] of g.lines.entries()){
    const size=156,x=694+183*(i-(count-1)*.5)
    c.fillStyle=colours?.get(String(n))??'#40535e';c.fillRect(x-size*.5,179,size,size)
    type(n,x,252,size*.83,105)
  }
  type(signs.warning,508,407,910,52,'#293338')
  type(signs.mindTheStep,508,474,841,32,'#3b4648')
  const map=new T.CanvasTexture(page)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const mat=new T.MeshBasicMaterial({map})
  function patch(width,height,top,bottom){
    const g=new T.PlaneGeometry(width,height)
    const uv=g.attributes.uv
    for(let i=0;i<4;i++)uv.setY(i,1-(i<2?top:bottom)/512)
    return g
  }
  const geo=patch(4.53,.708,0,160)
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()})
  if(colours){
    const way=new T.Mesh(patch(3.86,1.327,163,512),mat)
    way.position.set(0,g.rising?1.959:1.633,-8.698)
    root.add(way)
  }
  for(const [x,z,yaw] of [[0,-2.674,0],[-2.286,-5.98,-Math.PI/2],[2.286,-5.98,Math.PI/2]]){
    const sign=new T.Mesh(geo,mat)
    sign.position.set(x,2.934,z);sign.rotation.y=yaw
    root.add(sign)
  }
}

function pavilion(root,g,level,u,colours){
  const open=!!colours
  const built=new CityKit(),lights=new CityKit(),stone=new CityKit(),panes=new CityKit()
  const fine=level===2
  const block=(colour,x,y,z,w,h,d)=>built.box(colour,x,y,z,w,h,d)
  stone.box(0x747572,0,-.19,-5.87,4.66,.56,6.75)
  block(trim,0,1.33,-8.93,4.46,2.56,.27)
  block(trim,0,2.92,-5.91,4.56,.76,6.46)
  block(metal,0,3.35,-5.91,4.82,.117,6.75)
  for(const s of [-1,1]){
    stone.box(0xa09b93,s*2.18,.39,-6.02,.268,.86,6.29)
    block(trim,s*2.15,1.8,-6.05,.124,.092,6.23)
    for(const z of [-3,-5,-7,-9])block(metal,s*2.164,1.57,z,.14,2.05,.126)
    if(level>0)panes.box(0x89b4b2,s*2.17,1.644,-6,.016,1.84,5.98)
    else block(0x37464c,s*2.17,1.644,-6,.03,1.84,5.98)
    block(trim,s*2.21,2.92,-5.97,.133,.766,6.132)
    if(fine){
      for(const h of [.88,2.5])block(metal,s*2.17,h,-6,.17,.085,6.19)
      block(red,s*2.2,1.31,-6,.025,.088,6)
      for(let j=0;j<7;j++)block(metal,s*2.301,.42,-3.41-.854*j,.047,.71,.019)
      lights.box(0xfbf7e8,s*1.33,2.52,-5.58,.115,.048,5.44)
      block(night,s*1.89,2.495,-3.05,.16,.123,.154)
    }
  }
  if(open){
    block(night,0,.128,-6.96,4.18,.096,4.34)
    if(fine){
      block(0xb3bcba,0,1.364,-8.75,4.31,2.313,.065)
      for(const x of [-2.055,2.055])lights.box(0xfff8de,x,1.435,-8.697,.06,1.964,.057)
      block(trim,0,1.691,-8.728,3.96,1.49,.044)
      for(const y of [.33,.635,.91,2.366])block(0x777d79,0,y,-8.709,4.208,.027,.027)
      for(let j=0;j<12;j++){
        const d=-4.39-j*.316
        const top=g.rising?.244+.091*j:.235-j*.003
        const depth=g.rising?.105:.053
        block(j%2?0x626965:0x5c6462,0,top-depth*.5,d,4.18,depth,.311)
        block(0xe5b754,1.1,top+.004,d,1.36,.012,.017)
      }
      for(const x of [-1.95,-.023,.22,1.95]){
        block(trim,x,.56,-5.18,.13,.91,1.66)
        block(night,x,1.047,-5.18,.166,.084,1.84)
        panes.face(0x9db0ab,[x,.16,-5.78],[x,.16,-8.45],[x,g.rising?2.16:.26,-8.45],[x,1,-5.78])
        built.rod(night,[x,1.05,-5.97],[x,g.rising?2.18:.24,-8.5],.052,.052,8)
        lights.box(0x7dedbf,x,.835,-4.337,.09,.07,.02)
      }
      for(const x of [-1.52,-.5,.65,1.52]){
        for(let j=0;j<5;j++)block(0x95998e,x-.09+j*.037,.109,-3.14,.02,.027,1.21)
      }
      for(let j=0;j<20;j++)block(0xd2ac58,-1.93+j*.205,.136,-4,.153,.038,.213)
      for(let j=0;j<20;j++)block(0x98a1a1,-2.147+j*.226,2.531,-6,.042,.059,6.17)
    }
  }else{
    block(trim,0,1.33,-4.712,4.3,2.5,.12)
    if(fine)for(let j=0;j<29;j++)block(metal,0,.103+j*.085,-4.631,4.26,.026,.052)
  }
  if(level>0){
    for(const h of [2.57,3.31])block(metal,0,h,-2.7,4.62,.046,.119)
    for(const h of [3.471,3.526])block(trim,0,h,-5.93,4.6,.056,6.44)
    fascia(root,g,colours)
  }
  built.put(root,'Metro / steel',true)
  stone.put(root,'Metro / plinth',true,granite(u))
  lights.put(root,'Metro / downlights',false,luminous(u,1.31))
  panes.put(root,'Metro / windbreak',false,glass)
}

export function drawMetro(root,data,tile,level,uniforms){
  const gates=data.metro.tiles.get(tile.id)
  if(!gates||level<0)return
  for(const g of gates){
    const group=new T.Group()
    group.position.set(g.x,g.base,g.z)
    group.rotation.y=-g.yaw
    pavilion(group,g,level,uniforms,data.metro.colours)
    root.add(group)
  }
}
