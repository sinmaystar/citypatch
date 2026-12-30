import inscriptions from './blessing.json' with {type:'json'}

export function letterPrint(g,store,layer){
 for(const [j,text] of inscriptions.entries()){
  for(const [i,char] of [...text].entries()){
   g.save()
   g.translate(i*64,j*64)
   g.fillStyle='#7f160c'
   g.fillRect(0,0,64,64)
   g.strokeStyle='#f5b23c'
   g.lineWidth=1.35
   g.strokeRect(4,4,56,56)
   g.textAlign='center'
   g.textBaseline='middle'
   g.font='bold 45px STKaiti,KaiTi,"Noto Serif CJK SC",serif'
   g.fillStyle='#591609'
   g.fillText(char,32,34)
   g.fillStyle='#fff7de'
   g.fillText(char,32,32)
   g.restore()
  }
 }
 store(layer,12)

 g.save()
 g.translate(128,128)
 g.fillStyle='#8b170f'
 g.fillRect(-128,-128,256,256)
 const gold='#ffcf66'
 g.strokeStyle=gold
 g.lineJoin='round'
 for(const w of [116,121])g.strokeRect(-w,-w,w*2,w*2)
 for(let k=0;k<4;k++){
  g.rotate(Math.PI/2)
  for(let j=0;j<6;j++){
   const x=j*35-105
   g.lineWidth=2
   g.strokeRect(x,-112,25,12)
   g.fillStyle=gold
   g.fillRect(x+4,-105,13,2)
  }
 }
 g.fillStyle='#93291b'
 g.beginPath()
 g.arc(0,0,94,0,Math.PI*2)
 g.fill()
 g.lineWidth=4
 g.stroke()
 g.fillStyle='#ffe599'
 for(const [y,r,h] of [[-41,61,27],[-7,67,12],[33,74,12]]){
  g.beginPath()
  g.moveTo(-r,y-5)
  g.quadraticCurveTo(-r*.55,y,0,y-h)
  g.quadraticCurveTo(r*.55,y,r,y-5)
  g.lineTo(r-9,y+4)
  g.lineTo(9-r,y+4)
  g.fill()
  if(y===33)continue
  const w=2*(r-13)
  for(let j=0;j<=6;j++){
   const x=-w/2+j*w/6
   g.fillRect(x-1.5,y,3,y< -7?32:38)
   if(j<6)g.fillRect(x+2,y+17,w/6-4,6)
  }
  g.fillRect(-w/2,y+12,w,3)
 }
 g.fillRect(-4,-81,8,16)
 for(const s of [-1,1]){
  g.fillRect(s>0?16:-55,38,39,20)
  g.fillRect(s>0?16:-35,58,19,11)
 }
 g.fillRect(-46,37,92,8)
 g.restore()
 store(layer+1,18)
}
