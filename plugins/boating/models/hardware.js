import {half,sides} from '../../../src/models/actors/actors-model.js'
import {pipe} from '../../../src/models/actors/rig-surfaces.js'
import {nickel,bezel,steel,polish,pearl,brake} from '../../../src/models/vehicles/coachwork.js'
import {gauge} from '../../../src/models/vehicles/coachwork-details.js'

const chrome=nickel,vinyl=0x282d30,grain=0x34393a,black=0x101215,gasket=0x23262a
const gelcoat=0xe7e6de,blue=0x224456,wood=0xb9926c,white=0xcac8bf
const orange=0xc24427,seat=0xd2cdc1,oyster=0xb5b4aa,navy=0x243641

export const reefDrive={beam:.424,motorZ:2.334,screwZ:.354,screwY:-.322}

export function outboard({box,tube,bar,add}){
 tube(steel,0,-.318,.139,.081,.419,half,0,.079,18)
 box(black,0,.558,.393,.319,.136,.029,.011)
 for(let i=-2;i<=2;i++)box(grain,0,.551+i*.024,.411,.301,.009,.019,0,-.171)
 box(steel,0,.392,.383,.117,.037,.015,.007)
 box(black,0,.367,.396,.089,.049,.024,.007)
 box(vinyl,0,.881,.364,.291,.046,.053,.017,-.596)
 box(bezel,0,.891,.386,.222,.007,.009,0,-.596)
 box(orange,0,.677,.403,.281,.011,.009,.003)
 for(const s of sides){
   for(let j=0;j<4;j++)box(black,.265*s,.598+j*.036,.068,.031,.016,.318,.006)
   box(bezel,s*.261,.795,.088,.018,.034,.272,.006,-.11)
   box(orange,s*.265,.756,.088,.018,.013,.268,.004,-.11)
   box(steel,s*.148,.207,-.147,.058,.252,.121,.014)
   bar(polish,[s*.15,.108,-.066],[s*.15,.314,-.234],.022)
   tube(bezel,s*.176,.259,-.181,.046,.057,0,half)
   tube(polish,s*.204,.259,-.181,.018,.009,0,half,.018,6)
   box(gasket,s*.159,.441,-.213,.105,.072,.169,.022)
   pipe(add,gasket,[[s*.179,.414,-.22],[s*.274,.361,-.206],[s*.249,.225,-.234],[s*.169,.192,-.273]],.021,9,6)
 }
}

export function marineTrim(parts){
 const {box,tube,bar,ring,ball,add}=parts
 // Matched planking and screw heads, continuous drainage along the edges.
 for(let i=-9;i<=9;i++){
   box(i%2?wood:0xb78f6d,i*.091,.177,.552,.088,.016,3.026)
   for(const z of [-.86,1.322,1.97])tube(0x775d48,.091*i,.187,z,.005,.004,0,0,.005,6)
 }
 box(white,0,.238,1.884,.689,.112,.349,.034)
 box(oyster,0,.297,1.884,.607,.021,.28,.01)
 for(let j=0;j<5;j++)box(wood,0,.309,1.781+.051*j,.582,.006,.048)
 // Split low bow pulpit and side grab rails. An open central casting path
 // leaves the tip of the flexible rod clear when fishing from the helm.
 for(const s of sides){
   pipe(add,nickel,[[s*.137,.892,-2.699],[s*.202,1.066,-2.685],[s*.485,1.126,-2.487],
    [s*.764,1.091,-2.091],[s*.935,1.03,-1.597],[s*1.047,.989,-1.067],
    [s*1.097,.932,-.667],[s*1.102,.754,-.443]],.017,38,8)
   for(const [x,y,z,h] of [[.629,.842,-2.298,.261],[.936,.785,-1.596,.241],[1.098,.743,-.458,.04]]){
      bar(nickel,[s*x,y,z],[s*x,y+h,z],.013)
      tube(steel,s*x,y+.005,z,.034,.019)
   }
   pipe(add,nickel,[[s*1.082,.703,.536],[s*1.084,.823,.597],[s*1.076,.861,.752],
    [s*1.05,.817,1.417],[s*1.037,.77,1.605],[s*1.023,.663,1.663]],.015,23)
   for(const [z,y,x] of [[-1.068,.774,1.009],[1.92,.663,1.003]]){
     box(bezel,s*x,y,z,.063,.022,.187,.008)
     for(const d of sides)bar(bezel,[s*x,y,z+d*.045],[s*x,y+.045,z+d*.045],.014)
     bar(nickel,[s*x,y+.045,z-.127],[s*x,y+.045,z+.127],.014)
   }
   for(const [z,y,x] of [[.12,.721,1.079],[1.78,.66,.996]]){
     tube(steel,x*s,y+.005,z,.047,.011,0,0,.047,20)
     tube(black,x*s,y+.013,z,.029,.008,0,0,.029,18)
   }
   box(steel,s*1.064,.757,-.46,.099,.026,.139,.01)
   box(s<0?brake:0x147655,s*1.064,.775,-.46,.077,.026,.114,.011)
   box(nickel,s*1.064,.792,-.46,.091,.013,.142,.006)
   box(chrome,s*.927,.668,2.06,.123,.023,.161,.008)
   tube(bezel,s*.892,.413,2.212,.059,.053,half,0,.059,20)
   tube(black,s*.892,.413,2.241,.041,.007,half,0,.041,20)
   ring(nickel,s*.892,.413,2.24,.043,.004,0,0,20)
   box(steel,s*.425,.375,2.2,.42,.301,.045,.017)
   for(const r of sides)tube(nickel,s*.424+r*.158,.423,2.226,.016,.017,half,0,.016,7)
   for(let i=0;i<3;i++)box(oyster,s*.661,.699,1.648+i*.097,.346,.007,.011)
   // Quilted bench and padded seat back attached to polished tubes.
   bar(chrome,[s*.498,.366,.703],[s*.498,.939,.716],.019)
   bar(steel,[s*.498,.623,.702],[s*.498,.532,.554],.017)
   for(let j=0;j<3;j++)box(oyster,s*.313,.609,.217+.096*j,.413,.007,.011)
   bar(chrome,[s*.672,.339,2.405],[s*.99,.339,2.405],.017)
   pipe(add,steel,[[s*.651,.252,2.368],[s*.691,.343,2.395],[s*.919,.346,2.403],[s*.958,.252,2.35]],.012)
   // Windscreen grab rail: sufficient clearance for the plotter and hands.
   pipe(add,nickel,[[s*.466,.655,-.673],[s*.534,.689,-.66],[s*.529,1.286,-.656],
       [s*.499,1.524,-.611],[s*.438,1.563,-.598],[s*.353,1.564,-.591]],.017,26)
   bar(bezel,[s*.518,1.041,-.649],[s*.429,1.041,-.651],.016)
   bar(steel,[s*.433,1.133,-.695],[s*.428,1.508,-.583],.008)
   // Hatch hinges and foot rail.
   box(nickel,s*.242,.864,-2.303,.107,.017,.053,.005)
   bar(steel,[s*.354,.257,-.194],[s*.354,.257,-.506],.016)
 }
 bar(nickel,[-.374,1.564,-.592],[.374,1.564,-.592],.017)
 bar(nickel,[-.355,.258,-.194],[.355,.258,-.194],.019)
 box(black,-.201,.961,-.316,.323,.185,.055,.021,-.491)
 gauge(parts,.189,.973,-.329,.083,-.491)
 gauge(parts,.339,.971,-.329,.055,-.491)
 for(let j=0;j<4;j++)box(j?grain:orange,-.341+j*.048,.811,-.23,.029,.035,.021,.006,-.491)
 bar(steel,[0,.883,-.371],[0,1.008,-.113],.035)
 box(navy,.389,.763,-.185,.117,.106,.344,.017)
 bar(nickel,[.389,.789,-.171],[.39,.913,-.201],.021)
 ball(black,.389,.916,-.199,.036,.039,.055)
 tube(bezel,.241,1.161,-.563,.067,.051)
 ball(navy,.241,1.192,-.567,.064,.034,.064,18)
 // Stem cap, split bow roller and mooring eye occupy the narrow forward
 // end of the hull. The roller follows the upsweep of the stem.
 box(bezel,0,.905,-2.755,.132,.033,.261,.013,.124)
 for(const side of sides)box(nickel,side*.052,.927,-2.803,.01,.065,.171,.004,.148)
 tube(vinyl,0,.944,-2.842,.031,.098,0,half,.031,20)
 tube(steel,0,.944,-2.842,.012,.14,0,half,.012,10)
 box(steel,0,.797,-2.853,.043,.228,.027,.011)
 box(vinyl,0,.869,-2.865,.048,.045,.014,.006)
 tube(polish,0,.716,-2.873,.007,.012,half,0,.007,6)
 tube(polish,0,.808,-2.873,.007,.012,half,0,.007,6)
 ring(nickel,0,.616,-2.816,.032,.007,0,half,22)
 // Warp coiled near the bow anchor and one secured lifebuoy aft.
 tube(steel,0,.889,-2.594,.072,.054,0,0,.083,22)
 tube(polish,0,.929,-2.594,.064,.041,0,0,.07,20)
 for(let i=0;i<5;i++)ring(0xad956e,-.243,.885+i*.003,-2.336,.063+i*.015,.009,half+.095,-.226,28)
 pipe(add,0xad956e,[[-.185,.898,-2.221],[-.087,.896,-2.352],[-.147,.912,-2.461],[-.045,.92,-2.599]],.009,15)
 bar(chrome,[.927,.66,2.037],[.928,1.534,2.049],.013)
 tube(black,.928,1.448,2.048,.027,.107)
 tube(pearl,.928,1.532,2.048,.029,.066)
 tube(nickel,.928,1.57,2.048,.034,.012)
 ring(0xd65225,-.278,.534,.782,.224,.053,0,0,42)
 for(const side of sides){
   box(gelcoat,-.278+side*.222,.534,.782,.109,.053,.111,.02)
   box(gelcoat,-.278,.534+side*.222,.782,.053,.108,.11,.02)
 }
 ring(0xbca383,-.278,.534,.773,.297,.005,0,0,44)
 box(white,.278,.422,.781,.298,.235,.028,.009)
 box(steel,.278,.476,.798,.079,.034,.009,.004)
}

export function seaSilhouette({box,bar,ring,quad}){
 const hull=[[-2.841,.018,.889,.741],[-2.387,.594,.831,.029],[-1.601,.984,.78,-.281],[-.608,1.16,.746,-.367],[.741,1.17,.697,-.431],[2.203,1.079,.652,-.39]]
 for(let i=1;i<hull.length;i++){
   for(const s of sides){
     const side=([z,w,y,k])=>[[0,k,z],[w*.862*s,k+.238,z],[w*.984*s,y-.112,z],[w*s,y,z],[w*.849*s,y,z],[w*.729*s,.137,z]]
     let a=side(hull[i-1]),b=side(hull[i])
     if(s<0)[a,b]=[b,a]
     ;[navy,blue,gelcoat,gelcoat,white].forEach((c,j)=>quad(c,a[j],a[j+1],b[j+1],b[j]))
   }
 }
 box(wood,0,.185,.583,1.691,.037,2.981)
 box(gelcoat,0,.657,-.691,.89,.958,.64)
 box(gelcoat,0,.394,2.131,1.912,.515,.152)
 box(gelcoat,0,.675,-1.555,1.517,.239,1.105)
 box(seat,0,.48,.382,1.143,.259,.518)
 box(seat,0,.819,.593,1.145,.269,.159)
 ring(orange,-.281,.508,.765,.23,.061,0,0,14)
 for(const s of sides){
   box(seat,s*.668,.527,1.795,.47,.39,.52)
   box(navy,s*.423,.587,2.435,.54,.696,.639)
   bar(nickel,[s*.489,1.093,-.632],[s*.498,1.553,-.608],.017,6)
   bar(nickel,[s*.216,1.075,-2.598],[s*1.069,.944,-.636],.017,6)
 }
 bar(polish,[-.492,1.554,-.608],[.492,1.554,-.608],.017,6)
}
