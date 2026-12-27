// Local forward is -Z. Steering and pedalling are in the same frame as the
// rider's hand and ankle targets. Coordinates, diameters and pitches in m.
import * as T from 'three'
import {joint,distant,sides,v,pi,half} from '../actors/actors-model.js'
import {part,coach,tyre,coat,metal,hide,mirror,lamp,tail,mudguard,spring} from './gear-machine.js'
import {loft,pipe} from '../actors/rig-surfaces.js'
const {sin,cos,abs,min,max}=Math
const rubber=tyre(0x1c1d1e),blocks=tyre(0x262726),sidewall=tyre(0x292a2a),dark=0x16191a
const alloy=metal(0xb9bdba),steel=metal(0x727779),rim=metal(0x343739),bright=metal(0xd7d9cd)
const claret=coat(0x92251f),oxblood=coat(0x661d19),lacquer=coat(0x25292b),satin=0x343a3b
const green=coat(0x31574e),bronze=metal(0x987754),brass=metal(0xbf9964),ivory=coat(0xd3c7ab)
const amber=lamp(0xdb6614),ruby=tail(0xc11719),lens=lamp(0xf2edce),harness=0x26282a

function wheel(parent,mat,motor,front,z){
 const r=motor?.371:.355,t=motor?(front?.065:.077):.0235,hoop=r-1.79*t
 const axle=joint(parent,0,r,z)
 part(axle,'road wheel '+motor+' '+front,mat,({tube,ring,box,bar,add})=>{
   add(new T.TorusGeometry(r-t,t,14,56).rotateY(half),rubber)
   ring(rim,0,0,0,hoop,motor?.021:.011,0,half,48)
   const hub=motor?.061:front?.024:.042
   tube(rim,0,0,0,hub,motor?.158:.102,0,half,hub,20)
   for(const s of sides){
     const x=s*t
     ring(motor?alloy:steel,x*.43,0,0,hoop,.006,0,half,48)
     ring(sidewall,x*.926,0,0,r-1.328*t,t*.055,0,half,48)
     ring(motor?sidewall:metal(0xa7a69f),x*.98,0,0,r-t*.776,motor?.003:.0018,0,half,48)
     ring(steel,s*(motor?.057:.038),0,0,hub*.999,motor?.012:.005,0,half,22)
     tube(steel,s*(motor?.089:.059),0,0,motor?.032:.018,motor?.071:.042,0,half)
     tube(alloy,s*(motor?.138:.082),0,0,motor?.022:.013,motor?.023:.014,0,half,motor?.022:.013,6)
   }
   // Crossed spokes, flanged hub and a drilled floating brake rotor.
   const disc=motor?(front?.157:.126):.087,offset=motor?-.088:-.052
   ring(alloy,offset,0,0,disc,motor?.012:.006,0,half,44)
   ring(steel,offset,0,0,disc*.839,motor?.008:.004,0,half,36)
   for(let j=0;j<8;j++){
     const a=pi*j/4,b=a+.194
     bar(steel,[offset,hub*cos(a),hub*sin(a)],[offset,disc*cos(b),disc*sin(b)],motor?.009:.004,6)
     tube(rim,offset-.005,disc*.86*cos(b),disc*.86*sin(b),motor?.009:.005,motor?.012:.006,0,half)
     if(motor)for(let i=0;i<3;i++){
       const q=a+i*.26
       tube(dark,offset-.012,disc*cos(q),disc*sin(q),.0047,.0018,0,half,.0047,6)
     }
   }
   const spokes=motor?36:32
   for(let j=0;j<spokes;j++){
     const a=j*2*pi/spokes,s=j%2?1:-1,b=a+(j%4<2?.289:-.289)
     bar(alloy,[s*(motor?.056:.037),hub*cos(a),hub*sin(a)],[s*t*.119,hoop*cos(b),hoop*sin(b)],motor?.0032:.0019,4)
   }
   // The broken chevrons terminate before the sidewall instead of
   // protruding through it. A valve stem replaces the former yellow tab.
   if(motor)for(let j=0;j<44;j++)for(const s of sides){
     const a=(j+.092*s)*2*pi/44
     for(const [x,w,h] of [[.197,.374,.958],[.557,.317,.79]]){
       const radial=r-t+t*h
       box(blocks,s*t*x,radial*cos(a),radial*sin(a),t*w,.014,.037,0,a,s*.41,s*-x)
     }
   }
   bar(dark,[0,hoop,0],[0,hoop-.036,0],.0045,5)
   if(!front){
     tube(rim,motor?.081:.054,0,0,motor?.108:.046,.013,0,half,undefined,20)
     ring(alloy,motor?.089:.062,0,0,motor?.104:.048,.006,0,half,26)
   }
 })
 return axle
}

// The centres of the blades line up with the two extended fingers on
// each hand. Rotate about the actual pivot pin, never the palm centre.
function brakeControl(parent,mat,s,h,z,x){
 const len=Math.hypot(.172,.055),c=.172/len,a=.055/len
 const anchor=joint(parent,s*(x-.117*c+.05656*a),h-.00318,z-.00295-.117*a-.05656*c)
 const at=(u,y,d=0)=>[s*(u*c+d*a),y,u*a-d*c]
 part(anchor,'city bike • blade '+s,mat,({add,tube,ball,bar})=>{
    tube(steel,0,0,0,.0112,.012,0,0,.012,16)
    pipe(add,rim,[at(0,0),at(.013,-.002,.003),at(.037,-.002,.0012),at(.066,0),at(.157,0),at(.17,-.001,.0005),at(.185,-.002,.0024)],.00555,19,10)
    pipe(add,alloy,[at(.009,.00455,.0014),at(.034,.00355,.001),at(.073,.00522),at(.143,.00522),at(.182,.003,.00226)],.00121,12,7)
    ball(steel,...at(.185,-.002,.0024),.00783,.00783,.00783,10)
    bar(steel,at(.003,0,-.004),at(-.007,0,-.019),.0069,8)
 })
 return anchor
}
function fork(parent,mat,motor,head,handleY,reach,grip){
 const fork=joint(parent,0,0,head)
 const r=motor?.371:.355
 part(fork,'road fork '+motor,mat,({box,bar,tube,ring,ball,add})=>{
   for(const s of sides){
     const k=s*(motor?.123:.079)
     bar(motor?rim:green,[k,r,0],[k,.691,.056],motor?.036:.017)
     bar(motor?bright:green,[k,.619,.043],[k,.903,.108],motor?.026:.019)
     bar(motor?rim:green,[k,.858,.097],[0,.905,.107],motor?.027:.018)
     if(motor){
       tube(rubber,k,.691,.061,.037,.214,.18)
       for(let j=0;j<9;j++)tube(blocks,k,.601+j*.021,.045+j*.0038,.044,.011,.18)
       tube(bronze,k,.812,.085,.038,.026,.18)
       tube(rim,k,.866,.095,.037,.035,.18)
       bar(steel,[k,.886,.096],[k,.89,-.043],.011)
       bar(rim,[s*.242,handleY,reach],[s*.389,handleY+.157,reach-.086],.0087)
       ball(lacquer,s*.395,handleY+.163,reach-.081,.072,.047,.022,15)
       ball(mirror(0x697e87),s*.395,handleY+.166,reach-.064,.064,.041,.011,14)
       bar(rim,[k,.824,.066],[s*.186,.851,.034],.012)
       tube(dark,s*.19,.85,.029,.035,.081,half)
       tube(amber,s*.19,.85,-.017,.031,.024,half)
       tube(alloy,s*.19,.85,-.002,.036,.006,half)
     }
     // Levers lie in front of the palms. Separate soft grips, collars,
     // switch housings and a cable loop survive in a rider camera.
     const end=s*(grip+.078)
     bar(steel,[0,handleY-.07,.149],[s*.209,handleY,reach-.041],motor?.016:.012)
     const axis=q=>[s*(grip+.95248*q),handleY,reach-.00295+.30456*q]
     const radius=motor?.019:.0162
     bar(rubber,axis(-.097),axis(.079),radius,22)
     bar(rim,axis(.078),axis(.085),radius+.0018,18,radius+.0004)
     bar(dark,axis(.0847),axis(.086),radius-.0026,20)
     bar(alloy,axis(.0858),axis(.0865),.0047,6)
     bar(dark,axis(.0863),axis(.0867),.00275,6)
     for(const k of [-.0664,-.0616,.069,.075])bar(blocks,axis(k-.00119),axis(k+.00119),radius+.0011,18)
     for(const k of [-.073,.078])bar(steel,axis(k-.0015),axis(k+.0015),radius+.00151,20)
     box(satin,s*(grip-.094),handleY,reach-.029,.053,.062,.066,.011)
     box(motor?oxblood:steel,s*(grip-.094),handleY+.016,reach+.005,.033,.017,.01,.005)
     if(motor){
       pipe(add,alloy,[[s*.218,handleY,reach-.044],[s*.25,handleY-.019,reach-.082],[s*(grip+.016),handleY-.035,reach-.074],[end,handleY-.032,reach-.054]],.0064,8,6)
       ball(alloy,end,handleY-.032,reach-.054,.009)
     }else{
       const x=s*(grip-.09428),n=reach-.09248
       for(const k of [-1,1]){
          bar(rim,[x,handleY+.009*k,n],[x,handleY+.012*k,n+.043],.01141,9)
          tube(rim,x,handleY-.00318+.00942*k,n,.0131,.0062,0,0,.0131,18)
       }
       tube(steel,x,handleY+.008,n,.00953,.007,0,0,.00953,18)
       tube(dark,x,handleY+.0116,n,.00483,.00125,0,0,.00483,6)
       tube(steel,x,handleY+.01231,n,.00292,.0004,0,0,.00292,6)
       bar(steel,[x,handleY,n],[x-.032*s,handleY,n-.009],.0052,9)
       bar(rubber,[x-.011*s,handleY,n-.003],[x-.023*s,handleY,n-.006],.00817,9)
       pipe(add,harness,[[x-.025*s,handleY,n-.006],[x-.066*s,handleY-.005,n-.017],[x-.148*s,handleY-.079,n-.031],[-s*.039,.892,.073]],.00314,14,7)
       bar(bronze,axis(-.132),axis(-.125),.0173,20)
       bar(dark,axis(-.125),axis(-.119),.0177,18)
       bar(steel,axis(-.129),axis(-.102),.012,16)
       if(s<0){
         tube(steel,-.151,handleY+.003,reach-.05,.013,.039,0,0,.013,17)
         tube(rim,-.151,handleY+.013,reach-.05,.028,.006,0,0,.025,24)
         ball(bronze,-.151,handleY+.022,reach-.05,.0274,.0141,.0274,18)
         tube(dark,-.151,handleY+.036,reach-.05,.00493,.004,0,0,.00493,8)
         bar(rim,[-.151,handleY+.013,reach-.05],[-.178,handleY+.014,reach-.017],.00357,6)
         box(satin,-.179,handleY+.014,reach-.014,.016,.0084,.011,.0024)
       }
     }
     pipe(add,rubber,[[s*.231,handleY-.011,reach-.063],[s*.154,handleY-.093,.019],[s*.096,.865,.017],[-s*.057,.759,.051]],motor?.006:.0035,11,5)
   }
   bar(rim,[0,.859,.127],[0,handleY-.048,.151],motor?.032:.019)
   box(dark,0,handleY-.036,.151,motor?.146:.081,.061,.08,.014,.3)
   box(mirror(0x44605f),0,handleY-.003,.154,motor?.122:.063,.013,.067,0,.3)
   for(let j=0;j<4;j++)box(lamp(0xa4c7ad),-.019+j*.011,handleY+.007,.151,.006,.003,.015+.004*j,0,.3)
   const size=motor?.108:.038
   tube(lacquer,0,.914,-.012,size*1.09,motor?.156:.118,half,0,size*.76,24)
   tube(dark,0,.914,motor?-.092:-.076,size,.028,half,0,size,28)
   const nose=motor?-.11:-.096
   ring(alloy,0,.914,nose,size,motor?.008:.005,0,0,38)
   tube(lens,0,.914,nose,size*.929,.017,half,0,size*.928,36)
   if(motor){
     box(rim,0,.914,nose-.012,.212,.011,.006)
     for(const s of sides)box(lamp(0xfffad7),0,.914+.037*s,nose-.011,.151,.011,.005)
     ring(lamp(0xe9e4d9),0,.914,nose-.011,.085,.005,0,0,31)
     pipe(add,rim,[[-.117,.813,.087],[-.114,.655,.081],[-.119,.477,.152],[-.094,.478,.145]],.007,9,6)
   }
   const bx=motor?-.095:-.059,by=r+(motor?.103:.07),bz=motor?.118:.054
   bar(rim,[motor?-.123:-.079,by-.027,.013],[bx,by,bz],motor?.021:.011)
   box(lacquer,bx,by,bz,motor?.053:.036,motor?.081:.048,motor?.074:.041,.013)
   box(motor?bronze:rim,bx-(motor?.027:.019),by,bz,.009,motor?.052:.028,motor?.04:.024,.004)
   if(!motor)bar(satin,[0,.915,.04],[0,.914,.118],.012)
   mudguard(add,motor?lacquer:satin,0,r,motor?.421:.388,motor?.171:.064,motor?-.86:-.631,motor?.942:1.265)
   if(!motor)for(const s of sides)bar(rim,[s*.063,r,0],[s*.025,r+.141,.354],.004,5)
 })
 const controls=motor?[]:sides.map(s=>brakeControl(fork,mat,s,handleY,reach,grip))
 return {fork,controls,front:wheel(fork,mat,motor,true,0)}
}

function bicycle(parent,mat){
 const crank=joint(parent,0,.342,.054)
 part(parent,'coast bicycle',mat,({box,tube,bar,ring,add})=>{
   const bottom=[0,.342,.054],post=[0,.821,.202],top=[0,.886,-.444]
   bar(green,post,top,.019)
   bar(green,bottom,[0,.747,-.472],.031,12,.025)
   bar(green,bottom,post,.023)
   bar(rim,post,[0,.91,.227],.016)
   bar(green,top,[0,.718,-.479],.032)
   bar(ivory,[0,.879,-.374],[0,.871,-.299],.02)
   bar(brass,[0,.871,-.299],[0,.869,-.276],.02)
   bar(steel,[0,.825,.205],[0,.848,.212],.022)
   add(loft([[.934,.006,.017,.258],[.929,.078,.099,.24],[.919,.094,.142,.203],
     [.905,.102,.151,.196],[.886,.098,.142,.2],[.872,.066,.114,.212],[.868,0,0,.214]],18,.84),hide(0x4e3428),0,-.022,0)
   for(const s of sides)pipe(add,steel,[[s*.032,.895,.27],[s*.033,.857,.251],[s*.028,.853,.191],[s*.022,.891,.084]],.005,8,5)
   bar(rim,[0,.843,.213],[0,.833,.308],.009)
   box(dark,0,.833,.308,.086,.048,.046,.009)
   box(ruby,0,.833,.334,.071,.032,.014,.005)
   // Bottle and cage. Separate top, neck and a pair of rubber inserts.
   bar(rim,[0,.424,.029],[0,.695,.099],.007)
   bar(ivory,[0,.451,-.013],[0,.646,.047],.041,12,.038)
   bar(rim,[0,.638,.043],[0,.682,.056],.031)
   bar(brass,[0,.685,.056],[0,.7,.061],.016)
   bar(green,[0,.512,.006],[0,.558,.02],.042)
   tube(rim,0,.342,.054,.044,.171,0,half)
   for(const s of sides){
     const point=[s*.073,.355,.565]
     bar(green,bottom,point,.013)
     bar(green,post,point,.013)
     bar(rim,point,[s*.091,.786,.631],.007)
     bar(rim,point,[s*.091,.786,.386],.006)
     bar(rim,[s*.091,.786,.707],[s*.091,.786,.349],.008)
     bar(rim,[s*.091,.786,.349],post,.006)
     box(satin,s*.055,.787,.528,.038,.012,.342,.005)
     bar(steel,point,[s*.026,.432,.941],.0036,5)
     pipe(add,steel,[[0,.469,-.065],[s*.047,.495,-.023],[s*.048,.591,.025],[s*.021,.613,.064]],.0037,8,5)
   }
   mudguard(add,satin,.565,.355,.39,.066,-1.394,1.866,36)
   for(let j=0;j<5;j++)bar(rim,[-.089,.786,.354+j*.088],[.089,.786,.354+j*.088],.005,5)
   for(const s of sides)bar(rubber,[.066,.342+s*.092,.055],[.066,.355+s*.048,.565],.007,5)
   box(rim,.065,.454,.298,.026,.023,.568,.005,.06)
   box(satin,.066,.384,.557,.051,.081,.096,.009)
 })
 part(crank,'pedal crank',mat,({bar,tube,ring})=>{
   ring(steel,.064,0,0,.094,.008,0,half,32)
   for(let i=0;i<5;i++){
     const a=i*2*pi/5
     bar(rim,[.065,0,0],[.065,.093*sin(a),.093*cos(a)],.011,6)
     tube(alloy,.078,.072*sin(a),.072*cos(a),.006,.008,0,half,.006,6)
   }
   for(const s of sides){
     bar(rim,[s*.089,0,0],[s*.108,0,s*.161],.015)
     tube(alloy,s*.158,0,s*.161,.012,.117,0,half)
   }
 })
 const pedals=sides.map(s=>{
   const pedal=joint(crank,s*.165,0,s*.161)
   part(pedal,'pedal',mat,({box})=>{
     box(rubber,0,0,0,.116,.027,.091,.004)
     box(amber,0,0,.046,.081,.012,.009)
   })
   return pedal
 })
 return angle=>{
   crank.rotation.x=-angle
   for(const pedal of pedals)pedal.rotation.x=angle
 }
}

function motorbike(parent,mat){
 part(parent,'coast scrambler',mat,({box,bar,tube,ball,ring,add})=>{
   // Twin cradle frame, stepped tuck-and-roll leather seat and tail hoop.
   box(dark,0,.458,.034,.342,.293,.517,.082)
   box(satin,0,.611,.096,.273,.193,.384,.034)
   for(const s of sides){
     pipe(add,rim,[[s*.134,.718,.62],[s*.151,.643,.195],[s*.163,.52,-.146],[s*.116,.86,-.623]],.027,13,7)
     pipe(add,lacquer,[[s*.115,.861,-.622],[s*.152,.345,-.361],[s*.149,.293,-.136],[s*.147,.309,.159],[s*.134,.628,.341]],.027,15,7)
     bar(rim,[s*.149,.709,.046],[s*.149,.747,.689],.026)
     box(oxblood,s*.147,.63,.272,.059,.19,.316,.023,.129)
     for(let i=0;i<3;i++)box(satin,s*.18,.661-i*.029,.252,.007,.011,.117,.003,.074)
   }
   add(loft([[.853,.038,.057,.382],[.848,.128,.318,.354],[.836,.145,.384,.331],
      [.822,.155,.395,.325],[.787,.157,.386,.317],[.748,.148,.378,.312],
      [.734,.134,.354,.291],[.729,0,0,.321]],24,.57),hide(0x4c3428))
   for(let j=0;j<8;j++){
     const z=.311+j*.046,w=.148-.003*max(0,j-4)**2
     pipe(add,hide(0x39261b),[[-w,.815,z],[-w*.941,.841,z],[-w*.686,.85,z],[0,.854,z],[w*.686,.85,z],[w*.94,.841,z],[w,.815,z]],.0028,14,5)
   }
   for(const s of sides){
     pipe(add,hide(0x866446),[[s*.095,.792,-.042],[s*.152,.799,.123],[s*.159,.803,.334],[s*.15,.804,.585],[s*.114,.802,.674]],.0028,15,4)
   }
   pipe(add,rim,[[-.136,.781,.54],[-.141,.794,.679],[-.102,.797,.752],[.102,.797,.752],[.141,.794,.679],[.136,.781,.54]],.014,18,7)
   // The pressed steel tank is broad at the front, with a narrow
   // scallop where the rider's knees close around the seat.
   const tank=loft([[1.018,0,0,-.348],[1.016,.078,.125,-.347],[1.006,.123,.203,-.332],
    [.983,.164,.257,-.313],[.946,.189,.286,-.297],[.89,.207,.309,-.288],
    [.846,.211,.306,-.281],[.794,.206,.296,-.284],[.751,.181,.274,-.29],
    [.728,.119,.227,-.3],[.713,.063,.172,-.313],[.712,0,0,-.314]],32,.875)
   const pos=tank.attributes.position
   for(let j=0;j<pos.count;j++)pos.setX(j,pos.getX(j)*(1-.39*T.MathUtils.smoothstep(pos.getZ(j),-.282,.027)))
   tank.computeVertexNormals()
   add(tank,claret)
   for(const s of sides){
     const stripe=[[s*.031,.984,-.543],[s*.034,1.014,-.44],[s*.034,1.018,-.342],[s*.034,1.016,-.233],[s*.034,1.008,-.146],[s*.031,.992,-.081]]
     pipe(add,ivory,stripe,.0028,19,5)
     ball(rubber,s*.176,.814,-.176,.018,.071,.103,14)
     for(let i=0;i<5;i++)bar(blocks,[s*.192,.768+i*.021,-.221],[s*.184,.766+i*.021,-.13],.004,6)
     // An original two-stroke enamel badge. No manufacturer marks.
     ball(rim,s*.201,.887,-.358,.016,.046,.086,14)
     for(const i of [-1,1])bar(ivory,[s*.216,.867,-.365+i*.021],[s*.218,.901,-.338+i*.021],.006,5)
   }
   tube(rubber,0,1.018,-.311,.052,.008,0,0,.054,18)
   tube(alloy,0,1.027,-.311,.043,.017,0,0,.048,22)
   tube(rim,0,1.036,-.311,.029,.004,0,0,.032,18)
   box(steel,0,1.041,-.311,.039,.012,.014,.003)
   mudguard(add,lacquer,.739,.371,.423,.184,-1.044,.973)
   pipe(add,rim,[[0,.767,.709],[0,.755,.888],[0,.704,1.013],[0,.618,1.079]],.026,13,6)
   box(dark,0,.773,.924,.151,.06,.088,.013,.141)
   box(ruby,0,.769,.974,.128,.037,.021,.009,.141)
   box(rim,0,.659,1.071,.184,.117,.016,.005,-.48)
   box(ivory,0,.664,1.082,.175,.102,.01,.005,-.48)
   for(const s of sides){
     const axle=[s*.127,.371,.739]
     bar(steel,[s*.123,.408,.165],axle,.032,9,.04)
     bar(satin,[s*.116,.459,.182],[s*.124,.392,.712],.024,7)
     bar(rim,axle,[s*.132,.737,.53],.029)
     spring(add,metal(0x8e8372),[s*.13,.429,.708],[s*.13,.681,.562],.036,.0076)
     for(const [y,z] of [[.414,.715],[.698,.552]])tube(steel,s*.13,y,z,.046,.026,-.526)
     tube(steel,s*.21,.328,.153,.023,.191,0,half)
     tube(rubber,s*.252,.334,.153,.029,.104,0,half,.029,10)
     tube(rim,s*.179,.458,.083,.145,.064,0,half,.144,24)
     tube(steel,s*.214,.458,.083,.124,.035,0,half,.133,22)
     tube(rim,s*.235,.458,.083,.101,.023,0,half,.108,22)
     tube(lacquer,s*.246,.458,.083,.069,.016,0,half,.091,18)
     tube(satin,s*.116,.528,-.187,.112,.279,-.238,0,.11,12)
     for(let j=0;j<9;j++){
       const a=pi*2*j/9
       box(j===8?rim:metal(0x646769),s*.115,.427+j*.028,-.156-j*.0067,.235,.011,.238,.005,-.238)
       tube(alloy,s*.238,.458+.117*cos(a),.083+.117*sin(a),.008,.019,0,half,.008,6)
     }
     box(lacquer,s*.113,.686,-.214,.235,.083,.237,.035,-.24)
     pipe(add,bronze,[[s*.108,.636,-.331],[s*.125,.576,-.411],[s*.152,.394,-.461],[s*.18,.261,-.398],
        [s*.189,.236,-.244],[s*.194,.233,.118],[s*.196,.267,.339]],.031,25,10)
     // Brushed silencers with rolled end caps and inset dark baffles.
     const axis=v(0,.244,.619).normalize(),origin=v(s*.196,.266,.337)
     const along=d=>origin.clone().addScaledVector(axis,d).toArray()
     for(const [c,a,b,r,w] of [[rim,-.012,.067,.046,.037],[steel,.055,.166,.061,.041],[alloy,.165,.612,.064,.059],
         [rim,.604,.657,.057,.065],[alloy,.632,.649,.063,.062],[dark,.657,.665,.043,.044],[rubber,.666,.67,.029,.031]]){
       bar(c,along(a),along(b),r,16,w)
     }
     for(const d of [.229,.543])bar(metal(0x777877),along(d),along(d+.022),.065,16)
     bar(rim,[s*.062,.763,.874],[s*.154,.763,.877],.009)
     tube(dark,s*.159,.764,.873,.026,.059,half)
     tube(amber,s*.159,.764,.907,.024,.014,half)
     tube(alloy,s*.059,.684,1.077,.005,.012,half-.48,0,.005,6)
   }
   for(const s of sides)bar(rubber,[.086,.447+s*.064,.18],[.086,.371+s*.104,.742],.008,5)
   box(lacquer,.096,.519,.512,.052,.021,.446,.006,.082)
   // Registration "07" built as enamel strokes in the plate plane.
   const point=(x,y)=>[x,.663+y*cos(.48),1.092-y*sin(.48)]
   for(const [x,y,a,b] of [[-.042,-.023,-.042,.023],[-.012,-.023,-.012,.023],[-.042,-.023,-.012,-.023],
     [-.042,.023,-.012,.023],[.011,.023,.045,.023],[.045,.023,.021,-.023]])bar(dark,point(x,y),point(a,b),.0046,5)
 })
}

export function makeCycle(motor){
 const root=new T.Group(),rig=joint(root),mat=coach()
 const head=motor?-.76:-.565,handleY=motor?1.142:1.096,reach=motor?.314:.182
 const grip=motor?.323:.298,back=motor?.739:.565
 const {fork:steer,front,controls}=fork(rig,mat,motor,head,handleY,reach,grip)
 const rear=wheel(rig,mat,motor,false,back)
 const pedal=motor?motorbike(rig,mat):bicycle(rig,mat)
 const stand=joint(rig,-.137,.368,.21)
 part(stand,'road stand',mat,({bar,box})=>{
   bar(rim,[0,0,0],[-.187,-.366,.061],.014)
   box(dark,-.187,-.366,.061,.094,.025,.052)
 })
 const seat=joint(rig,0,motor?.024:.069,motor?.214:.226)
 const contacts={squeeze:0,hands:[v(),v()],feet:[v(),v()],axes:[v(),v()],angles:[0,0]}
 const legSplay=motor?.363:.137
 const pedalling={lean:0,effort:0,corner:0,braking:0}
 seat.userData.rider={
   contacts,legSplay,
   apparel:motor?undefined:{relaxed:true},
   wristRoll:motor?undefined:{rest:.417,max:.432},
   equipment:{backClearance:true},
   posture({body,head,pelvis}){
     const {lean,effort,corner,braking}=pedalling
     body.rotation.x=-lean+.061*braking
     body.rotation.y=.737*steer.rotation.y
     body.rotation.z=effort*.046-.071*corner
     head.rotation.set(-body.rotation.x*.877,-.212*corner-body.rotation.y*.576,-body.rotation.z*.68+.168*corner)
     // Shift pressure towards the outer pedal while retaining saddle contact.
     pelvis.position.x=corner*.041
     pelvis.position.z=-braking*.022
     pelvis.position.y+=motor?.012:.036
   }
 }
 const low=part(root,'distant road '+motor,mat,({ring,bar,box})=>{
   for(const s of sides)ring(dark,0,.353,s*back,.302,motor?.083:.05,0,half,14)
   bar(green,[0,.338,.063],[0,.896,.186],.04)
   bar(rim,[0,.34,.063],[0,.353,back],.039)
   bar(motor?claret:green,[0,.853,.231],[0,.838,head+.128],motor?.172:.047)
   bar(dark,[0,.353,head],[0,1.069,head+.132],.041)
   box(dark,0,.869,.317,.207,.092,.422)
   box(dark,0,1.063,head+.132,.705,.045,.055)
   if(motor)box(rim,0,.514,.023,.417,.38,.684)
 })
 distant(root,rig,low,41)
 let angle=.67,spin=0
 root.userData.seat=seat
 root.userData.pedalling=pedalling
 root.userData.pose=({speed=0,turn=0,dt=0,driver=false,boost=false,brake=false}={})=>{
   mat.userData.brake.value=driver&&brake?1:0
   const lateral=-turn*(motor?.346:.44)/(1+abs(speed)*.037)
   steer.rotation.y=lateral
   stand.visible=!driver
   front.rotation.x=rear.rotation.x=spin=(spin-speed*dt/(motor?.371:.355))%(2*pi)
   if(!motor){
     if(driver&&!brake)angle=(angle+dt*speed/(boost?1.145:1.265))%(2*pi)
     pedal(angle)
   }
   pedalling.lean=(motor?.383:.422)+min(.244,abs(speed)*.009)
   pedalling.corner=T.MathUtils.damp(pedalling.corner,turn*min(1,abs(speed)/9),11,dt)
   pedalling.braking=T.MathUtils.damp(pedalling.braking,brake&&driver?min(1,abs(speed)/8):0,13,dt)
   contacts.squeeze=T.MathUtils.damp(contacts.squeeze,+(driver&&brake),19,dt)
   for(let i=0;i<controls.length;i++)controls[i].rotation.y=-sides[i]*.0939*contacts.squeeze
   pedalling.effort=motor?0:min(1,abs(speed)*.12)*sin(angle)
   for(let i=0;i<2;i++){
     const s=sides[i],foot=contacts.feet[i]
     contacts.axes[i].set(.172*s,0,.055).normalize().applyQuaternion(steer.quaternion)
     contacts.hands[i].set(s*grip,handleY,reach-.00295).applyQuaternion(steer.quaternion)
       .add(steer.position).sub(seat.position)
     const pitch=contacts.angles[i]=motor?-.074:-.061-.076*s*cos(angle)
     if(motor)foot.set(s*.262,.491,.228)
     else foot.set(s*.165,.474+s*.161*sin(angle)-.072*sin(pitch),.126+s*.161*cos(angle))
     foot.sub(seat.position)
   }
 }
 root.userData.pose()
 return root
}
