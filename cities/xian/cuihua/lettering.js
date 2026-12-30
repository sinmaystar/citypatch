import {CanvasTexture,SRGBColorSpace} from 'three'
import {paint} from '../heritage/finishes.js'
import labels from './inscriptions.json' with {type:'json'}

const keys=Object.keys(labels)
const paper=['#f4f5f2','#fdc832','#112451','#92132c','#955635','#934848','#6a382b','#20483f']
// Only the dock panel has a lamp. Match the spill on the decking.
export const inscription=key=>paint(0xffffff,key==='boats'?2.8:0,40+keys.indexOf(key),.19,key==='boats'?16:0)
export const backing=key=>paint(parseInt(paper[keys.indexOf(key)].slice(1),16),0,0,.19)

let texture
export function lettering(){
  if(texture)return texture
  const atlas=document.createElement('canvas')
  atlas.width=atlas.height=1024
  const c=atlas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  const family=' "Noto Sans CJK SC","Microsoft Yahei",sans-serif'
  function label(text,x,y,size,width=462,weight=800){
    c.font=weight+' '+size+'px'+family
    c.fillText(text,x,y,width)
  }
  function silhouette(points){
    c.beginPath()
    c.moveTo(...points[0])
    for(const p of points.slice(1))c.lineTo(...p)
    c.closePath()
    c.fill()
  }
  for(const [i,key] of keys.entries()){
    const text=labels[key]
    c.save()
    c.translate((i%2)*512,(i>>1)*256)
    c.fillStyle=paper[i]
    c.fillRect(0,0,512,256)
    c.fillStyle=key==='ridge'?'#271609':'#fffdfa'
    if(key==='peak'){
      c.fillStyle='#145334'
      c.save()
      c.shadowColor='rgba(15,24,18,.69)'
      c.shadowOffsetX=3
      c.shadowOffsetY=7
      c.shadowBlur=4
      label(text[0],184,119,214,331)
      c.restore()
      silhouette([[348,232],[374,104],[380,68],[389,49],[404,76],[392,99],[382,156],[375,149],[371,189]])
      silhouette([[399,188],[411,93],[407,73],[421,12],[433,7],[448,44],[451,81],[439,54],[431,48],[417,126]])
      silhouette([[423,224],[431,199],[431,133],[455,72],[467,88],[501,227],[481,213],[473,166],[464,118],[456,112],[442,142],[435,196]])
    }else if(key==='ridge'||key==='wind'){
      c.strokeStyle=c.fillStyle
      c.lineWidth=5
      c.strokeRect(17,13,478,230)
      const [left,right]=text[0].split(' ⇄ ')
      label(left,129,41,35,168)
      label(right,381,41,35,168)
      for(const k of [-1,1]){
        c.save()
        c.translate(256,41)
        c.scale(k,k)
        silhouette([[-36,2],[23,2],[23,-2],[39,6],[23,14],[23,7],[-36,7]])
        c.restore()
      }
      for(let j=1;j<5;j++){
        c.save()
        c.translate(293,41+43*j)
        c.scale(1.24,.94)
        label(text[j],0,0,36,293,j===1?900:800)
        c.restore()
      }
      if(key==='ridge'){
        for(let j=0;j<4;j++)c.fillRect(35+j*16,213-j*13,16,14+j*13)
        c.beginPath()
        c.arc(55,129,9,0,Math.PI*2)
        c.fill()
        silhouette([[51,137],[65,143],[76,158],[71,165],[63,157],[64,173],[71,183],[66,199],
          [59,199],[62,184],[56,178],[52,210],[43,210],[44,173],[39,167],[40,148]])
      }else{
        c.lineWidth=2.8
        for(const y of [140,219]){
          c.strokeRect(33,y,74,7)
          c.strokeRect(41,y+8,58,5)
        }
        for(const r of [11,21,28]){
          c.beginPath()
          c.arc(70,181,r,0,2*Math.PI)
          c.stroke()
        }
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4
          c.beginPath()
          c.moveTo(70,181)
          c.lineTo(70+22*Math.cos(a),181+22*Math.sin(a))
          c.stroke()
        }
      }
    }else if(key==='geology'){
      const grain=c.createLinearGradient(0,0,512,0)
      grain.addColorStop(0,'#904248')
      grain.addColorStop(.67,'#a65457')
      grain.addColorStop(1,'#92404a')
      c.fillStyle=grain
      c.fillRect(0,0,512,256)
      for(let y=0;y<256;y++){
        c.fillStyle=Math.sin(y*.21)+Math.cos(y*7.12)>.15?'#522b2812':'#ffead714'
        c.fillRect(0,y,512,.35+.64*Math.abs(Math.sin(y*19.94)))
      }
      c.fillStyle='#fff5eb'
      for(let j=0;j<8;j++)label(text[j],j<6?256:206,[31,62,84,113,137,160,193,221][j],
        [29,18,18,26,23,17,19,18][j],j<6?456:353,j===0||j===3?800:500)
      // Cross-section of the passage between three fallen blocks.
      c.fillStyle='#9cb0c6'
      c.fillRect(396,177,86,57)
      c.fillStyle='#45454a'
      silhouette([[396,206],[438,184],[482,219],[482,234],[396,234]])
      c.fillStyle='#898177'
      silhouette([[396,224],[405,205],[428,195],[438,208],[421,233],[396,233]])
      c.fillStyle='#bcb9ac'
      silhouette([[401,207],[421,185],[469,192],[470,211],[436,200]])
      c.fillStyle='#a19689'
      silhouette([[447,210],[472,200],[482,217],[482,233],[441,233]])
    }else{
      label(text[0],256,72,96,466,key==='poem'?500:800)
      label(text[1],256,182,i>=6?62:96,466,key==='poem'?500:800)
    }
    c.restore()
  }
  texture=new CanvasTexture(atlas)
  texture.colorSpace=SRGBColorSpace
  texture.flipY=false
  texture.anisotropy=4
  return texture
}
