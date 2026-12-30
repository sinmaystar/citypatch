// A shallow line has a dark inside edge and a highlight on one lip.
export function sculpture(g,{rect,line,oval}){
  function cut(width,path){
    const mark=new Path2D(path)
    for(const [y,color,w] of [[1.8,'#342f2c',width+2],[-1.7,'#ddd0ba',width+1],[0,'#938a7d',width]]){
      g.save()
      g.translate(0,y)
      g.lineWidth=w
      g.strokeStyle=color
      g.stroke(mark)
      g.restore()
    }
  }
  rect('#867f72')
  g.save()
  g.lineJoin='round'
  g.lineCap='round'
  for(const a of [-1,1]){
    g.save()
    g.translate(128,0)
    g.scale(a,1)
    cut(12,'M2 98 C25 75 38 122 79 101 S109 67 89 59 C64 50 69 88 85 74 Q91 65 83 67')
    cut(7,'M65 106 Q89 128 63 143 L77 145 M67 140 L64 153')
    cut(6,'M102 80 Q117 84 117 100 C116 129 71 114 91 143 Q110 160 106 130')
    cut(8,'M23 73 C60 82 75 49 57 37 Q44 26 32 39 C26 49 35 62 46 53')
    cut(3,'M3 30 Q31 22 42 27 C54 16 75 22 80 31 Q105 18 115 49')
    cut(5,'M41 103 Q42 119 19 125 L6 140 M18 126 L9 120 M22 125 L23 136')
    for(let j=0;j<6;j++){
      const x=31+j*9
      line('#534b40',1.7,x,96+Math.sin(j*.71)*7,x+3,104+Math.sin(j*.71)*7)
    }
    cut(9,'M23 94 L12 95 L7 101 L13 104')
    oval('#35322c',22,92,4)
    oval('#c5bba7',23,91,2)
    cut(3,'M23 88 L31 77 L28 71 M30 77 L42 76')
    cut(3,'M10 107 Q22 124 30 111')
    cut(2,'M102 47 Q127 51 121 21 M96 45 Q101 31 112 35')
    cut(7,'M2 208 C27 169 46 226 68 216 S90 191 80 188 Q68 185 68 193 Q68 203 76 196')
    cut(5,'M48 217 Q59 246 78 232 Q81 227 71 226 Q58 243 48 227')
    cut(4,'M89 190 Q111 176 117 194 Q121 203 112 208 T99 200 Q100 192 109 197')
    cut(4,'M88 211 Q104 213 115 230 M98 215 Q94 231 84 236')
    cut(8,'M8 209 Q16 216 26 209 M35 204 L43 189 L55 189')
    oval('#51473c',17,204,2)
    g.restore()
  }
  for(const y of [170,178,244,251])line('#544938',2,0,y,256,y)
  g.restore()
}

export function score(n,{line,oval},rand){
  for(let i=0;i<=n;i++){
    const x=210-198*i/n
    line('#ddd5bd61',.64,x,7,x,249)
    line('#2624209d',.64,x+1,7,x+1,249)
  }
  for(let i=0;i<14;i++)line('#f6f5e72f',.73,10,15+i*17.32,215,15+i*17.32)
  for(let i=0;i<107;i++){
    const x=rand()*256,y=rand()*256
    const a=rand()*Math.PI,b=rand()*89+8
    line(i%6?'#fffdf54c':'#0d111576',i%3?.37:.67,x,y,x+b*Math.cos(a),y+b*Math.sin(a))
  }
  for(let i=0;i<71;i++){
    const x=rand()*256,y=rand()*256
    oval('#fffbdf11',x,y,rand()*19,rand()*8,rand()*Math.PI)
  }
}

// Each channel holds one quarter of a monochrome page. Overlap the centre
// edges by four texels so bilinear filtering sees the neighbouring strokes.
// WebGL decodes sRGB in the first three channels and leaves alpha linear.
const linear=Uint8Array.from({length:256},(_,i)=>{
  const s=i/255
  return Math.round(255*(s<.04045?s/12.92:((s+.055)/1.055)**2.4))
})

export function packRubbing(image,bytes,layer){
  let at=layer*256*256*4
  for(let y=0;y<256;y++){
    const top=Math.max(0,y-4)*496,bottom=Math.min(495,y+244)*496
    for(let x=0;x<256;x++){
      const left=Math.max(0,x-4),right=Math.min(495,x+244)
      bytes[at++]=image[(top+left)*4]
      bytes[at++]=image[(top+right)*4]
      bytes[at++]=image[(bottom+left)*4]
      bytes[at++]=linear[image[(bottom+right)*4]]
    }
  }
}
