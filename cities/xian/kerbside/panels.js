import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import text from './inscriptions.json' with {type:'json'}

// The timber-coloured shelters have the narrower, double-edged enamel signs.
// Route numbers are from tagged platforms only. No inferred service pattern.
const cream='#f0ebdd',blue='#195e8b',red='#b22623',dark='#26343b'
const width=832,row=320
function print(c,label,x,y,w,h,colour,weight=600){
  c.fillStyle=colour
  c.font=weight+' '+h+'px system-ui,sans-serif'
  c.fillText(label,x,y,w)
}

function badge(c,x,y,w){
  c.save()
  c.translate(x,y)
  c.scale(w/80,w/80)
  c.fillStyle=blue
  c.fillRect(-40,-40,80,80)
  c.fillStyle=cream
  c.beginPath()
  c.roundRect(-23,-29,46,51,7)
  c.fill()
  c.fillRect(-19,17,8,12)
  c.fillRect(11,17,8,12)
  c.fillStyle=blue
  c.fillRect(-20,-19,40,19)
  c.fillRect(-10,-25,20,3)
  for(const sign of [-1,1]){
    c.beginPath()
    c.arc(sign*15,12,3.7,0,2*Math.PI)
    c.fill()
  }
  c.restore()
}

function civicPanel(c,p,hue){
  c.fillStyle=cream
  c.fillRect(0,0,410,row)
  c.fillStyle=hue
  c.fillRect(0,0,410,66)
  c.fillRect(0,272,410,48)
  badge(c,32,33,53)
  print(c,text.service,116,26,100,21,cream)
  print(c,text.sub,115,46,102,9,cream)
  print(c,p.name||text.shuttle,289,34,225,34,'white',700)
  const refs=p.lines.split(' ').filter(Boolean)
  const n=refs.length
  if(n){
    const across=n>16?6:n>9?5:n>6?4:Math.min(3,n)
    const rows=Math.ceil(n/across)
    const h=Math.min(69,140/rows)
    const w=375/across
    for(const [id,number] of refs.entries()){
      const x=17+(id%across+.5)*w
      const y=146+(Math.floor(id/across)+.5-.5*rows)*h
      c.fillStyle='#cabfaf'
      c.fillRect(x-.47*w,y-h*.409,w*.94,h*.87)
      c.fillStyle='#fffdf7'
      c.fillRect(x-.47*w,y-h*.435,w*.94,h*.83)
      print(c,number,x,y,w*.88,h*.63,red,700)
    }
  }else{
    print(c,p.name||text.shuttle,205,129,357,44,dark,700)
    print(c,text.queue,205,192,338,24,red)
  }
  print(c,text.accessible,205,242,368,18,dark)
  print(c,text.boarding,205,295,360,22,cream)
}

// Two-colour landscape posters built from paper silhouettes. The subject
// changes from Qinling ridges to the park, river and walled-city districts.
function poster(c,p){
  const hill=p.z>9320,river=p.x>6190,lake=p.z>3200
  const name=hill?text.wild:river?text.sky:lake?text.lake:text.city
  c.save()
  c.translate(420,0)
  const base=hill?'#dee4db':river?'#e5dfb7':lake?'#e8c7bd':'#ebd5b2'
  c.fillStyle=base;c.fillRect(0,0,412,row)
  c.fillStyle=river?'#d0783a':'#c15034'
  c.beginPath();c.arc(286,76,35,0,2*Math.PI);c.fill()
  const phase=p.index%14
  for(let i=0;i<3;i++){
    c.fillStyle=['#99adad','#62858d','#305561'][i]
    c.beginPath()
    c.moveTo(0,320)
    for(let x=0;x<=412;x+=4){
      const y=131+i*44+(hill?1.31:.72)*(17*Math.sin(x*.043+i+phase)
        +10*Math.sin(x*.085-3*i)+19*Math.sin(x*.017+phase)+3*Math.cos(x*.25+phase*2))
      c.lineTo(x,y)
    }
    c.lineTo(412,320);c.fill()
  }
  if(!hill&&!river){
    const mid=239
    c.fillStyle='#223641'
    c.fillRect(0,245,412,75)
    c.fillRect(mid-57,202,114,45)
    for(let k=0;k<3;k++){
      const half=62-6*k,feet=201-23*k,ridge=feet-(k===2?36:17)
      c.fillRect(mid-half*.63,feet-5,half*1.26,22)
      c.beginPath()
      c.moveTo(mid,feet+9)
      for(const side of [-1,1]){
        c.lineTo(mid+side*half,feet)
        c.lineTo(mid+side*half*1.05,feet-7)
        c.quadraticCurveTo(mid+side*half*.68,feet+4,mid,ridge)
      }
      c.fill()
      for(let j=-2;j<=2;j++){
        c.fillStyle='#e8b173';c.fillRect(mid+j*half*.228-3,feet+9,6,6)
      }
      c.fillStyle='#223641'
    }
    c.fillRect(mid-1,103,2,23)
  }
  if(lake||river){
    for(let y=268;y<309;y+=4){
      const start=228+43*Math.cos(y*14)
      c.fillStyle='#b2bfab'
      c.fillRect(start,y,47+27*Math.sin(y),1)
    }
  }
  for(let i=0;i<name.length;i++)print(c,name[i],54,37+i*35,33,32,dark,500)
  c.fillStyle=red
  c.fillRect(46,48+name.length*35,16,15)
  c.restore()
}

function pole(c,p){
  c.fillStyle=blue;c.fillRect(0,0,240,row)
  badge(c,120,80,166)
  c.fillStyle=cream;c.fillRect(4,169,232,145)
  print(c,p.name||text.shuttle,120,209,216,32,dark)
  print(c,p.lines||text.service,120,269,220,30,red)
}

// A single filtered map per tile. The front and reverse signs share pixels.
export function panels(root,records,u){
  const n=records.length
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=n*row
  const c=canvas.getContext('2d')
  c.textBaseline='middle';c.textAlign='center'
  const batch=new CityKit(),uv=[]
  for(const [i,p] of records.entries()){
    c.setTransform(1,0,0,1,0,row*i)
    if(p.kind){
      civicPanel(c,p,p.historic?'#633b30':p.west?'#216456':'#234e6c')
      if(p.kind===2)poster(c,p)
    }else pole(c,p)
    function paper(x,y,z,w,h,a,b,front=true){
      const l=x+(front?-1:1)*w*.5,r=x+x-l,t=y+h*.5,d=y-h*.5
      const v=i*row
      batch.face(0xffffff,p.local(l,d,z),p.local(r,d,z),p.local(r,t,z),p.local(l,t,z))
      const left=(a+3)/width,right=(b-3)/width,bottom=1-(v+row-3)/canvas.height,top=1-(v+3)/canvas.height
      uv.push(left,bottom,right,bottom,right,top,left,top)
    }
    if(p.kind===2){
      paper(-1.292,1.451,.402,2.438,1.615,0,410)
      paper(1.292,1.451,.402,2.438,1.615,420,832)
      paper(-1.292,1.451,.638,2.438,1.615,420,832,false)
      paper(1.292,1.451,.638,2.438,1.615,0,410,false)
    }else if(p.kind){
      for(const side of [-1,1])paper(0,1.761,side*.109,1.132,1.18,0,410,side===-1)
    }else{
      for(const side of [-1,1])paper(0,2.207,side*.066,.516,.697,0,240,side===-1)
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const material=new T.MeshPhongMaterial({map,specular:0x334548,shininess:46})
  material.onBeforeCompile=shader=>{
    shader.uniforms.sgNight=u.sgNight
    shader.fragmentShader='uniform float sgNight;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.714,.686,.606)*sgNight;')
  }
  const g=batch.put(root,'kerbside-route-panels',false,material).geometry
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.addEventListener('dispose',()=>{map.dispose();material.dispose()})
}
