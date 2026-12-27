// The T1 and T3 arrivals halls have meeting parties and information
// counters. Coordinate the visitor, handle, sign and glass positions with
// the same survey. Names on the cards and digital boards are fictional.
import {Fittings} from './handwork.js'
const {PI,cos,sin}=Math
const y0=4.18,y1=10.1,tau=PI*2
const chrome=0xb6bbba,mid=0x5c6668,dark=0x252c2e,band=0x212934
const ivory=0xe6dfcf,strip=0xffeacc,seal=0x262527,moss=0x166458
const tones=[0x984730,0x24545f,0xc5af87,0x384559,0xecddb7,0xdb693c]
const desks=[
 [0,y0,-172.962,PI,11.282,1,0],
 [-25.743,y0,-172.63,PI,10.283,1,-1],
 [25.743,y0,-172.63,PI,10.283,1,1],
 [-48.619,y0,-172.63,PI,9.853,1,1],
 [48.619,y0,-172.63,PI,9.853,1,-1],
 [-116.134,y0,365.123,0,7.75,3,0],
 [116.134,y0,365.123,0,7.75,2,0],
 [139.426,y1,276.182,-PI/2,7.75,2,1]
]
// Anchor points refer to foot level, expressed in the surveyed frame.
// Resolution is independent of icon visibility and draw calls.
export const welcome=[]
// Waiting parties behind the platform doors. The ledge is airside
// scenery. Players transfer up to the train through the landside lift.
for(const [x,v] of [[-167.676,271.42],[167.132,311.26]]){
 for(const side of [-1,1])for(let i=0;i<6;i++){
   const j=[-16.282,-9.849,-5.348,4.428,10.592,16.412][i]
   const gate=group(x+side*(i%2===0?5.23:5.56),17.214,v+j,-side*PI*.5)
   gate('platform',0,0,i%3===0?.294:-.073,{platform:true,suitcase:i%2===0,phone:i%3===1})
 }
}
function group(u,y,v,a=0){
 const c=cos(a),s=sin(a)
 return function add(kind,x,z,d=0,extra={}){
    const point={kind,u:u+c*x-s*z,v:v+s*x+c*z,y,a:a+d,...extra}
    welcome.push(point)
    return point
 }
}
function counter(desk,idx,f){
 const [u,y,v,a,w,terminal,dir]=desk
 f?.frame(u,y,v,a)
 const add=f?null:group(u,y,v,a)
 const spacing=w>10.8?3.942:w>9?3.012:2.286
 if(f){
    const n=Math.max(2,Math.round(w/3))
    for(let j=0;j<n;j++){
       const x=w*((j+.5)/n-.5),main=j===0||j===n-1
       // Align the displayed queue status to the existing three- and
       // four-screen configurations, including the closed desks.
       const live=main&&(!dir||Math.sign(x)===dir)
       f.box(main?0x203855:0x163343,x,1.498,-.291,.699,.411,.011,7)
       f.box(live?0x116554:0x55646b,x,1.394,-.301,.568,.111,.009,7)
       f.box(main?0xf2ca6a:0x72d6bb,x+.311,1.547,-.303,.009,.247,.011,7)
       f.label(main?'T'+terminal+'     •     '+(j===0?'01':'02'):'Changi   Airport',x,1.563,-.309,.548,.115,'way')
       f.label(main?live?'WELCOME':'CLOSED':idx===0?'ARRIVALS':'INFORMATION',x,1.393,-.314,.491,.077,'transit')
    }
 }
 for(const lane of [-1,1]){
   const x=spacing*lane
   const open=dir===0||dir===lane
   const accent=open?0x3edcaf:0x795c45
   if(!f){
      if(!open)continue
      const talk=idx%3===0||lane<0
      add('host',x-.127*lane,1.411,0,{fitted:talk,terminal,counter:true,gesture:lane>0?1:-1})
      add('line',x+.131*lane,-1.371,PI-.053*lane,{suitcase:idx%2===0||lane<0})
      if((idx+lane)%3!==0)add('line',x-.212,-2.723,-PI-.071,{suitcase:lane>0,phone:lane<0})
      if(lane===-1||idx===6)add('line',x+.096,-3.978,PI-.11,{suitcase:true})
      continue
   }
   // Raised bell, lighted number, guide leaflets, embedded service
   // light and the slim keyboard behind the high counter.
   f.box(0x212729,x,2.115,.403,.505,.319,.095,2)
   f.box(accent,x,1.938,.393,.49,.033,.088,7)
   f.label(String(lane<0?'01':'02'),x,2.118,.344,.406,.204,'transit')
   const key=x-.127*lane
   f.box(0x655044,key,1.024,.891,.914,.067,.359,14)
   f.box(dark,key,1.071,.895,.438,.026,.193)
   for(let i=0;i<4;i++)f.box(mid,key,1.081,.844+.036*i,.403,.008,.014)
   f.box(mid,key+.319,1.076,.893,.065,.042,.113)
   f.box(0xd8c9af,x-lane*.681,1.282,-.513,.312,.192,.112)
   for(let i=0;i<3;i++){
     f.box([0x446680,0xb98a61,0x255856][i],x-lane*(.709-i*.032),1.39+i*.047,-.548+.033*i,.201,.138,.021)
   }
   f.box(chrome,x+lane*.429,1.204,-.517,.114,.032,.136)
   f.post(open?moss:mid,x+lane*.429,1.223,-.517,1.278,.046,2,8,.025)
   if(!open)continue
   const length=w<8?3.384:3.921
   for(const j of [-1,1]){
      let px=x+.798*j
      for(let k=0;k<3;k++){
        const z=-1.079-length*k*.5
        f.post(mid,px,.017,z,.059,.174,2,9,.119)
        f.post(chrome,px,.059,z,.943,.037,2,8)
        f.post(dark,px,.864,z,1.019,.058,2,8)
        f.post(chrome,px,1.019,z,1.032,.057,2,8)
      }
      f.wall(px,-1.079-length*.5,.105,length+.09,1.017,'retractable belt')
      for(let j=0;j<2;j++){
         const a=-1.079-length*j*.5
         // A loaded webbing strap sags fractionally between stanchions.
         for(let n=0;n<3;n++){
            const h=n=>.945-.04*sin(n/3*PI)
            const d=n=>a-n/6*length
            f.q(0,band,[px,h(n),d(n)],[px,h(n+1),d(n+1)],[px,h(n+1)-.069,d(n+1)],[px,h(n)-.069,d(n)])
         }
      }
   }
   let px=x+lane*.798
   f.box(dark,px,1.189,-1.079-length,.364,.336,.067)
   f.label('QUEUE',px,1.233,-1.123-length,.308,.066,'way')
   f.label('HERE',px,1.139,-1.123-length,.276,.062,'transit')
 }
}
// Four 75 cm wide carts parked with arriving luggage, two lockers
// alongside the T3 link doorway. Leave the central path to the hotel.
const carts=[
 [-132.91,y0,294.223,2.57,1],[-123.645,y0,294.893,3.826,4],
 [-128.47,y0,341.552,-1.38,0],[-120.161,y0,347.655,2.852,3],
 [129.317,y0,344.813,1.244,4],[121.641,y0,359.837,.631,5],
 [12.912,y0,-151.15,.347,2],[-21.861,y0,-156.992,-.629,4],
 [32.135,y0,-141.894,2.683,3],[-34.773,y0,-162.74,2.949,5],
 [-133.419,y1,302.842,2.374,0],[-141.736,y1,320.124,.136,1],
 [124.818,y1,249.683,1.39,2]
]
function caseOn(f,x,y,z,w,h,d,index){
 const colour=tones[index%tones.length]
 f.box(seal,x,y+h*.51,z,w-.011,h-.033,d-.017)
 for(const side of [-1,1]){
   f.box(colour,x,y+h*.51,z+d*.27*side,w,h,d*.461,2)
   for(let j=-2;j<=2;j++)f.box(colour,x+j*w*.162,y+h*.51,z+d*.511*side,.033,h*.784,.016)
   for(const t of [-1,1])f.box(seal,x+w*.427*side,y-.021,z+t*d*.359,.051,.065,.052)
 }
 f.box(dark,x,y+h+.026,z,.157,.027,.052)
 f.box(ivory,x+w*.269,y+h*.83,z-d*.555,w*.19,h*.187,.013)
 f.box(mid,x+w*.269,y+h*.86,z-d*.58,w*.11,h*.022,.009)
}
function trolley(f,cart){
 const [u,y,v,a,n]=cart
 f.frame(u,y,v,a)
 f.box(mid,0,.167,0,.651,.067,.924,2)
 f.box(dark,0,.214,0,.6,.037,.885)
 for(const i of [-1,1]){
   for(const k of [-1,1]){
     const x=.259*i,z=k*.371
     f.rod(dark,[x-.031,.067,z],[x+.031,.067,z],.067,2,8)
     f.box(mid,x,.117,z,.077,.103,.046)
     f.box(chrome,x,.067,z,.071,.051,.051)
   }
   f.rod(chrome,[i*.292,.191,.291],[i*.292,.998,.496],.023)
   f.rod(mid,[i*.308,.195,-.428],[i*.308,.195,.466],.023)
   f.box(dark,i*.289,.222,-.443,.081,.113,.073)
 }
 f.rod(dark,[-.314,.992,.497],[.314,.992,.497],.029)
 f.box(chrome,0,.821,.46,.572,.213,.031,2)
 f.box(moss,0,.815,.481,.539,.181,.021)
 f.box(0xf0e5d6,0,.863,.495,.401,.027,.008)
 f.box(0x95aaa5,0,.793,.495,.327,.016,.009)
 caseOn(f,0,.288,.15,.479,.677,.289,n)
 caseOn(f,0,.288,-.211,.404,.491,.266,(n+2)%6)
 for(const x of [-.217,.217])f.box(0x49322a,x,.624,.161,.036,.686,.323)
 f.wall(0,.017,.667,.962,1.014,'trolley')
}
const cards=[
 [-131.779,y0,294.913,2.741,'NG  •  SOH'],[-124.608,y0,294.617,3.654,'MR LEE'],
 [-121.273,y0,340.399,2.407,'KOH'],[-119.987,y0,340.834,-2.87,'TAN  &  LIM'],
 [125.41,y0,341.753,3.429,'RAMAN'],[121.74,y0,341.49,2.661,'S. CHEN'],
 [5.872,y0,-164.712,.227,'M. LI'],[-6.527,y0,-163.472,-.333,'A. WONG'],
 [30.802,y0,-162.794,.148,'S. TAN'],[-33.82,y0,-162.653,-.059,'MEI  •  LIN']
]
function board(f,card){
 const [u,y,v,a,text]=card
 f.frame(u,y,v,a)
 // The standard commuter hand grips a pole at (.245, 1.34, -.37).
 f.post(0xa57651,.245,1.204,-.37,1.865,.014,2,7)
 f.box(mid,.245,1.946,-.388,.651,.249,.021)
 f.box(ivory,.245,1.946,-.403,.632,.232,.011)
 f.box(0xc49559,.245,2.031,-.414,.556,.013,.008)
 f.label(text,.245,1.922,-.421,.582,.084,'ink')
}
const pylons=[
 [5.471,y0,-166.361,PI,'T1'],[-118.4,y0,340.037,PI,'T3'],[123.414,y0,340.023,PI,'T2'],
 [-132.19,y0,296.421,PI,'T3'],[-132.25,y1,296.457,PI,'T3']
]
function point(f,[u,y,v,a,t]){
 f.frame(u,y,v,a)
 f.box(mid,0,.026,0,1.003,.059,.539,2)
 f.box(0x302c28,0,1.236,0,.864,2.396,.359)
 for(const side of [-1,1]){
   f.box(0xcdb08b,side*.413,1.212,0,.048,2.379,.412,2)
   f.box(0xffe3b6,side*.384,1.651,-.191,.018,1.271,.021,7)
 }
 f.box(0x242b34,0,1.564,-.191,.724,1.624,.029)
 f.label(t,0,2.088,-.223,.591,.314,'transit')
 f.box(moss,0,1.656,-.218,.711,.323,.021)
 f.label('Meeting',0,1.699,-.237,.672,.116)
 f.label('Point',0,1.574,-.237,.672,.109)
 f.label('接机处',0,1.357,-.238,.542,.118,'transit')
 f.box(0xf3e2cb,0,1.035,-.214,.56,.34,.024)
 // Arrows and the standard two figures under a common dot.
 for(const i of [-1,1]){
   f.post(moss,.099*i,.933,-.248,1.048,.058,0,8,.049)
   f.post(moss,.099*i,1.061,-.248,1.123,.035,0,9)
 }
 f.box(0xffd7a6,0,.124,-.213,.77,.039,.046,7)
 f.wall(0,0,.873,.389,2.42,'meeting point')
}
function groupOfSeats(x,y,z,a,n,slots){
 for(const [i,d] of slots)group(x,y,z,a)('seat',((n-1)*.5-i)*.613,.431*d,d>0?PI:0,{fitted:i%2===1})
}
// Place guests only on the actual slatted seats, not in the surrounding
// space. Back-to-back rows and their armrests remain physically distinct.
for(const sign of [-1,1]){
 for(const [i,x] of [16.24,23.284,47.553,54.572].entries()){
   const m=i%2===1
   groupOfSeats(x*sign,y0,-158.77,0,7,m?[[0,1],[5,-1]]:[[2,1],[3,1],[6,-1]])
   groupOfSeats(x*sign,y0,-150.581,0,7,m?[[4,1],[5,1],[3,-1]]:[[2,1],[4,-1]])
 }
 for(const [i,x] of [102,110.4,125.6,134.2].entries()){
   groupOfSeats(x*sign,y0,356.88,0,6,i%2===0?[[1,-1],[4,1]]:[[0,1],[2,-1],[3,-1]])
 }
 for(const [i,x] of [97.5,115.23,132.65].entries())groupOfSeats(x*sign,y1,360.4,0,6,i===0?[[0,1],[3,-1]]:[[3,-1],[4,-1],[4,1]])
}
for(const z of [252.17,270.611,282.727,295.839,321.476])groupOfSeats(133.432,y1,z,PI*.5,8,[[1,1],[2,1],[3,-1],[6,1]])
groupOfSeats(-141.886,y1,323.484,PI*.5,7,[[1,1],[5,1],[3,-1]])
for(let j=0;j<cards.length;j++){
 const [u,y,v,a]=cards[j]
 group(u,y,v,a)('card',0,0,0,{fitted:j%4===0})
}
for(const [i,d] of desks.entries())counter(d,i)
for(const [u,y,v,a,n] of [
 [-123.864,y0,296.592,3.48,'host'],[-131.118,y0,295.86,2.098,'line'],
 [-130.591,y0,296.88,-.885,'line'],[-124.313,y1,295.019,3.113,'host'],
 [-131.22,y1,295.605,2.796,'line'],[-124.49,y1,296.94,.012,'line'],
 [-128.62,y0,342.394,-.933,'line'],[-119.649,y0,346.449,2.798,'line'],
 [-126.971,y0,342.774,-1.109,'host'],[-127.122,y0,341.677,-1.879,'line'],
 [123.611,y0,341.457,3.095,'line'],[129.154,y0,343.719,2.941,'line'],
 [130.419,y0,343.971,2.53,'line'],[129.872,y0,342.914,-.994,'host'],
 [4.85,y0,-164.74,.307,'line'],[-4.176,y0,-163.528,-.216,'line'],
 [-12.328,y0,-166.788,.764,'line'],[12.67,y0,-150.217,1.27,'line']
])group(u,y,v,a)(n,0,0,0,{fitted:n==='host',suitcase:n==='line',open:n==='host'})
for(const [u,v,a,fitted=false] of [[21.51,-36.793,1.337,true],[21.483,-26.451,1.889],
   [-21.578,-33.573,-1.941,true],[-21.591,-32.473,-1.518],[-21.426,-17.916,-1.249]]){
  group(u,y0,v,a)('window',0,0,0,{shopping:true,fitted})
}
function passage(f){
 // Arrivals underpass. Coordinate the wayfinding and the light troughs
 // with the 4.805 m curtain-wall pitch in jewel_dome.py. Keep both
 // trolley lanes and the centre of the floor entirely unobstructed.
 f.frame(0,y0,0)
 const z=-121.207,lead=0x706e64
 f.box(dark,0,3.388,z,8.766,1.132,.194)
 f.box(0xb59664,0,3.953,z,8.718,.041,.247,2)
 f.box(0xffedce,0,2.814,z,8.656,.034,.118,7)
 for(const s of [-1,1]){
    f.post(chrome,s*3.282,3.935,z,4.622,.031,2)
    f.box(lead,s*3.282,4.463,z,.238,.091,.245)
    f.box(0x504538,s*4.274,3.379,z,.108,1.053,.205,2)
 }
 f.label('↑    Jewel    •    Rain Vortex',0,3.597,z-.11,7.868,.461,'transit')
 f.label('星耀樟宜      雨漩涡     •     Forest Valley',0,3.123,z-.114,7.891,.281)
 f.label('↑    Terminal  1    Arrivals',0,3.597,z+.11,7.868,.461,'transit',PI)
 f.label('一号航站楼      抵达厅    •    Taxi    •    Pick-up',0,3.123,z+.114,7.891,.28,'way',PI)
 for(const s of [-1,1]){
    const x=s*9.163
    f.box(0x735f4e,x-.151*s,.159,-111.206,.149,.318,43.218,14)
    f.box(0xefe7da,x-.192*s,.417,-111.206,.071,.026,43.157,7)
    f.box(lead,x-.017*s,1.321,-111.206,.326,.061,43.189,2)
    f.box(0xb59664,x-.183*s,1.281,-111.206,.076,.057,43.187,2)
    f.box(0x887665,x-.248*s,1.054,-111.206,.067,.067,43.191,2)
    f.box(chrome,x-.271*s,1.093,-111.206,.061,.085,43.202,2)
    f.box(0x65696b,s*8.872,4.451,-111.206,.571,.19,43.39,2)
    f.box(0xfff0d9,s*8.678,4.335,-111.206,.17,.042,43.386,7)
    // Two clear laminate strips run the length of each window.
    for(let j=0;j<9;j++){
       const z=-89.58-(j+.5)*4.805
       for(const y of [1.606,1.667])f.box(0xc1bbaa,x-.068*s,y,z,.031,.025,4.473)
       for(const q of [-1,1]){
          f.box(lead,x-.165*s,1.045,z+q*1.596,.154,.067,.062,2)
       }
       for(let k=0;k<=7;k++)f.box(k%2?0x867463:0x65594b,s*(6.978+k*.197),4.473,z,.126,.161,4.759,14)
       f.box(0x6f675c,x-.14*s,.789,z+2.404,.061,.88,.052,2)
    }
    for(const w of [6.218,6.49]){
       f.box(w<6.3?0xad8c5e:0x887052,s*w,.009,-109.448,.046,.015,46.352,2)
    }
    f.box(0x665e50,s*6.347,.007,-109.448,.203,.012,46.342)
 }
}
function hotelSpans(f,upper){
 f.frame(-121.655,0,274.689,PI+.02322)
 const x=6.131,deck=upper?13.377:9.592,span=18.313/8
 // The lower path is open-sided outside the hotel canopy. Service
 // fittings return at the columns already modelled on the upper deck.
 for(let j=0;j<8;j++){
    const z=-span*(j+.5)
    f.box(0x857765,x,deck-.077,z,5.184,.125,.481,14)
    f.box(0xa68459,x,deck-.116,z+.234,5.214,.081,.026,2)
    f.box(0x645643,x,deck-.123,z-.234,5.214,.079,.026,2)
    for(let s of [-1,1]){
       const u=x+1.423*s
       f.post(leadWarm,u,deck-.188,z,deck-.132,.17,2,10)
       f.post(0xffe7bd,u,deck-.209,z,deck-.188,.114,7,10)
       const side=x+2.456*s
       f.box(0x746c60,side,deck-.076,z,.071,.094,span,2)
       f.box(0xe0b581,side,deck-.129,z,.041,.035,span,7)
       if(!upper&&j>1){
          f.box(0x665445,x+2.704*s,4.334,z-.994,.22,.289,.219,2)
          f.box(0xf4d6a3,x+2.704*s,4.496,z-.994,.179,.034,.18,7)
       }
    }
 }
}
const leadWarm=0x6a5544
export function arrivals(root,sg,mats,placards,items){
 for(const [terminal,y] of [[1,y0],[3,y0],[2,y0],[2,y1],[3,y1]]){
   const f=new Fittings(sg,'T'+terminal+' • arrivals and greetings L'+(y===y0?1:2),placards)
   function inZone([u,h,v]){
      return y===h&&terminal===(v<0?1:u<0?3:2)
   }
   if(terminal===1)passage(f)
   if(terminal===3)hotelSpans(f,y===y1)
   for(const [i,d] of desks.entries())if(inZone(d))counter(d,i,f)
   for(const cart of carts)if(inZone(cart))trolley(f,cart)
   for(const card of cards)if(inZone(card))board(f,card)
   for(const marker of pylons)if(inZone(marker))point(f,marker)
   f.finish(root,mats,104,items)
 }
}
