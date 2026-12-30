import {workshop,cast,horse,scholar,pavilion,pine,skiff} from '../heritage/reliefs.js'

function camel({g,cut,stone},x,y,s){
  cast(g,x,y,s)
  cut(89,'M-28 3L-30 13L-25 20L-28 32L-23 32L-19 17L-21 6L12 6L16 17L28 28L33 28L21 14L21 -2Z')
  cut(157,'M-37 12Q-41 -9 -31 -14Q-28 -35 -20 -24Q-14 -14 -10 -18Q-2 -38 7 -20Q21 -8 27 -18L33 -32L32 -37L38 -34L46 -35L54 -30L52 -26L41 -26Q37 -10 34 -5Q31 7 18 6L12 30L17 34L7 34L10 15L7 8Q-9 4 -17 8L-29 19L-35 32L-31 34L-41 34L-34 17L-30 7L-31 -11Z')
  stone(187,-22,-2,9,13,.05)
  stone(194,14,-2,8,10,.18)
  cut(206,'M29 -18Q25 1 16 2L23 -5ZM-26 0L-24 7L-31 17L-36 27M36 -29L41 -33L50 -29',2.1)
  cut(82,'M-23 -15L7 -13L9 9L-22 11ZM47 -34L47 -27Q50 -11 81 4',1.6)
  cut(101,'M-24 -14L6 -13L9 9L-23 11Z')
  cut(166,'M-23 -12L7 -11M-22 -8L7 -8M-22 -4L7 -5M-22 4H8M-22 8L7 7',2.3)
  cut(208,'M-17 -15L-16 9M0 -15L1 9',2)
  stone(42,42,-30.7,1.2)
  g.restore()
}

function canopy({g,cut,stone},x,y,s){
  cast(g,x,y,s)
  cut(112,'M-38 2V-41L-28 -47L32 -47L42 -41V2Z')
  cut(60,'M-34 -1V-35L38 -35V-1Z')
  cut(156,'M-39 3V-42H42V3M-43 -2H44',4)
  for(let i=0;i<10;i++){
    const a=-48+i*10
    cut(98+i%2*48,'M'+a+' -39l9 -15h8l-7 17q-5 6 -10 -2Z')
    cut(184,'M'+a+' -39l9 -15',1.34)
  }
  cut(188,'M-41 -53L58 -53M-43 -12H43',2.75)
  cut(143,'M-37 -11H39V-1H-37Z')
  for(let i=0;i<5;i++){
    const a=i*13-27
    stone(181,a,-19,4.6,6.5)
    stone(219,a,-24,2.5,2.7)
    stone(144,a,-24,2.1,.81)
    stone(214,a-2,-17,1.16,1.71)
  }
  g.restore()
}

function pagoda({g,cut},x,y,s){
  cast(g,x,y,s)
  cut(145,'M-24 0H24L16 -66L0 -81L-16 -66Z')
  for(let j=0;j<5;j++){
    const v=-j*13-10,w=28-j*2
    cut(99,'M'+(-w)+' '+(v-6)+'q'+w+' 5 '+w*2+' 0l-4 6h-'+(2*w-8)+'Z')
    cut(185,'M'+(-w)+' '+(v-6)+'q'+w+' 5 '+w*2+' 0',2.63)
    cut(51,'M-3 '+(v+9)+'v-6q3 -4 6 0v6Z')
  }
  cut(191,'M-27 1H27M0 -78V-91',3.27)
  g.restore()
}

function courier({g,cut,stone},x,y,s,gesture){
  cast(g,x,y,s)
  cut(97,'M-4 -21L9 -22L7 -5L16 1Q12 4 3 3L-1 -5L-6 1L-16 2L-11 -7Z')
  cut(165,'M-3 -41Q-10 -38 -9 -28L-6 -22L-16 -5Q-3 0 14 -7L7 -21L8 -33L4 -41Z')
  cut(225,'M-3 -39Q-8 -34 -5 -24L-9 -12M0 -23L-2 -9M6 -21L9 -9M1 -39L6 -29',2.24)
  cut(111,'M-7 -24Q-1 -22 7 -23M-2 -18L-6 -6M-6 -34L3 -34',1.48)
  stone(144,1,-24,2)
  cut(206,'M-3 -43L-2 -40L3 -36L4 -40L6 -41L6 -44L8 -45L5 -48L4 -51L-4 -51Z')
  cut(102,'M-4 -45L-6 -51L-3 -54L4 -53L6 -49L0 -48L-1 -46Z')
  cut(187,'M-7 -51L4 -53L5 -51L-1 -50Z')
  stone(64,4,-46.5,.78,.69)
  cast(g,-2,-34,.94,gesture)
  cut(181,'M-3 -4Q-8 1 -1 12L13 7L12 -1L2 3L3 -4Z')
  cut(217,'M-3 -3Q-5 2 1 6L10 0M1 10L12 5M13 2L19 0',1.94)
  g.restore()
  g.restore()
}

function panel(p,n){
  const {g,cut,stone}=p
  g.fillStyle='#3d3d3d'
  g.fillRect(0,0,256,128)
  g.beginPath()
  g.rect(0,0,256,128)
  g.clip()
  for(let r=0;r<3;r++){
    let d='M-5 118'
    for(let j=0;j<19;j++){
      const i=17*n+j
      const y=38+13*r+13*Math.sin(i*1.38+r)+11*Math.cos(i*.424)
      d+='L'+(15*j)+' '+y+'l6 5'
    }
    cut(64+r*15,d+'L261 118Z')
  }
  for(let j=0;j<7;j++){
    const y=84+5.17*j
    cut(113-j%3*11,'M0 '+y+'q45 8 87 0t92 0t82 0',2.1)
  }
  const roof=(x,y,s)=>pavilion(p,x,y,s)
  const tree=(x,y,s)=>pine(p,x,y,s,n)
  const person=(x,y,s,arm=0)=>n%3?courier(p,x,y,s,arm):scholar(p,x,y,s,arm)
  if(n===8){
    roof(37,73,1.03);roof(220,73,1.03)
    pagoda(p,128,96,.937)
    for(const dir of [-1,1]){
      person(128+dir*88,106,-1.17*dir,-.712)
      person(128+dir*53,117,-1.53*dir,.329)
    }
  }else if(n===2||n===5||n===9||n===14){
    const a=n%2?-1:1
    tree(a>0?29:219,82,1.15)
    roof(98,72,1.27)
    canopy(p,a>0?169:66,108,1.44)
    person(a>0?72:159,115,1.59*a,.13)
    person(a>0?232:31,104,-1.12*a,-1.22)
    person(a>0?112:191,112,1.216*a,-.767)
  }else if(n===10||n===12||n===13||n===15){
    const s=n%2?-1:1,x=s>0?63:190
    roof(97-n%2*51,62,1.08)
    tree(x,72,1.1)
    camel(p,x,73,1.19*s)
    person(x+91*s,112,1.29*s,-.723)
    if(n===10||n===15)person(x+137*s,108,-1.522*s,.398)
    else camel(p,x+156*s,72,.983*s)
  }else if(n===1||n===6||n===11){
    const s=n===1?-1:1
    pagoda(p,n===11?92:141,68,.615)
    canopy(p,n===11?183:65,91,1.014)
    for(let j=0;j<5;j++){
      const a=(j+n)%4
      const x=31+46*j+7*Math.cos(n*j)
      if(j===1&&n===1)continue
      const y=114-4*a,h=1.23+.12*a
      courier(p,x,y,(j<3?s:-s)*h,-1.37+.32*a)
      if(!(j%2)){
        const c=x-12*s
        cut(135,'M'+c+' '+y+'l-1 -91',1.97)
        cut(194,'M'+(c-3)+' '+(y-89)+'q-11 -9 -24 -1l1 11q12 -7 23 -1Z')
      }
    }
  }else if(n===3||n===7){
    roof(48,72,1.19);tree(98,78,1.013)
    person(53,108,1.52,.477);person(107,115,-1.32,-1.04)
    person(174,76,1.07,.17);skiff(p,187,96,1.28)
  }else{
    const s=n%2?-1:1,x=s===1?78:173
    tree(x,74,1.27)
    roof(x+101*s,71,1.25)
    horse(p,x-31*s,66,s*1.42)
    person(x+88*s,111,-1.29*s,-.47)
    person(x+134*s,106,-1.07*s,-1.12)
    if(n===4||n===16)person(x-4*s,72,1.158*s,.45)
  }
  for(let j=0;j<24;j++){
    const x=(j*26.1+n*Math.sin(j*85))%262
    stone(125+j%4*11,x,119+3*Math.cos(j*6.7),4+j%4,1.71,j*.47)
  }
}

// Render two scenes in each layer. The normal relief and fixed grazing
// shade share a single depth drawing, independent of viewing distance.
export function marketPrints(g,store,first){
  const p=workshop(g)
  g.save()
  g.lineJoin=g.lineCap='round'
  for(let i=0;i<10;i++){
    for(let j=0;j<2;j++){
      cast(g,0,j*128,1)
      panel(p,i*2+j)
      g.restore()
    }
    const img=g.getImageData(0,0,256,256),b=img.data
    const depth=new Float32Array(65536)
    for(let j=0;j<depth.length;j++)depth[j]=b[4*j]/255
    for(let j=0;j<depth.length;j++){
      const h=depth[j]
      const step=.88*((depth[j-256]??h)-(depth[j+256]??h))+.48*((depth[j-1]??h)-(depth[j+1]??h))
      const v=125+118*h-209*step
      b[4*j]=v;b[4*j+1]=v;b[4*j+2]=v
      b[4*j+3]=111+144*h
    }
    g.putImageData(img,0,0)
    store(first+i,28)
  }
  g.restore()
}
