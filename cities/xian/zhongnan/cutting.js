// Vertical stone cutting at the fork (view 4_7). Each line follows the
// centre of a chisel stroke. Give the three characters different weights.
const cuts=[
  [
    'M17 22L17 40 M29 10L29 38 M29 23L43 19 M9 43Q26 40 44 34',
    'M78 12Q68 19 56 24 M55 9L54 29Q54 37 65 37L78 36Q89 35 88 24',
    'M42 42Q38 48 27 54L55 52 M64 43Q48 56 21 69L76 65 M71 58L84 71',
    'M51 69L51 88Q50 94 40 86 M31 76L16 87 M69 75Q77 77 84 86'
  ],
  [
    'M27 13Q21 30 8 47 M20 33L42 28 M31 32L29 86',
    'M62 9Q57 25 42 44 M54 29L91 24 M74 28L73 85Q73 96 60 84'
  ],
  [
    'M9 39L43 32 M29 12L28 88 M27 38Q18 58 7 68 M30 43Q38 47 42 54',
    'M48 35L88 30 M66 9L65 90 M64 35Q56 55 39 75 M68 37Q75 55 92 70'
  ]
]

export function cutting(c,rng){
  c.fillStyle='#e4d5b9'
  c.fillRect(0,0,256,256)
  c.lineCap=c.lineJoin='round'
  for(const [j,glyph] of cuts.entries()){
    const shape=new Path2D(glyph.join(' '))
    c.save()
    c.translate(55+j*1.24,14+j*78.4)
    c.scale(1.427,.718)
    for(const [y,w,ink] of [[1.9,8.6,'#f5e9d7'],[-1.4,8,'#745444'],[0,7.2,'#df1e2c']]){
      c.save()
      c.translate(0,y)
      c.lineWidth=w+(j===1?1.13:j?.58:-.77)
      c.strokeStyle=ink
      c.stroke(shape)
      c.restore()
    }
    c.restore()
  }
  for(let i=0;i<6180;i++){
    c.fillStyle=i%3?'#422b201b':'#f1e6ce57'
    c.fillRect(rng()*255,rng()*255,.71+rng()*1.7,.62+rng()*.83)
  }
}
