import text from './words.json' with {type:'json'}

// The strip covers the straight part of Defu Lane plus the illuminated
// thresholds on either side. Use world metres so the light stays put.
export const bounds={west:-350,north:538,width:23,length:96}

function pools(g){
  const {west,north,width,length}=bounds
  g.save()
  g.fillStyle='#000'
  g.fillRect(0,0,256,256)
  g.globalCompositeOperation='lighter'
  g.scale(256/width,256/length)
  g.translate(-west,-north)
  function spot(x,z,w,d,color){
    g.save()
    g.translate(x,z)
    g.scale(w,d)
    const light=g.createRadialGradient(0,0,0,0,0,1)
    for(const [t,a] of [[0,'ff'],[.196,'b8'],[.49,'4c'],[1,'00']])light.addColorStop(t,color+a)
    g.fillStyle=light
    g.fillRect(-1,-1,2,2)
    g.restore()
  }
  for(const [x,z] of [[-334.036,567.223],[-341.55,570.371],[-342.52,599.028]]){
    spot(x,z,8.81,9.36,'#976737')
    spot(x,z,2.48,3.87,'#ffd775')
  }
  for(const [x,z,color] of [
    [-342.6,555.4,'#db622d'],[-342.7,562.7,'#eb4034'],[-342.8,568,'#f47724'],
    [-342.03,575.315,'#573bc7'],[-342.946,578.6,'#f02452'],[-342.4,583.9,'#875deb'],
    [-343.24,587.7,'#db2552'],[-343.26,589.29,'#3646ad'],[-343.62,595.14,'#7856c1'],
    [-344.3,608.94,'#db6334'],[-333.5,551.57,'#243ccc'],[-333.41,561.22,'#c4642f'],
    [-334.99,568.91,'#26866a'],[-334.35,572.92,'#e04439'],[-334.54,574.667,'#702bea'],
    [-335.43,588.18,'#526ee1'],[-335.21,594.2,'#df8d30']
  ]){
    spot(x,z,5.35,4.94,color)
    spot(x,z,1.64,2.041,color)
  }
  for(const [x,z] of [[-342.24,583.91],[-341.92,575.315],[-334.46,574.667],[-335.07,588.18]]){
    spot(x,z,4.91,4.07,'#6e49ff')
  }
  g.restore()
}

export function nightPrints(g,L,{rect,frame,line,letters,vertical,store}){
  function shine(c,paint){
    g.save()
    g.shadowColor=c
    g.shadowBlur=14
    paint()
    g.shadowBlur=4
    paint()
    g.restore()
  }
  rect('#16111a')
  frame('#27212b',6,6,3,244,250)
  const captain=text.cafes.find(s=>s[3]==='5527986533')[0].slice(0,3)
  shine('#ff0a2b',()=>vertical(captain,'#ffaba8',47,54,162,142))
  shine('#ffe91a',()=>{
    line('#ffef3b',10,58,41,117,12,117,41,58,41)
    line('#ffef3b',10,145,13,192,41,145,41,145,13)
    line('#ffef3b',5,56,47,197,47)
  })
  shine('#1741ff',()=>letters('BAR','#bcddff',21,215,214,28,true))
  store(L.sail,12)

  rect('#26202a')
  const barName=text.cafes.find(s=>s[3]==='5528000328')[0]
  for(const [j,c] of [...barName].entries()){
    const green=j<2
    shine(green?'#10ff86':'#ff1845',()=>letters(c,green?'#6effaf':'#ff8e7e',15+58*j,54,54,106))
  }
  shine('#fef13a',()=>letters('MIDO COFFEE & BAR','#fff37a',13,182,230,37,true))
  store(L.gable,11)
  for(const [i,label] of text.neon.entries()){
    const c=['#fd214c','#73dffe','#ffcb4b','#a490ff'][i],y=64*i
    rect('#17151b',0,y,256,64)
    shine(c,()=>{
      frame(c,1.2,4,y+3,248,58)
      letters(label,c,22,y+13,212,39,true)
    })
  }
  store(L.neon,9)
  pools(g)
  store(L.pools,0)
}
