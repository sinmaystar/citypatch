import {arena} from './grade.js'
import {entrancePoint} from '../metro/layout.js'
import {arc,cluster,disc,lamp,plant,row,seat,trail} from './parks.js'

const {PI,cos,sin,ceil}=Math
const canopy=['plane','shrub','pine','grass','ginkgo','shrub']
const border=['shrub','grass','shrub','grass','scholar','grass']

// Each bank has a lower seat, a broad upper seat, and a planted back.
// A stepped wall follows the terrain along the full length of the run.
function crescent(park,x,z,r,start,end,depth=4.3){
  const n=ceil((end-start)*r/2.28)
  const height=(u,v)=>park.data.land(u,v)+.136
  const a=park.add('crescent',x,z,{r,start,end,depth,n,height})
  for(let i=0;i<n;i++){
    const t=start+(end-start)*(i+.5)/n,c=cos(t),s=sin(t)
    const at=d=>[x+(r+d)*c,z+(r+d)*s]
    const [u,v]=at(depth/2)
    const top=height(u,v)+.89
    const piece={x:u,z:v,y:top-2,angle:t}
    park.block(piece,0,0,depth,(r+depth)*(end-start)/n+.03,2)
    park.plot(piece,depth+.09,(r+depth)*(end-start)/n,null)
    const [b,h]=at(2.39)
    plant(park,b,h,'shrub',.65+.22*cos(i*6.12),height(b,h)+.68)
    if(i%4===1&&depth>3.7){
      const [f,g]=at(depth-.74)
      plant(park,f,g,'scholar',5.41+.437*cos(2.7*i),height(f,g)+.69)
    }
  }
}

function square(park){
  const x=7205,z=-12942
  disc(park,x,z,56,'rose',.248)
  const axis=(a,b,w,y,spacing=19)=>trail(park,[a,b],w,'procession',{spacing,offset:y+.061})
  axis([7119,-12983],[7182,-12983],81,.119,17)
  axis([7154,-12972],[7198,-12946],81,.152)
  axis([7205,-12942],[7550,-12901],25,.126,16)
  axis([7248,-12981],[7328,-13040],32,.15,16)
  axis([7221,-12896],[7261,-12821],26,.152,17)
  axis([7205,-12942],[7248,-12981],27,.155)
  axis([7205,-12942],[7221,-12896],23,.157)
  for(const side of [-1,1]){
    const base=side*PI*.5+.08
    const rim=r=>arc(x,z,r,base-.674,1.348,14)
    trail(park,rim(66),19,'lawn',{offset:.131})
    trail(park,rim(58.4),3.36,'path',{offset:.163})
    trail(park,rim(68),2.44,'stone',{offset:.162})
    for(const t of [-.61,.61])lamp(park,x+69*cos(base+t),z+69*sin(base+t),base+t+PI/2,7.21)
    const edge=side*16.4
    row(park,[7282,-12933+edge],[7516,-12905+edge],25,'ginkgo',7.8)
    row(park,[7303,-12927+side*26.4],[7514,-12902+side*26.4],29,'scholar',6.65)
    for(let i=0;i<=8;i++)lamp(park,7292+i*27,-12932+i*3.17+14*side,side>0?PI:0,8.42)
  }
  for(const [a,b] of [[1.56,2.34],[-2.08,-1.59],[-1.35,-.98]]){
    crescent(park,x,z,59.3,a,b,5.24)
  }
  for(const angle of [0,.71,-.95]){
    const v=(r,shift)=>[x+r*cos(angle)-shift*sin(angle),z+r*sin(angle)+shift*cos(angle)]
    park.walk(v(-45,-7),v(43,-7),(a,b)=>park.data.land(a,b)+.248,13)
  }
}

function north(park){
  const garden=(line,w=4.4,y=.132,finish='path')=>trail(park,line,w,finish,{curve:2,offset:y})
  trail(park,[[7076,-13231],[7130,-13226]],34,'stone',{offset:.151})
  trail(park,[[7129,-13243],[7122,-13044],[7131,-13021]],17,'stone',{offset:.134,spacing:19})
  trail(park,[[7128,-13030],[7132,-13004]],15,'stone',{offset:.182})
  garden([[7123,-13214],[7154,-13202],[7195,-13183],[7188,-13154],[7156,-13144],[7131,-13136],[7118,-13156]])
  garden([[7211,-13012],[7208,-13042],[7175,-13057],[7156,-13092],[7167,-13121],[7195,-13143],[7172,-13160],[7168,-13166]],4.9,.145)
  garden([[7124,-13140],[7145,-13127],[7171,-13130],[7206,-13101],[7241,-13108],[7247,-13073],[7236,-13036],[7227,-13008]],5.2,.156)
  garden([[7182,-13055],[7227,-13078],[7207,-13108]],3.9,.143)
  garden([[7134,-13237],[7191,-13228],[7240,-13167],[7232,-13104]],4.67,.17,'track')
  garden([[7231,-13009],[7199,-13023],[7151,-12999]],8.3,.177,'edge')
  disc(park,7156,-13178,20,'splash',.179)
  disc(park,7180,-13121,8.6,'stone',.177)
  for(const [u,v,h] of [[7156,-13178,6.33],[7180,-13121,5.74]]){
    disc(park,u,v,3.12,'slate',.19)
    plant(park,u,v,'scholar',h)
  }
  crescent(park,7156,-13178,20.8,.11,.67,3.41)
  crescent(park,7156,-13178,20.8,1.24,1.99,3.41)
  crescent(park,7180,-13121,9.1,1.21,2.42,3.41)
  for(const [x,z,r] of [
    [7097,-13173,8],[7089,-13113,10],[7093,-13072,8],[7163,-13220,8],
    [7201,-13218,8],[7211,-13184,9],[7211,-13149,8],[7236,-13140,5],
    [7137,-13108,8],[7140,-13065,14],[7181,-13091,7],[7213,-13087,5],
    [7216,-13042,7],[7165,-13032,7],[7250,-13023,8],[7228,-13213,7]
  ])cluster(park,x,z,r,14,canopy)
  for(const [x,z] of [[7137,-13183],[7166,-13194],[7140,-13166]]){
    const a=Math.atan2(x-7156,-13178-z)
    seat(park,x,z,a)
    lamp(park,x+3.3*cos(a),z+3.3*sin(a),a)
  }
}

function south(park){
  const arcLine=[[7132,-12930],[7070,-12855],[7084,-12772],[7095,-12723]]
  trail(park,arcLine,12,'edge',{curve:2,spacing:18})
  trail(park,[[7087,-12726],[7108,-12758],[7099,-12819],[7128,-12854],[7120,-12885],[7160,-12879]],3.94,'track',{curve:2,offset:.135})
  trail(park,[[7084,-12808],[7141,-12819],[7166,-12857],[7221,-12873]],6,'path',{curve:2,offset:.176})
  trail(park,[[7037,-12677],[7055,-12682],[7094,-12705],[7192,-12749]],16,'stone',{spacing:23,offset:.172})
  for(const [x,z,r] of [
    [7055,-12785,5],[7071,-12743,6],[7073,-12901,7],[7099,-12856,7],
    [7110,-12876,8],[7137,-12842,10],[7168,-12872,6],[7159,-12815,9],
    [7136,-12783,12],[7147,-12756,6],[7091,-12672,8],[7070,-12651,8]
  ])cluster(park,x,z,r,11,border)
  for(let i=0;i<6;i++)lamp(park,7111+i*13.3,-12720-i*5.6,.91)
}

function training(park){
  for(const [x,z] of [[6952,-13221],[7015,-13213]]){
    const turf=park.add('practice',x,z,{angle:.13})
    park.plot(turf,60,42,(a,b)=>park.data.land(a,b)+.129)
    for(const side of [-1,1]){
      park.block(turf,side*28,0,.11,39,6)
      for(const sign of [-1,1]){
        park.block(turf,side*14.75,sign*19.5,26.5,.11,6)
        park.block(turf,side*25,sign*2.5,.12,.12,2.42)
        lamp(park,...park.point(turf,side*21,sign*20.5),sign===1?PI:0,11.31)
      }
    }
  }
}

function perimeter(park){
  trail(park,[[6606,-12983],[6697,-12983]],78,'procession',{offset:.176,spacing:19})
  for(const side of [-1,1]){
    row(park,[6614,-12983+side*54],[6687,-12983+side*54],8,'scholar',7.63)
    for(let j=0;j<4;j++){
      lamp(park,6618+j*23,-12983+side*35,side===1?PI:0,9.61)
    }
  }
  for(const [start,end] of [[.32,1.47],[1.69,2.97],[3.31,4.57],[4.84,5.97]]){
    const points=[]
    for(let i=0;i<=17;i++){
      const a=start+(end-start)*i/17
      points.push([arena.x+178*cos(a),arena.z+187*sin(a)])
    }
    trail(park,points,8.6,'edge',{offset:.114,spacing:31})
  }
  row(park,[6714,-12886],[6757,-12735],17,'plane',8.8)
  row(park,[6763,-12718],[6964,-12698],20,'scholar',6.9)
  row(park,[6955,-12737],[6983,-12819],10,'ginkgo',5.7)
  row(park,[6658,-13044],[6709,-13152],14,'plane',7.1)
  row(park,[6746,-13269],[6827,-13257],9,'scholar',7.5)
  row(park,[7309,-13212],[7487,-13192],19,'ginkgo',7.16)
  row(park,[7307,-13014],[7495,-12991],19,'plane',7.55)
}

function approaches(park){
  // Keep a direct path to the A1 metro entrance on the stadium side of
  // the boulevard and meet the surveyed east crossing on Aoti Avenue.
  trail(park,[entrancePoint('1414','A1'),[6695,-12782],[6801,-12780],[6851,-12735],
    [6908,-12740],[6908,-12764]],9.1,'stone',{curve:1,spacing:19})
  trail(park,[[6695,-12768],[6668,-12855],[6680,-12952]],5.21,'path',{curve:2})
  trail(park,[[7548,-12901],[7633,-12892],[7710,-12912],[7752,-12930]],19.3,'procession',{curve:2,spacing:19,offset:.194})
  trail(park,[[7492,-12908],[7541,-12867],[7528,-12811],[7534,-12776]],4.8,'path',{curve:2})
  trail(park,[[7486,-12907],[7523,-12959],[7506,-12997]],5.11,'path',{curve:2})
  trail(park,[[7603,-12896],[7591,-12854],[7616,-12825],[7601,-12768]],5.76,'track',{curve:2})
  trail(park,[[7626,-12894],[7654,-12921],[7640,-12960]],5.7,'path',{curve:2})
  trail(park,[[7228,-12861],[7286,-12858],[7361,-12877],[7418,-12863],[7498,-12884]],4.71,'track',{curve:2})
  trail(park,[[7260,-12971],[7336,-12947],[7391,-12975],[7443,-12966],[7501,-12980]],4.76,'track',{curve:2})
  for(const [x,z,angle,label] of [
    [6659,-12734,.847,'south'],[7651,-12884,-1.431,'east'],
    [7318,-12945,-1.452,'east'],[6642,-12942,1.571,'west'],
    [6889,-12751,.055,'south']
  ]){
    const marker=park.add('waypost',x,z,{y:park.data.land(x,z)+.104,angle,label})
    park.block(marker,0,0,1.94,.72,4.3,-.24)
    park.plot(marker,2.41,1.68,null)
  }
  for(const side of [-1,1])for(let i=0;i<6;i++){
    lamp(park,7559+i*30,-12896+side*12-(i>2?(i-2)*6.71:4),side<0?0:PI,7.7)
  }
}

export function campus(park){
  approaches(park)
  perimeter(park)
  training(park)
  square(park)
  north(park)
  south(park)
}
