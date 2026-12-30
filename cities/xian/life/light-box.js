import * as T from 'three'
import {random} from '../../../src/models/structures/kit.js'
import signs from './inscriptions.json' with {type:'json'}
import lettering from './cart.json' with {type:'json'}

let menu
export async function prepareMenu(url){
  const page=new Image()
  page.src=url
  await page.decode()
  menu=page
}

function stamps(g,text,cx,cy,r,spacing){
  g.font='700 '+Math.round(r*1.47)+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
  for(const [i,character] of Array.from(text).entries()){
    const u=cx+(i-(text.length-1)*.5)*spacing
    g.strokeStyle='#292c33'
    for(const scale of [.86,1]){
      g.beginPath()
      g.arc(u,cy,r*scale,0,Math.PI*2)
      g.lineWidth=scale===1?3:1.7
      g.stroke()
    }
    g.fillStyle='#7f2622'
    g.fillText(character,u,cy,r*1.31)
  }
}

function panel(root,y,z,width,height,label){
  const canvas=document.createElement('canvas')
  canvas.width=1536
  canvas.height=Math.round(1536*height/width)
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height
  const lip=g.createLinearGradient(0,0,0,h)
  lip.addColorStop(0,'#74777a')
  lip.addColorStop(.06,'#c7cedc')
  lip.addColorStop(.33,'#e6f1ff')
  lip.addColorStop(.62,'#ebf3ff')
  lip.addColorStop(.959,'#d0d8e8')
  lip.addColorStop(1,'#898f96')
  g.fillStyle=lip
  g.fillRect(0,0,w,h)
  g.textAlign='center'
  g.textBaseline='middle'
  const [name,short,extra]=signs.xiaozhai
  if(label){
    const band=Math.round(h*.607),upper=Math.round(h*.232)
    stamps(g,lettering.origin,w*.5,upper*.5,upper*.375,145)
    g.fillStyle='#443a32'
    g.font='600 37px "Noto Serif CJK SC",serif'
    for(const x of [.181,.819])g.fillText(lettering.treats,x*w,upper*.5)
    if(menu){
      const {width:mw,height:mh}=menu
      // Each product occupies a different part of the still. Keep the
      // plate, the stacked baskets and the glass rims inside the masks.
      for(const [a,b,left,top,right] of [
        [9,582,.05,.146,.365],[589,1014,.367,0,.644],[1021,1527,.647,0,.978]
      ]){
        g.drawImage(menu,left*mw,top*mh,(right-left)*mw,(1-top)*mh,a,upper,b-a,band)
      }
    }
    g.fillStyle='#1d2124'
    g.font='700 52px "Noto Serif CJK SC",serif'
    for(const [i,caption] of [name,short,extra].entries()){
      g.fillText(caption,[296,802,1274][i],h*.91)
    }
  }else{
    g.font='900 157px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
    g.shadowColor='#38232123'
    g.shadowOffsetY=3
    g.shadowOffsetX=2
    g.fillStyle='#72211b'
    g.fillText(name+'  '+extra,w*.5,h*.482,w*.88)
    g.fillStyle='#343439'
    g.font='700 34px "Noto Sans CJK SC",sans-serif'
    g.fillText(lettering.made,w*.5,h*.843)
    g.fillStyle='#a43f32'
    g.fillRect(313,h*.84,280,2)
    g.fillRect(943,h*.84,280,2)
  }
  const grain=random(1533)
  for(let i=0;i<3900;i++){
    g.fillStyle=i%3?'#693f2012':'#fffaff19'
    g.fillRect(grain()*w,grain()*h,.5+grain()*3,1+grain()*1.3)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const material=new T.MeshBasicMaterial({map})
  const node=new T.Mesh(new T.PlaneGeometry(width,height),material)
  node.name=label?'Kiosk / product light box':'Kiosk / painted lettering'
  node.position.set(0,y,z)
  node.rotation.y=Math.PI
  root.add(node)
  return material
}

export function lightBoxes(root){
  return [panel(root,2.28,-.957,2.349,.441,false),panel(root,.532,-.948,2.361,.672,true)]
}
