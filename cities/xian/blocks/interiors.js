import labels from './inscriptions.json' with {type:'json'}

const bottles=['#9e3f22','#7b7353','#d9d2b3','#f0bb69','#b67530','#80372f','#394a4a','#a4b38f','#745934']

function sweets(variant,{rect,oval,ramp,random,ledge},print){
  rect(0,52,256,110,'#6a3921')
  for(let j=0;j<5;j++){
    const x=10+j*49
    rect(x,53,31,58,'#e9cd91')
    rect(x,55,31,2,'#b83520')
    print(labels.snacks[(j+variant*2)%labels.snacks.length],x+15,72,14,'#51271a')
    for(let i=0;i<3;i++){
      const top=113+i*10
      ramp(x-4,top,39,10,'#d5a45a','#8a4e21')
      oval(x+16,top,19,3,'#f0c77f')
    }
  }
  ledge(0,140,256,4,'#e98f36')
  for(let i=0;i<5;i++){
    const x=i*52
    const color=['#ddb25e','#a74c21','#eddbb5','#a98144','#ba6534'][(i+variant)%5]
    for(let j=0;j<43;j++)oval(x+4+random()*38,144+random()*18,4,3,color)
    rect(x,158,46,6,'#dbab6a');rect(x,163,46,1,'#ffe5a6')
  }
  rect(0,168,256,88,'#6f3e24')
  for(let i=0;i<22;i++)ramp(i*12,168,12,88,'#301910','#84512c',true)
  ledge(0,164,256,8,'#d3bc92')
}

function greengrocer({rect,ramp,oval,random,shadow,ledge}){
  ramp(1,54,254,138,'#284938','#22221b')
  for(const x of [18,92,166]){
    rect(x,67,60,6,'#c8c7a8')
    rect(x+2,68,56,3,'#fff8df')
  }
  rect(52,80,87,107,'#1b201b')
  ramp(62,84,72,92,'#676647','#1e1f19')
  rect(111,129,17,32,'#283532')
  rect(109,127,23,13,'#202727')
  rect(112,129,18,7,'#8bac88')
  ledge(72,159,66,6,'#826e53')
  for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const x=k?92+k*53:4,y=111+j*51
    const greens=(k+j)%3===0
    const color=greens?'#54782b':k===1?'#ad341a':j===1?'#906c23':'#bd8b3c'
    rect(x,y-25,52,42,'#302316')
    for(let i=0;i<13;i++){
      const a=x+7+i%5*9.4+random()*3,b=y-1-Math.floor(i/5)*6-random()*5
      oval(a,b+2,5,7,'#221811')
      oval(a,b,4.2,greens?10:6.3,color)
      oval(a-1,b+1,4,6,'#2217003b')
      oval(a-1,b-3,2,greens?5:2,'#fff79f77')
    }
    ledge(x,y,51,15,j===1?'#736745':'#745136')
    rect(x+4,y+7,42,3,'#281d14')
    rect(x+9+9*k,y-5,19,11,'#f7e8bd')
    rect(x+12+9*k,y,12,2,'#b6412d')
    shadow(x,y+16,51,10)
  }
}

function workshop({rect,ramp,oval,frame,ledge}){
  ramp(0,56,256,184,'#554533','#232421')
  rect(12,61,112,91,'#2b2621')
  frame(68,106,112,91,'#786853',3)
  for(let i=0;i<10;i++){
    const x=19+i*11,h=i<5?17+2*i:33-i
    rect(x,78,1.7,h,'#87867b')
    if(i<5){
      oval(x+1,77,2.6,5.4,'#9b9279')
      oval(x+1,77,1.3,2.8,'#27231b')
      rect(x,76+h,4,2,'#b4a07d')
    }else{
      rect(x-1,78+h,4.2,14,i%2?'#953f21':'#304157')
      rect(x,79+h,1.2,10,'#eee9dd65')
    }
  }
  for(const x of [179,218]){
    oval(x,110,13,36,'#191816')
    oval(x,110,10,30,'#554533')
    rect(x-5,73,10,4,'#b9ac8a')
  }
  for(const x of [185,222]){
    rect(x,145,31,84,'#283134')
    for(let i=0;i<5;i++){
      rect(x+3,148+i*15,25,11,'#514739')
      rect(x+10,150+i*15,10,4,'#bcb3a5')
    }
  }
  rect(4,171,119,71,'#514634')
  for(let i=0;i<4;i++){
    rect(7,178+i*15,112,13,'#403833')
    rect(54,180+i*15,18,3,'#b4ab91')
  }
  rect(25,133,11,30,'#355159')
  rect(24,131,28,11,'#466165')
  rect(47,142,3,15,'#b5aea2')
  oval(27,139,7,10,'#393733')
  oval(27,139,4,7,'#76654e')
  rect(21,161,39,8,'#3c5555')
  rect(56,157,31,12,'#643b25')
  rect(78,149,9,10,'#4b2d1c')
  rect(56,164,31,5,'#241f18')
  ledge(3,169,140,7,'#ab9b83')
}

export function doorPost(variant){
  return variant%2===0?94:157
}

export function paintShop(kind,variant,t){
  const {g,mask,rect,ramp,frame,shadow,oval,glass,ledge,random}=t
  const wood=kind==='curio',food=kind==='counter'||kind==='pastry',hall=kind==='hall',entry=kind==='entry'
  const ink=wood?'#46261b':entry?'#4d5552':'#232726'
  const mullion=wood?'#6f3c23':entry?'#6a776f':'#454943'
  function post(x,y,w,h){
    rect(x,y,w,h,ink,false)
    rect(x+1,y,w*.44,h,mullion)
    rect(x+.75,y,1.2,h,wood?'#b67b50':'#a3aaa3')
    ramp(x+w,y,w,h,'#150e0755','#0a090600',true)
  }
  function print(name,x,y,dy,color){
    g.textAlign='center'
    g.font='bold '+dy+'px serif'
    g.fillStyle=color
    for(const letter of name){
      g.fillText(letter,x,y)
      y+=dy*1.13
    }
  }
  function lamps(){
    for(let n=0;n<6;n++){
      const x=n*42+23
      const y=12+(n%2)*10
      const l=g.createRadialGradient(x,y,1,x,y,24)
      l.addColorStop(0,'#fffdebe0');l.addColorStop(.22,'#ffcc7688');l.addColorStop(1,'#ffbe6100')
      rect(x-24,y-24,48,48,l)
      oval(x,y,5.9,2.64,'#fff6dd')
    }
  }
  function shelf(x,y,w,h,count){
    rect(x,y,w,h,wood?'#372216':'#241d19')
    for(let k=1;k<=count;k++){
      const step=h/count,level=y+k*step
      for(let a=x+3;a<x+w-8;){
        const b=3+random()*7,v=(step-5)*(.42+random()*.58)
        const base=bottles[Math.floor(random()*bottles.length)]
        rect(a,level-v,b,v,base)
        rect(a+1,level-v,b*.31,v,'#fff4d627')
        rect(a+1,level-v*.69,b-2,v*.26,'#f8e3bd8c')
        rect(a+b-1,level-v,1.5,v,'#0005')
        a+=b+random()*1.54
      }
      ledge(x,level-3,w,4,wood?'#683d24':'#ab9679')
      shadow(x,level,w,step*.55,0)
    }
  }
  function frames(){
    const center=doorPost(variant)
    for(const x of [1,center-49,center,center+49,249])post(x,0,5.5,256)
    ledge(3,52,250,7,ink)
    rect(0,118,256,3,food?'#973e26c9':'#c4baa98a',false)
    for(const x of [center-5,center+9]){
      rect(x,116,4,47,'#36342e',false)
      ramp(x+1,116,3,47,'#c6c6b6','#646864',true)
      rect(x+1,117,3,2,'#fff')
    }
    rect(0,248,256,8,ink,false)
  }
  if(entry){
    ramp(0,0,256,256,'#97958d','#d4cfc0')
    rect(49,23,158,233,'#2d302d')
    glass(55,28,146,220,2,6)
    post(123,28,10,220)
    ledge(53,75,151,8,ink)
    for(let j=0;j<14;j++)post(56+10.7*j,82,2.3,163)
    rect(54,149,150,35,ink,false)
    rect(37,137,9,26,'#444746')
    rect(38,140,6,7,'#7aa983')
    rect(107,131,3,32,'#b1a996',false)
    rect(146,131,3,32,'#b1a996',false)
    rect(74,9,30,12,'#284c63')
    rect(215,65,31,42,'#dfdcd1')
    for(let i=0;i<7;i++)rect(218,70+4*i,24,1,'#877c74')
    shadow(0,0,256,51)
    return
  }
  ramp(0,0,256,256,food||wood?'#27190d':'#23303a',food||wood?'#85633e':'#715e44')
  rect(0,61,256,134,hall?'#263039':'#27201b')
  ramp(0,189,256,67,'#695640','#221f19')
  for(let i=0;i<8;i++)rect(i*35,190,2,66,'#2825224d')
  lamps()
  if(hall){
    for(let i=0;i<3;i++){
      const x=i*82+2
      ramp(x,56,75,146,'#181d20','#616669')
      ramp(x+4,56,4,153,'#756b54','#d5bf9b')
      rect(x+10,77,51,5,'#fff5d5')
    }
    ramp(164,149,112,62,'#987955','#453934')
    rect(164,148,112,4,'#e2c795')
    rect(60,64,4,140,'#0b0c0e')
  }else if(wood){
    shelf(21,79,213,140,4)
    for(let i=0;i<3;i++){
      const x=20+i*38+variant*20
      rect(x,68,29,95,'#ae9465')
      rect(x+3,75,23,77,'#f1e9d5')
      print(labels.paper[(i+variant*2)%labels.paper.length],x+15,101,17,'#373425')
      rect(x+14,140,6,7,'#994222')
      rect(x-2,163,33,3,'#53341d')
    }
  }else if(kind==='dining'){
    rect(7,52,242,91,'#947456')
    for(let j=0;j<3;j++){
      const x=27+j*63
      if(variant>=2){
        rect(x,64,44,54,'#38291d')
        for(let i=0;i<3;i++){
          const y=74+i*16
          for(let n=0;n<3;n++){
            rect(x+4+n*13,y-5,8,10,i===1?'#c69a60':'#e9d6ae')
            rect(x+12+n*13,y-3,2,5,'#b2976d')
            oval(x+8+n*13,y-5,4,2,'#301e12')
          }
          ledge(x,y+5,44,3,'#715743')
        }
        continue
      }
      rect(x,62,44,59,'#382a1c')
      rect(x+3,65,38,53,'#c7b092')
      print(labels.menu[(j+variant*2)%labels.menu.length],x+21,78,11,'#67341e')
    }
    if(variant%2===0){
      for(const x of [39,137]){
        rect(x,23,2,53,'#181513')
        oval(x,81,15,8,'#bd4a1c');oval(x,87,13,4,'#ebac5a')
      }
    }
    for(let j=0;j<3;j++){
      const x=83*j+12
      for(const a of [x,x+53]){
        rect(a,146,17,47,'#251915')
        rect(a+3,150,11,33,'#553c2a')
      }
      rect(x+13,177,5,48,'#2a2116')
      rect(x+54,177,5,48,'#2a2116')
      rect(x+2,176,67,7,'#6f4b2a')
      oval(x+27,173,12,3,'#d3c4ab')
    }
    if(variant<2)for(const u of [21,184]){
      for(let j=0;j<3;j++){
        const y=184-8*j
        ramp(u,y,39,8,'#b37e42','#775028')
        rect(u,y,39,1.5,'#e3b674')
      }
      oval(u+19,167,19,4,'#875631')
    }
    lamps()
  }else if(kind==='pastry'){
    sweets(variant,t,print)
  }else if(food){
    shelf(2,96,72,73,3)
    for(let i=0;i<8;i++){
      const x=8+i*31
      rect(x,61,23,64,variant>1?'#d9bb75':'#8b3822')
      print(labels.menu[(i+variant*2)%labels.menu.length],x+11,78,13,variant>1?'#422717':'#fddbaa')
      rect(x-1,121,25,2,'#dd9958')
    }
    rect(103,127,93,29,'#171614')
    for(let i=0;i<6;i++){
      const x=84+24*i
      ramp(x,147,20,18,'#846a4b','#b39e77')
      oval(x+10,146,10,3,'#ede3cc')
    }
    rect(0,163,256,93,'#45342a')
    for(let i=0;i<16;i++){
      const x=16*i
      rect(x,166,13,85,'#755135')
      rect(x+1,169,1,79,'#9e774f')
    }
    ledge(0,164,256,8,'#cac6ae')
  }else if(variant===2){
    greengrocer(t)
  }else if(variant===3){
    workshop(t)
  }else{
    shelf(5,58,87,164,6)
    shelf(157,57,98,167,6)
    if(variant===0)shelf(56,131,125,111,4)
    else{
      rect(91,59,67,18,'#d1bc8c')
      rect(113,64,22,6,'#f6eaca')
    }
  }
  mask.fillStyle='white';mask.fillRect(0,0,256,food?163:256)
  ramp(0,0,256,256,'#8fa4b33b','#28343c24')
  if(wood){
    for(let i=0;i<7;i++)post(i*41.8,0,6,256)
    for(let i=0;i<12;i++)post(i*20.9,0,4,57)
    ledge(0,34,256,4,ink);ledge(0,57,256,8,ink)
    ledge(0,186,256,8,mullion)
    rect(0,194,256,62,'#593223',false)
    for(let i=0;i<6;i++){
      frame(23+i*42,223,35,47,'#271811',3)
      frame(23+i*42,223,28,39,'#89614c',1.55)
    }
  }else frames()
  if(kind==='retail'||kind==='dining'){
    const a=variant%2?170:69
    rect(a,108,15,39,'#f2e8c8',false)
    rect(a,108,15,7,'#a02719')
    for(let i=0;i<5;i++)rect(a+2,120+i*4,11-i%2*3,1.7,'#5f584d')
    oval(a+11,142,2,3.7,'#b62b21ab')
  }
  shadow(0,0,256,32)
}
