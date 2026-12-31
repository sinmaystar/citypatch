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

// The light boxes have separate frames for the three names and picture.
// On the cabinet and its returns these same four prints make a single card.
export function product(kit,[dish,side,small,kind]){
  const {rect,mark}=kit
  const red='#bb1d24'
  rect('#f8fcff',102,72,218,84)
  mark(dish,red,109,75,130,35,false)
  rect(kind==='juice'?'#146144':'#f2faff',104,114,140,40)
  const ink=kind==='juice'?'#fffcdd':red
  mark(side,ink,109,119,62,29,false)
  mark(small,ink,179,119,62,29,false)
  if(kind==='juice')juice(kit)
  else skewers(kit)
}
