import titles from './print-titles.json' with {type:'json'}

// Three original palace diagrams at the scale of the printed guide.
// Each roof is a footmark, never a building in the present-day park.
export function exhibitionPrints(g,save){
  g.save()
  g.font='bold 14px "Noto Serif CJK SC", serif'
  g.textAlign='left'
  g.textBaseline='top'
  for(const [i,title] of titles.plans.entries()){
    g.fillStyle='#dfa16a'
    g.fillRect(0,0,256,256)
    g.fillStyle='#fff0cd'
    g.fillText(title,11,10)
    g.save()
    g.transform(1,0,[.16,.08,-.13][i],.91,[-14,-6,13][i],4)
    g.strokeStyle='#704126'
    g.lineWidth=1.31
    function loop(points){
      g.beginPath()
      for(const [x,y] of points)g.lineTo(x,y)
      g.closePath()
      g.stroke()
    }
    function roof(x,y,w){
      g.strokeRect(x-w*.4,y,w*.8,4)
      loop([[x-w/2,y],[x-w*.38,y-4],[x+w*.38,y-4],[x+w/2,y]])
    }
    if(i===0){
      loop([[62,219],[62,43],[188,43],[188,78],[156,168],[156,219]])
      g.beginPath()
      g.ellipse(133,73,29,11,-.32,0,Math.PI*2)
      g.stroke()
      for(const y of [219,176,144,109]){
        roof(109,y,27)
        for(const k of [-1,1])roof(109+26*k,y+5,11)
      }
      for(let j=0;j<7;j++){
        roof(70,62+j*20,9)
        roof(177-j*4.7,73+j*19,9)
      }
    }else if(i===1){
      g.strokeRect(28,45,198,174)
      for(const x of [28,82,165])for(let j=0;j<4;j++){
        g.strokeRect(x+5,53+j*41,x===82?73:45,33)
        roof(x+(x===82?41:27),73+j*41,x===82?34:17)
      }
      roof(124,219,23)
    }else{
      g.strokeRect(56,43,141,176)
      g.strokeRect(66,57,118,80)
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)roof(87+j*37,77+k*22,23)
      g.beginPath()
      g.ellipse(134,175,41,23,.23,0,Math.PI*2)
      g.stroke()
      for(const x of [74,186])for(const y of [151,176,201])roof(x,y,15)
    }
    g.restore()
    g.fillStyle='#ffdfae'
    g.fillRect(14,228,228,1.4)
    g.fillRect(14,234,143,1.4)
    save(20+i,8)
  }
  g.restore()
}
