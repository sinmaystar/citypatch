import copy from './shops.json' with {type:'json'}

const {PI,sin,cos}=Math
const signs=Object.keys(copy.shops)

// Space for ten rows of four 512 × 64 labels between interiors and posters.
export function signRow(name){
  const i=signs.indexOf(name)
  return [i%4*.25,.5+Math.floor(i/4)/32]
}

// The upper half contains two image planes per shop, a full back wall
// and a closer counter on clear film. The atlas stays local to the malls.
export function shopArt(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const t=canvas.getContext('2d')
  t.textAlign='center'
  t.textBaseline='middle'
  function box(x,y,w,h,c){
    t.fillStyle=c
    t.fillRect(x,y,w,h)
  }
  function dot(x,y,w,h,c){
    t.fillStyle=c
    t.beginPath();t.ellipse(x,y,w,h,0,0,2*PI);t.fill()
  }
  function print(word,x,y,w,h,tone,weight=700){
    t.fillStyle=tone
    t.font=weight+' '+h+'px "Noto Sans CJK SC", "Microsoft Yahei", sans-serif'
    t.save()
    t.translate(x,y)
    t.scale(w/t.measureText(word).width,1)
    t.fillText(word,0,0)
    t.restore()
  }
  function light(x,y,w,h,c){
    t.save()
    t.translate(x,y);t.scale(w,h)
    const g=t.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,c);g.addColorStop(1,'transparent')
    box(-1,-1,2,2,g)
    t.restore()
  }
  const hues=['#e3b277','#fbdaa2','#ececeb','#e8bd73','#c99261','#fedfcb','#e4e7d9','#79aec9']
  function lamp(x,y,r){
    box(x-.86,0,1.72,y,'#201d1a')
    dot(x,y,r,r*.65,'#27252a')
    dot(x,y+3,r*.88,2,'#ffeca8')
    light(x,y+6,r*2.5,12,'#fff7c3c7')
  }
  function shelves(x,y,w,n,j,kind){
    const h=j>2?20:26
    box(x,y,w,j*h,'#3d251e')
    for(let k=0;k<j;k++){
      const v=y+k*h
      box(x+2,v+1,w-4,2,'#f9e2a7')
      for(let i=0;i<n;i++){
        const u=x+(i+.5)*w/n,c=hues[(i*5+k*9+kind)%8]
        const size=5+4*(1+cos(i*5+k*8))
        box(u-3,v+h-size,6,size-2,c)
        box(u-2,v+h-size-4,4,5,c)
        box(u-3,v+h-size+3,6,3,'#fff8d6')
        box(u-2,v+h-size,1,size-3,'#ffefab')
      }
      box(x,v+h-2,w,2,'#190b0a')
    }
  }
  function lounge(front){
    if(!front){
      box(0,0,512,256,'#382724')
      for(let i=0;i<512;i+=13){
        box(i,0,9,188,'#643b26')
        box(i,0,1,188,'#9b684a')
      }
      // One landscape crosses the four framed panels behind the tables.
      box(12,54,488,94,'#231d19')
      box(16,58,480,86,'#88614a')
      dot(371,81,16,16,'#eaa84a')
      for(let i=0;i<3;i++){
        for(let u=17;u<496;u++){
          const crest=94+i*14+sin(u*.073+i*3)*4+sin(u*.017+i*5.1)*11+cos(u*.22)*1.16
          box(u,crest,1,144-crest,['#583d31','#363336','#18232a'][i])
        }
      }
      for(let i=0;i<4;i++){
        const x=14+i*121
        box(x,54,4,93,'#211c1a')
        box(x+4,55,1,91,'#c59353')
        light(x+53,57,67,81,'#ffcd69a1')
      }
      box(0,29,512,3,'#ffe8c1')
      box(0,35,512,4,'#241a19')
      for(let i=0;i<9;i++){
        box(i*57,151,55,64,'#71322b')
        box(i*57,153,54,2,'#be6047')
        box(i*57,189,55,10,'#843828')
      }
      return
    }
    for(let i=0;i<4;i++){
      const x=46+138*i
      lamp(x,59+11*cos(i*4),19)
      box(x-4,178,8,78,'#211d1a')
      box(x-43,168,86,9,'#6f4330')
      box(x-44,167,88,3,'#eab174')
      for(const s of [-1,1]){
        box(x+17*s,153,11,14,'#efe1bc')
        box(x+41*s-6,167,11,89,'#2b1b17')
        box(x+36*s-12,169,26,35,'#431f18')
        box(x+36*s-10,170,21,2,'#ce8d6b')
      }
      light(x,135,57,54,'#ffbd6857')
    }
  }
  function interior(kind,front){
    if(kind===3)return lounge(front)
    const retail=kind===2||kind===5||kind===6
    const accent=hues[kind],timber=['#935437','#c78650','#c4b8aa','#b86529','#6f311a','#c48154','#ae895b','#334f6c'][kind]
    if(!front){
      box(0,0,512,256,timber)
      for(let x=0;x<512;x+=9){
        box(x,0,1.4,256,'#160d0a63')
        box(x+1,0,.6,256,'#fff2bc59')
      }
      box(0,0,512,39,'#292326')
      for(let x=0;x<512;x+=18)box(x,0,2,37,timber)
      box(0,39,512,2,'#ffeca4')
      if(kind===7){
        for(const x of [63,207,351]){
          box(x-7,57,109,199,'#171820')
          box(x,64,95,192,'#a7a5ab')
          box(x+3,69,42,187,'#6c747d')
          box(x+48,69,44,187,'#7d868e')
          box(x+29,45,33,11,'#201817')
          box(x+36,49,19,3,'#ffec94')
          box(x+101,141,5,16,'#9ea0aa')
        }
      }else if(kind===6){
        for(let i=0;i<4;i++)shelves(102+77*i,52,74,8,7,i)
      }else if(retail){
        box(102,49,306,134,'#22252a')
        box(105,52,300,128,accent)
        for(let i=0;i<5;i++){
          const x=134+52*i
          if(kind===2){
            box(x,74,36,78,timber)
            box(x+2,76,32,74,i%2?'#333743':'#777876')
            dot(x+8,83,3,3,'#18181a')
            dot(x+8,91,3,3,'#101014')
          }else{
            box(x,75,37,78,'#350e0a')
            dot(x+18,111,12,19,'#f4b039')
            dot(x+18,111,10,17,'#350e0a')
            dot(x+18,132,4,4,'#fffcd1')
          }
        }
      }else if(kind===1){
        box(91,52,330,137,'#e8d3ac')
        for(let k=0;k<8;k++){
          const x=97+40*k
          box(x,57,37,81,k%2?'#c2ac7f':'#b2ac80')
          dot(x+18,84,17,19,'#5d5146')
          box(x+9,99,18,26,'#eee8c7')
          box(x+7,97,22,5,'#f4ecda')
          print(copy.menu[(k+2)%12],x+18,149,29,10,'#28281f')
          box(x+10,160,18,3,'#63543b')
        }
      }else{
        for(let j=0;j<3;j++){
          const u=97+j*108
          box(u,58,103,75,'#16151a')
          box(u+2,60,99,71,'#383234')
          print(copy.menu[(j*4+kind)%12],u+50,71,38,11,accent)
          for(let i=0;i<4;i++){
            print(copy.menu[(i+j*3+kind)%12],u+25,84+11*i,25,7,'#ecdabc')
            box(u+42,84+11*i,36,1,'#c8c0aa')
            box(u+84,84+11*i,7,2,'#fcdec0')
          }
        }
        shelves(95,143,322,36,2,kind)
      }
      if(kind!==7)for(const x of [6,428])shelves(x,59,78,8,6,kind)
      if(kind!==7)for(let x=0;x<512;x+=69){
        box(x,199,67,57,'#322520')
        box(x+2,201,63,54,timber)
        box(x+31,205,5,2,accent)
      }
      for(let i=0;i<5;i++)light(52+102*i,45,96,124,accent+'86')
      for(let i=0;i<8;i++)lamp(26+65*i,22+(i%3)*4,6)
      return
    }
    for(let i=0;i<3;i++)lamp(86+i*168,44+10*sin(i*18+kind),retail?8:13)
    if(kind===7){
      for(const x of [46,386]){
        box(x+11,140,62,116,'#2a2523')
        box(x,98,84,61,'#23252b')
        box(x+5,103,74,51,'#94c3eb')
        for(let i=0;i<4;i++)box(x+12,114+9*i,38+i*5,2,'#466988')
        box(x+18,179,48,6,'#05090e')
      }
      return
    }
    const start=kind%2?47:115
    box(start,173,338,83,timber)
    for(let x=start;x<start+338;x+=6)box(x,176,2,78,'#29181868')
    box(start-2,170,342,5,'#292326')
    box(start+3,177,332,2,'#fff2ca')
    box(start,245,338,11,'#2b1c1a')
    box(start+6,128,121,42,'#222327')
    for(let j=0;j<2;j++){
      box(start+8,130+j*20,117,2,'#fff4ce')
      for(let i=0;i<6;i++){
        const x=start+18+i*19,y=146+j*20,c=hues[(i+j*3+kind)%8]
        if(retail)box(x-5,y-11,10,12,c)
        else dot(x,y-3,8,5,c)
        box(x-8,y+1,16,1,'#fff7ee')
      }
    }
    box(start+6,128,121,42,'#c5ebfc20')
    for(const x of [start+162,start+253]){
      box(x,147,37,16,'#202229')
      box(x+2,149,33,12,'#44556a')
      box(x+16,163,5,7,'#121316')
    }
    for(let i=0;i<3;i++){
      box(start+206+i*10,157,9,13,accent)
      box(start+205+i*10,154,11,3,'#46342a')
    }
    for(const x of [19,486]){
      box(x-10,201,20,53,'#684736')
      for(let j=0;j<16;j++)dot(x+sin(j*3)*13,187+cos(j*5)*19,6,14,j%3?'#4d683e':'#87924c')
    }
  }
  for(let i=0;i<16;i++){
    const x=i%4*512,y=Math.floor(i/4)*256
    t.save()
    t.translate(x,y)
    t.beginPath();t.rect(1,1,510,254);t.clip()
    interior(i%8,i>=8)
    t.restore()
  }
  for(const name of signs){
    const [x,y]=signRow(name)
    if(name==='tea'){
      for(let i=0;i<2;i++)print(copy.shops.tea.slice(i*2,i*2+2),x*2048+256,y*2048+16+i*32,457,27,'#fff',500)
      continue
    }
    const thin=name==='t11'||name==='ktv'
    print(copy.shops[name],x*2048+256,y*2048+32,495,thin?55:50,'#fff',thin?400:700)
  }
  const posters=['#a9231d','#cd336c','#ce8639','#173375','#156b61','#2a2074','#a2cbaf','#ac4631']
  for(const [i,word] of copy.posters.entries()){
    t.save()
    t.translate(256*i,1664)
    t.beginPath();t.rect(1,1,254,382);t.clip()
    if(i===6){
      box(0,0,256,384,'#eeebdd')
      for(let k=0;k<4;k++)print(word[k],128,66+70*k,141,64,'#261e20',400)
      box(93,329,70,16,'#b97253')
      t.restore()
      continue
    }
    const tint=posters[i]
    box(0,0,256,384,tint)
    light(190,118,216,278,'#fff9ca84')
    t.strokeStyle='#ffffff83'
    for(let k=0;k<26;k++){
      t.beginPath()
      t.moveTo(0,267+k*3)
      t.bezierCurveTo(80,291+k*6,153,189+k*8,256,163+k*6)
      t.stroke()
    }
    if(i===0||i===1||i===7){
      dot(132,233,92,71,'#3c2429')
      dot(132,224,92,67,'#ffeac9')
      dot(132,224,83,58,'#97382c')
      for(let k=0;k<48;k++){
        const r=55-34*cos(3*k)
        dot(132+sin(2*k)*r*.82,224+cos(2*k)*r*.55,11,6,hues[(k+i)%8])
      }
    }else if(i===4){
      box(85,164,89,133,'#fff5e1')
      box(79,160,101,14,'#33353d')
      dot(129,223,22,22,tint)
      dot(129,223,18,18,'#fdf0c2')
    }else{
      t.lineWidth=3
      for(let j=0;j<10;j++){
        t.beginPath();t.ellipse(127,221,75,22,.31*j,0,2*PI);t.stroke()
      }
    }
    print(word,128,81,177,65,'#fff7db')
    box(35,132,186,3,'#fff4da')
    box(35,343,118,3,'#ffeaba')
    box(35,352,85,2,'#ffeaba')
    t.restore()
  }
  return canvas
}
