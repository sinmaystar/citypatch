import memorials from './memorials.json' with {type:'json'}
import steles from './steles.json' with {type:'json'}

// Seventh-century preface and response as transmitted in the biography
// of Xuanzang, Taisho 2053, books 6 and 7. Set the columns in opposite
// directions. The type and line breaks are an approximation.
function inscription(g,{heading,text},east,half){
 const rows=east?21:18
 const cols=[heading]
 for(let i=0;i<text.length;i+=rows*2)cols.push(text.slice(i,i+rows*2))
 if(east)cols.reverse()
 g.save()
 g.translate(4,0)
 g.scale(248/(12*cols.length),256/(12*rows))
 g.globalCompositeOperation='multiply'
 g.fillStyle=east?'#8ff':'#f8f'
 g.font='12px STKaiti,KaiTi,"Noto Serif CJK SC",serif'
 g.textAlign='left'
 g.textBaseline='middle'
 for(let i=0;i<rows;i++){
  const row=cols.map(col=>col[i+half*rows]??String.fromCodePoint(0x3000)).join('')
  g.fillText(row,0,12*i+6)
 }
 g.restore()
}

// Four strips of incised limestone. A lotus seat, a pavilion, paired
// offering figures and a scroll of leaves, drawn for these door frames.
function lintels(g){
 g.save()
 g.fillStyle='#e3e0db'
 g.fillRect(0,0,256,256)
 const line=path=>{
  const d=new Path2D(path)
  g.save()
  g.translate(0,1.13)
  g.strokeStyle='#fff'
  g.stroke(d)
  g.restore()
  g.strokeStyle='#797975'
  g.stroke(d)
 }
 g.lineWidth=1.26
 for(let i=0;i<4;i++){
  g.save()
  g.translate(128,32+64*i)
  line('M-124 -26H124V26H-124ZM-121 -22H121V22H-121Z')
  if(i===0){
   line('M-14 1A17 17 0 1 1 14 1M-10 2A13 13 0 1 1 10 2M-5 -7Q0 -19 5 -7L4 -2L13 8H-13L-4 -2ZM-15 8H15Q10 17 0 17Q-10 17 -15 8')
  }else if(i===1){
   line('M-36 -2Q-16 -1 -10 -14H10Q16 -1 36 -2L29 4H-29ZM-21 5V13H21V5M-13 5V13M-5 5V13M5 5V13M13 5V13M-27 17H27')
  }
  for(const sign of [-1,1]){
   g.save()
   g.scale(sign,1)
   if(i===2){
    line('M50 -3A6 6 0 1 1 58 -9Q58 0 70 0Q87 -9 97 3Q75 3 66 11Q52 16 46 2L29 1L28 -2Z')
    line('M41 -5Q60 -25 80 -13T111 -10Q96 5 77 -9T41 -5M73 6Q86 1 93 11T113 6M15 -7H41L34 -3H22Z')
   }else for(let j=i===3?0:i===0?1:2;j<5;j++){
    g.save()
    g.translate(23*j,0)
    line('M0 0Q5 -9 12 0T23 0M0 0Q9 -13 16 -12Q24 -10 17 -4Q10 -4 11 -8M11 0Q12 14 22 14Q8 16 4 5Z')
    g.restore()
   }
   g.restore()
  }
  g.restore()
 }
 g.restore()
}

export function memorialPrints(g,store,first){
 const rows=14
 for(const [i,{text,heading}] of memorials.entries()){
  const columns=[heading]
  for(let k=0;k<text.length;k+=rows)columns.push(text.slice(k,k+rows))
  if(columns.length%2)columns.push('')
  const half=columns.length/2
  for(let j=0;j<2;j++){
   g.fillStyle='#372f26'
   g.fillRect(0,0,256,256)
   g.save()
   g.translate(0,5)
   g.scale(256/(18*half),246/(18*rows))
   g.font='16px STKaiti,KaiTi,"Noto Serif CJK SC",serif'
   g.textAlign='center'
   g.textBaseline='middle'
   for(let k=0;k<half;k++){
    const col=columns[j*half+k]
    for(let m=0;m<col.length;m++){
     const x=18*(half-k-.5),y=18*m+9
     g.fillStyle='#160d06'
     g.fillText(col[m],x+.91,y+.96)
     g.fillStyle='#debb7d'
     g.fillText(col[m],x,y)
    }
   }
   g.restore()
   store(first+i*2+j,17)
  }
 }
}

export function stonePrints(g,store,first){
 lintels(g)
 store(first,17)
 // Pack east and west in the red and green channels of the same two
 // layers so a readable inscription needs no additional texture binding.
 for(let half=0;half<2;half++){
  g.fillStyle='#eeeeee'
  g.fillRect(0,0,256,256)
  inscription(g,steles.east,true,half)
  inscription(g,steles.west,false,half)
  store(first+1+half,16)
 }
}
