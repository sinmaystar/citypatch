import labels from './labels.json' with {type:'json'}

// Eight narrow designs share a single 512 × 160 layer. Each is wrapped
// around the front of an actual container inside the shop window.
export const palette=[
  ['#813325','#f6a26b'],['#af714e','#fff0bd'],
  ['#15394a','#72c1c4'],['#664035','#fff1db'],
  ['#86201a','#e96736'],['#224035','#619c61'],
  ['#50352d','#d89f57'],['#951f16','#ff842f']
]

export function drawWrappers(g){
  labels.forEach(([name,type,size],i)=>{
    g.save()
    g.translate(i*64,0)
    const [shade,lit]=palette[i]
    const box=i>=4
    const body=g.createLinearGradient(4,16,57,152)
    body.addColorStop(0,lit)
    body.addColorStop(.52,shade)
    body.addColorStop(.95,lit)
    g.fillStyle=body
    g.fillRect(0,0,64,160)
    const shine=g.createLinearGradient(0,0,64,0)
    const stops=box?[[0,'#0005'],[.05,'#fff7'],[.07,'#fff1'],[1,'#0004']]:
      [[0,'#0009'],[.08,'#fff4'],[.14,'#fffb'],[.23,'#fff1'],[.7,'#0003'],[.94,'#fff6'],[1,'#0008']]
    for(const [t,c] of stops)shine.addColorStop(t,c)
    g.fillStyle=shine
    g.fillRect(0,0,64,160)
    g.fillStyle='#ffdaa5'
    g.fillRect(0,box?8:3,64,3)
    g.fillRect(0,149,64,2)
    if(box){
      g.fillRect(0,130,64,5)
      g.fillRect(44,0,4,160)
    }
    g.fillStyle='#371c1c77'
    g.fillRect(7,40,52,74)
    g.fillStyle=i%2?'#5b2422':'#ffefd3'
    g.fillRect(6,38,52,74)
    g.strokeStyle='#d49551'
    g.strokeRect(8,40,48,70)
    g.fillStyle='#ce8944'
    for(let k=0;k<6;k++){
      const a=k*Math.PI/3
      g.beginPath()
      g.arc(32+5*Math.sin(a),52+5*Math.cos(a),2.5,0,2*Math.PI)
      g.fill()
    }
    g.fillStyle=i%2?'#fee6b2':'#602418'
    g.textAlign='center'
    g.font='700 19px "Noto Serif CJK SC",serif'
    g.fillText(name,32,80,45)
    g.font='bold 7px sans-serif'
    g.fillText(type,32,92,43)
    g.font='7px "Noto Sans CJK SC",sans-serif'
    g.fillText(size,32,104,42)
    g.restore()
  })
}
