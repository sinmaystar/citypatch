import {at,front,oval,footprint,rectangle} from './plan.js'
import {beacons,roofPlant} from './business.js'
import {table} from './terrace.js'
import {stores} from './retail.js'
import {METAL,GLASS,ROOM,SMOKED,LOUVRE,WARM,COOL,COURT,OPAQUE} from './finishes.js'

const {PI,sin,cos,round,hypot}=Math
const charcoal=0x272d36,stone=0x727781,brass=0xaa8352
const podium=24.76
const west=[[-5054.25,2488.5],[-5023.75,2488.625],[-5024.25,2388.125],[-5053.5,2387.75]]

// The north pair frame the sky above the cafe. Blocks 4 and 5 sit
// inside the mall outline, with their first visible floors above it.
function daduHomes(height,levels,aboveMall=false){
  return (site,f)=>{
    const ring=footprint(f),base=aboveMall?podium-.6:0
    site.solid(ring,base,height,ROOM,0x867f7a,levels,3.26,0x6d6863)
    site.detail=p=>{
      p.trim(ring,height-.31,.32,0xe99c4a,WARM,.157)
      p.trim(ring,height-3.4,.28,0xd08138,WARM,.142)
      if(p.level<0)return
      p.trim(ring,height-1.86,.28,charcoal,METAL,.71)
      p.trim(ring,height-.14,.31,stone,METAL,.16)
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],edge=front(a,b,0)
        const length=hypot(b[0]-a[0],b[1]-a[1])
        const n=round(length/3.26)
        p.link(a,base,a,height,.46,stone)
        p.link(a,height-3.4,a,height-.29,.16,0xe6a760,WARM)
        for(let k=1;k<n;k++){
          const u=(k/n-.5)*length,t=at(edge,u,.084)
          if(k%4===0){
            p.link(t,base,t,height,.47,charcoal)
            p.link(t,height-3.4,t,height-.35,.13,0xdd8946,WARM)
          }else if(p.level===2)p.link(t,base,t,height-1.9,.205,stone)
        }
        if(length>24&&p.level>=1){
          for(const s of [-1,1]){
            const u=s*length/n*2
            p.panel(edge,u-1.42,u+1.42,site.y+base+.12,site.y+height-2.4,.123,LOUVRE,charcoal)
          }
        }
      }
      beacons(p,ring,height)
    }
  }
}

function upperFloors(site,ring,height,rows,name,plant){
  const floor=(height-podium)/rows
  site.solid(ring,podium-.61,height,GLASS,0x435561,rows,1.62)
  const fans=plant.map(([x,z])=>roofPlant(site,x,z,height,4,PI/2))
  site.detail=(p,art)=>{
    p.trim(ring,height-.26,.31,0xe7a963,WARM,.134)
    if(p.level<0)return
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],edge=front(a,b,0)
      const width=hypot(b[0]-a[0],b[1]-a[1]),y=site.y
      const bay=name==='holiday'&&width<34?2.19:4.32
      const n=round(width/bay)
      p.link(a,podium,a,height,.38,0xcad0c9)
      for(let k=1;k<n;k++){
        const u=(k/n-.5)*width,post=at(edge,u,.074)
        p.link(post,podium,post,height,.38,0xcad0c9)
        if(width<34)p.panel(edge,u-.12,u+.12,y+podium,y+height,.316,COOL,0x939b9b)
      }
      if(width>40){
        for(let j=0;j<rows;j+=2){
          const h=y+podium+j*floor
          p.band(edge,-width/2,width/2,h,h+.23,.02,.37,0xb1ad98)
        }
        art.label(edge,name,0,y+height-3.48,.49,name==='holiday'?24.1:14.9,2.47)
      }
    }
    for(const draw of fans)draw(p)
    beacons(p,ring,height)
  }
}

function suites(site,f){
  upperFloors(site,footprint(f),99,23,'holiday',[[-4984,2456]])
}

// The survey gives the outer wall of number 7. The setback between
// its two office wings is inferred.
function offices(site){
  const ring=[
    [-5052,2487],[-5025,2487],[-5025,2441],[-5027,2441],
    [-5027,2436],[-5025,2436],[-5025,2389.5],[-5052,2389.5],
    [-5052,2436],[-5050,2436],[-5050,2441],[-5052,2441]
  ]
  upperFloors(site,ring,97.8,22,'district',[[-5038,2410],[-5038,2457]])
}

function pavilion(name,room){
  return (site,f)=>{
    const ring=footprint(f)
    const h=room===1?10.18:8.57
    site.solid(ring,0,h,SMOKED,0x523e31,2,1.46)
    const south=ring.findIndex(([x,z],i)=>ring[(i+1)%ring.length][0]-x>5&&z>site.z)
    const shop=stores(site,ring[south],ring[(south+1)%ring.length],[name],0,4.6)
    site.detail=(p,art)=>{
      p.trim(ring,h-.3,.39,brass,METAL,.46)
      if(p.level<0)return
      shop(p,art)
      p.trim(ring,4.52,.37,charcoal,METAL,.29)
      p.trim(ring,h-.55,.28,0xffbb76,WARM,.069)
      for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],edge=front(a,b,0)
        const length=hypot(a[0]-b[0],a[1]-b[1])
        p.link(a,-.18,a,h,.43,charcoal)
        if(p.level<1||length<2)continue
        if(i!==south)art.store(edge,-length/2,length/2,site.y+.12,site.y+4.39,.032,room,2)
        art.store(edge,-length/2,length/2,site.y+4.66,site.y+h-.64,.032,room,2,0xbdaad2)
        if(p.level<2)continue
        const n=round(length/1.38)
        for(let k=1;k<n;k++){
          const post=at(edge,(k/n-.5)*length,.093)
          p.link(post,i===south?4.46:-.15,post,h-.47,.107,brass)
        }
      }
    }
  }
}

function lightBoxes(p,art,a,b,ads){
  const width=hypot(b[0]-a[0],b[1]-a[1])
  const edge=front(a,b,0),n=round(width/4.12),bay=width/n,y=p.site.y
  const turquoise=[0x15cbc1,0x51d4cf,0x00adae,0x47ded3,0x37b8c4]
  for(let j=0;j<=4;j++){
    const h=y+5.45+j*4.76
    p.band(edge,-width*.5,width*.5,h-.39,h+.43,0,.29,charcoal,true)
    if(j===4)break
    for(let i=0;i<n;i++){
      const u=(i+.5)*bay-width*.5
      if(p.level===2){
        p.band(edge,u-.77,u+.77,h+.37,h+4.4,.014,.283,0x212633,true)
        p.panel(edge,u-.84,u-.77,h+.52,h+4.24,.313,METAL,stone)
      }
      for(const s of [-1,1]){
        const v=u+s*.401
        const color=turquoise[(i*3+j+(s>0?1:0))%5]
        p.panel(edge,v-.29,v+.29,h+.56,h+4.18,.323,(i+j)%3?COOL:WARM,color)
      }
    }
  }
  for(const [position,floor,type,blade] of ads){
    const u=position*width,h=y+5.45+floor*4.76
    if(blade){
      p.box(edge,u-.129,u+.129,h-3.36,h+3.36,.085,blade+.39,charcoal)
      for(const s of [-1,1]){
        const center=at(edge,u+s*.138,blade*.5+.31)
        const side=front(center,at(edge,u+s*.138,.31+blade*.5-s),0,0)
        art.poster(side,type,0,h,0,blade,6.51)
      }
      p.panel(edge,u-.086,u+.086,h-3.23,h+3.23,blade+.402,COOL,0x91b8cb)
      continue
    }
    p.box(edge,u-1.381,u+1.381,h-3.61,h+3.61,.064,.89,charcoal)
    art.poster(edge,type,u,h,.903,2.59,6.99)
    if(p.level===2){
      for(const s of [-1,1]){
        p.panel(edge,u+s*1.31-.019,u+s*1.31+.019,h-3.5,h+3.5,.922,COOL,0xc2dce0)
      }
    }
  }
}

// The sloping head of the cafe rises to the east. The survey locates
// its centre, but only the street photograph shows the detached shell.
function cafe(site){
  const x=-5012.75,z=2465.375,w=9.92,d=9.72
  const ring=rectangle(x,z,w,d),edge=front(ring[0],ring[1],0)
  const grade=site.data.land(x,z)+.1-site.y
  const roof=u=>grade+12.63+u*.151
  const body=site.block(ring,0,roof(w/2))
  body.roofY=x0=>site.y+roof(x0-x)
  site.pool(x,z+d/2,9.6,1.67,.29)
  for(const side of [-1,1])site.pool(x+w*.5*side,z,6.2,.76,.31)
  return (p,art)=>{
    const cap=ring.map(a=>p.p(a,roof(a[0]-x)))
    const g=site.y+grade
    for(let i=0;i<4;i++){
      const j=(i+1)%4,a=ring[i],b=ring[j],side=front(a,b,0)
      const width=i%2?d:w
      const top=grade+8.67
      p.face(p.p(a,-.61),p.p(b,-.61),p.p(b,top),p.p(a,top),SMOKED,0x433631,7,2)
      p.face(p.p(a,top),p.p(b,top),cap[j],cap[i],OPAQUE,0x564334)
      if(p.level<0)continue
      for(let k=0;k<2;k++){
        const y=g+k*4.34
        p.band(side,-width/2,width/2,y+3.65,y+4.34,.01,.144,0x462e22,true)
        art.store(side,-width/2,width/2,y+.021,y+3.65,.039,k?3:0,1,k?0xe2af93:0xffbf87)
        for(let r=-3;r<=3;r++){
          const u=width*r/8
          p.box(side,u-.047,u+.047,y,y+3.64,.043,.133,brass)
        }
      }
      p.link(a,grade-.24,a,roof(a[0]-x),.225,charcoal)
      p.link(a,roof(a[0]-x)-.23,b,roof(b[0]-x)-.23,.51,0x515365,COOL)
      if(i===0||i===2)art.label(side,'coffee',1.53,g+3.974,.178,4.64,.468)
      if(i===1)art.label(side,'coffee',-.62,g+3.974,.178,5.74,.502)
      if(p.level<1)continue
      const n=round(width/.236)
      for(let k=0;k<n;k++){
        const u=(k/n-.5)*width,t=at(side,u,.189),h=roof(t[0]-x)
        const corner=Math.abs(u)>width*(i===1?.372:.411)
        p.link(t,corner?grade-.12:grade+8.54,t,h-.345,.081,k%4?charcoal:0x5e4d46,METAL,.153)
      }
      for(const u of [-.141,.141]){
        p.box(side,u-.024,u+.024,g+.69,g+1.71,.113,.216,brass)
      }
    }
    p.face(cap[0],cap[1],cap[2],cap[3],METAL,0x747779)
    if(p.level<0)return
    const pos=(u,v)=>p.p(at(edge,2.17+u,.36),grade+9.81+v)
    function point(i,r){
      const a=2*PI*i/32
      return pos(cos(a)*r,sin(a)*r)
    }
    for(let i=0;i<32;i++){
      p.face(pos(0,0),point(i,.87),point(i+1,.87),null,COOL,0x139456)
      p.beam(point(i,.8),point(i+1,.8),.048,0x87c79a,COOL)
    }
    for(const h of [-.406,-.278,.107])p.beam(pos(-.364,h),pos(.364,h),.056,0xfffde4,WARM)
    for(const s of [-1,1]){
      p.beam(pos(.271*s,-.278),pos(.364*s,.107),.061,0xfffde4,WARM)
      p.beam(pos(.123*s,.19),pos(.155*s,.465),.063,0xfffde4,WARM)
    }
  }
}

function lantern(site){
  const x=-5012.5,z=2496.7,h=5.29,r=1.87
  const y=site.data.land(x,z)-site.y+.1
  const rim=oval(x,z,r,6)
  site.block(oval(x,z,r+.0245/cos(PI/6),6),0,y+.42)
  for(const [u,v] of rim){
    const angle=Math.atan2(v-z,u-x)
    const leg=site.block(rectangle((x+u)/2,(z+v)/2,r+.19,.217,angle),y+.42,y+h)
    leg.roofY=(a,b)=>site.y+y+h-Math.max(0,hypot(a-x,b-z)-.11)*(h-.42)/r
  }
  const tiers=Array.from({length:13},(_,i)=>{
    const span=(13-i)*.066
    const ring=oval(x,z,span,9,span,.78*i)
    const lo=y+.46+.204*i,hi=y+.84+i*.197
    site.block(ring,lo,hi)
    return {ring,lo,hi}
  })
  site.pool(x,z,6.74,.49,.63)
  return p=>{
    if(p.level<0)return
    p.prism(rim,y-.33,y+.42,METAL,0x642121)
    p.trim(rim,y+.37,.049,brass)
    for(const [u,v] of rim){
      p.link([u,v],y+.42,[x,z],y+h,.217,0xb62c2e)
      const point=[u+.075,v+.051]
      p.link(point,y+.42,[x+.07,z+.05],y+h,.036,0xef533a,COOL)
    }
    for(const [i,{ring,lo,hi}] of tiers.entries()){
      p.prism(ring,lo,hi,COOL,i%3===0?0xf23929:0x922125)
      if(i%2)p.trim(ring,y+.719+i*.201,.048,0xf1a85a,WARM)
    }
  }
}

function forecourt(site){
  const x=-5030.38,z=2509.24
  const grade=site.data.land(x,z)+.1-site.y
  const stoneBase=rectangle(x,z,6.39,.75,-.24)
  const wall=front(stoneBase[0],stoneBase[1],0)
  site.solid(stoneBase,0,grade+1.47,METAL,0x654631)
  site.pool(x,z+.83,6.24,.91,.46)
  site.hedge(-5031.5,2506.16,5.3,1.94,-.24)
  site.hedge(-5007.25,2513.9,6.1,1.94,PI/2)
  site.post(-5036.65,2511.83,4.24)
  site.post(-5007.23,2509.4,4.24)
  const posts=[]
  for(const u of [-5036.7,-5034.4,-5032.1,-5029.8,-5014.4,-5012.1]){
    const point=oval(u,2521.75,.123,10)
    const y=site.data.land(u,2521.75)+.1-site.y
    site.solid(point,0,y+.89,METAL,0x565961)
    site.pool(u,2521.75,1.63,.43,.64)
    posts.push({point,y})
  }
  return (p,art)=>{
    if(p.level<0)return
    const y=site.y+grade
    for(let i=0;i<11;i++){
      p.band(wall,-3.19,3.19,y+.09+i*.121,y+.198+i*.121,0,.042,i%3?0x996a46:0x966345,true)
    }
    art.label(wall,'district',0,y+.81,.067,4.67,1.04)
    p.panel(wall,-3.17,3.17,y+.06,y+.093,.056,WARM,0xffb55f)
    if(p.level<1)return
    for(const {point,y} of posts){
      p.trim(point,y+.754,.026,0xffd484,WARM,.08)
      p.trim(point,y+.875,.026,stone,METAL,.036)
    }
  }
}

function dadu(site,f){
  const east=footprint(f)
  site.solid(west,0,podium,SMOKED,0x364654,5,1.46)
  site.solid(east,0,podium,SMOKED,0x3e4c59,5,1.51)
  // Keep the forecourt open when rebuilding the supplementary survey.
  // The adjoining kiosk starts just south of this paving at z = 2519.
  for(const [left,right,top,bottom] of [
    [-5038,-4986,2492,2518],[-5038,-5011,2518,2530],
    [-5058,-4998,2383,2492],[-4998,-4837,2428,2492],
    [-4977,-4837,2383,2428],[-4998,-4977,2383,2393],
    [-5030,-4996,2334,2383],[-4996,-4872,2359,2372],
    [-4953,-4805,2372,2383],[-4872,-4805,2362,2372],
    [-4837,-4805,2383,2390],[-4837,-4833,2390,2492]
  ])site.yard((left+right)/2,(top+bottom)/2,right-left,bottom-top,0,COURT)
  site.paths=[
    [-5019.45,2525,-5019.58,2473,3.6],[-5000.8,2504,-5002.1,2447,3.4],
    [-5020.51,2474,-5020.46,2392,4.36],[-5003.8,2473,-5002.27,2429,4.19],
    [-5036.3,2496.4,-5017.8,2496.1,3.1],[-5020,2481,-5000,2482,3.4],
    [-4999.92,2423,-4999.88,2384,4.61],[-5017.55,2384,-4950,2384.5,4.31],
    [-4996.6,2430.5,-4953,2430.64,4.08],[-4948.46,2427,-4949,2385,4.11],
    [-4951,2384,-4825,2382,4.67],[-4835,2386,-4836,2489,5.4]
  ]
  const fitted=[
    roofPlant(site,-4913,2439,podium,7),
    stores(site,west[0],west[1],['food','tea'],2.24),
    stores(site,west[1],west[2],['fresh','dessert','grocer','dining','jeweller','gold','elevators'],1.37),
    stores(site,east[6],east[0],['holiday','dining','elevators','cinema','phone'],1.33),
    stores(site,east[5],east[6],['market','dessert','mall']),
    stores(site,east[3],east[4],['fresh','dining','gold']),
    stores(site,east[1],east[2],['dessert','elevators','dining','mall','fresh','cafe'],1.5),
    stores(site,east[2],east[3],['elevators','dining','market','fresh','dessert','mall'],1.14),
    stores(site,east[0],[-4952.125,2488.768],['phone','salad','beauty'],1.42),
    stores(site,[-4952.125,2488.768],[-4919.25,2488.874],['holiday','elevators'],1.91),
    cafe(site),lantern(site),forecourt(site),
    table(site,-5032.41,2492.42,.14,0x809145),table(site,-5027.85,2492.42,-.21,0x9cab5b),
    table(site,-5022.54,2492.42,.34,0x7d8b43)
  ]
  for(const z of [2479,2446,2421,2396])site.hedge(-5022.51,z,4.33,1.18,PI/2,null)
  for(const z of [2476,2445])site.hedge(-4998.58,z,4.1,1.26,PI/2,null)
  for(const x of [-4937,-4910,-4884,-4858]){
    site.hedge(x,2386.5,5.15,1.72)
    site.post(x+3.8,2386.5,3.84)
  }
  for(const z of [2487,2461,2431,2416]){
    for(const x of [-5022.11,-4998.34])site.post(x,z,3.73)
  }
  site.detail=(p,art)=>{
    for(const draw of fitted)draw(p,art)
    if(p.level<0)return
    lightBoxes(p,art,west[1],west[2],[
      [-.454,3.71,6,1.59],[-.392,1.79,7,1.62],[-.334,2.53,3],[-.25,1.21,4,1.65],
      [-.16,2.67,2,1.66],[.01,2.67,4],[.32,1.85,5,1.52]
    ])
    lightBoxes(p,art,east[6],east[0],[
      [-.426,1.54,1,1.53],[-.34,3.4,2],[-.239,1.07,7],[-.14,2.19,0,1.76],
      [.058,1.43,3],[.19,2.03,4,1.95],[.32,2.69,0,2.08],[.43,1.06,5]
    ])
    const edge=front(west[0],west[1],0),y=site.y
    for(let j=0;j<=4;j++){
      const h=y+5.45+j*4.76
      p.band(edge,-15.27,15.27,h-.29,h+.459,.005,.32,charcoal,true)
    }
    p.box(edge,2.02,15.205,y+19.92,y+23.01,.07,.63,0x211e36)
    art.label(edge,'ktv',12.24,y+21.32,.679,5.28,1.32,0xd7e3fe)
    for(let i=0;i<26;i++){
      const u=3.1+i*.243
      const joint=t=>at(edge,u+.74*sin(i*.28+3.38*t),.668)
      const n=p.level===2?4:1
      for(let j=0;j<n;j++){
        p.link(joint(j/n),20.01+2.92*j/n,joint((j+1)/n),20.01+2.92*(j+1)/n,.057,0xb2c1f2,COOL)
      }
    }
    for(let i=0;i<7;i++){
      const u=9.24+.36*i
      p.link(at(edge,u,.66),20.11,at(edge,15,.66),21.5+i*.235,.043,0x848bb6,COOL)
    }
    const plaza=front(east[5],east[6],0)
    p.box(plaza,-8.6,8.6,y+14.5,y+20.7,.011,.43,0x383138)
    art.label(plaza,'dadu',0,y+18.61,.46,9.26,3.58,0xffc461)
    art.label(plaza,'plaza',0,y+15.68,.46,12.62,1.56,0xffc872)
    const south=front(east[0],east[1],0)
    const length=hypot(east[1][0]-east[0][0],east[1][1]-east[0][1])
    for(let j=1;j<=4;j++){
      const h=y+5.45+j*4.76
      p.band(south,-length/2,length/2,h-.13,h+.28,0,.267,charcoal)
      p.panel(south,-length/2,length/2,h-.116,h-.044,.27,WARM,0xdd9752)
    }
    art.label(south,'mall',11.43,y+19.02,.324,13.47,3.14)
    art.label(south,'district',-51.36,y+15.93,.321,20.16,3.39)
    art.label(front(east[1],east[2],.11),'district',32.71,y+15.93,.32,18.93,3.14)
    if(p.level<1)return
    for(let i=0;i<3;i++){
      art.store(edge,3.08,14.57,y+5.94+i*4.76,y+9.84+i*4.76,.056,i===1?4:3,1,[0x8a6657,0xb87654,0x323440][i])
    }
    art.label(edge,'dining',6.34,y+13.88,.154,4.64,.67,0xffba74)
    art.label(edge,'local',7.76,y+9.17,.154,4.04,.59,0xff9a47)
    for(let i=-9;i<=9;i++){
      const point=at(edge,i*1.54,.074)
      p.link(point,5.62,point,podium,.106,charcoal)
    }
  }
}

export const daduParcels=[
  [-4996.75,2488.625,dadu],[-5054.25,2488.5,offices],
  [-4994.875,2487.375,suites],
  [-5056.125,2308.5,daduHomes(92.8,30)],[-4987.75,2308.875,daduHomes(90.3,29)],
  [-4884.5,2309.125,daduHomes(86.8,28)],
  [-4944.875,2418.125,daduHomes(86.8,20,true)],[-4928.875,2463.75,daduHomes(89.9,21,true)],
  [-5018.625,2414,pavilion('device',2)],[-5017.125,2389,pavilion('sport',7)],
  [-5007.5,2352.125,pavilion('dining',3)],
  [-4989.125,2369.375,pavilion('thai',3)],[-4973.75,2426,pavilion('local',4)],
  [-4974.75,2389.5,pavilion('pear',1)],[-4853.375,2364.625,pavilion('pot',4)]
]
