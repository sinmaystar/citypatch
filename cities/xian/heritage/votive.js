import {vessel} from './arrangement.js'
import {M,paint,spring,brocade} from './finishes.js'
import {blue,burnt,edge,flowers,leaf,red,sculpture,shadow} from './gilding.js'

const carved=paint(0x603321,.637,3,.356)
const ebony=paint(0x45231c,.417,3,.316)
const bare=paint(0xbcb3a5,.574,3,.123)
const amber=paint(0xffcb64,6.13,0,.12)
const warm=paint(0x942b1b,1.48,3,.253)
const satin=paint(0x713129,.736,3,.196)
const plum=paint(0x7c201a,.941,3,.317)
const apples=paint(0xa69a48,1.031,3,.267)
const peel=paint(0x657139,.802,3,.247)

export function nativity(g,a,b,y,ceiling){
 g.box(0,y,b,2*a,ceiling-y,.239,ebony)
 g.box(0,y,b+.136,2*a,.688,.381,bare)
 g.wall(-a+.249,y+.571,a-.249,ceiling-.467,b+.128,spring)
 g.box(0,y+.598,b+.257,2*a,.114,.186,carved)
 g.box(0,ceiling-.476,b+.211,a*2,.279,.286,carved)
 if(g.level<1)return
 for(const s of [-1,1]){
  g.box(s*(a-.263),y+.579,b+.171,.094,ceiling-y-1.014,.144,M.bronze)
 }
 const {form,curve,oval}=sculpture(g,0,y+.866,b+.387)
 flowers(g,0,y+.675,b+.364,.364,.26,.203)
 for(const s of [-1,1]){
  curve([[s*.075,.574,0,.094],[s*.127,.379,.046,.092],[s*.108,.079,.071,.063]],leaf,9)
  oval(s*.112,.048,.106,.069,.047,.12)
 }
 form([[.352,0,0,.214,.162],[.457,0,.014,.22,.143],[.693,0,.016,.141,.113],
  [.93,0,.011,.156,.117],[1.096,0,.01,.218,.119],[1.16,0,.016,.114,.115],
  [1.228,0,.016,.087,.081]],leaf,14)
 form([[.392,0,0,.226,.198],[.518,0,.012,.221,.179],[.769,0,.014,.168,.126],
  [.851,0,.017,.186,.132]],red,14)
 curve([[-.163,1.15,.054,.074],[-.125,.995,.148,.073],[.021,.871,.161,.064],
  [.184,.786,.049,.076]],red,9)
 oval(0,1.352,.026,.194,.223,.201,leaf,13)
 oval(0,1.512,.012,.175,.107,.178,blue)
 oval(0,1.614,.007,.067,.078,.083,blue)
 for(const s of [-1,1]){
  oval(.182*s,1.329,.045,.033,.067,.046,leaf)
  curve([[.033*s,1.342,.219,.006],[.083*s,1.338,.209,.009],[.13*s,1.357,.168,.002]],shadow)
 }
 oval(0,1.304,.217,.018,.036,.027,edge)
 curve([[-.039,1.263,.203,.002],[0,1.252,.218,.009],[.036,1.263,.203,.002]],burnt)
 curve([[-.134,1.089,.034,.103],[-.289,1.286,.044,.081],[-.318,1.522,.08,.041],
  [-.317,1.601,.116,.052],[-.298,1.634,.111,.042]],leaf,9)
 curve([[-.308,1.623,.108,.024],[-.299,1.748,.114,.014]],edge)
 curve([[.143,1.103,.027,.091],[.218,.939,.041,.077],[.268,.729,.057,.041],
  [.268,.646,.064,.046],[.263,.574,.064,.012]],leaf,9)
}


function mat(g,x,y,z,w,d){
 const {cos,sin,PI}=Math
 const n=g.level===2?20:10
 const point=(i,m)=>[x+w*cos(i*2*PI/n)*m,y+.007,z+d*sin(i*2*PI/n)*m]
 for(let i=0;i<n;i++){
  const r=point(i,.496),s=point(i+1,.496),p=point(i,.94),q=point(i+1,.94),foot=point(i,0)
  g.quad(satin,foot,s,r,foot,undefined,[.148,.293,.293,.148])
  g.quad(satin,r,s,q,p,undefined,[.293,.293,.957,.957])
  g.quad(burnt,p,q,point(i+1,1),point(i,1))
 }
}

function light(g,x,y,z){
 mat(g,x,y,z,.193,.193)
 const {form,oval,near}=sculpture(g,x,y,z)
 form([[0,0,0,.12,.12],[.029,0,0,.12,.12],[.071,0,0,.064,.064],
  [.141,0,0,.037,.037],[.323,0,0,.039,.039],[.382,0,0,.142,.142],
  [.398,0,0,.129,.129],[.399,0,0,0,0]],burnt,near?14:8)
 if(near){
  form([[.113,0,0,.061,.061],[.127,0,0,.062,.062],[.142,0,0,.049,.049]],edge,14)
  form([[.383,0,0,.143,.143],[.402,0,0,.146,.146],[.398,0,0,.126,.126]],edge,14)
  oval(0,.207,0,.061,.047,.061,burnt)
 }
 form([[.394,0,0,.056,.056],[.687,0,0,.049,.049],[.701,0,0,0,0]],warm,10)
 oval(0,.737,0,.021,.052,.021,amber,7)
}

export function offerings(g,{x,y,z}){
 const {oval,form,curve,near}=sculpture(g,x,y,z)
 mat(g,x,y,z,.443,.301)
 form([[0,0,0,.21,.162],[.048,0,0,.246,.164],[.119,0,0,.185,.143],
  [.158,0,0,.318,.225],[.287,0,0,.384,.262],[.322,0,0,.299,.221],
  [.389,0,0,.301,.218],[.403,0,0,.357,.231],[.42,0,0,.362,.231],
  [.42,0,0,.272,.177],[.357,0,0,.244,.166]],burnt,near?22:12)
 oval(0,.368,0,.274,.031,.201,bare,near?14:8)
 if(near){
  for(const h of [.159,.312,.413]){
   const w=h===.159?.327:.363,d=h===.413?.235:.244
   form([[h,0,0,w,d],[h+.009,0,0,w,d]],edge,22)
  }
  for(let j=-2;j<=2;j++){
   const u=j*.059
   const stick=(h,r)=>[u+h*u*.536,.384+h,.016*j,r]
   const h=.328-.036*Math.cos(1.879*j)
   curve([stick(0,.007),stick(h,.006)],shadow,4)
   curve([stick(h,.006),stick(h+.023,.006)],bare,4)
  }
 }
 for(const sign of [-1,1]){
  curve([[sign*.327,.237,0,.031],[sign*.469,.329,0,.033],
   [sign*.441,.402,0,.031],[sign*.294,.376,0,.025]],edge)
  light(g,x+1.686*sign,y,z)
  mat(g,x+2.396*sign,y,z,.207,.207)
  vessel(g,x+2.396*sign,y,z,sign)
  const u=sign*.976
  mat(g,x+u,y,z,.211,.211)
  form([[0,u,0,.124,.124],[.098,u,0,.092,.092],
   [.164,u,0,.214,.214],[.19,u,0,.271,.271],[.204,u,0,.244,.244],
   [.167,u,0,0,0]],M.marble,near?16:8)
  for(let k=0;k<6;k++){
   const a=k*Math.PI*.4+.261*sign
   const x=u+(k===5?0:.111*Math.cos(a)),z=k===5?0:.107*Math.sin(a)
   const y=k===5?.34:.245+.011*Math.cos(a*2)
   const fruit=sign===1?k%2?red:plum:k%3?apples:peel
   oval(x,y,z,.071,.068,.069,fruit,near?9:5)
   if(near)curve([[x,y+.063,z,.005],[x+.01*sign,y+.084,z,.004]],ebony,4)
  }
 }
}

export function backdrop(g,{z,w,base,top,main}){
 const span=w-.451,v=z-1.091
 const h=top-base
 g.box(0,base,v,2*span,h,.168,ebony)
 const centre=main?1.63:1.586
 g.wall(-centre,base+.073,centre,top-.072,v+.091,brocade)
 for(const sign of [-1,1]){
  const x=sign*(span+centre)*.5,d=span-centre
  g.wall(x-d*.5,base+.031,x+d*.5,top-.031,v+.093,M.brocade,[0,0,1,4])
  g.wall(x-d*.398,base+.212,x+d*.398,top-.255,v+.101,brocade)
  for(const u of [span,centre]){
   g.box(sign*u,base,v+.07,.114,h,.167,carved)
   g.box(sign*u,base+.147,v+.146,.024,h-.291,.038,burnt)
  }
 }
 for(let k=0;k<10;k++){
  g.box((k-4.5)*span*.2,base,v-.098,.031,h,.069,carved)
 }
 g.box(0,top-.124,v,2*span+.287,.17,.331,carved)
 g.wall(-span,top-.109,span,top+.027,v+.172,M.apron,[0,0,4,1])
}
