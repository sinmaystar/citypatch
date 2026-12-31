import {random} from '../../../src/engine/sampling.js'

function juice({line,disc,rect}){
  disc('#efbf79',283,136,30,9)
  rect('#f6ad21',282,95,25,39)
  disc('#f4c849',294,95,12,5)
  disc('#ff840e',294,95,10,3)
  rect('#fff7',288,97,3,37)
  line('#268537',2,297,106,297,84,306,79)
  disc('#a22117',272,111,18,19)
  disc('#e93717',272,109,17)
  disc('#ffc27b',265,102,4,2)
  line('#8b4c1a',4,266,88,272,94,277,88)
  disc('#b0111b',279,128,23,18)
  disc('#f5d595',279,126,22,16)
  for(let i=1;i<4;i++)for(let k=0;k<i*6;k++){
    const a=k*Math.PI/(3*i)
    disc(k%3?'#c92428':'#ec3826',279+i*6*Math.cos(a),126+i*3.8*Math.sin(a),2.7,2.1)
  }
}

function skewers({disc,line}){
  const rand=random(671)
  disc('#eee6d7',281,112,32,28)
  for(let i=0;i<51;i++){
    const a=rand()*Math.PI*2
    disc(i%2?'#70a028':'#497932',281+24*Math.cos(a),112+20*Math.sin(a),4,3)
  }
  for(let i=-2;i<=2;i++){
    const x=281+6*i
    line('#996225',2.6,x-13,86,x+13,144)
    for(let j=-2;j<=1;j++){
      const u=x+3*j,v=111+7*j
      disc((i+j)%4?'#912910':'#cc7430',u,v,4,5)
      for(let k=0;k<10;k++)disc(k%3?'#db8546':'#f2d475',u+rand()*6-3,v+rand()*7-4,.67)
    }
  }
}

function sweets({disc,rect},pear){
  const rand=random(105)
  disc('#395972',281,119,33,24)
  disc('#eff1f3',281,115,33,23)
  if(pear){
    disc('#dc9723',281,115,28,17)
    for(let i=0;i<18;i++){
      const a=i*.36
      disc(i%5?'#fff3ba':'#901f1c',281+18*Math.cos(a),114+11*Math.sin(a),6,4)
    }
    disc('#ffeb83',281,115,9,6)
  }else{
    rect('#b97022',279,126,3,21)
    disc('#f3e1a2',281,111,27)
    disc('#a93719',281,111,22)
    for(let i=0;i<214;i++){
      const a=rand()*6.283,r=rand()*21
      disc(i%3?'#eec677':'#fff3bd',281+r*Math.cos(a),111+r*Math.sin(a),1.3,.84)
    }
  }
}

function bowl({disc,line},noodles){
  disc('#365775',281,118,34,24)
  disc('#edf4f3',281,114,34,23)
  disc('#672516',281,114,29,18)
  const rand=random(366)
  for(let i=0;i<56;i++){
    const a=rand()*6.283,r=rand()*.96
    const u=281+24*r*Math.cos(a),v=114+14*r*Math.sin(a)
    disc(i%3?'#cb5928':'#e7b16c',u,v,4,2)
    if(noodles)line('#f4d590',1.5,u-5,v-1,u-1,v-3,u+3,v+2)
  }
  for(let i=0;i<39;i++){
    const u=266+rand()*24,v=103+rand()*16
    disc(i%2?'#508137':'#82a23c',u,v,1.91,1.34)
  }
  for(const y of [0,4])line('#7e4e21',2,291,115+y,311,81+y)
}

function steamer({disc,line}){
  disc('#873f11',281,120,33,26)
  disc('#d9a45f',281,116,33,23)
  disc('#754326',281,113,29,19)
  for(let j=0;j<7;j++){
    const a=j*1.047
    const u=j<6?281+19*Math.cos(a):281,v=j<6?111+12*Math.sin(a):111
    disc('#ceb698',u,v,9,7)
    disc('#fff3de',u,v-2,9,6)
    for(let i=-1;i<=1;i++)line('#d7b482',1,u,v-5,u+4*i,v-1)
  }
}

function pastries({disc,rect}){
  disc('#8b8c89',282,131,32,13)
  disc('#faf2dd',282,128,32,12)
  for(let i=0;i<6;i++){
    const x=265+16*(i%3),y=123-6*i
    disc('#8e3a18',x,y+4,14,9)
    disc('#b76221',x,y+2,14,9)
    disc('#e4a047',x,y,14,8)
    for(let j=0;j<22;j++){
      const a=j*4.03
      rect('#fff2c7',x+.48*j*Math.cos(a),y+.26*j*Math.sin(a),1.4,1.2)
    }
  }
}

// The light boxes have separate frames for the three names and picture.
// On the cabinet and its returns these same four prints make a single card.
export function product(kit,[dish,side,small,kind],k){
  const {rect,mark}=kit
  const red='#bb1d24',jade='#146144',blue='#28547d'
  const accent=k===10?null:kind==='juice'?jade:k%4===2?blue:k%4===1?red:null
  rect(k%3?'#f8fcff':'#fff4da',102,72,218,84)
  mark(dish,k===10||k%5?red:jade,109,75,130,35,false)
  if(accent)rect(accent,104,114,140,40)
  const ink=accent?'#fffcdd':red
  mark(side,ink,109,119,62,29,false)
  mark(small,ink,179,119,62,29,false)
  if(k===10||k===16)sweets(kit,k===16)
  else if(kind==='juice')juice(kit)
  else if(kind==='grill')skewers(kit)
  else if(kind==='steam')steamer(kit)
  else if(kind==='cake')pastries(kit)
  else bowl(kit,kind==='noodle')
}
