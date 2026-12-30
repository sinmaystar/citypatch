import {CanvasTexture} from 'three'

const dark='#161b22',rubber='#25292d',white='#efefea',silver='#b4b5b4',glint='#e5eef1'
const glass='#304149',cool='#0000de',warm='#0000ac'

function rect(g,x,y,w,h,colour,r=0){
  g.fillStyle=colour
  if(!r)return g.fillRect(x,y,w,h)
  g.beginPath()
  g.roundRect(x,y,w,h,r)
  g.fill()
}

function path(g,d,colour,stroke=0){
  const p=new Path2D(d)
  if(!stroke){
    g.fillStyle=colour
    g.fill(p)
  }else{
    g.strokeStyle=colour
    g.lineWidth=stroke
    g.stroke(p)
  }
}

function text(g,label,x,y,width,size,colour){
  g.font='bold '+size+'px "Noto Sans CJK SC",sans-serif'
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillStyle=colour
  g.fillText(label,x,y,width)
}

// The red and green channels in the smaller map drive the two ends
// independently. Blue carries the brightness behind the passenger glazing.
function lens(g,mask,x,y,r,head=true,tail=true){
  rect(g,x-r-2,y-r-2,2*r+4,2*r+4,dark,r+2)
  rect(g,x-r,y-r,2*r,2*r,head?'#a3b7c2':'#711a23',r)
  rect(g,x-r*.82,y-r*.76,r*1.6,r*1.32,head?'#6c7377':'#c42d24',r*.67)
  rect(g,x-r*.5,y-r*.37,r*.69,r*.44,glint,1)
  rect(mask,x-r,y-r,r*2,r*2,head?(tail?'#ff0':'#f00'):'#0f0',r)
}

function pane(g,mask,x,y,w,h,r){
  rect(g,x,y,w,h,dark,r)
  rect(g,x+2,y+2,w-4,h-4,'#666a69',r-1)
  rect(g,x+4,y+4,w-8,h-8,rubber,r-3)
  rect(g,x+8,y+8,w-16,h-16,glass,r-5)
  rect(mask,x+8,y+8,w-16,h-16,warm,r-5)
  rect(g,x+15,y+16,w-30,h*.08,'#74837c',3)
  rect(mask,x+15,y+16,w-30,h*.08,cool,3)
  rect(g,x+15,y+33,w-30,h*.43,'#21333b',r*.38)
  rect(mask,x+15,y+33,w-30,h*.43,'#000058',r*.38)
  for(const a of [.16,.82]){
    rect(g,x+w*a,y+12,3,h-24,'#556265')
    rect(mask,x+w*a,y+12,3,h-24,'#000032')
  }
  rect(g,x+13,y+h-27,w-26,12,'#253339',4)
  rect(mask,x+13,y+h-27,w-26,12,'#000070',4)
}

function sides(g,mask,line,{stripe}){
  const small=!line
  rect(g,0,0,1024,512,small?white:'#bfc0c0')
  if(small){
    rect(g,0,0,1024,35,'#c4cace')
    rect(g,0,47,1024,244,'#161d27')
    rect(g,0,362,1024,4,'#838486')
    rect(g,0,395,1024,117,'#c6c5bf')
    rect(g,0,476,1024,8,'#414340')
    pane(g,mask,15,58,414,219,19)
  }else{
    rect(g,0,0,1024,42,'#a6a6a3')
    if(line===14||line===10)rect(g,0,39,1024,36,stripe)
    rect(g,0,77,1024,4,'#515353')
    rect(g,0,82,1024,37,'#adb0b0')
    rect(g,0,116,1024,154,'#535359')
    rect(g,0,270,1024,8,'#818487')
    rect(g,0,279,1024,25,stripe)
    rect(g,0,417,1024,4,'#e1dfd6')
    rect(g,0,430,1024,82,'#727675')
    pane(g,mask,67,123,302,142,14)
    rect(g,74,129,35,7,'#809889',1)
    rect(g,330,129,32,7,'#9a483b',1)
    rect(g,38,103,38,8,'#d1d1ca',1)
    rect(g,351,331,38,2,'#a4a59f')
    rect(g,356,336,29,2,'#a4a59f')
    rect(g,727,93,156,323,rubber,5)
    rect(g,730,96,150,317,silver,4)
    pane(g,mask,745,122,119,143,13)
    rect(g,730,279,150,25,stripe)
    rect(g,860,216,8,38,'#343334',2)
    rect(g,933,116,81,154,'#595a5f')
    rect(g,954,96,42,7,glint,1)
    rect(g,962,320,12,21,'#9b3937',1)
  }
  const top=small?46:91,bottom=small?375:416
  rect(g,459,top,244,bottom-top,rubber,7)
  for(const x of [462,582]){
    rect(g,x,top+3,118,bottom-top-6,small?white:'#b3b3b0',4)
    rect(g,x,top+5,2,bottom-top-10,glint)
    if(small)rect(g,x,top+3,118,240,'#151b21',2)
    else rect(g,x,279,118,25,stripe)
    pane(g,mask,x+11,small?82:117,96,small?188:161,12)
    rect(g,x+21,small?102:135,76,8,'#739e87',2)
    rect(g,x+12,bottom-8,95,2,'#e7e9e7')
    rect(g,x+52,small?302:320,13,8,'#a2a09b',2)
    rect(g,x+52,small?302:320,10,5,glint,2)
    if(!small){
      rect(g,x+12,95,96,9,'#ede6d3',1)
      rect(g,x+24,97,72,4,'#be7044',1)
      rect(g,x+13,391,42,7,'#a1a39e',1)
    }
  }
  rect(g,575,top+8,10,bottom-top-12,dark)
  rect(g,469,bottom-5,222,3,'#ddc577')
}

function shuttle(g,mask,{unit}){
  rect(g,-512,0,1024,512,white)
  path(g,'M-505 47 H-278 Q-227 47 -187 28 Q-126 10 0 16 Q126 10 187 28 Q227 47 278 47 H505 V291 H280 Q246 291 213 342 Q163 407 0 407 Q-163 407 -213 342 Q-246 291 -280 291 H-505Z','#121923')
  rect(g,-42,11,84,28,dark,3)
  rect(g,-22,16,17,13,'#3d4143',3)
  rect(g,8,16,18,13,'#8a939d',3)
  rect(g,-71,57,142,333,'#03080d',16)
  rect(g,-68,60,136,327,'#141a21',14)
  rect(g,-52,102,104,156,'#596265',12)
  rect(g,-49,105,98,150,'#0e121a',10)
  rect(g,-43,111,86,138,'#233344',9)
  for(const sign of [-1,1]){
    g.save()
    g.scale(sign,1)
    path(g,'M80 92 Q80 66 99 67 L179 76 Q196 78 197 100 L186 225 Q185 237 169 239 L98 249 Q80 248 80 230Z','#080d14')
    path(g,'M89 132 Q89 118 102 118 L171 121 Q183 122 181 139 L175 216 Q173 228 159 230 L102 238 Q89 238 89 224Z','#2b3b4e')
    path(g,'M92 133 L103 122 L163 124 L122 143Z','#46556a')
    path(g,'M92 223 L165 203 L165 223 L92 233Z','#202731')
    g.restore()
    for(const x of [104,135])lens(g,mask,x*sign,312,8.7)
  }
  for(const y of [305,322]){
    rect(g,-62,y,124,3,glint)
    rect(mask,-62,y,124,3,'#f00')
  }
  rect(g,-42,417,84,36,'#a2a39e',17)
  rect(g,-40,419,80,32,'#dbdcd9',15)
  for(const s of [-1,1])rect(g,11*s-3,425,6,6,dark,3)
  path(g,'M93 66 L106 138 L96 193',dark,6)
  path(g,'M96 139 L157 142','#0b0d12',4)
  g.save()
  g.translate(113,405)
  g.rotate(-.232)
  text(g,unit,0,0,85,17,dark)
  g.restore()
}

function windshield(g,modern){
  path(g,modern?
    'M-182 91 Q-178 31 -110 30 Q0 22 110 30 Q178 31 182 91 L169 202 Q167 288 43 288 H-43 Q-167 288 -169 202Z':
    'M-180 0 H180 Q198 83 181 207 Q166 283 0 289 Q-166 283 -181 207 Q-198 83 -180 0Z',dark)
  path(g,'M-155 81 Q-155 56 -139 56 L126 56 Q156 56 156 81 L149 215 Q145 275 54 275 H-44 Q-147 275 -148 211Z','#0c1319')
  rect(g,-138,111,162,156,'#24373c',14)
  path(g,'M-131 113 H13 V134 H-134Z','#303d41')
  path(g,'M-135 226 L-124 215 L-87 217 L-66 236 L-135 244Z','#172529')
  rect(g,-122,224,52,14,'#0d1920',2)
  for(let i=0;i<5;i++)rect(g,-116+i*8,227,3,2,i?'#73827c':'#8b5b4a')
  rect(g,52,111,83,141,'#223237',13)
  path(g,'M-134 114 L21 114 L-18 151 L-134 173Z','#303f41')
  path(g,'M-136 226 L7 238 L22 267 H-110 Q-136 265 -136 226 M52 236 L134 214 V242 L58 250Z','#172629')
  path(g,'M58 255 Q41 255 41 237 V107 Q41 80 63 80 H139','#6e7778',2)
  rect(g,43,213,8,28,'#d2d2ca',3)
  rect(g,-115,70,111,29,'#111218',3)
  rect(g,30,57,3,228,'#090e14')
  path(g,'M-50 299 L20 176 M-42 300 L26 172','#06090d',3)
  path(g,'M-5 214 L59 107',dark,6)
  rect(g,-54,295,16,10,dark,4)
  rect(g,30,269,3,21,'#070a0d')
}

function metro(g,mask,line,{stripe,unit}){
  const modern=line===14||line===10
  rect(g,-512,0,1024,512,modern?'#c2c5c6':white)
  windshield(g,modern)
  for(const s of [-1,1]){
    g.save()
    g.scale(s,1);mask.save();mask.scale(s,1)
    if(modern){
      rect(g,353,77,158,193,'#535359')
      rect(g,353,77,158,39,'#adb0b0')
      path(g,'M0 373 H184 C319 373 291 268 359 268 H512 V279 H368 C301 279 333 385 184 385 H0Z',dark)
      path(g,'M0 389 H182 Q252 390 284 357',white,4)
      path(g,'M270 349 C322 298 309 279 368 279 H512 V304 H364 C330 304 324 329 270 349',stripe)
      path(g,line===14?
        'M512 39 H231 C181 39 180 115 166 202 Q155 254 112 267 L64 285 Q52 289 50 305 L47 338 Q48 347 64 344 C149 331 184 315 196 274 Q216 235 239 76 H512Z':
        'M512 39 H231 Q184 39 177 134 L161 231 L42 290 L58 345 L209 298 L239 76 H512Z',stripe)
      path(g,'M61 330 L66 305 Q69 294 84 291 L166 266 Q160 313 121 318Z',dark)
      path(g,'M68 324 L73 302 L156 277 Q152 306 125 311Z',glint)
      path(g,'M72 320 L77 305 L151 282 Q142 305 118 308Z','#394247')
      for(let k=0;k<3;k++)lens(g,mask,(86+16*k),312-5*k,5.5)
      path(mask,'M69 322 L74 302 L154 279','#f00',2)
    }else{
      if(line===5)path(g,'M182 82 C186 284 102 260 64 293 L76 342 L180 329 Q235 89 182 82Z',stripe)
      path(g,'M0 354 L121 348 C237 342 289 278 398 278 H512 V304 H394 C320 304 221 370 122 373 L0 379Z',stripe)
      path(g,'M112 252 L152 222 L161 330 L114 335Z','#565855')
      path(g,'M117 254 L150 231 L156 326 L118 330Z','#a9aba8')
      for(let k=0;k<3;k++)lens(g,mask,135+k,257+k*29,9,k>0,k===0)
    }
    g.restore();mask.restore()
  }
  rect(g,-20,306,40,39,'#b21f2c',2)
  rect(g,-16,324,32,10,white)
  for(const x of [-16,-3,10])rect(g,x,319,6,8,white)
  rect(g,-5,328,10,9,'#b21f2c',3)
  if(modern)text(g,unit,0,358,51,17,dark)
  for(const side of [-1,1]){
    rect(g,181*side-1,175,2,234,'#454b50')
    rect(g,181*side+1,177,1,229,'#a9afb3')
    for(let j=0;j<4;j++)for(let k=0;k<6;k++)rect(g,side*(117+6*k),461+j*6,3,4,'#46494c',1)
  }
  rect(g,36,277,2,132,rubber)
  rect(g,-510,407,1020,3,'#565b5f')
  rect(g,-510,411,1020,3,glint)
  rect(g,-88,437,176,80,'#171719',6)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)rect(g,124*s-32,413+6*i,64,5,dark)
  }
  if(!modern)text(g,unit,0,451,65,20,white)
}

// One generated sheet per active line. Pixel centres match the loft and
// side panels, so trim and window frames never compete for depth.
export function livery(line,spec){
  const node=document.createElement('canvas'),light=document.createElement('canvas')
  node.width=1024;node.height=1536;light.width=light.height=512
  const g=node.getContext('2d'),mask=light.getContext('2d')
  mask.scale(.5,.5)
  g.translate(512,0);mask.translate(512,0)
  if(line)metro(g,mask,line,spec)
  else shuttle(g,mask,spec)
  g.setTransform(1,0,0,1,0,512)
  mask.setTransform(.5,0,0,.5,0,256)
  sides(g,mask,line,spec)
  g.setTransform(1,0,0,1,0,0)
  g.drawImage(light,0,1024)
  text(g,spec.to,772,1104,407,93,white)
  text(g,spec.from,772,1264,407,93,white)
  text(g,spec.unit,772,1424,372,92,white)
  const sheet=new CanvasTexture(node)
  sheet.flipY=false
  sheet.anisotropy=4
  return sheet
}
