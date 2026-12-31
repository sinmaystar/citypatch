// West arch and balcony seen from the Drum Tower square. Keep the
// underside of the chiselled groove lighter than its sheltered top.
export function bellTrim(g,store,arch,balcony){
 function stroke(path,ink,width,dy=0){
  g.save()
  g.translate(0,dy)
  g.strokeStyle=ink
  g.lineWidth=width
  g.stroke(path)
  g.restore()
 }
 const slab=ink=>{
  g.fillStyle=ink
  g.fillRect(0,0,256,256)
 }
 slab('#c8bdac')
 const key=new Path2D('M-1 188 H99 V128 H24 V68 H232 V128 H157 V188 H257')
 const channel=new Path2D('M0 22 H256 M0 233 H256')
 // Interlock opposing frets across the seam of each stone.
 for(const p of [channel,key]){
  stroke(p,'#fff4d6',25,7)
  stroke(p,'#716151',19,-4)
  stroke(p,'#4a4033',13)
  stroke(p,'#8c7760',8,5)
 }
 store(arch,26)

 slab('#822317')
 const border=new Path2D('M0 10 H256 M0 246 H256 M0 30 H256 M0 226 H256')
 stroke(border,'#ffc466',10)
 const vine=new Path2D('M-3 129 Q29 61 65 94 C104 131 30 176 33 133 Q36 106 55 125 M-4 143 C53 247 112 175 123 131 C136 74 70 35 61 67 Q58 83 75 76')
 for(let k=0;k<4;k++){
  g.save()
  g.translate(k%2?256:0,k<2?0:256)
  g.scale(k%2?-1:1,k<2?1:-1)
  stroke(vine,'#762619',20,6)
  stroke(vine,'#ffc14b',17)
  stroke(vine,'#ffe399',9)
  g.restore()
 }
 store(balcony,18)
}
