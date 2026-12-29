import signs from './signs.json' with {type:'json'}

const panels=Object.values(signs.panels)
// Append the small sign strips after the existing market atlas. Four
// fronts per layer leave a two-pixel border between adjacent designs.
export function westPaper(first){
  const panel=first+5
  const counter=panel+Math.ceil(panels.length/4)
  const boards=new Map()
  for(const [i,name] of Object.keys(signs.panels).entries()){
    const v=i%4*.25
    boards.set(name,{layer:panel+Math.floor(i/4),uv:[.008,-v-.242,.992,-v-.008]})
  }
  return {tile:first,brick:first+1,stucco:first+2,unit:first+3,glazing:first+4,boards,panel,counter,layers:counter+1}
}

const tints=[
  ['#eaf5fa','#ac2723','#1c5477'],['#fce049','#762923','#235d38'],
  ['#8b2015','#fff3c2','#ffce7d'],['#164436','#ffeacb','#deb774'],
  ['#242e3c','#edf2f2','#b9d8ed'],['#9b7348','#fff7df','#eddecd']
]

function nameplates({rect,mark,disc,frame,g},start){
  for(let j=0;j<4;j++){
    const i=start+j,entry=panels[i]
    if(!entry)continue
    const [name,small,style]=entry
    const [body,ink,accent]=tints[style]
    g.save()
    g.translate(0,j*80)
    rect(body,0,0,320,80)
    frame(accent,4,4,312,72,0,1.3)
    const width=Math.min(name.length*48,236)
    const l=i<16?67:160-width/2
    if(i<16){
      if(i===2||i===7){
        for(let k=0;k<3;k++){
          const x=31+6*k,y=32+9*k
          disc(accent,x,y,11)
          disc(body,x+1,y,8)
        }
      }else{
        disc('#0004',36,44,25,19)
        disc('#eee6cd',35,40,25,19)
        disc('#ab4924',35,40,22,15)
        const food=['#762c26','#e5b541','#e4943d','#a42624','#446441']
        for(let k=0;k<35;k++){
          const r=Math.sqrt(k)*2.86,a=k*2.4
          disc(food[(i+k*k)%5],35+r*Math.cos(a),40+r*.74*Math.sin(a),3.1,2.35)
        }
      }
    }
    mark(name,ink,l,6,width,46,i%4===1||i===17)
    mark(small,accent,l+width*.014,55,width*.97,17,false)
    const tint=g.createLinearGradient(0,0,0,80)
    tint.addColorStop(0,'#0004')
    tint.addColorStop(.28,'#fff1')
    tint.addColorStop(1,'#0001')
    rect(tint,0,0,320,80)
    g.restore()
  }
}

function facade({g,rand,rect,disc,line},type){
  const brick=type==='brick',tile=type==='tile'
  rect(brick?'#a1998b':tile?'#b6b7b7':'#dad7d0')
  if(brick||tile){
    const w=brick?32:20,h=brick?10:8
    for(let j=0;j<320/h;j++)for(let i=-1;i<320/w;i++){
      const x=i*w+(brick&&j%2?w*.5:0),y=j*h
      const n=Math.floor(rand()*(brick?49:23))
      const tint=brick?[202+n,186+n,175+n]:[239+n,238+n,236+n]
      rect('rgb('+tint.join(',')+')',x+.4,y+.3,w-1,h-1)
      rect('#fff3',x+1,y+1,w-1,.8)
      rect(tile?'#30261d16':'#30261d23',x+1,y+h-2,w-2,.88)
    }
  }
  for(let i=0;i<420;i++){
    const x=320*rand(),y=320*rand(),r=1+12*rand()
    disc(i%3?'#241f1811':'#fff3e513',x,y,r,r*(.5+rand()))
  }
  for(let j=0;j<88;j++){
    const x=320*rand(),w=1+11*rand(),h=11+144*rand()
    const stain=g.createLinearGradient(0,0,0,h)
    stain.addColorStop(0,tile?'#39343323':j%2?'#382e2244':'#30292422')
    stain.addColorStop(1,'#33281b00')
    rect(stain,x,0,w,h)
  }
  if(tile)return
  for(let i=0;i<4;i++){
    let x=50+rand()*210,y=rand()*220
    for(let k=0;k<13;k++){
      const a=x+rand()*8-3,b=y+rand()*7
      line('#201b194a',.76,x,y,a,b)
      x=a;y=b
    }
  }
}

function compressor({rect,disc,line,frame}){
  rect('#d1cabc')
  frame('#9a968d',6,6,308,194,7,2)
  disc('#746f63',115,103,92)
  disc('#222526',115,103,88)
  for(let i=2;i<=14;i++){
    disc('#c3bfb7',115,103,i*6)
    disc('#303336',115,103,i*6-2)
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    line('#dedbd2',3,115,103,115+87*Math.cos(a),103+87*Math.sin(a))
  }
  disc('#a8a194',115,103,15)
  rect('#963025',228,25,62,14)
  rect('#396781',227,126,55,39)
  for(let i=0;i<5;i++)rect('#c9e4ea',231,132+i*5,34+3*i,2)
  rect('#303134',0,211,320,109)
  for(let j=0;j<17;j++)rect('#a5a59e',0,214+j*6,320,2)
}

function panes({rect,g,rand}){
  rect('#202733')
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
    const x=i*64,y=j*160
    const tint=g.createLinearGradient(x,y,x+23,y+160)
    const light=rand()>.51
    tint.addColorStop(0,light?'#aca59b':'#767e85')
    tint.addColorStop(.42,light?'#c6c4bd':'#9cabb3')
    tint.addColorStop(1,light?'#83817e':'#55595a')
    rect(tint,x+2,y+3,60,155)
    for(let d=0;d<60;d+=6)rect('#362c2324',x+2+d,y+5,2,148)
    rect('#f6f8ee69',x+4,y+7,2,146)
    rect('#e3e8e6',x,y+36,64,2)
    rect('#797f7e',x,y+38,64,3)
  }
}

// The drink and cake prices hang from the counter frame. Below the two
// marquees leave room for a sun-bleached canvas hem and a pole marker.
function headers({g,rect,disc,frame,mark,rand}){
  const {juice,yoghurt,tea,bakery,hem,pole}=signs.details
  rect('#c8eafa')
  mark(juice,'#9b1616',6,4,174,39,false)
  mark(yoghurt,'#193f74',188,11,89,32,false)
  mark('OLD YOGURT','#375780',190,3,84,9,false)
  const tones=['#941726','#dd6d12','#9b2b5c','#18537b']
  for(const [i,item] of tea.entries()){
    mark(item,tones[i],7+i*44,44,42,17,false)
  }
  for(let j=0;j<4;j++){
    const x=7+44*j
    const tone=['#851a21','#fc9b11','#d9860f','#eb831e'][j]
    rect(['#335143','#d79656','#691508','#dfcc92'][j],x,62,42,40)
    for(let k=0;k<18;k++){
      const a=x+5+rand()*32,b=68+rand()*28
      disc(k%3?tone:'#4d8142',a,b,4)
      disc('#ffeeac7d',a-1,b-1,2)
    }
    rect('#eed8b2',x+14,72,15,27)
    rect(tone,x+15,73,13,25)
    rect('#fff9',x+16,74,3,21)
    rect('#faf6e1',x+13,70,17,3)
  }
  for(let j=0;j<3;j++){
    const x=188+30*j
    disc('#f9f8ed',x+14,94,13,5)
    rect('#f7f3df',x+1,69-j*6,26,25+j*6)
    rect('#5b888f',x+1,72-j*6,26,6)
    disc('#f5f6e6',x+14,68-j*6,14,4)
    disc('#ddbc84',x+14,86-j*5,7)
  }
  for(const [j,item] of [...pole].entries())mark(item,'#8a1f20',282,6+30*j,31,31,true)
  rect('#f6d845',0,108,320,111)
  frame('#ac521d',3,111,314,104,2,1)
  rect('#225339',43,117,102,19)
  mark(bakery[0],'#fce357',52,118,84,15,true)
  mark(bakery[1],'#43271c',8,139,175,66,true)
  mark(bakery[2],'#942318',194,175,111,29,true)
  for(let i=0;i<4;i++){
    const x=207+13*i,y=146-2*i
    disc('#a54313',x,y,24,13)
    disc('#ce7221',x,y-4,24,12)
    disc('#d3841d',x,y-7,21,7)
    for(let j=0;j<12;j++)disc('#eee6b4',x+rand()*27-14,y-12+9*rand(),1.1,.56)
  }
  rect('#8c6f5e',0,221,320,40)
  mark(hem,'#f7e8c7',10,230,291,22)
  for(let i=0;i<64;i++)rect('#513a3324',rand()*320,223,rand()*8,36)
  rect('#dbd3b9',0,262,320,58)
  mark('113D','#242722',10,269,85,39,false)
  mark(tea.join(' '),'#91271c',111,268,198,42,true)
  const fall=g.createLinearGradient(0,0,320,34)
  fall.addColorStop(0,'#19354834')
  fall.addColorStop(.61,'#fff2')
  fall.addColorStop(1,'#36597412')
  rect(fall)
}

export function streetArt(kit,paper){
  const {store}=kit
  for(const type of ['tile','brick','stucco']){
    facade(kit,type)
    store(paper[type],type==='stucco'?37:24)
  }
  compressor(kit)
  store(paper.unit,23)
  panes(kit)
  store(paper.glazing,19)
  for(let i=0;i<panels.length;i+=4){
    nameplates(kit,i)
    store(paper.panel+i/4,13)
  }
  headers(kit)
  store(paper.counter,22)
}
