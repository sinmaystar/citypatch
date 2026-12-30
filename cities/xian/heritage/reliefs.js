// Depth plates for the sunk panels on the Bell Tower door leaves.
// Six recorded subjects. The remaining landscapes are interpretations.
export const cast=(g,x,y,r,a=0)=>{
  g.save()
  g.translate(x,y)
  if(a)g.rotate(a)
  g.scale(r,Math.abs(r))
}

export function workshop(g){
  const paths=new Map()
  const grey=n=>'rgb('+n+','+n+','+n+')'
  function cut(height,path,width=0){
    let d=paths.get(path)
    if(!d)paths.set(path,d=new Path2D(path))
    if(width){
      g.lineWidth=width
      g.strokeStyle=grey(height)
      g.stroke(d)
    }else{
      g.fillStyle=grey(height)
      g.fill(d)
    }
  }
  function stone(h,x,y,w,d=w,angle=0){
    g.fillStyle=grey(h)
    g.beginPath()
    g.ellipse(x,y,w,d,angle,0,2*Math.PI)
    g.fill()
  }
  return {g,cut,stone}
}

export function horse({g,cut,stone},x,y,s){
  cast(g,x,y,s)
  cut(114,'M10 8L3 -5L13 -2L24 -7L39 -5Q49 -20 58 -18L61 -23L63 -16L71 -9L68 -5L58 -8Q57 4 45 11L50 22L63 27L61 30L46 25L36 12L22 14L15 24L5 31L1 31L11 21L12 14Z')
  cut(181,'M8 4C15 -8 29 0 38 -4L55 -16L48 3L38 15Q28 9 21 15L14 13L17 22L9 33L5 33L13 21Z')
  stone(199,16,6,8,8)
  stone(203,40,5,6,9,.4)
  cut(208,'M34 9L44 14L54 8L55 3L58 4L56 11L46 18L37 17Z')
  cut(115,'M13 5Q-1 -4 -6 8Q-10 20 -20 21Q-7 24 -3 16Q3 6 13 10Z')
  cut(152,'M40 -5C42 -12 47 -16 56 -19Q49 -13 51 -10Z')
  cut(74,'M16 2L24 6L33 6L52 -11M62 -10L63 -6M11 4Q-1 3 -8 17',1.4)
  cut(126,'M18 -5L20 8L33 11L36 -4Z')
  cut(210,'M20 -4L22 6L33 8L35 -4',1.5)
  stone(17,60,-14,1.1)
  g.restore()
}

export function scholar({g,cut,stone},x,y,s,gesture=0,tilt=0){
  cast(g,x,y,s,tilt)
  cut(112,'M-7 -9L-7 1L-12 2L-12 4L-2 4L0 -4L7 -1L9 3L18 3L15 0L11 -3L8 -14Z')
  cut(155,'M-3 -36L5 -36L12 -24L11 -16Q10 -8 16 -4Q5 0 -4 -4L-17 -4L-10 -14L-8 -24Z')
  cut(197,'M-4 -33Q-13 -28 -15 -13L-9 -10L-5 -15L-1 -21L2 -19L9 -5L4 -27Z')
  cut(88,'M-5 -34L5 -26L9 -31M-9 -22L-6 -20L-2 -21L10 -23M-6 -17L-11 -6M1 -15L0 -7M4 -16L9 -7',1.35)
  cut(203,'M-5 -39L-2 -32L2 -29L6 -35L10 -36L8 -40L6 -45L-3 -44Z')
  stone(101,0,-44,7.5,4.35)
  stone(103,-2,-49,3.5,3)
  cut(203,'M-7 -43L8 -44',1.45)
  stone(43,5,-40,.88)
  cast(g,3,-27,1,gesture)
  cut(179,'M-5 0L5 -4L15 -3L15 3L10 10L-2 5Z')
  cut(227,'M3 3L14 1L15 -1M14 -1L21 -3',2.3)
  cut(86,'M11 -2L11 2L7 6',1.21)
  g.restore()
  g.restore()
}

export function pavilion({g,cut},x,y,s){
  cast(g,x,y,s)
  cut(93,'M-18 0L-18 -22L18 -22L18 0M-26 1L25 1L25 4L-26 4Z')
  cut(41,'M-12 -3V-19H11V-3Z')
  for(const a of [-17,-9,9,17])cut(136,'M'+a+' 0v-23',2.5)
  cut(139,'M-31 -29Q-25 -22 -12 -33L0 -41L14 -32Q25 -24 31 -29L25 -22Q0 -19 -25 -22Z')
  cut(183,'M-33 -30Q-25 -20 -11 -32L0 -43L11 -32Q26 -18 33 -30M-20 -19H20M-22 -2H22',1.72)
  cut(88,'M-3 -35L-8 -26M3 -35L8 -26',1.37)
  g.restore()
}

export function pine({g,cut,stone},x,y,s,n){
  cast(g,x,y,s)
  cut(109,'M-9 0Q-3 -9 -9 -22Q-13 -31 0 -48L3 -45Q-4 -33 -5 -29Q-9 -20 2 -12L3 -1Z')
  cut(185,'M-7 -3Q-2 -14 -9 -23Q-12 -29 2 -45L0 -55M-6 -35L-15 -46M-9 -21L5 -31L21 -32L29 -42',2.7)
  const d=n%3
  for(const [u,v] of [[-12,-43],[22,-36],[6,-54-d],[1,-31]]){
    stone(96,u,v,15,4.5)
    for(let j=0;j<8;j++){
      const y=v-2.5-(Math.sin(j*5.1+n)+1)*2
      stone(113+(j*3+n)%5*9,u-12+j*3.5,y,3.8+(j+n)%3,3.8,(j-4)*.19)
    }
  }
  g.restore()
}

function waves({cut},n){
  for(let y=0;y<5;y++){
    let row='M0 '+(92+y*7)
    for(let x=0;x<9;x++)row+='q7 '+(1.7+Math.sin(n+x*.65+y)*2.4)+' 15 0'
    cut(62+y*9,row,1.7)
  }
}

export function skiff({g,cut},x,y,s){
  cast(g,x,y,s)
  cut(94,'M-40 -10L-29 -5L33 -5L49 -14L39 -2L26 3L-26 3Z')
  cut(183,'M-41 -11L-29 -5L33 -5L49 -14M-32 0L35 0',1.9)
  cut(125,'M-20 -7Q-22 -24 -7 -26Q12 -27 14 -7Z')
  cut(186,'M-19 -8Q-23 -23 -8 -25M-12 -8Q-16 -23 -2 -26M-5 -8Q-9 -23 5 -24M3 -7Q0 -23 8 -23',1.5)
  g.restore()
}

function scenery(p,n){
  const {g,cut,stone}=p
  const a=(n*37)%43
  stone(105,n%2?30:92,27+(a%14),n===1?19:8)
  for(let j=0;j<3;j++){
    let d='M-4 122L-4 '+(48+j*16)
    for(let i=0;i<12;i++){
      const x=10+i*12
      const y=28+15*j+13*Math.cos((n+1)*.78+i*1.47+j)+9*Math.sin(i*.57+n)
      d+='L'+x+' '+y+'l5 8'
    }
    cut(45+j*18,d+'L140 122Z')
  }
  for(let i=0;i<4;i++){
    cast(g,(a*13+i*47)%124,(i*21+n*3)%41+8,.43+.16*(i%2))
    cut(91,'M-27 2Q-20 0 -19 -1Q-8 -17 -3 -4C4 -10 9 -8 11 -1L32 2L-4 5Z')
    g.restore()
  }
  waves(p,n)
}

function tales(p,n){
  const {g,cut,stone}=p
  scenery(p,n)
  switch(n){
    case 0:
      horse(p,46,75,.889)
      scholar(p,68,72,.842,-.26,-.32)
      cut(206,'M64 24Q76 5 102 24Q76 18 73 34M63 31L77 26',2.9)
      cut(197,'M81 13L99 77',1.85)
      cut(173,'M81 12L72 38L62 20Z')
      break
    case 1:
      scholar(p,77,63,-.938,.27,.73)
      cut(180,'M65 43C73 56 31 47 37 68C42 79 70 68 44 92C20 105 34 90 11 101Q28 120 61 98C75 81 66 69 54 64Q47 60 64 52Z')
      cut(215,'M69 57C104 43 111 74 82 84S56 116 106 101',3.8)
      stone(173,88,86,6,4)
      stone(201,94,82,3.3)
      stone(202,94,78,1.4,4.5,.32)
      break
    case 2:
      pavilion(p,80,85,1.314)
      scholar(p,41,89,.872,.42)
      scholar(p,90,84,-.717,.286)
      cut(153,'M49 78L100 78M57 79L57 93M94 79L94 93',3)
      cut(203,'M61 74H95M63 70H98',1.85)
      break
    case 3:
      horse(p,83,72,-.782)
      scholar(p,91,99,-1.19,-.526)
      cut(172,'M92 56L94 73L90 69')
      cut(199,'M79 67L30 63',1.1)
      break
    case 4:
      pine(p,23,79,.898,2)
      scholar(p,45,89,.868,-.12)
      scholar(p,85,95,-1.097,.256)
      cut(233,'M57 60L70 56L69 65L57 67Z')
      cut(130,'M62 59L62 64',1.5)
      break
    case 5:
      for(let k=0;k<8;k++){
        const x=16+k%4*31+(k%3)*2,y=(k<4?67:103)+(k*7)%9
        scholar(p,x,y,k%2?-.673:.728,(k%4)*.39-.88)
        cut(223,'M'+(x+9)+' '+(y-47)+'l-4 49',1.6)
      }
      break
    default:
      cast(g,n%2?128:0,0,n%2?-1:1)
      if(n%4)pavilion(p,15+n*37%96,46+n%17,.48+(n%6)*.057)
      if(n%3!==1)pine(p,18+(n*11)%29,105,.71+(n%7)*.092,n)
      if(n%5<2){
        skiff(p,65,101,1)
        scholar(p,85,93,.697,.256)
        cut(196,'M94 73L118 62L113 110',1.6)
      }else if(n%5===2){
        horse(p,69,77,-.74)
        scholar(p,55,79,-.689,-.69)
      }else{
        scholar(p,41+n%12,92,.83+n%5*.043,((n*5)%14)*.093-.83)
        scholar(p,84+n%8,95,-.89+n%7*.04,.16-n%6*.144)
      }
      g.restore()
  }
}

function patina(g){
  const image=g.getImageData(0,0,256,256),bytes=image.data
  const z=new Float32Array(65536)
  for(let i=0;i<z.length;i++)z[i]=bytes[i*4]/255
  for(let j=0;j<z.length;j++){
    const k=j*4
    const x=j%256,y=j>>8
    const d=(z[j-256]??z[j])-(z[j+256]??z[j])+.63*((z[j-1]??z[j])-(z[j+1]??z[j]))
    const light=Math.min(1,Math.max(0,.087+.643*z[j]-.52*d))
    const grain=3*Math.sin(.046*x+.102*Math.sin(y*.4)+y*1.77)
    bytes[k]=74+154*light+grain
    bytes[k+1]=22+99*light+grain
    bytes[k+2]=13+43*light+grain
    bytes[k+3]=117+138*z[j]
  }
  g.putImageData(image,0,0)
}

export function reliefs(g,store,first){
  const p=workshop(g)
  g.save()
  g.lineJoin=g.lineCap='round'
  for(let layer=0;layer<16;layer++){
    for(let i=0;i<4;i++){
      cast(g,(i%2)*128,(i>>1)*128,1)
      g.fillStyle='#171717'
      g.fillRect(0,0,128,128)
      for(const [a,c] of [[4,161],[6,113],[8,52],[10,142]]){
        g.lineWidth=2
        g.strokeStyle='rgb('+c+','+c+','+c+')'
        g.strokeRect(a,a,128-2*a,128-2*a)
      }
      g.beginPath()
      g.rect(11,11,106,106)
      g.clip()
      tales(p,4*layer+i)
      g.restore()
    }
    patina(g)
    store(first+layer,5)
  }
  g.restore()
}
