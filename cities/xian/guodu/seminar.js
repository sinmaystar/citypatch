import {clock} from './clock.js'
import {P,letters} from './material.js'
import {desk} from './furniture.js'
import {offset} from './campus.js'

const {PI,cos,sin}=Math
const sides=[-1,1]

function marbleColumn(g,x,z,h,broad){
  if(broad){
    const n=g.level>0?23:9
    g.rod([x,0,z],[x,h,z],.693,P.polished,n,.693,false)
    for(const y of [.142,1.822,3.541]){
      g.rod([x,y,z],[x,y+.013,z],.701,P.tile,n,.701,false)
    }
    return
  }
  const n=g.level>0?17:7
  const ring=(a,b,r,t=r)=>g.rod([x,a,z],[x,b,z],r,P.porphyry,n,t,false)
  ring(0,h,.304)
  if(g.level<1)return
  ring(0,.089,.403)
  ring(.089,.154,.403,.349)
  ring(.154,.201,.349,.391)
  ring(.201,.252,.391,.347)
  ring(.252,.324,.347,.304)
}

function flyer(g,x,y,z,n){
  g.box(x,y,z,.496,.793,.033,P.porcelain)
  const colour=[P.indigo,P.jade,P.vermilion][n%3]
  g.wall(x-.237,y+.639,x+.237,y+.777,z+.025,colour)
  g.wall(x-.196,y+.39,x+.021,y+.604,z+.025,colour)
  for(let i=0;i<7;i++){
    const l=i>3?.049:-.199
    g.wall(x+l,y+.084+.074*i,x+.186+.017*sin(i*3.13),y+.099+.074*i,z+.026,P.frame)
  }
}

function porch(g,s){
  const {high,landing}=s,atrium=s.wing==='D',lab=s.wing==='B'
  const h=high?3.874:4.504
  for(const sign of sides){
    marbleColumn(g,sign*(high?2.966:2.91),landing-.463,h+.066,atrium)
    g.box(sign*3.124,h-.284,landing/2,.38,.367,landing,P.ivory)
  }
  if(!atrium)g.box(0,h-.162,landing/2,6.48,.182,landing,P.ivory)
  if(lab)g.box(0,3.937,0,14.31,.766,.231,P.chalkBrick)
  if(g.level<1)return
  if(!atrium)for(const x of [.32,.68]){
    g.box(x,h-.54,landing/2,.283,.164,landing,P.steel)
    for(let i=0;i<3;i++)g.box(x+.17,h-.558,landing*(.1+.4*i),.024,.447,.028,P.iron)
  }
  for(const side of sides){
    g.rod([side*1.252,h-.221,1.056],[side*1.252,h-.139,1.056],.173,P.light,9)
  }
  if(lab){
    for(let i=0;i<4;i++)flyer(g,-4.81+i*.527,1.178,.095,i)
  }else flyer(g,atrium?3.33:high?-3.33:-2.768,1.178,atrium?.181:.15,0)
  g.box(0,3.471,.206,.277,.098,.336,P.ivory)
  g.rod([0,3.477,.26],[0,3.229,.461],.097,P.iron,8)
  if(high){
    const y=atrium?-.667:-.448,z=landing+(atrium?1.339:.924)
    g.wall(-.231,y,.231,y+.121,z,P.paper)
    letters(g,'watchStep',0,y+.014,z+.009,.381,.091,P.indigo)
  }
}

export function facultyDoor(g,s){
  const {open,high}=s,r=high?2.936:1.841
  if(!open){
    g.wall(-r,0,r,3.291,.122,P.clear,[0,0,4,2])
    g.wall(-r,2.431,r,3.318,.169,P.daylight,[0,0,4,1])
    g.wall(-1.12,0,1.12,2.413,.133,P.entryGlass,[0,0,2,1])
  }
  for(const side of sides){
    const v=side*(1.176+r)/2
    g.box(side*1.185,0,.122,.076,3.354,.194,P.oxide)
    g.box(side*r,0,.131,.085,3.354,.172,P.oxide)
    if(s.wing==='B')g.box(side*3.328,0,.091,.081,3.321,.188,P.oxide)
    g.box(v,.994,.197,r-1.138,.086,.026,P.amber)
    g.box(v,1.08,.197,r-1.138,.039,.027,P.vermilion)
    if(open){
      g.box(side*1.18,1.02,-.566,.227,.114,1.082,P.amber)
      g.box(side*1.184,.743,-1.104,.164,.571,.068,P.oxide)
    }else{
      g.box(side*.573,1.02,.166,1.148,.091,.026,P.amber)
      g.box(side*.061,.774,.24,.048,.583,.116,P.oxide)
    }
  }
  g.box(0,2.402,.124,r*2,.087,.168,P.oxide)
  g.box(0,3.309,.131,r*2+.078,.094,.184,P.oxide)
  letters(g,'hall'+s.wing,0,2.579,.212,.875,.631,s.wing==='D'?P.indigo:P.ink)
  porch(g,s)
}

function headphones(g,x,z){
  const ear=a=>[x+.132*cos(a),.862+.13*sin(a),z]
  for(let i=0;i<7;i++)g.rod(ear(i*PI/7),ear((i+1)*PI/7),.014,P.iron,4,.014,false)
  for(const side of sides){
    const u=x+.137*side
    g.rod([u,.858,z],[u+.047*side,.858,z],.083,P.black,8)
  }
  g.box(x,.764,z,.208,.032,.144,P.steel)
  g.box(x,.785,z,.027,.207,.049,P.iron)
  g.box(x,.913,z,.085,.022,.049,P.steel)
}

function listening(g,table){
  desk(g,table,false)
  if(g.level<1)return
  for(let j=0;j<3;j++){
    const x=table.x+j-1,z=table.z-.25
    g.box(x,.76,z,.717,.04,.161,P.oxide)
    g.box(x,.781,z-.038,.084,.207,.052,P.steel)
    g.box(x,.866,z,.563,.375,.042,P.black)
    g.wall(x-.254,.893,x+.254,1.211,z+.026,P.screen)
    if(g.level<2)continue
    if(j===1)headphones(g,x-.369,z+.227)
    g.wall(x-.243,1.14,x+.243,1.192,z+.038,P.frame)
    for(let i=0;i<18;i++){
      const a=x-.218+i*.025,d=.043+.037*sin(i*7.126)*cos(x+z+i*.191)
      g.wall(a,1.035-d,a+.011,1.035+d,z+.033,P.indigo)
    }
  }
}

function board(g){
  clock(g,1.721,3.446,-25.296,.321)
  g.box(1.72,.864,-25.363,8.802,2.211,.19,P.frame)
  g.wall(-2.589,.901,6.017,2.993,-25.241,P.jade)
  g.box(1.72,.841,-25.174,8.8,.074,.203,P.steel)
  letters(g,'phonetics',1.713,2.401,-25.214,1.731,.377,P.paper)
  for(const side of sides){
    const x=1.73+side*1.913
    letters(g,side<0?'front':'back',x,1.86,-25.211,2.33,.366,P.paper)
    letters(g,side<0?'frontVowels':'backVowels',x,1.227,-25.211,2.629,.477,P.paper)
  }
  g.box(2.233,1.056,-23.221,.532,.218,.425,P.iron)
  g.rod([1.556,1.056,-23.056],[1.531,1.39,-23.22],.017,P.ink,6)
  g.rod([1.531,1.39,-23.22],[1.578,1.457,-23.32],.038,P.frame,7)
  g.box(1.673,3.47,-16.194,.054,.479,.036,P.steel)
  g.box(1.673,3.384,-16.194,.482,.152,.353,P.ivory)
  g.rod([1.588,3.467,-16.362],[1.588,3.467,-16.418],.052,P.frame,8)
}

export function languageLab(g,s){
  for(const t of s.tables)listening(g,t)
  board(g)
  g.box(2.054,2.554,-8.634,2.108,.619,.181,P.indigo)
  letters(g,'langLab',2.054,2.666,-8.532,1.776,.381,P.light)
  g.box(-4.87,.31,-2.706,1.937,.389,.081,P.indigo)
  letters(g,'information',-4.87,.378,-2.639,1.31,.263,P.light)
  for(const side of sides){
    g.box(2.056+side*1.063,0,-8.809,.108,2.545,.331,P.walnut)
  }
  if(g.level<1)return
  for(let i=0;i<6;i++)flyer(g,-3.232+i*.548,1.214,-8.684,i)
  for(const x of [-5.023,-1.564,1.906,5.37])for(let i=0;i<7;i++){
    const z=-2.412-i*3.568
    g.box(x,3.836,z,.504,.113,1.278,P.steel)
    g.box(x,3.814,z,.438,.024,1.198,P.light)
  }
  const aisle=g.batch.facade({...offset(s,-3.61,-15.091,PI*.5),y:s.y})
  for(let i=-2;i<=2;i++){
    const x=i*2.37
    aisle.box(x,1.191,.174,2.142,1.608,.163,P.oxide)
    aisle.wall(x-.986,1.268,x+.986,2.716,.269,P.upperBand,[0,0,3,2])
  }
  for(const side of sides){
    const glass=g.batch.facade(s,side)
    for(let i=0;i<6;i++){
      const x=side*(-2.41-i*3.849)
      glass.box(x,.674,-6.911,3.261,2.582,.182,P.oxide)
      glass.wall(x-1.561,.736,x+1.561,3.181,-6.806,P.daylight,[0,0,4,2])
      glass.box(x,.641,-6.758,3.326,.088,.31,P.cream)
    }
  }
}
