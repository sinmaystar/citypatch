import {yongning} from './arrow.js'
import {paint} from './materials.js'
import {mainHall} from './main-hall.js'
import {guardGallery} from './guard-gallery.js'
import {angleHouse} from './angle-house.js'
import {panTiles,roof} from './roofs.js'
import names from './inscriptions.json' with {type:'json'}

const {atan2,round,min,max}=Math
const brick=paint(0x968f86,1,.56),limestone=paint(0x9a9894,5,.36)
const posts=paint(0x763830,11,.67),doors=paint(0x612b29,11,.49),rust=paint(0x5b2d2a,8,.47)
const bracket=paint(0x35536d,8,.85),blue=paint(0x2d4363,8,.91)
const trim=paint(0x957548,10,1.26),inlay=paint(0x538070,8,.73)
const glass=paint(0x221e20,0,.29),screen=paint(0x432925,0,.51),light=paint(0x392c2c,0,-.225)
const recess=0x231e1c
const chalk=paint(0xccc6bc,33),washed=paint(0xbebabe,32,.773)
const lintel=paint(0x813b39,8,.824),shutterWood=paint(0x735b62,8,.043)

function facade(frame,s,end,v){
 const {k,p,box}=frame
 const q=(u,y,d=0)=>end?p(s*(v+d),y,u):p(u,y,s*(v+d))
 const block=(color,u,y,d,w,h,z)=>end?
  box(color,s*(v+d),y,u,z,h,w):box(color,u,y,s*(v+d),w,h,z)
 const panel=(tone,a,b,c,d,z)=>k.face(tone,q(a,c,z),q(b,c,z),q(b,d,z),q(a,d,z))
 return {k,q,block,panel}
}

function lattice(wall,x,y,w,h,large){
 const {k,panel}=wall,a=x-w/2,b=x+w/2
 panel(screen,a-.107,b+.107,y-.117,y+h+.113,.031)
 panel(large?light:glass,a,b,y,y+h,.052)
 if(!k.fine)return
 const n=max(4,round(w/.255))
 for(let j=1;j<n;j++){
  const u=a+w*j/n
  panel(doors,u-.031,u+.031,y,y+h,.069)
 }
 for(let i=1;i<=3;i++){
  const v=y+h*i/4
  panel(doors,a,b,v-.029,v+.027,.073)
 }
 if(large){
  const r=min(w,h)*.236
  for(const s of [-1,1]){
   const u=x+s*r,v=y+h/2+s*r
   panel(posts,u-.034,u+.034,y+h/2-r,y+h/2+r,.082)
   panel(posts,x-r,x+r,v-.035,v+.035,.085)
  }
 }
}

function studdedDoor(wall,x,y,w,h){
 const {k,panel,block,q}=wall
 panel(recess,x-.55*w,x+.55*w,y,y+h+.16,.027)
 panel(doors,x-w/2,x+w/2,y,y+h,.043)
 if(!k.near)return
 block(rust,x,y+h+.14,.092,w+.39,.235,.198)
 panel(recess,x-.034,x+.034,y,y+h,.054)
 for(const s of [-1,1]){
  const u=x+s*w*.137
  panel(trim,u-.08,u+.08,y+h*.45-.114,y+h*.45+.114,.068)
  if(k.fine)for(let j=1;j<=5;j++)for(let i=1;i<=4;i++){
   const a=x+s*i*w*.107,b=y+j*h/6
   const tip=q(a,b,.09)
   const L=q(a-.051,b,.047),R=q(a+.051,b,.047),T=q(a,b+.051,.047),B=q(a,b-.051,.047)
   k.face(trim,L,T,tip);k.face(trim,T,R,tip);k.face(trim,R,B,tip);k.face(trim,B,L,tip)
  }
 }
}

function cornice(wall,w,y,bays,projection,crown,restored=false){
 const stripe=restored?paint(0x486080,8,.73):inlay
 const {k,block,panel,q}=wall
 const ext=projection*1.1
 block(blue,0,y-.52,projection*.6,w+.38,.59,projection+.32)
 block(bracket,0,y-.203,projection*.71,w+.71,.182,projection+.53)
 block(trim,0,y-.78,projection*.74,w+.59,.054,projection+.41)
 if(crown){
  block(bracket,0,y-1.075,projection*.682,w+.21,.541,projection+.419)
  block(stripe,0,y-1.326,projection*.69,w+.36,.073,projection+.477)
 }
 if(!k.fine)return
 function arm(x,h,r,d,tone){
  const pt=(u,v,z)=>q(x+u,h+v,ext+z)
  const a=pt(-r+.11,-.146,d-.111),b=pt(r-.11,-.146,d-.111)
  k.face(tone,pt(-r,0,d),pt(r,0,d),b,a)
  k.face(blue,a,b,pt(r-.11,-.146,.05),pt(-r+.11,-.146,.05))
 }
 for(let j=0;j<=bays;j++){
  const x=(j/bays-.5)*w
  block(stripe,x,y-.533,ext+.164,.323,.446,.424)
  arm(x,y-.374,.405,.457,bracket)
  arm(x,y-.217,.591,.594,posts)
  panel(trim,x-.104,x+.104,y-.459,y-.317,ext+.538)
  for(const dir of [-1,1]){
   const u=x+dir*.241
   panel(blue,u-.06,u+.06,y-.361,y-.113,ext+.609)
  }
  if(j===bays)break
  const a=x+.34,b=x+w/bays-.34,m=(a+b)/2
  panel(bracket,a,b,y-.688,y-.388,ext+.177)
  panel(trim,a,b,y-.594,y-.556,ext+.184)
  panel(stripe,m-.22,m+.22,y-.648,y-.446,ext+.191)
  if(crown){
   const pt=(u,v,d=0)=>q(m+u,y-1.06+v,ext+.286+d)
   k.face(blue,pt(-1.12,0),pt(0,.214),pt(1.12,0),pt(0,-.214))
   k.face(trim,pt(-.189,0,.011),pt(0,.123,.011),pt(.189,0,.011),pt(0,-.123,.011))
   for(const s of [-1,1]){
    const u=m+s*.65
    panel(stripe,u-.123,u+.123,y-1.082,y-1.011,ext+.3)
   }
  }
 }
}

function railing(wall,length,bays,y,projection){
 const {k,block,panel}=wall
 const v=projection+.255
 block(posts,0,y+.066,v,length+.413,.202,.256)
 block(posts,0,y+.848,v,length+.464,.142,.223)
 if(!k.fine)return
 const w=length/(bays*4)
 for(let i=0;i<bays*4;i++){
  const u=i*w-length/2
  panel(rust,u-.046,u+.046,y+.166,y+.792,v)
  panel(posts,u+w*.49-.032,u+w*.49+.032,y+.214,y+.706,v)
  panel(posts,u+w*.118,u+w*.847,y+.437,y+.51,v+.026)
 }
}

function gallery(frame,w,d,lo,hi,tier){
 const {k,role}=frame
 const sentry=role==='sentry',gate=role==='gatehouse'
 const base=tier===0
 const material=gate&&!base?rust:brick
 const margin=base?1.16:.67
 frame.box(material,0,(hi+lo)/2,0,w-2*margin,hi-lo,d-2*margin)
 if(k.level<0)return
 for(const end of [false,true])for(const sign of [-1,1]){
  const length=(end?d:w)-2*margin,depth=(end?w:d)/2-margin
  const bays=end?sentry?1:3:gate?11:3
  const spacing=length/bays
  const wall=facade(frame,sign,end,depth)
  const {block,q}=wall
  const projection=margin-.16
  cornice(wall,length+.27,hi,bays,projection,gate&&tier===2)
  for(let j=0;j<=bays;j++){
   const u=(j/bays-.5)*length
   k.rod(posts,q(u,lo,projection),q(u,hi-.54,projection),gate?.208:.154,gate?.178:.131,k.fine?8:4)
   if(k.fine){
    if(base){
     block(limestone,u,lo+.136,projection,.496,.291,.476)
     k.rod(trim,q(u,lo+.263,projection),q(u,lo+.327,projection),.24,.233,6)
    }
    k.rod(bracket,q(u,hi-.96,projection),q(u,hi-.78,projection),.217,.232,6)
   }
   if(j===bays)continue
   const x=u+spacing*.5
   const doorway=base&&!end&&(j===(bays-1)/2||gate&&(j===1||j===9))
   if(doorway)studdedDoor(wall,x,lo,spacing*.81,hi-lo-1.39)
   else if(!base&&!(sentry&&end)){
    if(gate&&tier===2){
     wall.panel(doors,x-.438*spacing,x+.438*spacing,lo+1.26,hi-1.27,.057)
     wall.panel(rust,x-.048,x+.048,lo+1.26,hi-1.27,.069)
    }else lattice(wall,x,lo+(gate?1.643:.88),spacing*(gate?.918:.486),hi-lo-(gate?2.677:2.087),gate)
   }
  }
  if(base){
   block(limestone,0,lo+.036,margin*.51,length+.8,.127,margin+.59)
  }else if(!sentry&&tier!==2)railing(wall,length,bays,lo+(gate?1.176:.766),projection)
  if(k.near){
   const half=length/2
   k.shadow(q(-half,hi-.16,.118),q(half,hi-.16,.118),q(half,hi-3.25,.118),q(-half,hi-3.25,.118),.715)
   k.shadow(q(-half,lo+.04,.136),q(half,lo+.04,.136),q(half,lo+1.11,.136),q(-half,lo+1.11,.136),.396)
  }
 }
}

// The rear of the archers’ tower has a continuous band of fretwork
// below a shorter tier of vertical shutters. Keep the long horizontals
// through the LOD change even after the individual keys disappear.
function shutter({k,panel,block},u,step,upper,south=false){
 const rail=paint(south?0x956749:0x493e35,8,.214)
 const edge=paint(south?0xc4a27b:0x655447,11,.241)
 const beam=paint(0x403633,8,.256)
 const height=south?1.166:upper?1.51:1.818
 const mid=south?7.945:upper?11.12:6.43
 const a=u-step*.5,b=u+step*.5,l=a+.149,r=b-.149
 const y=mid-height*.5,h=mid+height*.5
 panel(beam,a,b,y-.61,h+.33,.101)
 panel(glass,l,r,y,h,.117)
 block(rail,u,y-.119,.154,step,.221,.267)
 block(rail,u,h+.1,.157,step,.196,.267)
 if(!k.near)return
 panel(0x242125,a,b,y-.451,y-.402,.122)
 panel(edge,l,r,y-.218,y-.169,.291)
 for(const x of [l,r])block(rail,x,mid,.173,.089,height,.151)
 if(upper){
  for(let j=0;j<10;j++){
   const x=l+(r-l)*(j+.5)/10
   panel(0x312927,x-.113,x+.113,y+.132,h-.102,.136)
   panel(rail,x-.125,x-.078,y+.061,h-.096,.143)
   if(k.fine)panel(edge,x-.09,x+.097,h-.142,h-.098,.151)
  }
  panel(beam,l,r,y+.109,y+.18,.216)
  return
 }
 for(const dir of [-1,1]){
  const v=mid+dir*(south?.531:.683)
  block(rail,u,v,.168,r-l,.068,.092)
 }
 const n=south?max(3,round((r-l)/.547)):5,w=(r-l)/n
 for(let j=0;j<n;j++){
  const x=l+(j+.5)*w,scale=south?.793:1
  const line=(x0,x1,y0,y1)=>panel(rail,x+x0*w,x+x1*w,mid+y0*scale,mid+y1*scale,.167)
  line(-.5,-.421,-.673,.673)
  line(-.46,.5,-.034,.034)
  if(!k.fine)continue
  for(const side of [-1,1]){
   const f=(l,r,b,t)=>side>0?line(l,r,b,t):line(-r,-l,-t,-b)
   f(-.26,.49,.435,.496)
   f(-.26,-.174,.024,.455)
   f(.077,.163,.202,.457)
   f(.133,.49,.185,.239)
   panel(edge,x-.24*w,x+.48*w,mid+side*.48*scale-.011,mid+side*.48*scale+.018,.178)
  }
 }
}

function rearGallery(wall,w,top,south){
 const {k,block,q}=wall
 const wood=south?posts:paint(0x402d29,11,.47),tiles=paint(0x58615c,3,.19)
 const span=w-.69,n=south?12:13,step=span/n
 const left=-span/2,right=span/2
 const eaves=south?[3.837,10.223,top]:[4.23,8.94,top]
 for(const y of eaves){
  const lower=south&&y===eaves[0]
  cornice(wall,span,y,n,.54,!lower)
  k.shadow(q(left,y-1.351,.314),q(right,y-1.351,.314),
   q(right,y-2.503,.314),q(left,y-2.503,.314),.511)
  if(y===top)continue
  // The lowest roof covers the three doors and projects furthest.
  // Its eave masks the door heads from the courtyard, but the whole
  // roof and doors are visible from the inner wall walk.
  const reach=lower?2.19:1.63
  const rise=lower?2.482:1.187
  const over=south?(lower?1.385:.684):.93
  const canopy=(u,depth)=>{
   const slope=south?rise*max(0,1-depth/reach)**1.284:.65-.431*depth+.094*(1-depth)**2
   return q(u,y+slope+.513*(u/right)**8,depth)
  }
  const count=k.near?26:8
  const eave=span+2*over
  const lift=([x,h,z],d)=>[x,h+d,z]
  const soffit=paint(0x454353,14,.53)
  for(let j=0;j<count;j++){
   const a=left-over+eave*j/count,b=left-over+eave*(j+1)/count
   const l=canopy(a,reach),r=canopy(b,reach)
   k.face(tiles,canopy(a,0),canopy(b,0),r,l)
   k.rod(tiles,l,r,.113)
   k.rod(wood,canopy(a,reach-.16),canopy(b,reach-.16),.154)
   if(south){
    const beam=x=>q(x,y+(lower?1.078:.382),.67)
    k.face(soffit,lift(l,-.115),lift(r,-.115),beam(b),beam(a))
   }
  }
  if(!k.fine)continue
  if(south){
   // Straight courses abut the wall all along the lean-to roofs.
   const point=(u,v,lip=0)=>canopy(u*eave*.5,(1-v)*reach+lip)
   panTiles(k,point,eave,0,reach,1,t=>t)
  }else{
   for(let i=0;i<=245;i++){
    const u=left-.89+(span+1.78)*i/245
    k.rod(tiles,canopy(u,.05),canopy(u,1.663),.064,.082,5)
    const [x,h,z]=canopy(u,1.65)
    k.rod(i%3===0?limestone:tiles,[x,h,z],[x,h-.012,z+.109],.081,.073,6)
   }
  }
 }
 if(south)return yongningGallery(wall,span,n,top)
 for(let i=0;i<=n;i++){
  const x=left+i*step
  block(wood,x,1.82,.208,.32,3.62,.458)
  if(i===n)continue
  const u=x+step*.5
  if(i===6)studdedDoor(wall,u,.36,2.89,2.85)
  shutter(wall,u,step,false)
  shutter(wall,u,step,true)
 }
 const a=2.16,b=5.78
 block(wood,0,b+.63,.267,4.58,1.57,.404)
 k.title(names.first,q(a,b,.5),q(-a,b,.5),q(-a,b+1.28,.5),q(a,b+1.28,.5))
}

// Seen across the court from the south gatehouse. The two centre bays
// divide into three, directly over the door. The rear has no name board.
function yongningGallery(wall,span,n,top){
 const {k,block,panel}=wall
 const step=span/n,half=span/2
 const lacquer=paint(0x8f3e34,11,.473)
 const azure=paint(0x274b78,8,.741)
 panel(doors,-half,half,4.24,top-1.34,.024)
 panel(azure,-half,half,12.466,top-1.34,.172)
 panel(screen,-half,half,5.21,6.924,.087)
 block(lacquer,0,6.86,.217,span+.31,.658,.426)
 block(doors,0,8.691,.216,span+.17,.207,.44)
 block(blue,0,12.706,.196,span,.37,.352)
 for(const offset of [-3.5,0,3.5])studdedDoor(wall,offset*step,.47,step*.79,2.55)
 const bay=(x,w)=>{
  shutter(wall,x,w,false,true)
  block(lacquer,x-w/2,8.074,.236,.242,2.647,.35)
  block(lacquer,x-w/2,11.74,.236,.217,1.704,.316)
  if(!k.near)return
  const r=w*.463
  // Above the gallery the red shutters close against a painted beam.
  for(let i=0;i<4;i++){
   const l=x-r+i*r*.5
   panel(rust,l,l+r*.5-.032,11.012,12.498,.112)
   panel(doors,l+.064,l+r*.5-.09,11.116,12.399,.137)
  }
  panel(inlay,x-r,x+r,12.806,12.876,.39)
  panel(bracket,x-r,x+r,12.986,14.076,.219)
  panel(azure,x-r+.13,x+r-.13,13.096,13.966,.233)
  panel(trim,x-.176,x+.176,13.456,13.57,.267)
 }
 for(let i=0;i<=n;i++){
  const u=i*step-half
  if(i!==n/2)block(lacquer,u,1.923,.211,.341,2.936,.414)
  if(i===n||i===n/2||i===n/2-1)continue
  bay(u+step/2,step)
 }
 for(let i=-1;i<=1;i++)bay(i*step*2/3,step*2/3)
 block(lacquer,half,8.074,.236,.242,2.647,.35)
 block(lacquer,half,11.74,.236,.217,1.704,.316)
}

// On the oblique approach along the curtain the brick cheeks hide the
// shutter. From the court the opening reads as a deep, dark rectangle.
function embrasure({k,panel,q},a,b,y,t,facing,south,grille){
 const depth=grille?-.267:-.566
 if(grille)lattice(grille,(a+b)*.5,y,b-a,t-y,false)
 else panel(south?shutterWood:0x321d1a,a,b,y,t,depth)
 if(south&&!grille){
  for(let i=1;i<5;i++){
   const x=a+(b-a)*i/5
   panel(recess,x-.011,x+.011,y,t,depth+.006)
  }
  for(const h of [y+.254,t-.254])panel(recess,a,b,h-.027,h+.027,depth+.016)
 }
 for(const x of [a,b])k.face(facing,q(x,y,0),q(x,t,0),q(x,t,depth),q(x,y,depth),.69)
 k.face(rust,q(a,t,0),q(b,t,0),q(b,t,depth),q(a,t,depth),.42)
 k.face(limestone,q(a,y,0),q(b,y,0),q(b,y,depth),q(a,y,depth),.81)
}

function apertureRun(width,top,south,outer,end){
 const count=end?(south&&outer?2:3):outer?6:12
 const spacing=width/(count+.476)
 if(south&&!outer)return {
  count,spacing:end?spacing:width/13,first:end?1:0,rows:4,
  sill:2.233,pitch:2.677,size:1.472,half:.678,rail:.932
 }
 if(south)return {
  count,spacing:end?spacing:width/6.83,first:0,rows:2,
  sill:2.672,pitch:2.992,size:1.354,half:end?.681:.619,rail:.875
 }
 const rows=outer?2:4
 return {
  count,spacing,first:0,rows,sill:1.931,pitch:(top-2.85)/rows,
  size:(top-2.02)/rows*.497,half:min(.71,spacing*.206),rail:.985
 }
}

// The rear faces the stone drum across the moon court. A central
// door and five windows to a side replace the defensive openings.
function winchGallery(wall,w,h){
 const {block}=wall,spacing=(w-.87)/11
 cornice(wall,w,h,6,.37,true)
 block(posts,0,4.375,.13,w+.08,.223,.32)
 for(const y of [.506,4.55]){
  studdedDoor(wall,0,y,1.581,2.49)
  for(const s of [-1,1])for(let i=1;i<=5;i++)lattice(wall,s*i*spacing,y+.92,1.239,1.532,true)
 }
}

function battery(frame,w,d,h,outer,side){
 const {k,box}=frame
 // Yongning’s steep hip remains visible above the eave from ground
 // level in the inner court. Keep the other archers’ towers shallower.
 const south=side==='S'
 const fall=outer?3.906:south?5.27:5.22
 const top=h-fall
 const restored=south&&!outer
 const facing=restored?{...chalk,eave:frame.p(0,top,0)}:south?washed:brick
 const hollow=k.fine&&(!outer||south)
 if(hollow){
  const {p}=frame
  for(const y of [0,top])k.face(facing,p(-w/2,y,-d/2),p(w/2,y,-d/2),p(w/2,y,d/2),p(-w/2,y,d/2))
 }else box(facing,0,top*.5,0,w,top,d)
 if(k.level>=0)for(const end of [false,true])for(const s of [-1,1]){
  const width=end?d:w
  const wall=facade(frame,s,end,(end?w:d)*.5)
  if(hollow&&!end&&s<0){
   const back=restored?paint(0x999591,6,.154):facing
   wall.panel(back,-width/2,width/2,0,top,0)
  }
  if(!end&&s<0&&south&&outer){
   winchGallery(wall,w,top)
   continue
  }
  if(!end&&s<0&&(side==='N'||south&&!outer)){
   rearGallery(wall,w,top,south)
   continue
  }
  const {block,panel,q}=wall
  // At Yongning the front shows four rows of twelve shutters. Each
  // side has only the upper three rows, with three openings apiece.
  const {count,spacing,first,rows,sill,pitch,size,half,rail}=apertureRun(width,top,south,outer,end)
  cornice(wall,width,top,count,.37,south,restored)
  const l=width*.5
  if(!restored){
   const falloff=top-(south?6.14:2.71)
   k.shadow(q(-l,top-.16,.197),q(l,top-.16,.197),q(l,falloff,.197),q(-l,falloff,.197),.69)
  }
  const recessed=hollow&&(end||s>0)
  const grille=outer&&recessed?facade(frame,s,end,(end?w:d)*.5-.267):null
  let base=0
  for(let j=first;j<rows;j++){
   const y=sill+j*pitch
   block(south?lintel:rust,0,y+size+.143,.124,width*rail,.263,.27)
   if(south&&k.near){
    block(rust,0,y+size+.016,.083,width*rail,.047,.209)
    for(const s of [-1,1])block(rust,s*(width*rail*.5-.063),y+size+.144,.263,.119,.249,.033)
   }
   if(recessed)panel(facing,-l,l,base,y,0)
   base=y+size
   let start=-l
   for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*spacing
    if(!recessed&&(outer||s<0&&!end))lattice(wall,u,y,south?half*2:spacing*.484,size,!outer)
    else if(!recessed)panel(restored?shutterWood:recess,u-half,u+half,y,base,.032)
    else{
     panel(facing,start,u-half,y,base,0)
     embrasure(wall,u-half,u+half,y,base,facing,south,grille)
     start=u+half
    }
   }
   if(recessed)panel(facing,start,l,y,base,0)
  }
  if(recessed)panel(facing,-l,l,base,top,0)
 }
 if(restored)roof(frame,w+2*yongning.gable,d+2*yongning.eave,top,fall-.38,1.091,true)
 else roof(frame,w+(outer?4.36:3.6),d+3.7,top,outer?3.526:fall-.94,outer?1.131:1.09,true)
}

function booth(frame,w,d){
 const {k,box}=frame
 box(rust,0,1.662,0,w-.19,2.99,d-.31)
 if(k.level>=0){
  const wall=facade(frame,-1,false,(d-.31)*.5)
  const {q,block}=wall
  for(let j=0;j<=4;j++){
   const u=(j/4-.5)*(w-.36)
   k.rod(posts,q(u,.364,.197),q(u,3.037,.197),.147,.136,7)
   if(j===4)continue
   lattice(wall,u+(w-.36)/8,.836,2.173,1.627,true)
  }
  block(bracket,0,2.986,.17,w+.143,.362,.64)
  block(trim,0,2.693,.195,w+.079,.047,.444)
 }
 roof(frame,w+1.22,d+1.89,3.207,1.106,.523,true)
}

export function tower(k,{center,side,role,w,d,h,colonnade}){
 const [x,y,z]=center,ux=side==='S'?1:side==='N'?-1:0,uz=side==='E'?-1:side==='W'?1:0
 const yaw=atan2(uz,ux)
 const p=(u,v,t)=>[x+ux*u-uz*t,y+v,z+uz*u+ux*t]
 const box=(tone,u,v,t,w,h,d)=>k.box(tone,...p(u,v,t),w,h,d,yaw)
 const frame={k,p,box,role,horizontal:!!ux,south:side==='S',colonnade}
 if(colonnade)return guardGallery(frame,facade,cornice)
 if(role==='gatehouse'&&side==='S')return mainHall(frame,{facade,cornice,lattice,studdedDoor})
 box(limestone,0,.224,0,w+.115,.509,d+.115)
 if(k.near){
  for(const s of [-1,1]){
   k.shadow(p(-w/2,.045,s*d/2),p(w/2,.045,s*d/2),
    p(w/2+2,.045,s*(d/2+2.32)),p(-w/2-2,.045,s*(d/2+2.32)))
   k.shadow(p(s*w/2,.045,-d/2),p(s*w/2,.045,d/2),
    p(s*(w/2+2),.045,d/2+2.32),p(s*(w/2+2),.045,-d/2-2.32))
  }
 }
 if(role==='booth')return booth(frame,w,d)
 if(role==='corner')return angleHouse(frame,w,d,{facade,cornice,lattice,railing})
 if(role==='archers'||role==='outerGate'){
  battery(frame,w,d,h,role==='outerGate',side)
  return
 }
 const lookout=role==='lookout',sentry=role==='sentry',gate=role==='gatehouse'
 const n=lookout?1:sentry?2:3,top=lookout?4.104:gate?15.97:sentry?7.96:12.28
 for(let i=0;i<n;i++){
  const v=.478+(top-.478)/n*i,next=.478+(top-.478)/n*(i+1)
  const width=w-i*.58,depth=d-i*.52,crown=i===n-1
  gallery(frame,width,depth,v,next,i)
  const overhang=crown?gate?5.75:3.4:gate?3.72:2.81
  const lift=crown?gate?5.12:sentry||lookout?2.12:3.14:gate?1.664:1.038
  roof(frame,width+overhang,depth+overhang,next,lift,crown?gate?1.34:.986:gate?.86:.62,crown)
 }
}
