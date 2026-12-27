// Open shelving and bar counter. Goods are made as volumes so that
// an observer who walks through the sliding doors can still see labels,
// rims, lids, feet and handles against the street behind the display.
import {brass,bronze,metal,teak,cane,mahogany,opal,grain,woven,stone,china,screen} from './market-work.js'
import {cases,islands,stations} from './market-plan.js'
import {random,tau} from '../../streets/kit.js'
const {sin,cos,PI,min,max,ceil,floor}=Math
const ivory=0xe8d5a9,red=0x973832,blue=0x345c52,green=0x535f35,iron=0x342f2b
const soft=grain(0xbe9360),light=grain(0xba8e63),limestone=stone(0xd6be9b)
const glaze=[0xeee5c9,0x537e73,0x9f5545,0xc8b087,0xc89853,0x3b5d59,0xe3d7b7]
export function packet(k,ink,x,h,z,i,a=PI,n=0){
   const u=.123+n*.046,H=.227+n*.034,d=.083+n*.047
   const c=[0xf4e3b7,0x3b6b5b,0xc8874b][i]
   k.box(c,x,h+H/2,z,u,H,d,a)
   k.box([red,0x214a43,0x823829][i],x,h+H*.884,z,u+.004,.012,d+.002,a)
   k.box(0xede0c6,x,h+H-.003,z,u-.002,.006,d-.004,a)
   if(ink)ink.plaque('label'+i,x-sin(a)*(d*.5+.002),h+H*.477,z+cos(a)*(d*.5+.002),u*.795,H*.782,a)
}
export function tumbler(k,x,y,z,c=0x497763,H=.153,n=9){
 const radius=H*.283
 k.lathe(china(c),x,y,z,[[0,radius*.734],[H*.049,radius*.798],[H*.943,radius]],n)
 k.lathe(china(0xf0e9d9),x,y,z,[[H*.935,radius*1.049],[H*.989,radius*1.036],[H,radius*.987]],n)
 k.lathe(brass,x,y,z,[[H*.911,radius],[H*.949,radius*.999]],n)
}
export function cup(k,x,y,z,c,H=.114,n=12,handle=false){
 const r=H*.486
 k.lathe(china(c),x,y,z,[[0,r*.57],[H*.151,r*.618],[H*.773,r*.996],[H,r],[H-.001,r-.006],[H*.637,r-.008]],n)
 k.lathe(china(0x985330),x,y,z,[[H*.79,r-.005],[H*.852,r-.006]],n)
 if(handle){
   const p=t=>[x-r*.939-r*.614*sin(t*PI),y+H*.323+H*.488*t,z]
   for(let j=0;j<6;j++)k.rod(china(c),p(j/6),p((j+1)/6),.008,.008,5)
 }
}
export function teapot(k,x,y,z,c=0x6f462a,h=.14,n=12){
 const r=h*.512
 const p=(u,v,t)=>[x+r*u,y+h*v,z+r*t]
 const profile=n>14?[[0,r*.56],[.044*h,r*.624],[h*.098,r*.728],[h*.193,r*.881],[.308*h,.97*r],[.414*h,r],[.497*h,r*.985],[.574*h,r*.936],[.703*h,r*.749],[.76*h,r*.625],[.791*h,r*.64]]:[[0,r*.591],[.308*h,r],[h*.566,r*.927],[h*.766,r*.629],[h*.791,r*.64]]
 k.lathe(china(c),x,y,z,profile,n)
 k.lathe(china(c),x,y,z,[[h*.788,r*.683],[h*.836,r*.647],[h*.886,r*.417],[h*.902,r*.148],[h*.947,r*.096],[h*.957,r*.141],[h,r*.117]],n)
 if(n>14){
    k.lathe(brass,x,y,z,[[h*.781,r*.65],[h*.798,r*.661]],n,false)
    k.lathe(brass,x,y,z,[[h*.022,r*.612],[h*.044,r*.636]],n,false)
    const nozzle=[[.775,.316,.156],[1.09,.458,.119],[1.226,.617,.082],[1.322,.786,.052],[1.578,.852,.059]]
    for(let i=0;i<4;i++){
       const [u,v,a]=nozzle[i],[s,t,b]=nozzle[i+1]
       k.rod(china(c),p(u,v,0),p(s,t,0),h*a,h*b,18)
    }
    k.rod(brass,p(1.548,.843,0),p(1.599,.855,0),h*.058,h*.062,18)
    const a=p(1.582,.849,0)
    for(let i=0;i<16;i++){
       const point=t=>[a[0]-.002*cos(t*tau/16),a[1]+.0093*cos(t*tau/16),a[2]+.0093*sin(t*tau/16)]
       k.face(0x1d1a12,a,point(i),point(i+1))
    }
 }else k.rod(china(c),p(.689,.302,0),p(1.545,.811,0),h*.142,h*.068,8)
 for(let i=0;i<6;i++){
   const a=j=>p(-.861-.521*sin(j*PI/6),.174+.513*j/6,0)
   k.rod(china(c),a(i),a(i+1),h*.044,h*.044,4)
 }
}
function can(k,x,y,z,c,r=.067,h=.171){
 k.lathe(china(c),x,y,z,[[.003,r],[h,r]],10)
 k.lathe(brass,x,y,z,[[h*.859,r*1.016],[h+.003,r*1.018]],10)
 k.lathe(brass,x,y,z,[[h*.041,r*1.008],[h*.079,r*1.008]],10)
 k.box(0xd5bc86,x,y+h*.488,z-r,.061,.061,.004,.722)
}
function shelving(k,ink,x,z,w,d,h,i){
 const turn=d>w
 const W=turn?d:w,D=turn?w:d,a=turn?PI/2:PI
 const at=(u,v,b=0)=>[x+u*cos(a)-b*sin(a),v,z+u*sin(a)+b*cos(a)]
 const box=(c,u,v,b,w,t,d)=>k.box(c,...at(u,v,b),w,t,d,a)
 const rng=random(77186+i*9)
 box(mahogany,0,h*.499,-D*.472,W,h,.061)
 box(teak,0,.219,0,W,.427,D)
 const bays=max(1,Math.round(W/.96)),pitch=W/bays
 for(let j=0;j<=bays;j++){
    const u=-W*.5+j*pitch
    box(soft,u,h*.5,0,.044,h+.017,D+.028)
    box(brass,u,h*.52,D*.521,.022,h*.944,.014)
    if(j<bays){
       box(cane,u+.5*pitch,.229,D*.51,pitch-.043,.278,.041)
       box(brass,u+.5*pitch,.247,D*.553,.099,.018,.024)
    }
 }
 const rows=h>2?4:2
 for(let j=0;j<=rows;j++){
    const b=.426+(h-.439)*j/rows
    box(light,0,b,0,W+.027,.053,D+.031)
    if(j)box(opal,0,b-.032,D*.297,W-.046,.018,.033)
    if(j===rows)continue
    for(let q=0;q<bays;q++){
       const left=-W/2+pitch*q
       const t=(i+j+q*2)%7
       const slot=t===5?2:t===6?3:t===4?4:5
       for(let l=0;l<slot;l++){
          const u=left+pitch*(l+.5)/slot
          const [X,Y,Z]=at(u,b+.026,D*(.173+.092*rng()))
          const c=glaze[(i+j+q+floor(l/2))%7]
          if(t<2)packet(k,ink,X,Y,Z,(j+q+i)%3,a)
          else if(t===2)can(k,X,Y,Z,c,.058,.207+.033*rng())
          else if(t===3)tumbler(k,X,Y,Z,c,.204+.071*rng(),8)
          else if(t===4){
             cup(k,X,Y,Z,c,.159,9)
             if(j<2)k.box(green,X,Y+.01,Z,.119,.017,.119)
          }else if(t===5){
             teapot(k,X,Y,Z,c,.189)
          }else{
             for(let n=0;n<4;n++){
                const h=Y+.027+n*.055
                k.box([0xb0774e,0xd6b981,0x6a8069,0xddca98][(n+j)%4],X,h,Z,.224,.051,.192,a+.031*rng())
                k.box(0xf4e5c0,X,h+.008,Z,.226,.018,.194,a)
             }
          }
       }
       if((q+j+i)%3===1)ink.plaque('tag'+(1+(j%4)),...at(left+.57*pitch,b,D*.542),.135,.049,a)
    }
 }
}
function island(k,[x,z,w,d,h],i){
 k.wrap(mahogany,x,.049,z,w-.152,d-.133,.096,.059)
 k.wrap(teak,x,h/2,z,w-.088,d-.084,h-.123,.082)
 k.wrap(bronze,x,.123,z,w-.024,d-.017,.033,.059)
 const n=ceil(w/.069)
 for(let j=1;j<n;j++){
    const u=x+(j/n-.5)*(w-.158)
    k.box(grain(j%3===0?0x936d4c:0xaa8157),u,h*.48,z-d*.5+.039,(w-.149)/n-.022,h-.208,.058)
 }
 k.wrap(brass,x,h-.087,z,w-.026,d-.018,.033,.072)
 k.wrap(i<4?limestone:grain(0xd0a972),x,h-.041,z,w,d,.082,min(.064,d*.12))
}
export function machine(k,x,y,z,w=.9){
 // Rounded espresso-style extraction group with separate drip tray and
 // retrofitted steam wand, thermometer and twin short black handles.
 const b=(c,u,v,t,A,B,D)=>k.wrap(c,x+u,y+v,z+t,A,D,B,min(D*.25,.038),3)
 b(iron,0,.063,0,w,.124,.394)
 b(metal,0,.101,-.102,w*.962,.035,.263)
 for(let i=-8;i<=8;i++)k.box(iron,x+i*.045,y+.122,z-.118,.011,.004,.142)
 b(metal,0,.304,.12,w*.94,.427,.12)
 b(iron,0,.464,0,w,.208,.358)
 b(metal,0,.502,-.01,w+.014,.133,.399)
 b(blue,0,.522,-.202,w*.813,.06,.026)
 b(brass,0,.598,0,w+.018,.032,.393)
 for(const s of [-1,1]){
   const u=x+s*w*.229
   k.lathe(iron,u,y,z-.106,[[.295,.04],[.311,.068],[.373,.074]],10)
   k.lathe(metal,u,y,z-.106,[[.271,.013],[.293,.021],[.308,.06]],10)
   k.rod(iron,[u,y+.323,z-.114],[u-.112,y+.303,z-.312],.019,.023,13)
   k.rod(brass,[u-.112,y+.303,z-.312],[u-.115,y+.3025,z-.3174],.023,.022,13)
   k.rod(iron,[u-.115,y+.3025,z-.3174],[u-.116,y+.3023,z-.3191],.022,.0001,13)
   for(const t of [-1,0,1])k.rod(t?opal:brass,[u+t*.05,y+.51,z-.209],[u+t*.05,y+.51,z-.231],.014,.014,6)
   k.rod(iron,[u+s*.105,y+.42,z-.195],[u+s*.105,y+.42,z-.241],.022)
 }
 k.pipe(metal,[[x+.39,y+.403,z-.11],[x+.47,y+.358,z-.174],[x+.507,y+.207,z-.204]],.009)
 for(let i=-3;i<=3;i++){
   k.lathe(china(i%2?0xe2d4b4:0xe9d3a5),x+i*.112,y+.612,z+.033,[[0,.045],[.091,.038]],8)
 }
}
function pos(k,ink,x,y,z){
  k.wrap(iron,x,y+.034,z,.231,.191,.064,.027)
  k.box(bronze,x,y+.137,z,.077,.192,.073)
  k.wrap(iron,x,y+.236,z,.384,.083,.232,.026)
  k.box(screen(0x315e4d),x,y+.239,z-.043,.353,.206,.009)
  ink.plaque('tag6',x,y+.277,z-.051,.245,.076)
  for(let j=0;j<4;j++)k.box(j===1?0xda9646:0xf1cf96,x-.106+.076*j,y+.191,z-.049,.059,.043,.009)
  k.wrap(iron,x+.167,y+.039,z-.62,.121,.17,.071,.019)
  k.box(screen(0x509785),x+.167,y+.08,z-.62,.085,.016,.114)
}
function bakery(k,ink,pane,x,y,z){
 k.wrap(0x48423b,x,y+.073,z,1.477,.667,.143)
 for(const t of [-.634,.634])for(const s of [-.281,.281])k.rod(brass,[x+t,y+.092,z+s],[x+t,y+.676,z+s],.014)
 k.wrap(limestone,x,y+.708,z,1.427,.641,.072,.031)
 const side=(u,h,v)=>[x+u,y+h,z+v]
 for(const s of [-1,1]){
   pane.face(0xb1bcbb,side(-.651,.139,s*.308),side(.651,.139,s*.308),side(.651,.691,s*.308),side(-.651,.691,s*.308))
   pane.face(0xb1bcbb,side(s*.651,.139,-.308),side(s*.651,.139,.308),side(s*.651,.691,.308),side(s*.651,.691,-.308))
 }
 for(let i=0;i<2;i++){
   const h=y+.156+i*.271
   k.box(0xd6c9a8,x,h,z,1.313,.024,.589)
   k.box(opal,x,h+.186,z-.294,1.312,.014,.022)
   for(let j=0;j<5;j++){
     const a=x+j*.242-.477
     for(let l=0;l<2;l++){
       const b=z-.086+l*.219,r=.072+.008*l
       const c=[0xbd703c,0x768c55,0xb58356,0xb74d45,0x965428][(j+2*i)%5]
       k.lathe(0xf3e6c6,a,h,b,[[.013,.074],[.02,.093]],8)
       k.lathe(c,a,h,b,[[.021,r],[.103,r*.966]],10)
       k.lathe(china(0xf4d3a0),a,h,b,[[.047,r+.001],[.061,r+.001],[.109,r+.001],[.122,r*.79]],10)
       k.lathe(l?0xb4432e:c,a,h,b,[[.12,.022],[.142,.02],[.149,.011]],8)
     }
     ink.plaque('tag'+(j%3+2),a,h+.012,z-.305,.131,.046)
   }
 }
}
function pickup(k,ink){
 const y=1.003
 for(const [i,x] of [18.212,18.873].entries()){
    k.wrap(teak,x,y+.025,9.42,.527,.471,.05)
    for(let n=0;n<=i;n++){
       const a=x+n*.211-i*.098
       tumbler(k,a,y+.05,9.41,glaze[i+n+1],.177,11)
       k.rod(ivory,[a,y+.194,9.41],[a+.026,y+.291,9.401],.005)
    }
 }
 k.box(blue,18.545,y+.095,9.025,.527,.191,.042)
 ink.plaque('tag7',18.545,y+.103,8.998,.451,.131)
}
function stairBooks(k,ink,x,z,y,h,n,c){
   const box=(b,w,d,H,t,u)=>k.wrap(b,x+t,y+u,z,w,d,H,.019,2)
   for(let j=0;j<n;j++){
       const d=(j-(n-1)/2)*.242
       const r=(j%3)*.037+h
       box(glaze[(j+c)%7],.207,.182,r,d,r*.5)
       box(brass,.208,.185,.011,d,r*.861)
       box(glaze[(j+c+1)%7],.207,.187,.016,d,r)
       ink.plaque('print'+(j%3),x+d,y+r*.451,z-.097,.161,.112)
   }
}
function spool(k,ink,x,z,c){
 const h=.752
 k.wrap(mahogany,x,h*.475,z,.761,.739,h-.053,.062)
 k.wrap(limestone,x,h,z,.822,.811,.079,.076)
 k.lathe(straw,x,h,z,[[.052,.156],[.245,.177]],12)
 k.lathe(brass,x,h,z,[[.237,.148],[.259,.153]],13)
 k.lathe(stone(0xe4cfad),x,h,z,[[.244,.379],[.284,.377]],17)
 for(let j=0;j<8;j++){
   const a=-PI+j*tau/8
   tumbler(k,x+.272*cos(a),h+.284,z+.265*sin(a),glaze[(j+c)%7],.172,9)
 }
 k.lathe(brass,x,h,z,[[.279,.073],[.632,.046]],8)
 k.wrap(blue,x,h+.63,z,.463,.073,.182,.037)
 ink.plaque('tag5',x,h+.63,z-.042,.381,.155)
}
const straw=woven(0x95724f)
function stationBoard(k,ink,id,x,z){
 const h=2.778,w=id==='gift'?1.451:1.491
 k.wrap(mahogany,x,h,z,w,.079,.363,.021)
 k.box(brass,x,h,z-.043,w-.024,.339,.016)
 ink.plaque('station'+id,x,h,z-.055,w-.042,.316)
 for(const s of [-1,1]){
    const a=x+s*(w*.5-.133)
    k.rod(bronze,[a,3.49,z],[a,2.94,z],.011)
    k.lathe(brass,a,2.956,z,[[0,.021],[.041,.019],[.045,.013]],8)
 }
}
export function retail(k,ink,pane){
 for(const [j,c] of cases.entries())shelving(k,ink,...c,j)
 islands.forEach((shape,i)=>island(k,shape,i))
 for(const [index,p] of [[0,[4.618,3.78]],[1,[1.027,10.974]]])spool(k,ink,...p,index)
 shelving(k,ink,6.348,3.49,.534,1.681,1.425,7)
 // Cork runners and handles on the high display plinths.
 pos(k,ink,4.112,.977,6.391)
 pos(k,ink,12.336,1.003,9.801)
 teapot(k,2.174,.977,6.213,0x8d4935,.193)
 for(let j=0;j<2;j++)cup(k,1.937+j*.211,.977,6.053,0xe3d1ac,.101,10,true)
 k.wrap(woven(0xad8353),2.718,.985,6.249,.569,.447,.015,.027)
 k.wrap(woven(0x6c4a38),4.514,.877,11.133,.663,.381,.01,.023)
 for(let i=0;i<3;i++){
   k.wrap(mahogany,4.921+i*.216,.889,11.188,.195,.147,.039,.009)
   k.wrap(ivory,4.921+i*.216,.917,11.184,.181,.136,.021,.011)
   ink.plaque('print'+i,4.921+i*.216,.93,11.184,.17,.126,PI,PI/2)
 }
 stairBooks(k,ink,3.597,11.364,.873,.164,2,2)
 bakery(k,ink,pane,13.784,1.003,9.541)
 pickup(k,ink)
 for(const x of [12.693,16.625,17.916]){
    machine(k,x,1.125,11.804,.833)
    for(let i=0;i<3;i++)can(k,x+.633,1.127,11.706+i*.19,glaze[i+3])
 }
 for(const [x,z] of [[10.014,8.915],[13.529,6.577],[17.627,6.566]]){
    if(x<11){
       for(let j=0;j<4;j++)tumbler(k,x,1.349,z+j*.258,glaze[j],.203+j*.034)
    }else{
       stairBooks(k,ink,x,z,1.12-(x>15?.031:0),.213,x>15?8:6,x>15?1:2)
    }
 }
 for(let j=0;j<4;j++){
    const x=14.668+j*.246
    can(k,x,1.132,11.797,glaze[j],.101,.333)
    k.box(0xc9ad72,x,1.11,11.79,.182,.027,.179)
 }
 for(let j=0;j<9;j++){
   const x=12.119+j*.779
   k.box(cane,x,2.99,12.641,.106,1.165,.092)
 }
 k.box(teak,14.091,2.17,12.549,3.567,1.61,.151)
 ink.plaque('bar',14.091,2.17,12.465,3.493,1.556)
 k.box(teak,17.764,2.17,12.551,2.866,1.615,.151)
 ink.plaque('gifts',17.764,2.17,12.466,2.65,1.453)
 k.wrap(green,4.526,2.764,11.991,1.293,.144,.637,.026)
 ink.plaque('cards',4.526,2.764,11.914,1.213,.56)
 stationBoard(k,ink,'gift',stations.gift.x-.246,6.365)
 stationBoard(k,ink,'bar',stations.bar.x+.439,6.561)
 // The narrowest part of the route is to the viewer's right of this
 // column. A plaque on the counter would be hidden by a waiting guest.
 const u=5.954,h=1.617,d=6.371
 k.box(mahogany,u,h,d+.015,.349,.578,.036)
 k.box(brass,u,h,d-.005,.339,.567,.01)
 const face=(s,t)=>[u-s*.327,h+t*.555,d-.015]
 ink.polygon('behind',[face(-.5,-.5),face(.5,-.5),face(.5,.5),face(-.5,.5)],
   [[0,1],[0,0],[1,0],[1,1]])
 for(let i=0;i<4;i++){
    const x=3.019+i*.152
    packet(k,ink,x,1.225,6.616,i%3)
    k.box(teak,x,1.099,6.616,.152,.243,.198)
 }
}

