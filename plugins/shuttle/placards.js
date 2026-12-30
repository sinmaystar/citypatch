import * as T from 'three'
import {canvas,lettering} from './displays.js'

function decal(label,w,h,colour,background,icon,accent){
  const {ctx:g,map}=canvas(512,112)
  g.fillStyle=background
  g.fillRect(0,0,512,112)
  g.fillStyle=accent
  g.fillRect(0,0,112,112)
  g.fillStyle='#fff'
  icon(g)
  lettering(g,label,310,58,47,368,colour,640)
  const print=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0x787778,shininess:17})
  return (node,x,y,z,a)=>{
    const face=new T.Mesh(new T.PlaneGeometry(w,h),print)
    face.rotation.y=a
    face.position.set(x,y,z)
    node.add(face)
  }
}

function disk(g,x,y,r){
  g.beginPath()
  g.arc(x,y,r,0,2*Math.PI)
  g.fill()
}

function caution(g){
  g.beginPath()
  g.moveTo(56,11)
  g.lineTo(102,93)
  g.lineTo(10,93)
  g.fill()
  g.fillStyle='#b04c29'
  g.fillRect(52,41,8,28)
  disk(g,56,80,5)
}

function chair(g){
  disk(g,53,21,10)
  g.fillRect(44,36,15,34)
  g.fillRect(44,58,37,12)
  g.fillRect(70,58,11,37)
  g.fillRect(25,42,7,37)
  g.fillRect(25,77,36,8)
}

function call(g){
  for(let i=0;i<4;i++){
    g.fillRect(22+i*19,43-i%2*17,9,26+i%2*34)
  }
}

export function placards(root,doors,t){
  const sticker=decal(t('caution'),.344,.075,'#613420','#f7eddb',caution,'#ad4b30')
  for(const {wing,side,k} of doors){
    sticker(wing,-.58+k*.38,2.124,side*.935,side>0?Math.PI:0)
  }
  const reserve=decal(t('accessible'),.399,.087,'#78462a','#fff3dd',chair,'#c36934')
  reserve(root,-2.04,2.024,-.998,0)
  const guard=decal(t('emergency'),.226,.049,'#733325','#f9f1e4',call,'#9b432d')
  for(const s of [-1,1])guard(root,-3.311,2.288,s*.791,Math.PI/2)
}
