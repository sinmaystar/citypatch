// A repeat has two eave tiles over four rafter ends. In the distance
// this stays on the fascia when the individual roll ends drop away.
export function eavePrints(c,store,index){
 const pi=Math.PI
 const box=(colour,x,y,w,h)=>{
  c.fillStyle=colour
  c.fillRect(x,y,w,h)
 }
 const ring=(colour,x,y,r,s=r)=>{
  c.fillStyle=colour
  c.beginPath()
  c.ellipse(x,y,r,s,0,0,pi*2)
  c.fill()
 }
 const outline=(colour,w,d)=>{
  c.strokeStyle=colour
  c.lineWidth=w
  c.stroke(d)
 }
 function blossom(x,y,r){
  c.save()
  c.translate(x,y)
  for(let k=0;k<8;k++){
   c.rotate(pi/4)
   ring('#2f3e30',0,r*.55,r*.202,r*.47)
   ring('#989c5c',r*.063,r*.539,r*.143,r*.42)
   ring('#beb47c',r*.122,r*.493,r*.037,r*.277)
  }
  ring('#535636',0,0,r*.324)
  ring('#b6ac69',0,0,r*.24)
  c.restore()
 }
 box('#341f11',0,0,256,256)
 box('#752a14',0,42,256,94)
 box('#ce8541',0,104,256,6)
 box('#99733d',0,193,256,4)
 for(let i=0;i<4;i++){
  const x=i*64+32
  box('#4e3019',x-24,119,49,69)
  box('#9d5c23',x-20,126,40,54)
  box('#e4ba68',x-17,127,34,47)
  box('#976529',x-14,133,28,38)
  for(const d of [-1,1]){
   const slash=new Path2D()
   slash.moveTo(x-11,152-d*14)
   slash.lineTo(x+11,152+d*14)
   outline('#e5b660',3,slash)
  }
  ring('#edc768',x,152,7,10)
  ring('#130e0b',x,220,26,35)
  ring('#a16930',x,218,19,29)
  ring('#edc47a',x,216,16,24)
  ring('#815633',x,216,8,14)
 }
 for(let k=0;k<3;k++){
  c.save()
  c.translate(k*128,0)
  const drip=new Path2D('M-45 22 Q-46 71 -14 80 L0 96 L14 80 Q46 71 45 22 Z')
  c.fillStyle='#34492d'
  c.fill(drip)
  outline('#e7b654',8,drip)
  outline('#bc7739',2,drip)
  ring('#aa8c43',0,51,23,21)
  ring('#416248',0,49,17,14)
  c.restore()
  if(k===2)break
  ring('#1d332c',64+k*128,29,38,43)
  ring('#798965',64+k*128,32,31,39)
  blossom(64+k*128,32,23)
 }
 store(index,29)

 ring('#1b2516',128,128,126)
 ring('#546750',128,127,123)
 ring('#98a376',128,124,116)
 ring('#3a563a',128,126,109)
 for(let j=0;j<22;j++){
  const x=128+99*Math.cos(pi*j/11),y=128+99*Math.sin(pi*j/11)
  ring('#304828',x,y,7)
  ring('#88a372',x,y-2,5.4)
 }
 ring('#263e2c',128,128,90)
 ring('#59714e',128,126,87)
 blossom(128,128,82)
 store(index+1,14)
}
