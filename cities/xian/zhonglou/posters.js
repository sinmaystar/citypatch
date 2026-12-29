const {sin,cos}=Math

function tower({g,rect,line},x,y,w,levels,tone){
  rect(tone,x-w*.32,y-11,w*.64,14)
  for(let i=0;i<levels;i++){
    const a=y-10-11*i,r=w*(.5-i*.037)
    for(let j=-3;j<=3;j++)rect(tone,x+j*r*.22,a-11,2,11)
    rect(tone,x-r*.65,a-12,r*1.3,4)
    g.beginPath()
    g.moveTo(x-r,a-14)
    g.quadraticCurveTo(x-r*.86,a-8,x,a-(i===levels-1?22:17))
    g.quadraticCurveTo(x+r*.87,a-8,x+r,a-14)
    g.lineTo(x+r*.86,a-9)
    g.lineTo(x-r*.86,a-9)
    g.fillStyle=tone
    g.fill()
  }
  line(tone,2,x,y-11*levels-24,x,y-11*levels-16)
}

export function campaigns(id,draw){
  const {g,fade,disc,rect,text,bloom}=draw
  if(id==='cityPrint'){
    fade('#705349','#d79455')
    disc('#ffdaa8',379,57,39)
    for(let i=0;i<4;i++){
      const ink=['#8a604aa2','#805144ac','#61392dee','#40261eff'][i]
      g.beginPath();g.moveTo(0,160)
      for(let k=0;k<=512;k+=2)g.lineTo(k,93+19*i+7*sin(k*.062+i*2)+9*cos(k*.037+i*.072)+2*sin(k*.18+1.37*i))
      g.lineTo(512,161);g.fillStyle=ink;g.fill()
    }
    tower(draw,345,132,119,3,'#301e20')
    for(let j=0;j<5;j++)tower(draw,117*j,154,61,2,'#38241e')
    text('#ffecd3',125,60,39,id,true,174)
    text('#f0d4aa',125,92,12,'studio',false,109)
  }else if(id==='screenPrint'){
    fade('#92aac0','#192239')
    for(let i=0;i<39;i++){
      g.beginPath()
      g.moveTo(-20,248+i)
      g.bezierCurveTo(140,43+i,323,243-i,532,-122+i*4)
      g.strokeStyle=i%6?'#d6f4fe53':'#ffffff88'
      g.lineWidth=.87;g.stroke()
    }
    for(const side of [-1,1]){
      g.save()
      g.translate(356+33*side,82-12*side)
      g.rotate(.31*side)
      const color=side<0?'#262b33':'#ebdfcd'
      rect(color,-30,-62,60,124)
      rect('#bacadd',-26,-56,52,3)
      for(let i=0;i<2;i++){
        disc('#949697',-15,-41+i*24,11)
        disc('#192532',-15,-41+i*24,9)
        disc('#3f6175',-16,-43+i*24,5)
        disc('#c7edff',-18,-45+i*24,1.8)
      }
      g.restore()
    }
    text('#f0f6ff',128,63,29,id,false,127)
    text('#e1eff6',128,94,14,'phone',false,42,500)
  }else if(id==='giftPrint'){
    fade('#702123','#ac4029')
    for(let i=0;i<17;i++)bloom(30*i,10+16*sin(i*.9),19+15*sin(i*2.99)**2)
    for(let i=0;i<7;i++)tower(draw,36+i*72,155,95-6*i,2+i%2,'#d69b5361')
    rect('#f5d398',142,37,229,78);rect('#7b241f',144,39,225,74)
    text('#f6d694',255,78,43,id,true,197)
  }else return false
  return true
}
