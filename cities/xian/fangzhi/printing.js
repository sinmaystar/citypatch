import {P,mark} from './finish.js'
import {bay,span} from './layout.js'

const studios=['weave','art','studio','books','gallery','cafe']

function display(g,x,z,width,i){
  const paint=i%3===0?P.patina:i%4===0?P.rust:P.dark
  const a=width*.5-.32
  g.wall(x-a,1.04,x+a,4.3,z+.033,P.glass,[i*8,0,i*8+8,6])
  g.wall(x-a,5.71,x+a,6.76,z+.036,P.milk,[i*9,0,i*9+9,2])
  if(g.level<1)return
  g.box(x,4.3,z+.102,width-.5,.81,.26,paint)
  g.box(x,5.1,z+.231,width-.41,.118,.58,P.steel)
  g.box(x,.94,z+.101,width-.51,.13,.28,paint)
  g.box(x,1.01,z+.122,.086,3.33,.174,paint)
  g.box(x-.62,0,z+.143,1.29,3.54,.069,paint)
  g.wall(x-1.17,.67,x-.116,3.43,z+.185,P.milk,[0,0,2,4])
  g.box(x-1.1,1.09,z+.236,.029,.73,.078,P.brass)
  mark(g,studios[i%studios.length],x,4.4,z+.239,i%studios.length>=4?1.21:2.74,.59)
}

function gallery(batch,s){
  for(const side of [0,2]){
    const g=batch.facade(s,side),z=-span
    for(let i=0;i<24;i++){
      if(i===(side===0?11:12))continue
      const x=(i-11.5)*bay
      g.wall(x-bay/2,-.19,x+bay/2,s.eave,z,i%3===2?P.white:P.brick,undefined,[.47,.47,.73,.73])
      if((i+side)%3!==1)display(g,x,z,bay,i+side)
      else{
        g.box(x,1.034,z+.092,4.03,3.69,.187,P.iron)
        g.wall(x-1.884,1.151,x+1.884,4.599,z+.191,i%2===0?P.textile:P.paperArt)
        g.box(x,4.893,z+.349,2.448,.092,.175,P.iron)
        g.box(x,4.871,z+.391,2.273,.026,.088,P.strip)
      }
      g.box(x-bay/2+.12,0,z+.119,.37,s.eave,.32,P.cement)
    }
  }
  for(const side of [1,3]){
    const g=batch.facade(s,side),z=side===1?0:-bay
    for(let i=0;i<8;i++){
      if(i===3||i===4)continue
      const a=(i-4)*span
      g.wall(a,-.2,a+span,s.eave,z,P.grey)
      if(g.level>0){
        display(g,a+span*.25,z,span/2,i)
        display(g,a+span*.75,z,span/2,i+2)
      }
    }
  }
}

function truss(g,x,z,eave,ridge){
  const y=eave-.48
  const low=z+span
  g.rod([x,y,z],[x,y,low],.152,P.iron,4,.152,false)
  g.rod([x,ridge-.15,z],[x,eave-.12,low],.173,P.iron,4,.173,false)
  g.box(x,y,z,.26,ridge-y,.23,P.steel)
  if(g.level<1)return
  for(let i=0;i<6;i++){
    const v=z+i*span/6
    const high=ridge-.15-(ridge-eave)*i/6
    g.rod([x,y,v],[x,high,v],.071,P.iron,4,.071,false)
    g.rod([x,high,v],[x,y,v+span/6],.061,P.steel,4,.061,false)
    g.box(x,y-.092,v,.19,.37,.31,P.oxide)
  }
}

function pendant(g,x,z,h){
  g.box(x,h,z,.093,6.91-h,.093,P.iron)
  g.rod([x,h-.123,z],[x,h+.308,z],.419,P.patina,12,.121)
  g.rod([x,h-.159,z],[x,h-.113,z],.395,P.strip,12)
  g.rod([x,h+.133,z],[x,h+.431,z],.134,P.dark,8)
}

function lantern(g,x,z,j){
  const y=4.24+.47*Math.sin(j*3.71)
  g.box(x,y,z,.017,6.93-y,.017,P.iron)
  if(j%2===0){
    g.rod([x,y-.286,z],[x,y+.023,z],.141,P.lamp,8,.211)
    g.rod([x,y-.462,z],[x,y-.285,z],.072,P.fire,8,.141)
    for(let i=0;i<9;i++){
      const a=2*Math.PI*i/9,c=Math.cos(a),s=Math.sin(a)
      const point=(r,h,w)=>[x+r*c-w*s,y+h,z+r*s+w*c]
      const left=point(.326,-.082,-.127),right=point(.326,-.082,.127),tip=point(.291,.184,0)
      const paper=i%2?P.fire:P.lamp
      g.quad(paper,point(.082,-.291,-.074),point(.082,-.291,.074),right,left)
      g.quad(paper,left,right,tip,tip)
    }
    return
  }
  g.rod([x-.38,y,z],[x-.09,y,z],.094,P.fire,8,.262)
  g.rod([x-.09,y,z],[x+.45,y+.047,z],.262,P.lamp,8,.061)
  for(const dir of [-1,1]){
    const end=[x+.8,y+.291*dir,z]
    g.quad(P.fire,[x+.392,y+.047,z],[x+.461,y+.09*dir,z],end,[x+.654,y+.04,z])
    g.rod([x-.23,y+.067,z+.17*dir],[x-.23,y+.067,z+.224*dir],.042,P.ink,6)
    g.rod([x-.12,y-.021,z+.16*dir],[x+.15,y-.19,z+.287*dir],.122,P.fire,4,.014)
  }
}

export function printing(batch,s){
  const g=batch.facade(s),{w,d,eave,ridge}=s
  const a=w/2,b=d/2
  g.floor(-a,-span,a,span,.013,P.inside)
  g.floor(-bay,-b,0,-span,.013,P.inside)
  g.floor(-bay,span,0,b,.013,P.inside)
  gallery(batch,s)
  for(let j=0;j<8;j++){
    const z=(j-4)*span
    const cross=j===3||j===4
    const left=cross?-a:-bay,right=cross?a:0
    g.quad(P.plaster,[left,eave-.092,z+span],[right,eave-.092,z+span],
      [right,ridge-.09,z],[left,ridge-.09,z],undefined,[.51,.51,.83,.83])
    for(let k=1;k<4;k++)g.box((left+right)/2,ridge-(ridge-eave)*k/4-.211,z+k*span/4,right-left,.139,.15,P.steel)
    for(let i=cross?-12:-1;i<=(cross?12:0);i++)truss(g,i*bay,z,eave,ridge)
    if(!cross&&g.level>0)pendant(g,-bay/2,z+span/2,5.37)
  }
  for(let i=-11;i<12;i++){
    const x=i*bay
    g.box(x,0,0,.451,7.17,.451,P.plaster)
    g.box(x,0,0,.62,.43,.62,P.base)
    g.box(x,.43,0,.466,1.51,.466,P.patina)
    g.box(x,6.39,0,.55,.48,.94,P.cement)
    if(g.level<1)continue
    for(const dir of [-1,1])pendant(g,x+bay/2,dir*span/2,5.38)
    g.box(x,1.85,0,.498,.065,.498,P.ochre)
    if(g.level>=2){
      lantern(g,x,span/2,i)
      lantern(g,x,-span/2,i+1)
    }
  }
  for(const z of [-span,0,span]){
    g.box(0,eave-.51,z,w,.51,.29,P.steel)
    if(g.level<1)continue
    for(let i=0;i<3;i++){
      const v=z+(z>0?-1:1)*(.74+i*.41)
      g.rod([-a,6.31,v],[a,6.31,v],.165-i*.034,i===0?P.oxide:P.steel,8)
    }
  }
}
