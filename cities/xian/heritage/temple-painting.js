const {sin,cos,PI}=Math
const ochre='#a66e28',amber='#dbad5c',pale='#ffe7a2',red='#883621',verdigris='#217365'
const blue='#223847',ink='#391912'

function painting(g){
 function stroke(color,width){
  g.strokeStyle=color
  g.lineWidth=width
  g.stroke()
 }
 function disc(color,x,y,r,h=r){
  g.fillStyle=color
  g.beginPath()
  g.ellipse(x,y,r,h,0,0,2*PI)
  g.fill()
 }
 function curve(color,width,...a){
  g.beginPath()
  g.moveTo(a[0],a[1])
  for(let i=2;i<a.length;i+=6)g.bezierCurveTo(...a.slice(i,i+6))
  stroke(color,width)
 }
 function lotus(x,y,r,n,c){
  g.save()
  g.translate(x,y)
  for(let i=0;i<n;i++){
   g.rotate(PI*2/n)
   disc(c,r*.57,0,r*.43,2.47*r/n)
   stroke(ink,.79)
   disc(amber,r*.52,0,r*.27,1.01*r/n)
  }
  disc(ochre,0,0,r*.36)
  stroke(ink,1)
  disc(pale,0,0,r*.24)
  g.restore()
 }
 const cloud=(x,y,t,c)=>{
  g.save()
  g.translate(x,y)
  g.scale(t,Math.abs(t))
  for(const [width,color] of [[9,ink],[7,c],[1,pale]]){
   curve(color,width,-28,7,-6,9,-17,-12,-6,-6,-5,-17,11,-15,8,-5,
    18,-13,26,2,8,2,1,2,3,-6,4,-3)
  }
  g.restore()
 }
 return {stroke,disc,curve,lotus,cloud}
}

function canopy(g,{disc,stroke,lotus,curve}){
 g.fillStyle=blue
 g.fillRect(0,0,256,256)
 for(let j=0;j<16;j++){
  for(const x of [7,249])lotus(x,j*16+8,5.62,6,red)
 }
 g.fillStyle=verdigris
 g.fillRect(15,0,226,256)
 disc(blue,128,158,111,147)
 stroke(amber,3)
 disc(red,128,158,93,126)
 stroke(ochre,6)
 for(let i=0;i<36;i++){
  const a=i*PI/18
  lotus(128+100*cos(a),158+136*sin(a),7.84,8,i%2?ochre:verdigris)
 }
 for(const sign of [-1,1]){
  g.save()
  g.translate(128,74)
  g.scale(sign,1)
  for(let j=0;j<7;j++){
   g.translate(0,26)
   curve(amber,3,0,-12,21,6,31,-14,53,-5,84,4,64,22,49,15)
   curve(pale,1,0,-12,21,6,31,-14,53,-5,84,4,64,22,49,15)
   lotus(44,8,9,8,j%2?blue:verdigris)
  }
  g.restore()
 }
 lotus(128,32,22,11,ochre)
}

function spring(g,{lotus,curve,cloud,disc,stroke}){
 g.fillStyle=blue
 g.fillRect(0,0,256,256)
 disc('#325951',128,142,102,120)
 stroke(amber,2)
 for(let j=-4;j<=4;j++){
  const a=j*.333
  const x=128+76*sin(a),y=142-83*cos(a)
  g.save()
  g.translate(x,y)
  g.rotate(a)
  const c=[verdigris,ochre,red][(j+6)%3]
  for(const [p,w] of [[ink,11],[amber,9],[c,6],[pale,1]]){
   curve(p,w,0,1,0,-15,12,-17,4,-25,0,-31,-7,-21,-11,-29,-15,-37,-4,-39,-6,-51)
  }
  for(const d of [-1,1]){
   curve(amber,1.9,d,-1,d*9,-15,d*11,-13,d*10,-18)
   disc(amber,d*4,1,4,6)
   disc(ink,d*4,1,1.4)
   curve(pale,1,d*3,7,d*9,4,d*14,10,d*10,14)
  }
  disc(c,0,6,5,3)
  stroke(pale,1)
  g.restore()
  curve('#a2d9c8',1.5,x-9*sin(a),y+8*cos(a),x*.8+27,y+28,128+21*sin(a),94,128,115)
 }
 for(let i=-2;i<=2;i++)cloud(128+57*i,192+8*sin(i*3),.93,red)
 for(let j=0;j<3;j++){
  for(let i=0;i<9;i++)cloud(i*34,217+17*j+j%2*3,.749,verdigris)
 }
 for(let j=-2;j<=2;j++)lotus(128+j*42,221+5*cos(j*1.3),j?19:27,j?9:13,red)
 disc(ochre,128,126,21)
 stroke(amber,3)
 disc(pale,128,126,17)
 stroke(ink,1)
}

export function templePrints(g,store,first){
 g.save()
 g.lineJoin=g.lineCap='round'
 const p=painting(g)
 canopy(g,p)
 store(first,22)
 spring(g,p)
 store(first+1,21)
 g.restore()
}
