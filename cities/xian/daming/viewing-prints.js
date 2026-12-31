import titles from './print-titles.json' with {type:'json'}

// Engraved titles and two small guide sheets. The drawings here and on
// the glass are original diagrams, not photographs or borrowed textures.
export function viewingPrints(g,save){
  g.save()
  function line(x,y,a,b){
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(a,b)
    g.stroke()
  }
  g.clearRect(0,0,256,256)
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillStyle='#fff9ec'
  for(const [i,[text,english]] of titles.windows.entries()){
    const y=35+90*i
    g.font='bold 44px "Noto Serif CJK SC", serif'
    g.fillText(text,128,y,222)
    g.font='20px serif'
    g.fillText(english,128,y+31,230)
  }
  g.strokeStyle='#ede8da'
  g.lineWidth=5
  for(let i=0;i<3;i++)for(const k of [-1,1]){
    const y=188+12*i
    line(128+k*17,y,128+k*108,y)
    line(128+k*46,y,128+k*12,y+8)
  }
  g.font='bold 26px "Noto Serif CJK SC", serif'
  g.fillText(titles.sill,128,236)
  save(23)
  g.fillStyle='#c9b99a'
  g.fillRect(0,0,256,256)
  g.strokeStyle='#867960'
  g.lineWidth=1.31
  for(let x=5;x<256;x+=14)line(x,0,x+9,256)
  for(let y=6;y<256;y+=11)line(0,y,256,y-4)
  g.fillStyle='#dacca8'
  g.strokeStyle='#473934'
  g.lineWidth=2.8
  g.beginPath()
  for(const [x,y] of [[63,226],[63,35],[212,35],[212,68],[156,157],[156,226]])g.lineTo(x,y)
  g.closePath()
  g.fill()
  g.stroke()
  g.lineWidth=1.5
  for(let i=0;i<4;i++){
    const y=127+31*i
    line(64,y,155,y)
    g.strokeRect(87,y-10,44,9)
    g.strokeRect(90,y-8,38,5)
  }
  line(106,112,106,226)
  line(116,112,116,226)
  g.fillStyle='#648c96'
  for(let i=0;i<5;i++){
    g.beginPath()
    g.ellipse(96+21*i,76+9*Math.cos(i),18,10,.14,0,Math.PI*2)
    g.fill()
  }
  g.strokeRect(69,65,17,24)
  g.strokeRect(124,49,17,16)
  save(24,8)
  g.fillStyle='#f4f5f3'
  g.fillRect(0,0,256,256)
  g.lineWidth=1.83
  g.strokeStyle='#63594c'
  for(let j=0;j<3;j++){
    const x=58+j*61,y=167-j*24
    for(const k of [-1,1]){
      line(x+25*k,y-51,x+35*k,y-21)
      line(x+35*k,y-21,x+11*k,y-21)
      line(x+24*k,y-21,x+24*k,y+29)
      line(x+18*k,y-21,x+18*k,y+29)
      line(x+37*k,y+34,x+44*k,y+47)
    }
    for(const v of [-52,-44,-34,-23,19,28,34,47])line(x-35,y+v,x+35,y+v)
  }
  save(25,6)
  g.restore()
}
