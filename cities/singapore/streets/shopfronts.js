// Recessed service bays and alcoves beneath the Clarke Quay godowns.
// Project into the footprint with bevelled walls to avoid neighbouring
// shops in the short, acute corners. The counter sits on the solid edge.
import {random,tau} from './kit.js'
const {abs,sin,cos,min,floor}=Math
const black=0x201c19,wood=0x80543a,brass=0xbc9356,bronze=0x75553a,stone=0xc6b797
const board=0x192722,lip=0x271e18,copper=0x975532,paper=0xeacb8b
const light={r:2.416,g:1.507,b:.524},ginger={r:1.112,g:.377,b:.083}
const shelf=[0x987244,0x435837,0xb66532,0x41796b,0xa83d29,0x6d3e23,0x773529]
const palette=[[0x683c2d,0xc26b3f,0x3b2921],[0x885732,0xa97343,0x322a25],
 [0x375654,0x456465,0x202724],[0x773832,0x97392f,0x382821],[0x634b38,0x665e4b,0x2b2927]]
const canopyColours=[0xb6422b,0x6c8070,0xb99357,0x7c2731,0x1e4649]
function potted(F,x,h,v,seed,scale){
   const {k,p}=F
   const r=random(seed)
   const q=(u,y,d)=>p(x+u*scale,h+y*scale,v+d*scale)
   k.rod(seed%2?0x714336:0x41413d,q(0,0,0),q(0,.388,0),.167*scale,.263*scale,7)
   k.rod(0x8f775e,q(0,.337,0),q(0,.394,0),.26*scale,.26*scale,7)
   const colors=[0x49622d,0x69883f,0x357045,0x366334,0x273e29,0x688444]
   for(let i=0;i<19;i++){
      const a=tau*r(),c=cos(a),s=sin(a),len=.176+r()*.199
      const w=.039+.059*r(),y=.697+.651*r(),l=colors[i%6]
      const A=q(c*.042,.343,s*.042),B=q(c*len*.616,y-.133,s*len*.616)
      const C=q(c*len,y-.028-r()*.241,s*len)
      for(const d of [-1,1]){
         const P=q(c*len*.553-d*w*s,y-.175,s*len*.553+d*w*c)
         k.face(l,A,P,C,B,d===1?.745:1.131)
      }
   }
}
function hanging(F,u,h,v,paper,n){
   const {k,p}=F
   const cylinder=(color,y,Y,r,R)=>k.rod(color,p(u,y,v),p(u,Y,v),r,R,7)
   cylinder(black,h,3.146,.013,.012)
   if(paper){
      cylinder(brass,h-.076,h+.042,.169,.139)
      cylinder(ginger,h-.253,h-.018,.226,.167)
      cylinder(0xc23922,h-.474,h-.253,.161,.226)
      cylinder(brass,h-.539,h-.47,.122,.161)
      cylinder(paper,h-.567,h-.538,.095,.118)
      cylinder(0xac3629,h-.749,h-.562,.024,.016)
   }else{
      cylinder(0x554231,h-.158,h,.099,.062)
      cylinder(n%2?copper:black,h-.244,h-.142,.24,.094)
      cylinder(light,h-.26,h-.242,.219,.227)
      cylinder(light,h-.343,h-.254,.054,.094)
   }
}
function cabinet(F,u,h,v,w,kind,n,detail){
   const {box,panel}=F
   const C=kind===1?0x374037:kind===2?0x193231:0x433027
   panel(C,u,h,v,w,1.864)
   for(const y of [-.864,-.413,.04,.498,.893]){
      panel(y>.86?stone:wood,u,h+y,v+.089,w+.037,.052)
      panel(ginger,u,h+y-.029,v+.094,w-.062,.012)
   }
   for(let i=0;i<3;i++)panel(wood,u+(i-1)*(w*.5-.035),h,v+.093,.044,1.911)
   const rng=random(n)
   for(let i=0;i<4;i++){
      const m=detail?8:5,H=h-.857+.452*i
      for(let j=0;j<m;j++){
         const x=u+w*((j+.5)/m-.5)+.022*rng(),height=.183+.145*rng()
         const c=shelf[floor(rng()*shelf.length)]
         const r=(kind===2?.78:.535)*w/m
         panel(c,x,H+height*.5,v+.116,r,height)
         if(detail){
            panel(c,x,H+height+.034,v+.127,r*.366,.09)
            panel(i%2?paper:0xafa48d,x,H+.094,v+.13,r*.889,.089,.717)
         }
      }
   }
   if(detail)for(const z of [-.719,-.004,.718])box(wood,u+z*w*.413,h+.001,v+.153,.05,1.934,.15)
}
function menu(F,u,y,v,w,seed){
   const {panel,box}=F
   panel(0xad8354,u,y,v,w,.959)
   panel(board,u,y,v+.012,w-.065,.895)
   const rng=random(seed)
   panel(paper,u,y+.323,v+.021,w*.57,.061)
   for(let j=0;j<6;j++){
      const h=y+.179-.088*j
      const a=w*(.21+.236*rng())
      panel(j%3?0xbcb692:0xe7d799,u-w*.363+.5*a,h,v+.025,a,.024,.739)
      panel(0xb9c996,u+w*.296,h,v+.025,w*.127,.029,.815)
   }
   box(wood,u,y-.471,v+.032,w,.046,.093)
}
function service(F,c,w,seed,kind){
   const {k,p,panel,box,rod}=F
   const r=.34*w
   const [paint,accent]=palette[kind]
   const t=kind===3?stone:kind===1?wood:0x875533
   // Brass kick plates, open slatted joinery and a projecting counter lip.
   box(paint,c,.543,-.062,r*2,.833,.259)
   box(lip,c,.992,-.045,r*2+.121,.089,.511)
   box(t,c,1.062,-.044,r*2+.152,.061,.521)
   panel(brass,c,.209,.083,r*2-.054,.069)
   panel(brass,c,.903,.083,r*2-.054,.023)
   const count=floor(w/.242)
   for(let j=0;j<count;j++){
      const u=c+r*((j+.5)*2/count-1)
      panel(accent,u,.558,.083,r*1.52/count,.563,.81)
      panel(paint,u-.032,.566,.09,.015,.564,1.624)
   }
   // Taps, dispensers or espresso machine. All stay behind the counter.
   const side=seed%2?1:-1
   if(kind===2||kind===3){
      const x=c+side*.601*r
      for(let i=0;i<2;i++){
         const u=x+i*side*.297,y=1.312+.239*i
         k.rod(brass,p(u,1.089,-.054),p(u,y,-.054),.147,.151,9)
         for(let j=0;j<(i?5:3);j++)k.rod(wood,p(u,1.138+.087*j,-.054),p(u,1.158+.087*j,-.054),.156,.156,9)
         k.rod(paper,p(u,y,-.054),p(u,y+.031,-.054),.159,.012,9)
      }
   }else if(kind===1||kind===4){
      const x=c+side*.541*r
      box(0x434645,x,1.238,-.064,.698,.282,.393)
      box(0x878982,x,1.377,-.06,.669,.114,.409)
      box(0x514f45,x,1.521,-.046,.481,.177,.237)
      for(const s of [-1,1]){
        box(black,x+s*.196,1.352,.154,.119,.143,.058)
        k.rod(0xc3c4b8,p(x+s*.196,1.093,.096),p(x+s*.196,1.211,.096),.041,.058,6)
      }
   }else{
      const x=c+side*.52*r
      for(let j=-1;j<=1;j++){
         const u=x+j*.199
         rod(brass,[u,1.087,-.038],[u,1.483,-.038],.032)
         rod(brass,[u,1.421,-.04],[u,1.411,.086],.029)
         box(j===0?0xb34428:black,u,1.556,-.037,.062,.145,.063)
      }
   }
   for(const k0 of [0,1,2]){
      const a=c-side*(.336*r+.168*k0)
      k.rod(k0===1?0xe4d4b1:0xb47027,p(a,1.088,.048),p(a,1.217,.048),.048,.056,6)
      k.rod(0xe9d49b,p(a,1.19,.048),p(a,1.224,.048),.056,.057,6)
   }
   if(seed%4===2)menu(F,c-side*(r+.275),1.367,.079,.588,seed)
}
function diner(F,c,w,seed,kind){
   const {k,p,panel,box}=F
   const color=palette[kind][0]
   box(wood,c,.788,-.861,w*.571,.074,.64)
   box(lip,c,.691,-.882,w*.569,.117,.581)
   for(const s of [-1,1]){
      const x=c+s*(w*.214)
      box(black,x,.407,-.848,.098,.692,.099)
      box(black,x,.193,-.848,.139,.116,.538)
      // Low chair backs are visible below the broad glass transom.
      const z=-.455
      box(color,x,.489,z,.421,.093,.373)
      box(color,x,.724,z+.176,.438,.416,.062)
      for(const side of [-1,1])box(wood,x+side*.175,.355,z,.039,.41,.241)
      k.rod(0xdec599,p(x,.828,-.878),p(x,.865,-.877),.152,.172,7)
      k.rod(stone,p(x-.219,.826,-.824),p(x-.219,.996,-.824),.034,.039,6)
   }
   box(brass,c,.149,.023,w-.081,.041,.112)
   panel(lip,c,.387,.034,w-.081,.258)
   for(let j=-2;j<=2;j++){
      const x=c+j*(w-.141)*.25
      const frame=kind===2?0x346356:kind===3?0x93312c:0x423929
      box(frame,x,1.688,.012,.047,2.893,.093)
      panel(0x918671,x,1.684,.058,.013,2.046)
      if(j===0)for(const s of [-1,1])box(brass,x+s*.064,1.231,.082,.029,.368,.047)
   }
   panel(0x453a2c,c,2.538,.083,w,.091)
}
export function profile(F,c,seed,name){
   const [wx,,wz]=F.p(c,0)
   const du=wx+4066.125,dv=wz+1694
   const a=.917*du+.399*dv,b=.917*dv-.399*du
   const side=sin(F.yaw-.410179),facing=-cos(F.yaw-.410179)
   const inside=abs(a)<11.69&&a*side< -1.8&&abs(side)>.653||abs(b)<11.69&&b*facing< -1.8&&abs(facing)>.653
   const kind=classify(name)
   const serviceBay=kind!==4&&(inside||seed%7===5)
   return {inside,serviceBay,kind}
}
function classify(name){
   if(/TAPROOM|NIGHT|ICE|CANDLE|WHARF|CLUB|WEST|LOFT|MARINER/.test(name))return 0
   if(/CAFE|COFFEE|HONEY|KOPI|CHĀ|TROPICAL|FLORA|LILY/.test(name))return 1
   if(/KITCHEN|ROAST|RIVER HOUSE|CHOPSTICKS|SPICE|RAINTREE|LEMON/.test(name))return 2
   if(/DUMPLING|WOK|NANYANG|南|包|港|乡|海|LANTERN|BAMBOO/.test(name))return 3
   return 4
}
export function kitchenFront(F,c,w,h,seed,col,name,labels){
   const {k,p,panel,box}=F
   const X=w-.594,a=X*.5
   const {inside,serviceBay,kind}=profile(F,c,seed,name)
   const [,accent,tile]=palette[kind]
   const depth=min(2.148,X*.441),height=3.143
   const A=c-a,B=c+a
   const x0=c-.32*X,x1=c+.32*X
   panel(col,c,(height+h)*.5,0,w,h-height)
   panel(tile,c,-.462,0,w,1.199)
   // Top, rear wall, cheeks and floor return reveal depth from both ends.
   panel(tile,c,height*.5,-depth,.641*X,height+.092)
   for(const [x,y] of [[A,x0],[B,x1]]){
      k.face(shade(kind),p(x,.079,0),p(y,.079,-depth),p(y,height,-depth),p(x,height,0))
      panel(bronze,x,1.577,.026,.102,3.124)
      panel(black,x,1.45,.036,.036,2.783)
   }
   k.face(0x816852,p(A,.116,.021),p(B,.116,.021),p(x1,.116,-depth),p(x0,.116,-depth))
   k.face(0x32261e,p(A,height,0),p(B,height,0),p(x1,height,-depth),p(x0,height,-depth))
   for(const s of [-1,1]){
      panel(col,c+s*(w-.293)*.5,1.331,0,.311,3.714)
   }
   const back=-depth+.034
   if(kind&&inside)larder(F,c,X,back,kind,seed,labels)
   else{
      cabinet(F,c-.113*X,1.656,back,X*.285,kind,seed,inside)
      menu(F,c+.178*X,1.875,back,.189*X,seed)
   }
   panel(0x6b4127,c,.598,back,.614*X,.917)
   panel(accent,c,.538,back+.014,.599*X,.629)
   panel(brass,c,1.096,back+.03,.619*X,.133)
   const dz=-depth*.599
   for(const s of [-1,1])hanging(F,c+s*.228*X,2.487+sin(seed+s)*.144,dz,kind===3?paper:0,seed)
   panel(0x332920,c,2.902,.057,X,.411)
   for(let i=-2;i<=2;i++){
      const z=c+i*X*.197
      panel(accent,z,2.931,.076,X*.187,.273)
      panel(seed%3===1?0xc78d4f:0x344341,z,2.927,.082,X*.158,.207,.744)
   }
   if(serviceBay)service(F,c,X,seed,kind)
   else diner(F,c,X,seed,kind)
   // Relief stays close to the jamb to preserve clear pedestrian paths.
   if(inside||seed%5===1){
      const s=seed%2?1:-1
      potted(F,c+s*(a-.19),.089,.208,seed*3973,.787)
      if(seed%4===0)potted(F,c-s*(a-.21),.089,.196,seed*7787,.624)
   }
   if(inside&&seed%3===1){
      const u=c+a-.097,y=2.247
      box(black,u,y,.316,.068,.542,.587)
      box(canopyColours[kind],u,y,.303,.073,.484,.515)
      for(const s of [-1,1]){
         const x=u+s*.041
         k.face(light,p(x,y-.116,.352),p(x,y-.093,.456),p(x,y+.086,.423),p(x,y+.139,.217))
      }
   }
}
const shade=n=>n%2?0x503929:0x372e26


function larder(F,c,X,v,kind,seed,labels){
   const {k,p,panel,rod,box}=F
   const left=c-X*.134,w=.341*X,x=c+.181*X,blackboard=X*.193
   const b=kind===1?0x714b34:kind===3?0xab3924:0x213d37
   if(kind===4){
      // Upholstered banquette under a wall panel and picture frame.
      panel(0x504239,c,1.534,v,.624*X,2.851)
      panel(0x69372a,c,.738,v+.227,.622*X,.682)
      for(const s of [-1,0,1]){
         const u=c+s*X*.166
         panel(0xc4a45c,u,1.935,v+.014,X*.123,.883)
         panel(0xe0c990,u,1.938,v+.029,X*.112,.822)
         for(let j=0;j<11;j++){
            const d=u+.046*X*cos(j*2.386)
            panel(j%2?0x37645c:0xaf583a,d,1.927+.214*sin(j*4.891+s),v+.038+j*.003,.044,.248)
         }
      }
      return
   }
   if(kind===1){
      panel(0x917267,c,1.638,v,.628*X,2.716)
      for(let j=0;j<4;j++){
         const y=1.149+.386*j
         box(0x392b23,left,y,v+.128,w+.094,.057,.266)
         for(let i=0;i<6;i++){
            const u=left+w*((i+.5)/6-.5)
            const h=.198+.036*sin(2.789*i-j*4.193)
            const C=[0x665246,0x9a654d,0xcba774,0x4a5d56][(i+j+seed)%4]
            box(C,u,y+h*.5+.03,v+.153,w*.131,h,.084)
            panel(0xe9d7ae,u,y+h*.527+.027,v+.204,w*.071,.085)
            panel(copper,u,y+h+.021,v+.207,w*.145,.021)
         }
      }
      panel(board,x,1.847,v+.033,blackboard,1.331)
      F.sign(labels,'KOPI',4,x,2.271,v+.067,.713,.317)
      menu(F,x,1.639,v+.117,blackboard-.087,seed)
      return
   }
   if(kind===2){
      // Steel shelf with white soup bowls and an extraction hood.
      panel(0xb5a99b,c,1.481,v,.625*X,2.383)
      for(let j=0;j<6;j++)panel(0x8b8277,c,.873+j*.236,v+.014,.626*X,.015)
      for(let j=0;j<10;j++)panel(0x8b8277,c+(j-4.5)*.059*X,1.498,v+.016,.012,2.086)
      for(let j=0;j<2;j++){
         const y=1.175+j*.425
         box(0x89908c,left,y,v+.182,w,.057,.312)
         for(let i=0;i<5;i++){
            const x=left+(i-2)*.177*w
            const bowl=(u,d)=>p(x,y+u,v+.219+d)
            k.rod(stone,bowl(.037,0),bowl(.199,0),.092,.112,7)
            for(let l=0;l<5;l++)panel(l===4?0xecead7:0xd2c7b5,x,y+.097+l*.027,v+.339,.218,.013)
         }
      }
      k.face(0x656962,p(c-.299*X,2.136,v+.543),p(c+.299*X,2.136,v+.543),
          p(c+.273*X,2.781,v+.192),p(c-.273*X,2.781,v+.192))
      box(0x8a8980,c,2.103,v+.519,X*.62,.149,.212)
      panel(light,c,2.036,v+.637,X*.508,.023)
      menu(F,x,1.543,v+.098,blackboard,seed)
      return
   }
   panel(0x543124,c,1.398,v,.618*X,2.569)
   for(let j=0;j<5;j++)panel(0x6e4530,c,1.907+j*.157,v+.016,.611*X,.123)
   const words=['小 笼 包','烧 卖','虾 饺','叉 烧 包','肠 粉','鲜 肉 包']
   for(let i=0;i<3;i++){
      const y=2.432-i*.39
      box(b,left,y,v+.108,w,.318,.149)
      F.sign(labels,words[(seed+i)%words.length],4,left,y,v+.191,min(w-.119,1.091),.263)
   }
   for(let i=0;i<3;i++){
      const u=x+(i-1)*.291*blackboard
      k.rod(copper,p(u,1.107,v+.271),p(u,1.646,v+.271),.138,.128,8)
      for(let j=0;j<6;j++)k.rod(j===5?paper:brass,p(u,1.179+j*.084,v+.271),p(u,1.192+j*.084,v+.271),.141,.141,8)
   }
   panel(black,x,2.031,v+.124,blackboard,.637)
   F.sign(labels,'点 心',4,x,2.041,v+.138,min(.919,blackboard-.086),.388)
}

