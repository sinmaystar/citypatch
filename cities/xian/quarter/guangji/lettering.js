import xuexi from '../xuexi.json' with {type:'json'}
import dapi from '../dapi/names.json' with {type:'json'}
import lane from '../xiaopi/names.json' with {type:'json'}
import text from './inscriptions.json' with {type:'json'}
import trades from './trades.json' with {type:'json'}

const signs=Object.entries(text.boards)
for(const [name,[caption,style]] of Object.entries(trades.shops))signs.push([name,[name,caption,style]])
const colours=[
  ['#153e35','#ffedbb','#ddc793'],['#792019','#ffe186','#d5a355'],
  ['#26252c','#e1d8c7','#dad4ce'],['#9d251d','#fff5cb','#fbddbc'],
  ['#eaf2ea','#a52420','#194166'],['#f1d168','#402b20','#af2811'],
  ['#e0f0ef','#126754','#313a55'],['#234588','#fffdf9','#eaebf4']
]

// Four sign strips share a layer of the market texture array.
export function guangjiPaper(first){
  const boards=new Map()
  for(const [i,[name]] of signs.entries()){
    const top=i%4*.25
    boards.set(name,{layer:first+Math.floor(i/4),uv:[.009,-top-.241,.991,-top-.009]})
  }
  const tools=first+Math.ceil(signs.length/4)
  const road=tools+1
  return {first,boards,tools,road,lane:road+1,dapi:road+2,goods:road+3,layers:road+4}
}

// Wheel, community notice case and shop tools occupy one square.
function workshop({rect,line,disc,mark,frame}){
  rect('#232224',0,0,160,160)
  disc('#3b3a3b',80,80,71)
  disc('#b6b3ad',80,80,61)
  disc('#38373b',80,80,56)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    const x=80+Math.cos(a)*57,y=80+Math.sin(a)*57
    line('#c7c6be',6,80,80,x,y)
    line('#79797c',2,83,82,x+2,y+2)
  }
  disc('#918e88',80,80,29)
  disc('#272526',80,80,23)
  disc('#a19e97',80,80,16)
  rect('#2e4958',160,0,160,160)
  frame('#d0cab9',165,5,150,150,2,2)
  mark(text.notice,'#f3f2e9',183,12,114,26,false)
  for(let i=0;i<3;i++){
    for(let j=0;j<2;j++){
      const u=174+i*45,v=45+j*51
      rect((i+j)%3?'#f6f2e6':'#e2bdaf',u,v,38,45)
      rect('#863831',u+3,v+3,32,5)
      for(let row=0;row<8;row++)rect('#706460',u+4,v+11+row*4,25+row%3*3,1)
    }
  }
  rect('#ac9170',0,160,320,160)
  for(let x=4;x<320;x+=8)for(let y=166;y<320;y+=8)disc('#392b24',x,y,1.09)
  rect('#745343',0,189,320,6)
  rect('#2d2927',0,279,320,11)
  rect('#514031',0,309,320,11)
  for(let i=0;i<13;i++){
    const x=16+i*24,t=198+(i%3)*6,h=57-i%4*5
    const grip=i%3?'#a62f24':'#2a4043'
    line('#50403288',9,x+3,t+1,x+3,t+h+5)
    if(i<5){
      line('#716961',7,x,t,x,t+h)
      line('#cac7b6',4,x-1,t,x-1,t+h)
      for(const y of [t,t+h]){
        disc('#a29e95',x,y,8-i*.47)
        disc('#514d49',x,y,4-i*.23)
      }
    }else{
      for(const s of [-1,1]){
        line('#363539',4,x+s*4,t,x,t+17,x+s*6,t+h)
        line(grip,5,x+s*2,t+23,x+s*6,t+h)
      }
      disc('#ccc4b7',x,t+17,3.8)
    }
    rect(i%2?'#444c4c':'#923428',x-9,291,18,17)
    rect('#c4ada2',x-8,294,16,7)
  }
}

// A single square contains twelve varieties of loose produce, bottles
// in a refrigerated case, four enamel labels and two strips for the shop windows.
function produce({rect,disc,line,frame,mark,rand}){
  const colours=[
    ['#531814','#9f3121','#cc6139'],['#8a5026','#c58c49','#f3d099'],
    ['#5d3929','#493a32','#796454'],['#ae6217','#ef9629','#f2ce72'],
    ['#8b261b','#d04827','#fc9a62'],['#48742a','#98b333','#d8eb7e'],
    ['#b05c19','#fa951e','#ffdb71'],['#573f52','#9b537d','#df9ede'],
    ['#661a0e','#a52a1a','#ca5626'],['#57200e','#982914','#cd5319'],
    ['#554027','#8d6229','#ceb175'],['#413d18','#8e793f','#b69f5a']
  ]
  for(const [i,[dark,mid,light]] of colours.entries()){
    const x=(i%4)*80,y=Math.floor(i/4)*60
    const r=i<4?4.731:i<8?7.715:2.237
    rect(dark,x,y,80,60)
    for(let j=0;j<4200/(r*r);j++){
      const u=x+r+rand()*(80-r*2),v=y+r+rand()*(60-r*2)
      if(i===8){
        line(mid,3.4,u,v,u+4*rand()-2,v-4*rand())
        continue
      }
      const b=i===2||i===0?r*.68:r*.921
      disc('#150a086b',u+.419,v+.911,r,b)
      disc(j%4?mid:dark,u,v,r*.898,b*.932)
      disc(light,u-r*.293,v-r*.247,r*.325,b*.231)
      if((i===1||i===5)&&j%3===1)line(dark,1.32,u,v-r*.78,u+r*.158,v,u,v+r*.644)
      if(i>=4&&i<8&&j%2===0)disc('#364f20',u,v-3.421,2.791,1.134)
    }
    frame('#513721',x+1,y+1,78,58,0,3)
  }
  rect('#394745',0,180,320,140)
  for(let k=0;k<2;k++){
    const x=k*160
    for(let i=0;i<8;i++){
      const u=x+i*20,v=183+i%3*3
      const body=k?'#e7e5df':['#973223','#873c25','#c7882b','#f0b92c'][i%4]
      const ink=k?i%3?'#298080':'#3462a3':i%3?'#c24223':'#235672'
      rect(body,u+6,v+2,8,12)
      rect(ink,u+5,v+1,10,4)
      rect(body,u+2,v+14,16,46-i%3*3)
      disc(body,u+10,v+14,8,5)
      rect(ink,u+2,v+23,16,21)
      rect('#fffee9',u+4,v+27,12,6)
      rect('#eee5d266',u+3,v+14,2,38)
    }
  }
  rect('#202627',0,244,320,76)
  for(const [i,word] of trades.labels.entries()){
    const x=i*80
    rect('#f0e8d6',x+1,246,78,29)
    mark(word,'#542514',x+7,247,67,26,false)
  }
  rect('#0c5048',0,277,320,43)
  mark(trades.halal,'#f9e6b8',12,278,92,39,false)
  rect('#a12a1b',117,277,203,43)
  mark(trades.dairy,'#fff5db',122,278,190,39,false)
}

export function lettering(kit,paper){
  const {g,rect,mark,disc,line,frame,store}=kit
  for(const [i,[,[name,caption,style]]] of signs.entries()){
    const [body,ink,trim]=colours[style]
    const y=i%4*80,w=Math.min(266,name.length*51),x=(320-w)/2
    rect(body,0,y,320,80)
    if(style<3){
      frame(trim,6,y+5,308,70,3,1.4)
      for(const u of [15,305]){
        for(const v of [y+13,y+67])disc(trim,u,v,2)
      }
    }
    if(style===4)rect('#164474',0,y+54,320,26)
    mark(name,'#130b094c',x+1,y+9,w,43,style<3)
    mark(name,ink,x,y+7,w,43,style<3)
    mark(caption,style===4?'#ffffff':trim,27,y+54,266,17,false)
    const layer=paper.first+Math.floor(i/4)
    if(i%4===3||i===signs.length-1)store(layer,16)
  }
  workshop(kit)
  store(paper.tools,14)
  rect('#174676',0,0,320,118)
  frame('#e2e7df',5,5,310,108,7,2)
  mark(text.street,'#f9f8ee',31,6,258,76,false)
  mark(text.pinyin,'#f1f6f9',34,85,252,22,false)
  rect('#302e2a',0,122,320,38)
  g.save()
  g.beginPath()
  g.rect(0,122,320,38)
  g.clip()
  for(let i=0;i<9;i++)line('#edb844',16,i*40-10,161,i*40+15,122)
  g.restore()
  rect('#e6e2d2',0,160,320,160)
  disc('#ba261a',80,240,76)
  disc('#fffaf2',80,240,61)
  mark('4.0','#242424',29,213,78,53,false)
  mark('m','#242424',109,228,22,38,false)
  for(const [i,title] of [text.service,text.caution].entries()){
    const y=160+i*80
    rect(i?'#a82618':'#213548',160,y,160,80)
    frame('#e9e3cc',166,y+6,148,68,2,2)
    mark(title,'#fff5eb',173,y+18,134,44,false)
  }
  store(paper.road,12)
  rect('#124d77',0,0,320,117)
  frame('#ecece4',4,4,312,109,6,2)
  mark(lane.street,'#fbfbf9',47,10,226,65,false)
  mark(lane.roman,'#f1f6f2',62,76,196,27,false)
  rect('#0d3829',0,117,320,83)
  frame('#ceb578',4,121,312,75,2,2)
  mark(lane.north,'#eed393',18,135,284,45,true)
  for(const [i,n] of Object.values(lane.address).entries()){
    const x=i*160
    rect('#245383',x,200,160,120)
    frame('#f8fcfc',x+4,204,152,112,4,2)
    mark(lane.street,'#fdfaf1',x+21,212,118,31,false)
    mark(String(n),'#ffffff',x+28,248,104,58,false)
  }
  store(paper.lane,13)
  rect('#15507d',0,0,320,117)
  frame('#edece4',4,4,312,109,5,2)
  mark(dapi.address,'#fbfbf9',18,14,284,59,false)
  mark(dapi.roman,'#f1f6f2',77,76,166,25,false)
  for(const [i,title] of [dapi.mosque,dapi.north].entries()){
    const y=117+i*83
    rect('#193e34',0,y,320,83)
    frame('#e7b86f',5,y+5,310,73,6,2)
    mark(title,'#f9d699',24,y+14,272,54,true)
  }
  rect('#174670',0,283,320,37)
  frame('#f4f5f1',3,285,236,33,3,1.5)
  mark(xuexi.street,'#f4f6fd',14,287,107,29,false)
  mark(xuexi.roman,'#e5eaf3',126,293,106,16,false)
  store(paper.dapi,11)
  produce(kit)
  store(paper.goods,14)
}
