import * as T from 'three'
import {p,pi,half,sides} from '../actors/actors-model.js'
import {nickel,bezel,steel,polish,pearl,glassLamp,amber,brake,flank} from './coachwork.js'
const chrome=nickel
import {pipe} from '../actors/rig-surfaces.js'
const enamel=0x748475,dark=0x323937,vinyl=0x282d30,rubber=0x171b20,grain=0x34393a
const leather=0x795446,black=0x101215,gasket=0x23262a
const gelcoat=0xe7e6de,blue=0x224456,wood=0xb9926c,white=0xcac8bf
const orange=0xc24427,brass=0xbda377,seat=0xd2cdc1,oyster=0xb5b4aa,navy=0x243641

// Annular turn lights, a pearl reflector bowl and the convex projector.
// The optical axis is -Z. Case, bezel and lens are separate sections.
export function headlamps({ring,tube,box,ball,bar,add},s){
 const x=s*.622,y=.902
 const dish=(t,r,z,d,n=32)=>tube(t,x,y,z,r,d,half,0,r,n)
 dish(vinyl,.173,-1.932,.063)
 dish(steel,.157,-1.965,.035)
 ring(polish,x,y,-1.985,.145,.012,0,0,36)
 dish(flank,.138,-1.988,.014)
 ring(glassLamp,x,y,-2,.12,.009,0,0,40)
 ring(steel,x,y,-2,.103,.006,0,0,32)
 dish(bezel,.098,-1.999,.013)
 for (let i=0;i<24;i++){
   const a=i*pi/12
   box(i%3===0?polish:nickel,x+.082*Math.sin(a),y+.082*Math.cos(a),-2.007,.011,.033,.005,0,0,0,-a)
 }
 dish(gasket,.067,-2.006,.014)
 ring(nickel,x,y,-2.014,.064,.005,0,0,24)
 ball(glassLamp,x,y,-2.013,.052,.052,.029,20)
 ball(pearl,x,y+.011,-2.027,.032,.023,.018,12)
 // Inset parking lights either side of the grille.
 tube(gasket,x,.659,-1.935,.054,.058,half,0,.06,20)
 ring(nickel,x,.659,-1.967,.048,.006,0,0,20)
 ball(amber,x,.659,-1.966,.045,.044,.017,16)
 // Steel scoop with removable recovery pin.
 const hook=s*.694
 box(gasket,hook,.46,-1.956,.171,.145,.16,.022)
 ring(orange,hook,.409,-2.024,.073,.016,0,0,14)
 tube(steel,hook,.47,-2.034,.02,.186,0,half,.02,9)
}

export function tailLamps({box,tube,bar},s){
 const x=s*.721
 box(vinyl,x,.963,1.825,.263,.258,.079,.027)
 box(bezel,x,.965,1.868,.236,.225,.029,.018)
 box(flank,x,.965,1.882,.227,.214,.022,.021)
 for(const side of sides){
  tube(steel,x+.113*side,.96,1.888,.009,.023,half,0,.009,6)
  box(brake,x+side*.087,.992,1.902,.015,.106,.016,.005)
 }
 for(let i=0;i<3;i++)box(brake,x,.944+i*.048,1.903,.169,.034,.022,.009)
 box(pearl,x-.044*s,.894,1.897,.082,.031,.011,.004)
 box(amber,x+.046*s,.894,1.897,.082,.031,.011,.004)
 // Rear face panel line, hinge and tie-down.
 bar(steel,[s*.518,.753,1.823],[s*.518,1.091,1.823],.008,5)
 for(let j=0;j<2;j++){
  box(steel,s*.513,.844+j*.158,1.828,.155,.074,.013,.005)
  tube(nickel,s*.508,.844+j*.158,1.846,.021,.081,0,half)
 }
}

// Calibrated speedometer/tachometer and helm gauges. Tick marks share the
// binnacle batch. The needles are a single animated mesh per instrument.
export function gauge({bar,ring,tube,box},x,y,z,r,angle=0){
  const co=Math.cos(angle),si=Math.sin(angle)
  const pt=(u,v,h)=>[x+r*u,y+r*v*co-h*si,z+r*v*si+h*co]
  tube(vinyl,x,y,z,r,.024,half+angle,0,r,28)
  ring(bezel,...pt(0,0,.014),r*.91,r*.056,angle,0,28)
  tube(black,...pt(0,0,.017),r*.84,.007,half+angle,0,r*.84,26)
  tube(nickel,...pt(0,0,.025),r*.096,.009,half+angle,0,r*.096,10)
  for(let i=0;i<=24;i++){
    const a=-2.32+i*4.64/24,h=.74-(i%3===0?.142:.047)
    const face=i>20?orange:i%3===0?white:steel
    bar(face,pt(.773*Math.sin(a),.773*Math.cos(a),.022),pt(h*Math.sin(a),h*Math.cos(a),.022),r*.017,4)
  }
  box(0x598178,...pt(0,-.392,.022),r*.667,r*.176,.003,0,angle)
}

export function roadTrim(parts){
 const {box,bar,tube,ring,add,ball}=parts
 // Deep horizontal grille, mesh radiator backing and salt-flecked skidplate.
 box(black,0,.862,-1.953,.877,.348,.022,.009)
 for(let j=-15;j<=15;j++)box(dark,j*.026,.864,-1.965,.006,.308,.006)
 for(let j=-3;j<=3;j++)box(grain,0,.857+j*.046,-1.971,.844,.016,.017,.003)
 box(vinyl,0,.934,-1.973,.624,.073,.011,.005)
 box(steel,0,.394,-1.961,.994,.115,.083,.017,-.27)
 box(black,0,.522,-2.056,.516,.149,.052,.013)
 box(black,-.574,.525,1.978,.497,.148,.084,.021)
 box(gasket,0,.525,1.994,.34,.086,.061,.013)
 box(steel,0,.451,1.998,.093,.11,.079,.014)
 ball(nickel,0,.473,2.048,.033)
 box(vinyl,0,1.056,1.846,.466,.412,.254,.03)
 box(brake,0,1.564,1.912,.293,.028,.046,.009)
 bar(black,[0,1.334,1.904],[0,1.547,1.904],.027)
 // The windscreen is canted 18 degrees, with a black rubber screen seal,
 // parked blades on the outer surface and mirror stalk on the inside.
 bar(gasket,[-.784,1.756,-.294],[.784,1.756,-.294],.019)
 bar(gasket,[-.781,1.233,-.464],[.781,1.233,-.464],.016)
 bar(gasket,[0,1.777,-.262],[0,1.705,-.172],.013)
 box(black,0,1.684,-.154,.259,.084,.035,.013,.062)
 box(bezel,0,1.682,-.135,.237,.066,.008,.004,.062)
 for(const s of sides){
   headlamps(parts,s);tailLamps(parts,s)
   for(let i=0;i<4;i++)box(black,s*(.091+i*.108),.393,-2.004,.063,.056,.009,.003,-.271)
   box(pearl,s*.835,.528,-2.026,.159,.037,.017,.008)
   box(brake,s*.821,.54,1.961,.135,.038,.018,.007)
   for(const z of [-1.641,-.818]){
     box(gasket,s*.794,1.089,z,.037,.093,.063,.012)
     tube(steel,s*.815,1.102,z,.009,.007,0,half,.009,7)
   }
   box(vinyl,.579*s,1.171,-.779,.236,.016,.192,.007,0,0,-.028*s)
   for(let i=0;i<6;i++)box(dark,s*.579,1.183,-.853+i*.029,.206,.011,.012,0,.056)
   for(const z of [-1.281,1.213]){
     for(const [dz,y] of [[-.555,.623],[-.445,.849],[-.24,.989],[0,.987],[.24,.987],[.445,.849],[.555,.623]]){
        tube(steel,s*1.085,y,z+dz,.011,.016,0,half,.011,6)
     }
     if(z>0)box(rubber,s*.893,.414,z+.556,.299,.43,.033,.011,.115)
   }
   // Black rubber door hinge blocks and countersunk screws.
   for(const y of [.695,1.007]){
      box(dark,s*.899,y,-.458,.044,.056,.174,.012)
      tube(gasket,s*.923,y,-.492,.021,.079)
      for(const z of [-.519,-.397])tube(nickel,s*.925,y,z,.006,.011,0,half,.006,6)
   }
   box(black,s*.91,1.003,.41,.017,.071,.198,.007)
   box(dark,s*.934,1.017,.405,.045,.032,.201,.011)
   tube(bezel,s*.93,.99,.477,.01,.011,0,half)
   for(let i=0;i<17;i++)box(grain,s*.981,.45,-.597+i*.068,.122,.009,.037)
   // Steering-side mirror, rear roll cage braces and top rails.
   pipe(add,vinyl,[[s*.857,1.076,-.397],[s*.984,1.13,-.365],[s*1.028,1.194,-.366],[s*1.029,1.241,-.366]],.028,7)
   box(vinyl,s*1.047,1.287,-.361,.192,.201,.092,.039,.012,-s*.236)
   box(bezel,s*1.036,1.289,-.317,.161,.167,.011,.005,.012,-s*.236)
   box(amber,s*1.047,1.256,-.409,.142,.012,.009,.004,.012,-s*.236)
   bar(dark,[s*.804,1.81,-.299],[s*.801,1.881,.725],.039,12)
   bar(grain,[s*.8,1.833,.727],[s*.805,1.193,1.714],.045,12)
   bar(black,[s*.758,1.193,-.488],[s*.758,1.764,-.296],.016)
   const pane=(x,y)=>[s*x,y,-.479+(y-1.23)*.319]
   bar(gasket,pane(.43,1.236),pane(.263,1.288),.009,6)
   bar(rubber,pane(.117,1.279),pane(.624,1.309),.011,6)
   tube(steel,s*.433,1.236,-.482,.017,.026,half,0,.017,9)
   // Interior padding, seat stitching, belt reels and two clip-on sun visors.
   const cx=.432*s
   box(black,s*.719,1.363,.59,.096,.147,.086,.022)
   bar(gasket,[s*.714,1.384,.579],[s*.713,.793,.57],.016)
   box(vinyl,s*.469,1.775,-.226,.469,.154,.026,.011,.281)
   for(const sign of sides){
     const x=cx+sign*.109
     bar(steel,[x,1.398,.511],[x,1.507,.52],.012)
     bar(leather,[cx+sign*.189,.885,.313],[cx+sign*.189,1.371,.384],.005,5)
     bar(0x8c7060,[cx+sign*.136,.878,.302],[cx+sign*.136,1.38,.38],.0024,5)
     for(let i=0;i<3;i++)box(vinyl,cx+sign*.168,1.071+i*.073,.578,.046,.022,.03,.008)
   }
   for(let i=0;i<7;i++)box(0x4b372f,cx,.94+.063*i,.305+.009*i,.359,.007,.011,0,.145)
   for(let i=0;i<12;i++)box(grain,cx,.393,-.338+.059*i,.437,.022,.016)
   box(black,cx,.741,-.375,.397,.172,.081,.029,-.174)
   tube(black,s*.657,1.094,-.303,.067,.038,half,0,.074,24)
   ring(steel,s*.657,1.093,-.281,.062,.005,0,0,24)
   for(let j=-2;j<=2;j++)box(grain,s*.657,1.093+.016*j,-.275,.093,.007,.013)
 }
 // Right hand drive. The dashboard and wheel always share this centreline.
 gauge(parts,.347,1.113,-.305,.079)
 gauge(parts,.517,1.113,-.305,.079)
 bar(black,[.432,1.074,-.334],[.432,1.234,-.174],.042)
 for(const s of sides){
   bar(grain,[.432,1.147,-.247],[.432+s*.161,1.18,-.245],.012)
   box(black,.432+s*.175,1.18,-.246,.056,.029,.035,.01)
   box(rubber,.432+s*.127,.456,-.431,.105,.125,.069,.018,.368)
 }
 box(black,-.415,1.012,-.29,.326,.138,.038,.015)
 box(grain,-.415,1.017,-.267,.094,.037,.019,.008)
 for(let i=0;i<4;i++){
    tube(steel,-.086+i*.072,.941,-.215,.022,.035,half,0,.022,12)
    tube(black,-.086+i*.072,.941,-.197,.017,.012,half)
 }
 bar(steel,[-.033,.789,-.129],[-.033,.93,-.113],.013)
 box(vinyl,-.033,.94,-.112,.061,.074,.093,.02)
 box(black,.074,.839,-.115,.093,.023,.213,.008)
 // Recessed cargo area. Strapped waterproof gear case and canvas duffel.
 box(0x4a5148,.35,1.214,1.218,.625,.327,.697,.038)
 box(0x596354,.35,1.369,1.218,.641,.061,.699,.017)
 for(const x of [.158,.54]){
   box(black,x,1.24,1.217,.038,.339,.717,.013)
   box(steel,x,1.319,1.579,.051,.061,.016,.004)
 }
 for(let j=0;j<6;j++)box(0x40493f,.109+j*.096,1.162,1.563,.052,.152,.018,.006)
 tube(0x615d4e,-.352,1.217,1.259,.181,.578,0,half,.181,28)
 for(let j=0;j<3;j++)ring(dark,-.653,1.217,1.259,.15-j*.035,.005,0,half,24)
 for(const x of [-.518,-.209]){
   ring(0x4b392d,x,1.217,1.259,.184,.014,0,half,24)
   box(steel,x,1.317,1.418,.045,.043,.019,.007,-.581)
 }
 bar(rubber,[-.738,1.154,1.679],[-.743,2.033,1.791],.006)
 tube(black,-.738,1.211,1.681,.029,.106)
}

// Silhouettes retain the close vehicle's colour, wheelbase and deck layout.
export function roadSilhouette({box,bar,tube}){
 box(vinyl,0,.416,0,1.707,.238,3.648)
 box(enamel,0,.819,-.017,1.77,.59,3.716)
 box(enamel,0,1.11,-1.186,1.589,.089,1.399)
 box(vinyl,0,.883,-1.883,1.645,.361,.071)
 box(grain,0,.526,-1.968,1.911,.206,.18)
 box(grain,0,.525,1.873,1.864,.21,.19)
 box(0x596354,.35,1.257,1.217,.633,.275,.649)
 tube(0x615d4e,-.352,1.251,1.259,.169,.578,0,half,.169,12)
 for(const s of sides){
   for(const z of [-1.281,1.213]){
     tube(rubber,s*.87,.444,z,.442,.348,0,half,.442,16)
     tube(steel,s*1.053,.444,z,.222,.021,0,half,.222,12)
     tube(vinyl,s*1.069,.444,z,.095,.022,0,half,.095,9)
     box(grain,s*.901,.983,z,.35,.091,.745)
     for(const d of sides)box(grain,s*.905,.817,z+d*.435,.322,.448,.088,0,-.643*d)
   }
   box(leather,s*.432,1.159,.431,.589,.576,.162,0,.127)
   box(leather,s*.432,1.551,.531,.348,.207,.146)
   box(vinyl,s*.963,.411,0,.169,.089,1.264)
   tube(glassLamp,s*.623,.91,-1.958,.141,.074,half)
   box(brake,s*.718,.971,1.882,.208,.152,.087)
   bar(enamel,[s*.812,1.142,-.501],[s*.812,1.801,-.29],.052,5)
   bar(dark,[s*.8,1.143,.68],[s*.799,1.86,.727],.064,5)
   bar(grain,[s*.798,1.831,.727],[s*.8,1.114,1.718],.048,5)
   bar(grain,[s*.804,1.818,-.293],[s*.8,1.878,.734],.041,5)
 }
 bar(grain,[-.812,1.865,.736],[.812,1.865,.736],.052,6)
 bar(enamel,[-.815,1.801,-.289],[.816,1.801,-.289],.048,6)
 tube(rubber,0,1.094,1.983,.439,.339,half,0,.439,16)
 tube(steel,0,1.094,2.157,.217,.023,half)
 tube(black,0,1.094,2.174,.072,.027,half)
}
