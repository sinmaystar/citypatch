import labels from './inscriptions.json' with {type:'json'}

// One storey of a residential stack, in a 256-unit square. Only glazing
// writes to the reflection mask. Louvres, bars and plants occlude it.
const fabrics=['#d8d1be','#a29b95','#dfd9d4','#98807c','#b08e75','#909ca8','#899794','#cab9aa']
const laundry=['#e7decb','#51576a','#b6594b','#e4e8e9','#748ca1','#6c7d6d','#433b42','#bd8a76']
const pots=['#744938','#a68779','#d2c1a5','#7b8282','#472f24']

// The shader and street fittings use the same opening as the painter.
// y is measured from the ceiling in a 256-unit storey.
export const openings={
  barred:{x:80,y:35,w:96,h:150,panes:2,transom:.30,spacing:12,stagger:5},
  lane:{x:48,y:48,w:160,h:131,panes:3},
  utility:{x:84,y:55,w:88,h:105,panes:2},
  apartment:{x:42,y:35,w:172,h:156,panes:3},
  louvred:{x:70,y:19,w:157,h:140,panes:3}
}

function garden({oval,ramp,rect,random},x,y){
  const size=10+random()*11
  const h=size*(.78+random()*.58)
  rect(x-1,y-1.94*h,2,h,'#4b472e',false)
  for(let i=0;i<28;i++){
    const v=random(),spread=(.8-v*.4)*size
    const u=x+(random()*2-1)*spread
    const light=Math.floor(random()*45+v*26)
    oval(u,y-h*(1+v*1.28),1+size*random()*.23,1+size*random()*.22,'rgb('+(34+light)+','+(51+light)+','+(11+light)+')',false)
  }
  ramp(x-size*.5,y-h,size,h,'#45382c',pots[Math.floor(random()*pots.length)],true,false)
  rect(x-size*.57,y-h,size*1.14,3,'#be9b7d',false)
}

function clothes({rect,ramp,random},x,y,count){
  rect(x-7,y-9,count*34+14,2.2,'#444747',false)
  for(let i=0;i<count;i++){
    const a=x+34*i
    const ink=laundry[Math.floor(random()*laundry.length)]
    const h=random()*29+32,w=random()*11+18
    rect(a+w*.5,y-8,1.6,9,'#bbbbaf',false)
    rect(a,y,w,h,ink,false)
    if(random()>.32){
      rect(a-5,y+1,w+10,14,ink,false)
      rect(a+w*.31,y,w*.38,4,'#302b2a68')
    }
    for(let j=0;j<w-2;j+=4.5)ramp(a+j,y,4.6,h,'#0708125e','#fff8e112',true)
    if(i%3===1)for(let j=0;j<4;j++)rect(a,y+h*.5+j*3,w,.94,'#fdf8f280')
    rect(a,y+h-3,w,3,'#2e2b295c')
  }
}

function window(t,x,y,w,h,panes,kind,variant){
  const modern=kind==='apartment'||kind==='loggia'
  const brick=kind==='barred'
  const {rect,ramp,frame,shadow,random}=t
  const metal=brick&&variant!==2&&variant!==6?'#825738':modern?'#c1c5c5':variant===4?'#494849':'#cecfca'
  const tint=fabrics[Math.floor(random()*fabrics.length)]
  const pitch=w/panes
  rect(x-5,y-4,w+10,h+9,'#afa79d')
  ramp(x-3,y-3,w+6,h+6,'#282626','#77716b')
  ramp(x,y,w,h,brick?'#585249':modern?'#75828a':'#607079',brick?'#303030':modern?'#373b42':'#282b2e',false,true)
  rect(x+11,y,w*.28,h,'#1e242843')
  if(variant===3||variant===7){
    const width=x+w*.57
    rect(width,y+h*.32,w*.31,h*.68,'#43393492')
    rect(width,y+h*.36,w*.31,3,'#c6bfb065')
    for(let i=0;i<3;i++)rect(width+3,y+h*(.55+i*.17),w*.29,3,'#201b1c6c')
  }
  if(variant===2||variant===5){
    const v=h*(.55+random()*.4)
    rect(x,y,w,v,tint+'d6')
    for(let i=1;i<v;i+=3.9)rect(x,y+i,w,1.07,'#363d445f')
    rect(x,y+v-3,w,3,'#3438348b')
  }else{
    const opening=variant===1?.97:variant===6?.06:.35+random()*.44
    const a=(1-opening)*w
    const left=a*(.19+random()*.73)
    for(const [u,b] of [[x,left],[x+w-a+left,a-left]]){
      rect(u,y,b,h,tint+'cd')
      for(let j=0;j<b-4;j+=5.3){
        ramp(u+j,y,5.4,h,'#23273565','#ffffee27',true)
      }
    }
  }
  if(variant===3||variant===6){
    for(let i=0;i<2;i++)garden(t,x+w*(.31+.27*i),y+h-3)
  }
  rect(x,y,w,h,brick?'#39230a42':'#57708025')
  shadow(x,y,w,h*(brick?.38:.23),0)
  ramp(x,y,w*.11,h,'#14181755','#14181700',true)
  const v=y+h*(modern?.74:brick?openings.barred.transom:.238)
  if(brick){
    rect(x,y,w,v-y,variant%3===0?'#c4b8a13d':'#91a4902c')
    ramp(x+3,y+2,w-6,4,'#241d196b','#281e1300')
  }
  for(let i=1;i<panes;i++){
    const u=x+pitch*i
    ramp(u+1,y,4,h,'#1815106b','#211c1500',true)
    rect(u-2.5,y,5,h,'#252827',false)
    rect(u-1.6,y,3.2,h,metal)
    rect(u-1.6,y,.85,h,brick?'#b39877':'#f3f0e8')
    if(i===1&&(variant===1||!modern&&variant===4||brick&&variant===0)){
      const screen=brick&&variant===0
      const a=u+pitch*(screen?.91:variant===1?.59:.34)
      const start=modern?y:v,end=modern?v:y+h
      // A screen behind the open timber leaf transmits the room light.
      // The edges and latch stay opaque.
      const shade=screen?'#79664c':brick?'#483d32':'#33383c'
      ramp(u+2,start,a-u-2,end-start,screen?'#372d22':'#211d19',shade,false,screen)
      ramp(u+2,start,a-u-2,end-start,'#20181588','#372d2711',true)
      rect(a,start,3,end-start,metal,false)
      rect(a+3,start,1,end-start,'#282b2a',false)
      rect(a+.4,start,1,end-start,brick?'#b39877':'#f0eadf')
      if(!screen){
        const mid=(start+end)*.5
        rect(a-2,mid-1.5,5,3,'#403d37',false)
        rect(a-1,mid-1,1.5,8,'#aca69b',false)
      }
    }
  }
  frame(x+w*.5,y+h*.5,w,h,metal,5)
  frame(x+w*.5,y+h*.5,w+6,h+6,'#434446',1.7)
  if(kind!=='utility'||variant===1){
    rect(x,v,w,5,'#3e4140',false)
    rect(x,v+1,w,3,metal)
    rect(x,v+1,w,1.15,brick?'#b39877':'#f0eadf')
  }
  if(brick){
    for(const u of [x,x+w-2]){
      rect(u,y,1.1,h,'#eed5aa73')
      for(const a of [v+12,y+h-21])rect(u-1.1,a,4,7,'#57483b',false)
    }
  }
}

function cage(t,x,y,w,h){
  const {rect,frame}=t
  frame(x+w*.5,y+h*.5,w+8,h+8,'#514f48',4)
  const steps=Math.round(w/11.4)
  for(let i=0;i<=steps;i++){
    const u=x+w*i/steps
    rect(u-1,y,2.4,h,'#434342',false)
    rect(u-.72,y,.94,h,'#c4c2b7')
  }
  for(const v of [y+3,y+h*.55,y+h-6]){
    rect(x,v,w,3.8,'#525654',false)
    rect(x,v,w,1.1,'#d4cbbc')
  }
}

function lobby(t,variant){
  const {rect,ramp,ledge,streaks}=t
  rect(6,0,244,256,'#e4e1da')
  ramp(6,0,15,256,'#635f55','#e4e1da',true)
  ramp(235,0,15,256,'#e4e1da','#8b887e',true)
  rect(49,10,158,236,'#716c64')
  ramp(55,15,146,226,'#373937','#646861',false,true)
  for(let i=0;i<8;i++)rect(58,216-i*7,63,3,'#a5a092')
  rect(58,155,136,8,'#bbb9af',false)
  for(let i=0;i<6;i++)rect(131,148-i*7,60,3,'#a09d93')
  for(const x of [55,126,195]){
    rect(x,15,6,226,'#252b2d',false)
    rect(x,15,2,226,'#b3b4ab')
  }
  for(const y of [16,79,169,235])rect(55,y,146,6,'#4a4d4b',false)
  if(variant===0)rect(158,35,15,26,'#d1b09b',false)
  ledge(42,245,171,7,'#d6d4c7')
  streaks(42,249,171,7)
}

export function paintHome(kind,variant,t){
  const {rect,ramp,ledge,shadow,streaks,random}=t
  rect(0,0,256,256,'#f6f4f0')
  if(kind==='stairs')return lobby(t,variant)
  const loggia=kind==='loggia',enclosed=kind==='enclosed',tower=kind==='apartment'
  if(enclosed||loggia){
    rect(0,0,256,256,loggia?'#dad7d1':'#dfdcd7')
    const h=loggia?203:158
    window(t,13,18,230,h,4,kind,variant)
    if(variant===5||!loggia&&variant===3)clothes(t,24+random()*66,87,3)
    if(variant===4||variant===7){
      for(let i=0;i<4;i++)garden(t,42+i*44,loggia?179:h+13)
    }
    if(loggia&&variant%3===0||variant===2)cage(t,12,145,232,h-126)
    else if(loggia){
      if(variant===1||variant===5){
        // The two metal panels sit just behind the sill and centre rail.
        rect(13,172,230,49,'#dddcd6',false)
        for(const u of [17,130]){
          rect(u,176,109,41,'#747573')
          ramp(u+2,178,107,39,'#969a99','#c0c3bf')
        }
        ledge(11,169,234,5,'#ebe7dc')
      }else{
        rect(13,172,230,49,'#9c9fa4ca',false)
        rect(126,172,4,49,'#d9d7d0')
        rect(13,171,230,3,'#dededb')
      }
    }else if(variant===0)cage(t,12,18,232,h)
    ledge(5,h+19,246,8,'#efeee9')
    if(!loggia){
      for(let x=15;x<252;x+=38)rect(x,187,1.4,61,'#7b736958')
      rect(14,192,228,44,'#948a8031')
      streaks(18,187,218,65)
    }
    ledge(0,242,256,14,'#f6f5f3')
    shadow(0,0,256,42,0)
    return
  }
  if(tower){
    rect(0,0,256,256,'#faf8f2')
    rect(0,97,256,1.61,'#584b3936')
    rect(0,195,256,1.61,'#584b3936')
    rect(124,0,1.41,97,'#51463840')
    const louvre=variant>=4
    if(louvre){
      rect(9,0,237,256,'#898783')
      rect(10,0,46,256,'#565853')
      for(let y=0;y<256;y+=5.33){
        rect(14,y,37,2.6,'#27292b')
        rect(14,y+2.6,37,1,'#b2b6b1')
      }
      rect(55,0,5,256,'#e3e0dc')
      rect(62,0,169,256,'#a89f92')
      rect(65,0,168,256,'#7a7975')
      rect(232,0,4,256,'#4a4c4a')
      rect(237,0,5,256,'#e6e2dc')
      // The dark service opening continues below the sliding sash.
      const from=openings.louvred.y+openings.louvred.h+9
      rect(66,from,165,244-from,'#383b3a')
      for(let y=from+2;y<242;y+=5.8){
        rect(69,y,159,3.6,'#61605b')
        rect(69,y,159,1,'#aba99c')
      }
      rect(10,244,232,6,'#c9c7ba')
      rect(10,250,232,2,'#363330')
      shadow(56,0,182,21)
    }else{
      rect(34,22,188,199,'#dfdbd6')
      rect(40,27,176,184,'#ece8e1')
      shadow(35,220,186,15)
    }
    const {x,y,w,h,panes}=louvre?openings.louvred:openings.apartment
    window(t,x,y,w,h,panes,kind,variant)
    ledge(x-8,y+h+1,w+16,7,louvre?'#b5b4ac':'#e3e1d8')
    streaks(x,200,w,56)
    return
  }
  const brick=kind==='barred'
  if(brick){
    rect(0,0,256,256,'#dedbd3')
    for(let y=0;y<230;y+=10)for(let i=0;i<7;i++){
      rect(random()*256,y+random()*10,.6+random()*3,.7+random()*1.8,'#392d2166')
    }
    rect(0,230,256,19,'#b0ada2')
    rect(0,229,256,2,'#716e66')
    rect(0,232,256,1.7,'#cccac0')
    rect(0,247,256,2.3,'#717070')
    shadow(0,249,256,8,0)
    streaks(0,232,256,18)
  }else{
    for(let j=0;j<4;j++){
      const y=j*64
      rect(0,y,256,1.46,'#39231b25')
      rect(0,y+1.46,256,1,'#fff9')
      rect(j%2?20:148,y,1.4,64,'#39231b26')
    }
  }
  const {x,y,w,h,panes}=openings[kind]
  if(variant===0||variant===5){
    const side=variant===5?x-10:x+w-25
    streaks(side,y+6+h,32,84)
    streaks(side+5,y+6+h,8,78)
  }
  if(!brick&&variant===3)rect(33,31,177,178,'#51493322')
  window(t,x,y,w,h,panes,kind,variant)
  ledge(x-8,y+h+1,w+16,7,brick?'#bab2a4':'#e2ded3')
  streaks(x-7,y+h+8,w+14,67)
  if(variant===7||brick&&variant===2){
    rect(x-3,y,w+6,8,'#6e7779',false)
    shadow(x-4,y+6,w+7,22)
    rect(x-7,y-4,w+14,4,'#dad9d6')
  }
  if(variant>=5)cage(t,x-3,y-4,w+6,h+8)
  if(variant===4){
    rect(x-7,y-8,w+14,8,'#55757e',false)
    shadow(x-6,y,w+12,51)
  }
  shadow(0,0,256,11,0)
}

export function hardware(kind,t){
  const {g,rect,ramp,frame,oval,streaks,random}=t
  function print(text,x,y,size,ink){
    g.font='bold '+size+'px sans-serif'
    g.textAlign='center'
    g.textBaseline='middle'
    g.fillStyle=ink
    g.fillText(text,x,y)
  }
  const [unit,bulletin,fortune,guard,office,parking]=labels.estate
  if(kind==='estate'){
    for(let i=0;i<8;i++){
      const x=i%2*128,y=(i>>1)*64
      const label=i<5?i+1+' '+unit:[guard,office,parking][i-5]
      ramp(x,y,128,64,i<5?'#26466a':'#395250',i<5?'#0d3364':'#142f31')
      frame(x+64,y+32,119,55,'#d3dee4',2)
      print(label,x+64,y+34,i<6?29:i===6?25:18,'#f9f6e8')
    }
  }else if(kind==='board'){
    ramp(0,0,256,256,'#648382','#325d61')
    rect(4,4,248,40,'#a03b2e')
    print(bulletin,128,26,24,'#fffbea')
    for(let j=0;j<2;j++)for(let i=0;i<5;i++){
      if(i===2&&j===1)continue
      const x=11+47*i,y=56+j*93+random()*8
      const w=42,h=65+random()*14
      rect(x+1,y+3,w,h,'#0013255c')
      rect(x,y,w,h,['#eeeee5','#e8c8b5','#d9dfeb','#f2ecdb'][Math.floor(random()*4)])
      const ink=i===1?'#437887':'#994644'
      rect(x+5,y+5,32,6,ink)
      for(let k=0;k<10;k++)rect(x+4,y+16+k*4.5,24+random()*11,1.6,'#7e8382')
      oval(x+34,y+h-8,3.4,4,'#be4640aa')
    }
    frame(128,128,248,248,'#b4c0bf',6)
    ramp(7,7,242,242,'#ffffff22','#0001')
  }else if(kind==='post'){
    rect(0,0,256,256,'#363935')
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const x=85*i+2,y=51*j+2
      ramp(x,y,82,48,'#c2c8be','#7d8886')
      rect(x+7,y+9,61,5,'#2b3233')
      rect(x+7,y+14,61,1,'#eeeede')
      rect(x+24,y+23,26,12,'#eee8d8')
      print((j+1)*100+i+1,x+37,y+29,8,'#484b49')
      oval(x+70,y+28,4,4,'#5e6767')
      oval(x+70,y+28,2.3,2.3,'#383635')
    }
    streaks(0,12,256,233)
  }else if(kind==='steelDoor'){
    rect(0,0,256,256,'#282b27')
    for(let i=0;i<2;i++){
      const x=i*122+7
      ramp(x,7,120,245,'#89423a','#4d2420')
      for(let j=0;j<3;j++){
        frame(x+60,48+j*79,101,64,'#47211d',4)
        frame(x+59,47+j*79,101,64,'#ae5f50',1.72)
      }
      streaks(x+4,10,112,196)
    }
    g.save()
    g.translate(128,88)
    g.rotate(Math.PI*.25)
    rect(-30,-30,60,60,'#c9230e')
    g.restore()
    print(fortune,128,90,36,'#ffc95b')
    for(const x of [111,145]){
      oval(x,141,9,10,'#433732')
      frame(x,148,12,18,'#cfb48d',2.75)
    }
  }
}
