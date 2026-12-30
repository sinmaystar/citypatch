// One repeat spans one bay. Thin metal outlines are paired with a dark
// key line so that some relief survives the first two reductions.
export function paintedBays(g,store,start,seed){
 const ink='#1d2429',lapis='#14355e',jade='#245349',gold='#c29248',leaf='#f3ce77'
 function band(colour,x,y,w,h){
  g.fillStyle=colour
  g.fillRect(x,y,w,h)
 }
 function stroke(colour,w,draw){
  g.beginPath()
  draw()
  g.lineWidth=w
  g.strokeStyle=colour
  g.stroke()
 }
 function gild(draw,w=1.2,bright=leaf){
  stroke('#402a1a',w+2,draw)
  stroke(bright,w,draw)
 }
 function double(draw){
  for(const side of [-1,1]){
   g.save()
   g.scale(side,1)
   draw()
   g.restore()
  }
 }
 function petals(x,y,r,n,colour){
  g.save()
  g.translate(x,y)
  g.fillStyle=colour
  for(let j=0;j<n;j++){
   g.rotate(Math.PI*2/n)
   g.beginPath()
   g.ellipse(r*.57,0,r*.417,r*.18,0,0,Math.PI*2)
   g.fill()
  }
  g.beginPath()
  g.arc(0,0,r*.249,0,Math.PI*2)
  g.fillStyle=leaf
  g.fill()
  g.restore()
 }
 function panel(w,h,tone){
  band(tone,-w,-h,2*w,2*h)
  double(()=>{
   gild(()=>{
    g.moveTo(0,-h+1)
    g.lineTo(w-11,-h+1)
    g.quadraticCurveTo(w-17,-h+9,w-2,-h+12)
    g.lineTo(w-2,h-12)
    g.quadraticCurveTo(w-17,h-9,w-11,h-1)
    g.lineTo(0,h-1)
   },1.9)
  })
 }
 function panelEnd(){
  band('#692f21',89,-16,17,32)
  for(let j=0;j<8;j++){
   band(j%2?leaf:gold,91,j*4-15,13,1.25)
   band(ink,95,j*4-13.3,5,1.08)
  }
  g.translate(128,0)
  panel(20,17,jade)
  petals(0,0,15,14,gold)
  petals(0,0,8,7,ink)
 }
 function vine(w,tone){
  double(()=>{
   gild(()=>{
    g.moveTo(0,0)
    g.bezierCurveTo(w*.34,-29,w*.64,27,w*.91,-3)
    g.bezierCurveTo(w*.96,-13,w*.74,-17,w*.81,-6)
    g.quadraticCurveTo(w*.86,-1,w*.885,-7)
   },1.25,tone)
   for(let i=0;i<5;i++){
    const x=w*(.12+i*.124),y=7*Math.sin(i*1.48+.6)
    stroke(tone,1.1,()=>{
     g.moveTo(x,y)
     g.quadraticCurveTo(x-6,y+1,x-7,y+7)
     g.quadraticCurveTo(x+1,y+5,x,y)
    })
   }
   petals(w*.58,-6,5.4,7,tone)
   petals(w*.31,5,4.6,6,tone)
  })
  petals(0,0,10.2,10,tone)
 }
 for(let i=0;i<2;i++){
  const horizontal=i===0
  const tone=horizontal?lapis:'#644f36'
  const bright=horizontal?leaf:'#c2985c'
  band(ink,0,0,256,256)
  g.save()
  g.translate(128,128)
  g.scale(1,horizontal?5.5:2.1)
  const h=horizontal?23:60
  band(tone,-128,-h,256,h*2)
  if(!horizontal){
   for(const y of [-35,35]){
    g.save()
    g.translate(0,y)
    panel(123,14,'#826744')
    vine(111,bright)
    g.restore()
   }
  }
  panel(80,17,horizontal?'#15477a':'#6f583e')
  vine(78,bright)
  if(horizontal){
   double(()=>{
    g.translate(22,0)
    for(let k=0;k<4;k++){
     const x=k*14
     for(const s of [-1,1]){
      const y=s*(12.67-1.65*Math.sin(k*2.48+s*.784))
      stroke(k%2?gold:leaf,.807,()=>{
       g.moveTo(x-9,y)
       g.bezierCurveTo(x-5,y-s*4,x+5,y+s*2,x+5.13,y-s*2)
       g.quadraticCurveTo(x+5,y-4*s,x+2.6,y-s*1.75)
      })
     }
    }
   })
  }
  double(()=>{
   band(gold,84,-16,1,32)
   band(ink,85,-16,2,32)
   band(bright,87,-16,.8,32)
   if(horizontal){
    panelEnd()
   }else{
    g.translate(108,0)
    panel(17,17,'#5b492f')
    petals(0,0,12,10,bright)
   }
  })
  for(const side of [-1,1]){
   band(bright,-128,side*(h-2)-.51,256,1)
   band(gold,-128,side*(h-4)-.51,256,1)
   if(!horizontal)for(let j=0;j<16;j++){
    const x=j*16-128,y=side*53
    band('#957a57',x,y-2,13,3)
    band('#352829',x+2,y-1.4,8,2)
    band('#bdaa83',x+6,y-2,2,6)
   }
  }
  g.restore()
  // Lost gilding and soot streaks take the shine off long flat panels.
  for(let j=0;j<1000;j++){
   const x=seed()*257-1,y=seed()*256
   band(j%3?'#1510032d':'#dbb87431',x,y,seed()*3,seed()*8)
  }
  store(start+i,34)
 }
 // Interlocking diagonal laths and flower pins on the shutters.
 band('#582017',0,0,256,256)
 for(const x of [-256,0,256])for(const y of [-256,0,256]){
  g.save()
  g.translate(x,y)
  for(let j=0;j<6;j++)for(let i=0;i<3;i++){
   const cx=(i+.5*(j%2))*256/3,cy=j*256/6
   const rod=()=>{
    g.moveTo(cx-43,cy)
    g.lineTo(cx,cy+42.67)
    g.lineTo(cx+43,cy)
   }
   stroke('#250e07',14,rod)
   stroke('#7a2815',9,rod)
   stroke('#b75e2a',1.31,rod)
   const tie=()=>{
    g.moveTo(cx-21.3,cy-21.3)
    g.lineTo(cx+21.3,cy+21.3)
    g.moveTo(cx+21.3,cy-21.3)
    g.lineTo(cx-21.3,cy+21.3)
   }
   stroke('#381408',5.5,tie)
   stroke('#ab5125',2.4,tie)
   petals(cx,cy,6,8,'#a4512a')
  }
  g.restore()
 }
 store(start+2,14)
 band('#24544a',0,0,256,256)
 for(let j=0;j<2;j++){
  g.save()
  g.translate(119,56+j*109)
  g.scale(1,2.63)
  vine(107,leaf)
  g.restore()
 }
 for(const y of [4,13,21])band(y===13?ink:gold,0,y,256,4)
 for(const x of [3,12,19])band(x===12?ink:gold,x,0,4,256)
 store(start+3,29)
}
