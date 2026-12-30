import {key} from '../../../src/engine/survey/data.js'
import {location} from '../kerbside/layout.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'

const {sin,cos,atan2,hypot,floor,min,max}=Math

// The road survey omits the paths people take across squares and forecourts.
// Each row follows one side of a known pedestrian space. The last two fields
// set spacing in metres and the reason people gather here.
const paths=[
  [-161,40,-111,42,3.7,'tower'],[-139,44,-110,49,4.5,'tower'],
  [-110,46,-85,73,3.5,'tower'],[-88,71,-94,85,4,'tower'],
  [-158,-40,-116,-43,4,'tower'],[-95,-62,-119,-39,4,'tower'],
  [-30,69,-7,50,4.5,'tower'],[-15,56,14,65,3.5,'tower'],
  [-100.3,58,-88.1,74,2.15,'tower'],[-102.3,58,-90.1,79,2.54,'centre'],
  [-93.5,80,-89.1,110,2.08,'centre'],[-87.7,105,-89.1,148,3.19,'tower'],
  [-20.3,60,-34.63,80,2.11,'tower'],[-17.4,62,-31.1,85,2.37,'centre'],
  [-31.1,80,-33.87,115,2.04,'centre'],[-34.97,107,-36,153,3.34,'tower'],
  [-321,-39,-149,-34,4.2,'tower'],[-298,-49,-162,-52,6,'tower'],
  [-390,-39,-334,-42,3,'tower'],[-369,-51,-341,-56,3,'tower'],
  [-388,-110,-379,-161,4,'market'],[-378,-128,-375,-198,4.1,'market'],
  [-381,-143,-376,-248,3.8,'market'],[-382,-217,-378,-297,4.3,'market'],
  [-376,-233,-370,-349,3.2,'market'],[-372,-273,-366,-375,3.6,'market'],
  [-373,-378,-374,-301,3,'market'],[-364,-363,-363,-338,3.5,'market'],
  [-85,83,-84,151,4.6,'centre'],[-86,161,-85,241,5,'centre'],
  [-84,188,-83,82,39,'delivery'],[-84,313,-83,167,43,'delivery'],
  [-88,280,-87,414,6,'centre'],[-85,455,-85,621,6,'centre'],
  [21,722,146,722,4,'wall'],[34,718,107,718,4.5,'wall'],
  [-71,1034,-66.4,1079,5.9,'wall'],[-57.5,1078,-55,1034,4.1,'wall'],
  [-66,1078,-69,1131,6.9,'wall'],[-58.5,1132,-60.8,1079,5.6,'wall'],
  [-70,1133,-89,1147,5.7,'wall'],[-42,1149,-58,1134,4.9,'wall'],
  [-1860,839,-195,840.5,14,'parapet'],[26,837,419,828,17,'parapet'],
  [-198,838.6,-117,838.3,7,'parapet'],[-127,842.7,-198,842.8,8,'parapet'],
  [-1318,816,-1089,817,6,'wall'],[-1048,817,-821,817,7,'wall'],
  [-542,2262,-543,2289,4.2,'temple'],[-529,2264,-556,2255,5,'temple'],
  [1552,4512,1509,4498,4.7,'temple'],[1523,4505,1558,4523,5,'temple'],
  [1483,4921,1485,5043,3.7,'qujiang'],[1482,4943,1491,4948,3.1,'qujiang'],
  [1493,4937,1491,5120,4.7,'qujiang'],[1538,5113,1532,4926,4,'qujiang'],
  [1528,4843,1497,4845,4.2,'qujiang'],[1496,4840,1495,4771,5.6,'qujiang'],
  [1533,4797,1535,4873,4,'qujiang'],[1485,5103,1485,5877,5.3,'qujiang'],
  [1534,5205,1532,5851,5.1,'qujiang'],[3231,6752,3274,6776,6,'park'],
  [3236,6759,3280,6784,7,'park'],[2748,5108,2748,5149,6,'park'],
  [5366,29952.4,5403,29952.5,9,'park'],[6145,-12072,6143,-11982,13,'park'],
  [-5311,11208,-5064,11217,5,'college'],[-5110,11206,-5283,11201,4.6,'college'],
  [-5310,11214,-5144,11219,42,'delivery'],[-5199,11265,-5041,11271,5.8,'college']
]

// Distinct paths at each side of the stairs are important here. The
// survey follows the underground passage, not the pavement above it.
const promenades=[
  // East Street to the Kaiyuan portico. Parallel streams pass on
  // either side of stair 5 and of the raised line of tree seats.
  [5.9,23.6,-1.7,40.4,2.69],[-1.7,40.4,-18,57,2.31],
  [7,29.6,38,29.08,2.29],[44,25.2,33.3,29.7,2.52],
  [13.2,15.34,48.25,14.66,2.27],[46.3,16.51,81.7,15.88,2.73],
  [45.86,19.1,88.5,19.59,2.38],[77.5,15.04,116.2,14.06,3.14],
  [12.7,32.64,-11.83,57.18,2.23],[10,30.24,-15.7,56.42,2.41],
  [19.1,36.89,-5.7,61.74,2.39],[21.17,38.5,-10.1,68.5,2.43],
  [14.65,49.77,.5,35.65,3.19],[9.81,54.6,-2.18,42.61,3.07],
  [4.98,59.43,-7.36,47.09,2.93],[23.46,31.21,36.35,30.7,2.9],
  // Kaiyuan, the south stair and the bus bays.
  [-36,71,-21,57,2.77],[-34,66,-14,50,3.7],[-40,85,-32,72,3.18],
  [-26,66,8,64,3.56],[-21,77,7,59,3.36],[-29,74,2,49,3.47],
  [-17,82,-4,53,3.1],[-24,89,-11,55,4.3],[-29,91,-26,63,2.78],
  [-36,103,-19,86,3.05],[-32,107,-29,81,2.55],[-37,108,-27,98,2.89],
  [-29,76,-29,102,1.91],[-33,97,-9,74,2.24],[-33,104,-21,100,2.21],
  [-32,100,-6,88,2.31],[-33,105,-10,90,1.97],[-26,80,6,59,2.48],
  [-43,83,-42,149,2.26],[-39,105,-39,149,2.09],[-40,84,-41,134,1.76],
  [-37,103,-43,107,1.61],[-43,102,-39,153,2.56],[-27,122,-28,146,3.91],
  [-36,166,-35,302,4.27],[-42,165,-42,320,4.07],[-39,168,-40,337,4.79],
  // Bell Tower Hotel and the south approach.
  [-114,48,-93,78,4.42],[-126,40,-99,77,5.36],[-131,44,-98,58,4.35],
  [-113,56,-127,62,4.53],[-116,67,-95,111,5.29],[-108,79,-90,87,6.09],
  [-107,78,-88,126,4.55],[-96,78,-99,105,6.13],[-94,100,-89,147,4.31],
  [-89,113,-91,144,3.45],[-88,109,-87,138,3.96],[-83,109,-83,177,3.34],
  [-92,97,-92,118,2.38],[-91,101,-84,108,1.75],[-85,104,-85,168,2.51],
  [-82,99,-85,148,2.88],[-88,156,-89,223,5.41],[-82,234,-83,313,5.27],
  // North Street staircase landing and east post office.
  [-101,-84,-92,-113,4.22],[-112,-52,-97,-81,4.19],[-95,-80,-95,-194,4.42],
  [-80,-75,-81,-206,4.78],[-93,-71,-116,-71,4.03],[-101,-74,-102,-167,6.18],
  [-87,-116,-87,-164,4.99],[-30,-102,-18,-59,4.94],[-33,-83,6,-43,4.4],
  [-33,-95,-35,-196,4.13],[-37,-113,-39,-153,4.43],[5,-53,27,-38,3.96],
  [-9,-49,13,-28,3.93],[-10,48,17,27,3.95],[42,26,114,22,5.4],
  // Square walkways around the skylight and the Drum Tower forecourt.
  [-158,-72,-159,-39,4.84],[-166,-52,-131,-69,4.14],[-162,-42,-130,-62,4.56],
  [-182,-44,-204,-43,3.58],[-204,-70,-284,-68,4.45],[-238,-54,-314,-56,4.24],
  [-178,-32,-309,-30,5.61],[-203,-59,-188,-32,4.95],[-207,-30,-237,-32,4.72],
  [-269,-45,-323,-57,4.07],[-274,-67,-279,-32,5.35],[-317,-48,-366,-49,3.96],
  [-309,-66,-363,-57,4.22],[-348,-57,-333,-23,3.97],[-355,-28,-373,-62,4.18],
  [-348,-68,-340,-42,3.65],[-328,-64,-362,-46,4.36],[-365,-24,-344,-46,5.06],
  [-397,-54,-413,-37,3.86],[-386,-63,-385,-94,4.52]
]

function neighbourhood(x,z){
  if(x< -295&&x> -1350&&z< -97&&z> -883)return 'market'
  if(x> -112&&x<636&&z>698&&z<880)return 'wall'
  if(z>10900&&z<15500&&x< -1600&&x> -11300)return 'college'
  if(x>1304&&x<1837&&z>4230&&z<6300)return 'qujiang'
  if(x> -430&&x<270&&z> -431&&z<713)return 'centre'
  return 'street'
}

function activity(kind,h){
  if(h<5.5)return kind==='delivery'?.21:.035
  if(h>=23)return kind==='college'||kind==='market'?.24:.085
  if(kind==='qujiang')return h>=17?.99:h<9?.23:.69
  if(kind==='market')return h<8?.52:h<11?.79:h<22?.97:.45
  if(kind==='college'||kind==='delivery')return h>=7&&h<9||h>=11&&h<14||h>=16&&h<21?1:.51
  if(kind==='park'||kind==='parapet')return h>=19.5?.22:h<9||h>16?.9:.54
  if(h<7||h>=21.5)return .371
  return .856
}

export function turnout(route,hour,wet){
  const expected=route.deck?.turnout?.(hour)??activity(route.kind,hour)
  const base=expected*(wet&&!route.deck?.indoor ? .677 : 1)
  if(!route.deck?.overlook||!route.social)return base
  const peak=hour>=17&&hour<20.5
  return base*(peak?1:hour<9.5||hour>=21?.353:.693)
}

// A terrace stays visible over the empty carriageways of the roundabout.
// Give its visitors the same priority as the opposite pavement, while
// retaining the near field around the player's feet.
export function priority(d2,deck){
  return deck?.overlook?min(d2,26*26+.34*d2):d2
}

export function layerCost(dy,deck){
  // A single shop floor separates two streams as much as a city street.
  const factor=deck?.overlook?1.36:3.6
  return (dy*factor)**2
}

export function routes(data,p,radius,hour,extent){
  const found=[],seen=new Set()
  const streetLevel=data.grade(p.x,p.z)
  function line(x,z,u,v,spacing,kind,street='',offset=0,deck,social=false,waiting){
    const local=deck?.overlook?max(radius,131):radius
    const outdoors=!deck?.indoor&&!deck?.next&&!deck?.browse&&kind!=='delivery'&&kind!=='parapet'
    const reach=outdoors?max(local,extent):local
    if(x>p.x+reach&&u>p.x+reach||x<p.x-reach&&u<p.x-reach||
       z>p.z+reach&&v>p.z+reach||z<p.z-reach&&v<p.z-reach)return
    const len=hypot(u-x,v-z)
    if(len<(deck?.browse?3:6))return
    const dx=(u-x)/len,dz=(v-z)/len
    x-=offset*dz
    z+=offset*dx
    const seed=spotSeed(x*8,z*8)
    const rng=random(seed)
    const route={x,z,dx,dz,len,kind,street,deck,yaw:atan2(dx,-dz),social,waiting,outdoors}
    if(deck?.browse){
      const at=rng()<.5?.035:len-.035
      const a=x+dx*at,b=z+dz*at
      const d2=(a-p.x)**2+(b-p.z)**2+layerCost(deck.height(a,b)-p.y,deck)
      if(d2<=reach*reach)found.push({route,at,x:a,z:b,seed,d2,near:true,score:d2*.64})
      return
    }
    const start=1.38+rng()*min(len-3,spacing)
    for(let at=start;at<len-1.4;at+=spacing*(.72+.7*rng())){
      const a=x+dx*at,b=z+dz*at
      if(!deck&&data.overhead?.onPlaza(a,b,4))continue
      const y=deck?.height?.(a,b)??deck?.y??streetLevel
      const range=(a-p.x)**2+(b-p.z)**2
      const d2=range+layerCost(y-p.y,deck)
      const near=d2<=local*local
      if(!near&&(!outdoors||range>extent*extent))continue
      const seed=spotSeed(a*16+(deck?.seed??0)*739,b*16)
      const promenade=!deck&&kind==='tower'
      const balcony=deck?.overlook&&social
      const width=waiting!=null?.134:balcony?.287:promenade&&len>37&&spacing>3?2.83:promenade||social?.81:0
      const shift=width*((seed%397)/198-1)
      const lane=width?{...route,x:x-shift*dz,z:z+shift*dx}:route
      // Stops and short, busy approaches get first choice. Vary the
      // priority within each lane so a long line tapers into the distance.
      const weight=balcony?.183:waiting!=null||social&&spacing<2.55?.45:
        social?1:street||deck?.overlook?2.6:6.4
      const farScore=(range+2800)*weight*(.25+(seed%173)/173)**2
      found.push({route:lane,at,x:lane.x+dx*at,z:lane.z+dz*at,seed,d2,near,range,farScore,score:priority(d2,deck)})
    }
  }
  for(const path of data.life.paths){
    if(hour>=path.open&&hour<path.close){
      const deck=path.pavement?null:path
      line(...path.from,...path.to,path.spacing,path.kind,path.street,0,deck,path.social,path.waiting)
    }
  }
  for(const path of paths)line(...path)
  for(const [x,z,a,b,spacing] of promenades)line(x,z,a,b,spacing,'tower','',0,null,true)
  // Approaches stay clear at the ticket gates.
  if(extent)for(let x=floor((p.x-extent)/256);x<=floor((p.x+extent)/256);x++)
  for(let z=floor((p.z-extent)/256);z<=floor((p.z+extent)/256);z++){
    const tile=data.tile(x*256,z*256)
    for(const gate of data.metro.tiles.get(tile.id)??[]){
      const {x,z,yaw}=gate,c=cos(yaw),s=sin(yaw)
      for(const side of [-1,1]){
        const a=x+side*c*3.37,b=z+side*s*3.37
        line(a-8*s,b+8*c,a+13*s,b-13*c,4,'centre','',0,null,true)
      }
    }
    // The measured point can lie inside the lane. Stand just inside
    // the kerb, facing away from the installed cabinet towards the bus.
    for(const stop of data.kerbside?.tiles.get(tile.id)??[]){
      const facing=atan2(-stop.s,-stop.c)
      const queue=(v,half,spacing)=>line(...location(stop,-half,v),...location(stop,half,v),
        spacing,'centre',stop.name,0,null,false,facing)
      if(stop.kind===2){
        queue(-1.43,5.29,2.27)
        queue(-.632,7.51,2.97)
      }else queue(-.687,6.29,2.38)
    }
  }
  const streets=max(radius,min(extent,233))
  for(let i=floor((p.x-streets)/64);i<=floor((p.x+streets)/64);i++)
  for(let j=floor((p.z-streets)/64);j<=floor((p.z+streets)/64);j++){
    for(const f of data.lines.get(key(i,j))??[]){
      // A parallel offset on the summit road would put pedestrians on
      // the far side of the guard rail. Use the signed walking trails.
      if(seen.has(f)||f.arc||f.zhongnanProfile||f.type<=16||f.type>20)continue
      if(f.type===20&&data.wei?.paved.has(f))continue
      const bridge=f.type===20&&f.profile
      if(!bridge&&f.flags&3)continue
      seen.add(f)
      const points=f.pts
      const deck=bridge?{stairs:!!(f.flags&16),height:(x,z)=>data.roadY(f,x,z)}:null
      for(let k=2;k<points.length;k+=2){
        const x=points[k-2],z=points[k-1],u=points[k],v=points[k+1]
        const kind=neighbourhood(x,z)
        const walk=f.type===20
        const spacing=kind==='street'?walk?12:18:walk?5.9:10.8
        const d=walk?deck?max(0,min(.461,f.h*.5-.56)):.461:f.h*.5+1.49
        if(d<.36)line(x,z,u,v,spacing,kind,f.name,0,deck)
        else if(!walk&&data.wei?.sharedFootway.has(f))line(x,z,u,v,spacing,kind,f.name,u>x?-d:d,deck)
        else for(const side of [-1,1])line(x,z,u,v,spacing,kind,f.name,d*side,deck)
      }
    }
  }
  return found.sort((a,b)=>a.score-b.score)
}
