// Ink silhouettes, read from right to left on the studio's fascia.
const strokes={
  一:[
    'M7 50 Q17 53 36 48 T69 45 C79 42 80 40 88 45 Q98 53 89 57 L80 55 Q55 53 32 59 Q21 67 16 62 T7 50Z'
  ],
  品:[
    'M31 15 L44 15 Q62 12 73 6 L83 13 L70 37 L74 42 L40 44 Q33 53 31 40 L30 26 L25 17Z M43 24 L43 37 L60 33 L65 18Z',
    'M11 59 L20 61 Q29 58 40 53 L48 59 L41 80 L44 86 Q28 85 23 89 Q14 96 13 83 L13 70 L8 61Z M22 68 L24 81 L33 78 L36 65Z',
    'M51 55 L58 56 Q76 53 85 46 L94 54 L81 80 L86 85 Q72 83 60 88 Q56 94 51 86 L50 64 L46 56Z M61 63 L61 78 L72 75 L78 60Z'
  ],
  宣:[
    'M43 3 C55 2 69 10 57 18 Q48 19 43 3Z',
    'M22 17 L25 24 Q57 22 83 12 Q95 17 97 23 Q94 26 88 26 L74 32 L79 22 L26 31 Q24 40 14 42 Q10 40 14 30Z',
    'M35 35 Q44 35 64 30 Q74 27 71 35 Q62 39 39 41Z',
    'M32 45 L38 46 Q52 46 65 40 L74 45 L65 72 L62 79 L55 75 L38 78 L33 82 Q28 75 32 59 L28 47Z M42 51 L40 59 L55 56 L54 62 L39 65 L39 71 L57 68 L61 48Z',
    'M11 87 L24 88 Q53 84 78 79 L90 85 Q94 92 86 91 Q55 86 23 96 Q13 99 11 87Z'
  ]
}

export function inscription(g,name,v){
  for(const [j,c] of [...name].entries()){
    g.save()
    g.translate(41+72*j,v+11)
    g.scale(.516,.427)
    const leaf=g.createLinearGradient(0,0,24,96)
    leaf.addColorStop(0,'#e7b258')
    leaf.addColorStop(.45,'#a46925')
    leaf.addColorStop(.83,'#d99d3e')
    leaf.addColorStop(1,'#81501f')
    for(const d of strokes[c]){
      const ink=new Path2D(d)
      g.save()
      g.translate(3,4)
      g.fillStyle='#422515'
      g.fill(ink,'evenodd')
      g.restore()
      g.fillStyle=leaf
      g.fill(ink,'evenodd')
      g.lineWidth=1.3
      g.strokeStyle='#dfbe7b'
      g.stroke(ink)
    }
    g.restore()
  }
}

export function mounting(g,{rect,line,oval}){
  function wash(c,d){
    g.fillStyle=c
    g.fill(new Path2D(d))
  }
  for(const profile of [false,true]){
    const paper=profile?'#c5b699':'#d4c09d'
    const deep=profile?'#282626':'#30251d'
    const dark=profile?'#62574a':'#864e33'
    const light=profile?'#ad9c85':'#c88b5e'
    g.save()
    if(profile)g.translate(128,0)
    rect(paper,0,0,128,176)
    const backdrop=g.createLinearGradient(19,0,86,176)
    backdrop.addColorStop(0,profile?'#796b5f':'#896945')
    backdrop.addColorStop(1,paper)
    rect(backdrop,4,4,120,168)
    if(profile){
      g.translate(128,-9)
      g.scale(-1,1.061)
    }
    const collar=profile?'#423c34':'#aeb0a4'
    wash(collar,'M4 166 Q5 128 44 122 L80 114 Q124 119 124 166Z')
    wash(deep,'M29 86 C19 51 27 16 64 19 C111 8 108 78 95 90 L86 111 L36 106Z')
    if(profile)oval(deep,91,31,18,14)
    wash(dark,'M44 79 L46 122 L66 149 L87 119 L83 73Z')
    oval(light,36,77,7,11)
    oval(light,93,78,8,12)
    wash(light,'M35 55 Q47 49 51 35 Q61 49 92 51 L91 86 Q81 116 67 114 Q40 112 38 85Z')
    wash(dark,'M37 53 Q38 61 46 64 L39 70 L47 100 L39 90Z M73 77 L80 99 L73 109 L89 96 L94 59 L85 72Z')
    wash(paper,'M49 52 L66 51 L73 56 L65 60 L42 57Z M45 77 Q52 72 60 75 L49 83Z')
    for(const x of [50,76]){
      oval(deep,x,64,11,2)
      oval(dark,x,69,7,1.6)
      oval(deep,x-2,70,2.8,2.3)
    }
    wash(dark,'M61 63 L58 81 L65 86 L69 82 L62 81Z M55 94 L61 91 L74 93 L61 96Z')
    if(!profile){
      wash(deep,'M38 82 Q49 114 56 101 L72 99 Q78 107 90 89 Q78 129 65 138 Q48 129 38 82Z')
      wash(deep,'M48 97 Q61 82 78 95 L65 91Z')
      for(let i=0;i<6;i++)line(dark,1,49+5*i,105,60+2*i,120+i)
    }
    wash(paper,'M49 115 L64 144 L45 130 L39 121Z M85 114 L66 143 L84 132 L91 118Z')
    line(dark,1,32,126,26,142,29,166)
    line(dark,1,94,123,108,135,109,168)
    g.restore()
  }
  rect('#213135',0,176,256,80)
  for(let j=0;j<11;j++){
    const x=j*24
    rect('#25555a',x,176,12,80)
    rect('#ae4538',x+4,176,2,80)
    rect('#b6af92',x+9,176,1,80)
    if(j>=4)continue
    const y=177+j*20
    rect('#99afa456',0,y,256,8)
    rect('#964833',0,y+3,256,2)
    rect('#b2a991',0,y+7,256,1)
  }
}
