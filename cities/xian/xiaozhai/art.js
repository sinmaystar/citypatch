import words from './signs.json' with {type:'json'}

function text(c,word,x,y,width,size,color,font='sans-serif'){
  c.save()
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold '+size+'px '+font
  c.fillStyle=color
  c.translate(x,y)
  c.scale(width/c.measureText(word).width,1)
  c.fillText(word,0,0)
  c.restore()
}

function night(c){
  const sky=c.createRadialGradient(1337,205,45,1342,253,946)
  for(const [t,col] of [[0,'#dfffff'],[.22,'#59b4ef'],[.48,'#142341'],[.7,'#111422'],[1,'#47212e']]){
    sky.addColorStop(t,col)
  }
  c.fillStyle=sky
  c.fillRect(0,0,2048,576)
  c.fillStyle='#fff7d9'
  c.beginPath()
  c.arc(1337,174,86,0,Math.PI*2)
  c.fill()
  c.fillStyle='#11131f'
  c.fillRect(731,453,1317,123)
  for(let i=0;i<88;i++)c.fillRect(769+15*i,440,8,13)
  for(const [x,y,h] of [[1727,451,1.29],[1014,456,.53]]){
    c.save()
    c.translate(x,y)
    c.scale(h,h)
    for(let n=0;n<3;n++){
      c.fillStyle='#180f18'
      c.fillRect(-128,-67,256,81)
      c.fillStyle='#ffb454'
      for(let j=-114;j<=119;j+=21)c.fillRect(j,-61,9,43)
      c.fillStyle='#111123'
      c.fill(new Path2D('M-182 -74 Q-96 -64 -62 -135 L65 -135 Q107 -69 182 -74 Q161 -58 106 -60 L-101 -60 Q-155 -60 -182 -74'))
      c.fillStyle='#ffd585'
      c.fillRect(-163,-69,326,4)
      c.translate(0,-112)
      c.scale(.81,.86)
    }
    c.restore()
  }
}

function rider(c){
  c.save()
  c.translate(1365,369)
  c.rotate(-.081)
  c.scale(1.14,1.14)
  const fill=(p,dye)=>{
    c.fillStyle=dye
    c.fill(new Path2D(p))
  }
  // A horse in suspension above the silhouette of the wall.
  const ink='#150f1b'
  fill('M-67 22 L-98 71 -149 83 -213 129 -197 122 -137 98 -79 91 -28 41 Z',ink)
  fill('M103 10 Q106 52 155 68 L168 113 172 97 167 56 131 9Z',ink)
  fill('M-87 -30 Q-125 -72 -232 -18 Q-177 -25 -136 -5 L-101 13Z',ink)
  fill('M-43 -33 Q-106 -68 -115 -18 Q-133 28 -100 29 L-138 43 -228 52 -221 60 -120 67 -70 49 -49 31 Q2 68 72 35 L132 32 199 2 219 8 196 -10 120 9 94 -5 Q126 -23 128 -89 L156 -84 189 -50 Q196 -44 206 -54 L199 -78 159 -127 149 -156 140 -135 117 -152 122 -133 Q64 -131 22 -37Z',ink)
  fill('M-75 -34 Q-116 -39 -110 5 L-98 22 Q-99 -28 -55 -21 L-18 -19Z','#b84022')
  fill('M57 -11 Q89 -92 119 -106 L148 -114 138 -127 Q103 -129 72 -78Z','#e68036')
  fill('M-36 -22 L-44 19 31 23 46 -26Z','#a5181e')
  fill('M-32 -16 L-36 12 24 17 36 -18 24 12 -30 9Z','#f3b64f')
  fill('M-26 -146 Q-78 -152 -172 -120 L-141 -113 -188 -86 Q-77 -75 -24 -99Z','#b01e28')
  fill('M-23 -132 L-58 -92 -71 -52 8 -29 14 32 43 32 32 18 28 -53 12 -72 27 -126 53 -94 92 -93 96 -106 69 -111 48 -144 3 -153Z',ink)
  fill('M-28 -136 Q-4 -105 30 -111 L24 -87 -23 -91Z','#b8905d')
  c.fillStyle=ink
  c.beginPath()
  c.arc(14,-174,25,0,Math.PI*2)
  c.fill()
  fill('M-2 -175 L6 -217 19 -232 10 -211 25 -174Z',ink)
  c.restore()
}

function poster(c){
  night(c)
  rider(c)
  c.save()
  c.translate(437,236)
  c.rotate(-.079)
  c.transform(1,0,-.15,1,0,0)
  text(c,words.cinema,0,0,743,144,'#fff5e6','"Noto Serif CJK SC",serif')
  c.restore()
  c.fillStyle='#f9daa9'
  c.fillRect(123,356,576,3)
  text(c,words.details,423,399,456,43,'#fff4ec')
  text(c,words.subtitle,423,495,371,26,'#f6d1a4')
}

export function signs(){
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const c=canvas.getContext('2d')
  poster(c)
  const gold=c.createLinearGradient(0,612,0,792)
  for(const [p,s] of [[0,'#fffbc5'],[.46,'#b97b21'],[.56,'#f7cc77'],[1,'#e9b058']])gold.addColorStop(p,s)
  c.strokeStyle=gold
  c.lineWidth=11
  for(const a of [-.58,.58]){
    c.beginPath()
    c.ellipse(116,712,89,39,a,0,Math.PI*2)
    c.stroke()
  }
  const font='"Noto Sans CJK SC",sans-serif'
  for(const [i,ch] of Array.from(words.name).entries())text(c,ch,353+223*i,674,142,134,gold,font)
  text(c,words.english,1161,784,1523,43,gold)
  c.fillStyle='#ab332f'
  c.fillRect(39,908,133,57)
  c.fillStyle='#2a8d6b'
  c.fillRect(53,922,131,48)
  text(c,words.initials,105,936,86,35,'#fcf0d6')
  text(c,words.shopping,585,900,636,111,'#d34e30',font)
  text(c,'〉',1043,900,89,112,'#b3412c',font)
  text(c,words.market,1512,918,744,67,'#c2372c',font)
  text(c,words.food,970,983,1397,46,'#c75736')
  return canvas
}
