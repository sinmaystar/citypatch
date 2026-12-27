// 2 Trengganu Street and the three annexes behind it. The corner of
// the dining room is open to both streets. Work counters stay inside
// the footprints, leaving the central footway completely unobstructed.
import * as T from 'three'
import {random} from '../../streets/kit.js'
import {Fit,teak,mahogany,cane,grain,opal,stone,china,metal,bronze,brass,leaf,screen,woven} from './market-work.js'
import {cup,teapot} from './market-retail.js'
const {sin,cos,PI,min,max}=Math
const ivory=0xf2dfac,dark=0x302822,brick=0xa83f2b,green=0x26473b
const mint=china(0x568475),red=china(0x93322a),black=china(0x262929)
const amber=0xd8944c,timber=grain(0x926143),sea=china(0x475d5d)
const start=12.945,wall=34.731,L=6.309
function staffBell(k,x,y,z,c){
 k.lathe(c,x,y,z,[[0,.031],[.016,.061],[.041,.057],[.069,.033],[.071,.015],[.087,.01],[.093,.017]],13)
 k.lathe(brass,x,y,z,[[.008,.062],[.017,.062]],12)
}
function lamps(k,x,y,z,r,sign,label){
 const p=(a,h,t)=>[x+t*cos(a),y+h,z+t*sin(a)]
 const n=16,cord=0x482c22
 k.rod(cord,[x,3.077,z],[x,y+r,z],.009)
 for(const d of [-1,1]){
   k.lathe(brass,x,y+d*r*.93,z,[[-.021,.572*r],[.025,.572*r]],10)
   k.lathe(dark,x,y+d*r*.89,z,[[-.017,.573*r],[.017,.573*r]],10)
 }
 for(let i=-4;i<4;i++){
    const a=i/4,b=a+.25
    const width=t=>r*(1.067-.633*t*t)
    const A=width(a),B=width(b)
    const yA=a*r,yB=b*r
    for(let j=0;j<n;j++){
       const q=j*PI*2/n,v=(j+1)*PI*2/n
       k.face(screen(j%3===2?0xb82d1e:0xaf2618),p(q,yA,A),p(v,yA,A),p(v,yB,B),p(q,yB,B),1-.2*a*a)
       if(j%2===0)k.rod(0x942a23,p(q,yA,A+.002),p(q,yB,B+.002),.004,.003,4)
    }
 }
 k.rod(brass,[x,y-r,z],[x,y-r-.089,z],.016,.021)
 for(let j=0;j<5;j++)k.rod(j%2?0xe39432:0xb64328,[x,y-r-.078,z],[x+.066*cos(j*1.26),y-r-.217,z+.042*sin(j*1.26)],.006,.008,5)
}
function canopy(k,x,width,shade,variant,sg){
 // Hinged canvas frames, stitched panels and a scalloped front valance.
 const edge=-1.52+.133*variant
 const fascia=2.301+variant*.102
 for(const t of [-1,1]){
    const u=x+t*(width*.5-.052)
    k.rod(bronze,[u,2.097,.041],[u,fascia,edge],.023,.021)
    k.rod(0x634438,[u,2.817,.006],[u,fascia,edge],.023)
    k.rod(0x514531,[u,2.071,.004],[u,2.987,.004],.031)
    k.rod(0xb5b4ab,[u,2.051,.001],[u,2.263,edge*.58],.018)
 }
 k.rod(bronze,[x-width*.5,fascia,edge],[x+width*.5,fascia,edge],.023)
 const n=variant===0?19:15
 for(let i=0;i<n;i++){
    const u=x-width*.5+width*i/n,v=x-width*.5+width*(i+1)/n
    const paint=variant===2&&i%4===1?woven(0xd2b17e):woven(shade)
    k.face(paint,[u,2.831,.031],[u,fascia,edge],[v,fascia,edge],[v,2.831,.031],i%2===0?.92:1)
    const p=(t,d=0)=>[u+t*(v-u),fascia-.142-.041*sin(t*PI)+d,edge-.021]
    for(let j=0;j<5;j++){
       const a=j/5,b=(j+1)/5
       k.face(paint,p(a),p(b),[u+b*(v-u),fascia,edge],[u+a*(v-u),fascia,edge])
       k.rod(ivory,p(a,.024),p(b,.024),.005,.005,4)
    }
    if(i%4===0)k.rod(bronze,[u,2.823,.024],[u,fascia,edge],.011)
 }
}
function coldCase(k,pane,x,y,z,h){
 k.wrap(red,x,y+h*.5,z,1.028,.715,h,.043)
 k.wrap(0x2e403a,x,y+h*.45,z-.355,.953,.116,h*.812,.031)
 for(let s of [-1,1]){
    k.wrap(metal,x+s*.241,y+h*.45,z-.417,.017,.042,h*.816,.007)
    k.wrap(metal,x+s*.043,y+h*.442,z-.452,.021,.041,.369,.009)
 }
 const rng=random(359948)
 for(let i=0;i<4;i++){
   const Y=y+.093+i*.204*h
   k.box(metal,x,Y,z-.435,.944,.022,.179)
   k.box(opal,x,Y+.019,z-.353,.911,.017,.071)
   for(let j=0;j<8;j++){
     const X=x+(j-3.5)*.106
     const r=.035+.007*rng(),c=[0x415d48,0x2c493e,0xb44c2c,0x896831,0x447073][(i+Math.floor(j/3))%5]
     k.lathe(china(c),X,Y+.013,z-.408,[[0,r],[.134,r],[.159,.018],[.211,.018]],9)
     k.lathe(i%2?ivory:amber,X,Y+.013,z-.408,[[.031,r+.002],[.088,r+.002]],9)
     k.lathe(brass,X,Y+.013,z-.408,[[.207,.021],[.219,.021]],9)
   }
 }
 for(let s of [-1,1]){
   const p=(u,v)=>[x+u,y+v,z-.491]
   pane.face(ivory,p(.021*s,.059),p(.456*s,.059),p(.456*s,h*.846),p(.021*s,h*.846))
 }
 k.box(opal,x,y+h*.917,z-.363,.87,.092,.042)
}
function shellfish(k,x,y,z,scale,c){
 const p=(a,h,v)=>[x+scale*a,y+scale*h,z+scale*v]
 k.lathe(c,x,y,z,[[0,.064*scale],[.027*scale,.084*scale],[.054*scale,.046*scale]],9)
 for(const s of [-1,1]){
    for(let i=0;i<4;i++){
       const T=(i-1.5)*.044
       k.pipe(c,[p(.054*s,.021,T),p(.101*s,.036,T*1.38),p(.141*s,.012,T*1.651)],.008*scale,5)
    }
    k.rod(c,p(s*.048,.013,-.05),p(s*.085,.036,-.101),.012*scale,.023*scale,6)
    for(let i=1;i<3;i++)k.rod(amber,p(.084*s,.038,-.099),p((.043*i+.016)*s,.039,-.143),.014*scale,.005*scale,6)
 }
}
// A bench seen end-on from Trengganu Street. Treat the end grain and
// storage hatch as carefully as the public serving side.
function storeEnd(k,sign){
 const x=11.665-start,z=.103
 k.box(woodend,x,1.041,z,.922,1.918,.186)
 k.box(brass,x,1.94,-.027,.964,.042,.109)
 k.box(black,x,1.516,-.017,.789,.669,.082)
 for(let i=0;i<9;i++){
    k.box(i%2?mahogany:timber,x,1.258+i*.059,-.063,.717,.027,.061)
 }
 k.box(woodend,x,.891,-.051,.949,.193,.118)
 k.box(metal,x,.789,-.079,.911,.023,.124)
 k.box(woodend,x,.456,-.034,.864,.686,.163)
 for(const s of [-1,1]){
    k.box(timber,x+s*.192,.466,-.143,.367,.553,.067)
    k.box(brass,x+s*.067,.617,-.184,.019,.124,.031)
 }
 k.box(teak,11.23-start,.983,9.868,.042,1.693,18.713)
 k.box(mahogany,11.128-start,.447,9.845,.053,.728,19.161)
 for(let i=0;i<97;i++){
    const t=.472+i*.195
    k.box(i%3?timber:woodend,11.088-start,.473,t,.047,.612,.178)
 }
 for(let j=0;j<4;j++){
    const s=34.731-(17.346+j*4.956)
    for(const d of [-1,1]){
       const u=s+d*.711
       k.box(metal,10.947-start,1.139,u,.227,.072,1.343)
       for(let i=0;i<6;i++){
          const y=1.168+i*.034
          k.lathe(i>3?sea:china(0xe5d8b4),10.901-start,y,u-.437,[[0,.061],[.054,.089],[.061,.083],[.034,.073]],10)
       }
       for(let i=0;i<4;i++){
          const X=10.935-start,Z=u+.019+i*.105
          k.lathe(i%2?red:black,X,1.17,Z,[[0,.032],[.119,.046],[.141,.019],[.208,.016]],8)
          k.lathe(ivory,X,1.17,Z,[[.037,.047],[.089,.045]],8)
          k.lathe(i%2?amber:brick,X,1.17,Z,[[.207,.019],[.227,.018]],7)
       }
    }
 }
}
const woodend=grain(0x5d4931)
function servings(k){
 const rng=random(8181)
 for(let j=0;j<4;j++)for(const z of [6.993,9.583])for(const side of [-1,1]){
    // Convert positions of the existing restaurant tables to the axis
    // of this extension. Preserve all chairs and guest positions.
    const u=17.346+j*4.956+side*1.069
    const x=z-start,v=wall-u
    const Y=.808
    for(const s of [-1,1]){
       const a=x-.112,b=v+.253*s
       k.lathe(china(0xeae0c8),a,Y,b,[[0,.065],[.018,.106],[.027,.114],[.028,.101],[.017,.051]],13)
       if(j===2){
          k.lathe(brick,a,Y,b,[[.021,.07],[.046,.055],[.063,.028]],9)
          for(let n=0;n<9;n++)k.rod(leaf(0x688347),[a,Y+.061,b],[a+.061*sin(n*.8),Y+.043,b+.06*cos(n*.712)],.011,.007)
       }else{
          k.lathe(0xf0d6a9,a,Y,b,[[.021,.073],[.052,.051],[.062,.044]],10)
          for(let n=0;n<6;n++){
             const x=a+.056*rng()-.043
             k.rod(n%3?0x8a4226:0xa3642b,[x,Y+.061,b-.031],[x+.043,Y+.077,b+.011],.009,.012)
          }
       }
       for(let n=0;n<2;n++)k.rod(0x664127,[a+.114+n*.014,Y+.008,b-.124],[a+.133+n*.013,Y+.009,b+.086],.003)
       k.lathe(china(0xdde4dd),x+.134,Y,v+s*.26,[[0,.034],[.128,.046],[.128,.039],[.032,.035]],12)
       k.lathe(china(0x673913),x+.134,Y,v+s*.26,[[.11,.04],[.117,.041]],12)
    }
    k.lathe(ivory,x-.113,Y,v,[[.003,.072],[.021,.119]],13)
    if(j===3)shellfish(k,x-.113,Y+.021,v,.838,china(0xb74224))
    else{
       for(let t=0;t<4;t++){
          const a=x-.119+.042*cos(t*1.57),b=v+.043*sin(t*1.57)
          k.lathe(amber,a,Y+.021,b,[[0,.027],[.03,.035],[.045,.022]],7)
       }
    }
 }
}
export function foodLane(lot,trim,sg,barrier,print){
 const shop=sg.pagodaHouse
 if(!shop)return false
 const group=new T.Group()
 group.name='Trengganu Street • service counter and bar'
 group.position.set(wall,0,start);group.rotation.y=-PI/2
 trim.add(group)
 const k=new Fit(),pane=new Fit()
 const sign=(i,x,y,z,w,h,a=PI)=>print(i,wall-z,y,start+x,w,h,a+PI/2)
 const wood=grain(0x684933),darkWood=grain(0x503425)
 const colours=[0x863e2d,0x21594f,0x8d342a]
 k.box(stone(0x99786b),9.472,1.307,11.275,18.951,2.619,17.163)
 k.box(darkWood,9.468,2.679,9.824,18.97,.166,19.921)
 k.box(stone(0xb89676),9.453,.029,1.279,19.369,.119,3.54)
 k.box(mahogany,9.452,2.667,.058,19.181,.341,.198)
 barrier(24.876,22.428,20.239,18.956,2.76)
 barrier(35.029,22.391,.66,19.321,.091,-.05).platform=true
 const rng=random(2317)
 for(let j=0;j<3;j++){
    const x=L*(j+.5)
    k.box(colours[j],x,1.352,2.685,L-.121,2.519,.319)
    k.box(wood,x,.463,.139,L-.246,.937,.758)
    k.box(stone(0xbbb28f),x,.967,.124,L-.193,.091,.862)
    k.box(brass,x,.842,-.246,L-.247,.025,.031)
    k.box(wood,x,2.911,.016,L-.013,.436,.218)
    k.box(0x5a382b,x,3.127,.019,L-.019,.071,.305)
    k.box(0xbe915f,x,2.753,-.086,L-.16,.023,.036)
    sign(16+j,x,2.966,-.097,L-.356,.278)
    canopy(k,x,L-.108,colours[j],j,sg)
    for(const s of [-1,1]){
       k.box(darkWood,x+s*(L*.5-.077),1.447,1.257,.137,2.816,3.043)
       k.box(0x492e20,x+s*(L*.5-.078),1.364,-.298,.169,2.832,.193)
       k.box(0xb18f61,x+s*(L*.5-.084),1.502,-.408,.073,2.292,.044)
       k.box(0x3c3020,x+s*(L*.5-.086),1.374,-.421,.21,.349,.076)
       sign(28+j,x+s*(L*.5-.086),1.376,-.467,.169,.312)
    }
    for(let i=0;i<28;i++)k.box(i%3?teak:cane,x-2.851+i*.211,.445,-.246,.184,.733,.049)
    for(let i=0;i<5;i++){
       const a=x-2.541+i*1.235
       k.box(wood,a,2.249,2.486,1.18,.487,.126)
       k.box(opal,a,2.507,2.413,1.192,.024,.137)
       sign(19+(i+2*j)%8,a,2.254,2.419,1.115,.433)
       k.box(wood,a,1.100,2.419,1.218,.807,.364)
       if(i%2===1){
          k.box(metal,a,1.641,2.404,1.196,.286,.229)
          for(let h=0;h<12;h++)k.box(0x473c2d,a-.536+h*.098,1.643,2.284,.034,.252,.022)
       }
    }
    for(const h of [1.304,1.617,1.913])k.box(cane,x-.368,h,2.094,5.04,.053,.451)
    for(let t=0;t<31;t++){
       const a=x-2.621+t*.135
       const section=(t+Math.floor(j*.5))%9
       const h=1.326+(section%3)*.321
       for(let l=0;l<(section===7?3:1);l++){
          const R=.043+.015*rng(),c=[ivory,amber,green,red,china(0x4a6357)][(j+t)%5]
          k.lathe(c,a,h+l*.047,1.979,[[0,R*.732],[.073,R],[.126,R*.827]],8)
          if(section%2===1)k.lathe(brass,a,h+l*.047,1.979,[[.076,R],[.088,R+.001]],8)
       }
    }
    for(let t=0;t<4;t++){
       const X=x-2.19+t*1.463
       k.rod(metal,[X,2.471,.482],[X,2.744,.491],.012)
       k.lathe(red,X,2.366,.482,[[0,.133],[.037,.099],[.108,.044]],13)
       k.lathe(opal,X,2.369,.482,[[-.01,.106],[0,.103]],11)
    }
    for(const s of [-1,1]){
       lamps(k,x+2.737*s,2.102,-.527,.179)
       k.box(0x552f21,x+1.565*s,.506,-.311,1.783,.527,.058)
       sign(19+(j*2+(s===1?0:1))%8,x+1.565*s,.51,-.346,1.698,.461)
    }
    coldCase(k,pane,x+2.359,.061,1.921,1.948)
    staffBell(k,x-.009,1.011,-.144,metal)
    k.wrap(black,x-.031,1.041,.268,.284,.202,.064)
    k.box(0x333533,x-.038,1.181,.299,.099,.243,.061)
    k.box(black,x-.037,1.329,.281,.29,.216,.036)
    k.box(screen(0x547469),x-.037,1.326,.261,.264,.184,.017)
    k.box(black,x-.114,1.063,.019,.113,.067,.157)
    k.box(screen(0x79b58f),x-.114,1.096,.012,.086,.01,.121)
    const A=x+1.491,y=1.013
    k.box(darkWood,A,1.031,.131,2.261,.051,.643)
    k.box(brass,A,1.706,.118,2.174,.039,.606)
    for(const s of [-1,1]){
       k.box(opal,A,1.679,.149+s*.192,2.141,.021,.047)
       for(const u of [-1,1])k.rod(metal,[A+s*1.076,1.023,.139+u*.284],[A+s*1.076,1.736,.139+u*.284],.012)
    }
    pane.face(ivory,[A-1.079,1.051,-.154],[A+1.079,1.051,-.154],[A+1.079,1.691,-.154],[A-1.079,1.691,-.154])
    k.box(0x8c775a,A,1.361,.14,2.152,.019,.588)
    for(let l=0;l<2;l++)for(let i=0;i<6;i++){
       const X=A-.877+.352*i,h=1.054+.317*l
       k.lathe(china(0xded8bf),X,h,.104,[[.006,.097],[.029,.137]],11)
       if(j===0)shellfish(k,X,h+.024,.101,.82,china(l?0xcb4925:0xa0442a))
       if(j===1)teapot(k,X,h+.029,.096,i%2?0x483626:0x9f683d,.166)
       if(j===2){
          for(let m=0;m<2+(i%2);m++){
             k.lathe(woven(0xc39857),X,h+.028+m*.064,.11,[[0,.122],[.049,.117],[.056,.12]],13)
             k.lathe(0x795333,X,h+.028+m*.064,.11,[[.046,.119],[.05,.12]],13)
          }
          k.lathe(ivory,X,h+.146+(i%2)*.064,.11,[[0,.055],[.027,.051],[.052,.009]],10)
       }
    }
    // Folded dockets run along the side of the ticket rail, interleaved
    // with the larger takeaway cups. A different stack in each stall.
    k.rod(brass,[x-1.79,1.477,.497],[x-.957,1.477,.497],.012)
    for(let sign of [-1,1])k.rod(black,[x-1.372+.399*sign,1.012,.496],[x-1.372+.399*sign,1.479,.496],.013)
    for(let n=0;n<4+j;n++){
       const X=x-1.724+n*.133,Y=1.339+.021*cos(n*7.127+j)
       k.box(0xf2e4b3,X,Y+.057,.494,.111,.181,.003)
       k.box(red,X,1.474,.474,.037,.034,.041)
       for(let q=0;q<4;q++)k.box(q===0?brick:0x514338,X-.009,Y+.099-.023*q,.491,.067+.012*cos(n*5+j),.005,.002)
    }
    for(let t=0;t<3;t++){
       const X=x-1.659+t*.182
       for(let l=0;l<4+((t+j)%4);l++){
          const h=y+l*.021
          k.lathe(j===1?mint:ivory,X,h,.081,[[0,.044],[.115,.054],[.122,.057]],10)
          k.lathe(j===1?brass:red,X,h,.081,[[.107,.055],[.118,.056]],10)
       }
    }
    for(let t=0;t<3;t++){
       const u=x-2.731+.364*t
       k.lathe(woven(0xb29570),u,y,.027,[[0,.087],[.168,.127],[.191,.12]],11)
       for(let l=0;l<12;l++)k.rod(l%3?ivory:mahogany,[u+.044*cos(l),1.077,.026+.059*sin(l)],[u+.108*cos(l),1.266+.092*rng(),.034+.088*sin(l)],.005,.004)
    }
 }
 const x=-3.622
 k.box(darkWood,x,3.239,-.084,7.182,.623,.267)
 k.box(brass,x,3.574,-.122,7.487,.071,.326)
 sign(27,x,3.232,-.223,7.039,.516)
 for(const t of [-6.512,-5.778,-1.073]){
    lamps(k,t,2.511,-.14,.237)
 }
 for(const u of [-6.979,-.214]){
    k.box(mahogany,u,1.516,-.018,.169,3.091,.172)
    k.box(metal,u,.177,-.018,.172,.41,.192)
    barrier(wall,start+u,.22,.228,3.11)
 }
 k.box(teak,-.773,1.294,-.496,.924,1.376,.097)
 sign(31,-.773,1.294,-.55,.864,1.281)
 k.box(brass,-.773,.344,-.524,.041,.645,.061)
 k.box(black,-.762,.071,-.471,.819,.106,.414)
 barrier(wall+.47,start-.772,.451,.918,1.945)
 storeEnd(k,sign)
 servings(k)
 k.build(group,shop.material,'Trengganu • hawker kitchens and service windows',true)
 pane.build(group,shop.clear,'Trengganu • chilled cases')
 return true
}

