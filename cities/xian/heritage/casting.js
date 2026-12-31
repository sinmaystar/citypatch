// Original cloud scroll and petal relief. A repeat spans one eighth of the
// skirt and one vertical field between the ribs. Recess depth is in alpha.
export function chasing(g,store,index){
 g.save()
 g.fillStyle='#777'
 g.fillRect(0,0,256,256)
 g.translate(128,128)
 g.lineCap='round'
 g.lineJoin='round'
 const flute=new Path2D('M-119 -89 Q-87 -114 -36 -82 C-5 -66 -1 -82 -8 -91 C-16 -102 -42 -96 -34 -89 M-116 -39 Q-108 -10 -75 -16 C-40 -27 -51 -72 -82 -60 C-96 -55 -92 -33 -78 -40 Q-71 -43 -76 -48 M-118 -83 Q-71 -86 -54 -55 L-31 -19 M-50 -26 Q-54 -8 -112 9')
 for(const side of [-1,1]){
  g.save()
  g.scale(side,1)
  for(let i=0;i<2;i++){
   g.scale(1,-1)
   g.lineWidth=8
   g.strokeStyle='#424242'
   g.stroke(flute)
   g.lineWidth=4.7
   g.strokeStyle='#aaa'
   g.stroke(flute)
  }
  g.restore()
 }
 for(let i=0;i<12;i++){
  g.rotate(Math.PI/6)
  g.beginPath()
  g.moveTo(-6,-18)
  g.quadraticCurveTo(-7,-34,0,-48)
  g.quadraticCurveTo(9,-32,5,-17)
  g.fillStyle=i%2?'#aaa':'#999'
  g.fill()
  g.strokeStyle='#444'
  g.lineWidth=2
  g.stroke()
 }
 g.lineWidth=3
 for(const y of [-117,117,-107,107]){
  g.strokeStyle=Math.abs(y)>110?'#3f3f3f':'#999'
  g.beginPath()
  g.moveTo(-128,y)
  g.lineTo(128,y)
  g.stroke()
 }
 g.restore()
 const image=g.getImageData(0,0,256,256),p=image.data
 for(let i=0;i<p.length;i+=4){
  const h=p[i]
  p[i+3]=Math.max(98,64+h)
  p[i]=p[i+1]=p[i+2]=Math.min(249,77+h)
 }
 g.putImageData(image,0,0)
 store(index,12)
}

export function castLegend(g,store,index,legend){
 g.save()
 g.fillStyle='#686868'
 g.fillRect(0,0,256,256)
 const text=[...legend].reverse()
 g.textAlign='center'
 g.textBaseline='middle'
 g.font='bold 59px STKaiti,KaiTi,"Noto Serif CJK SC",serif'
 g.scale(1,3.14)
 for(let i=0;i<text.length;i++){
  const x=(i+.5)*64
  g.fillStyle='#3e3e3e'
  g.fillText(text[i],x+1.6,42)
  g.fillStyle='#cecece'
  g.fillText(text[i],x,40)
 }
 g.restore()
 const im=g.getImageData(0,0,256,256)
 for(let i=0;i<im.data.length;i+=4){
  const v=im.data[i]
  im.data[i+3]=v+28
  im.data[i]=v+34
  im.data[i+1]=v+28
  im.data[i+2]=v+19
 }
 g.putImageData(im,0,0)
 store(index,15)
}
