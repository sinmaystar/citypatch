import {hideaway} from './lookout.js'
import {plant,trail,lamp,seat,cluster,disc} from './parks.js'
import {
  walkway,westPier,libraryPier,eastPier,cloudPier,bridgePier,marshWalk,northWalk
} from './boardwalk.js'

const {PI,sin,cos,hypot,atan2}=Math
const east=[
  [6184,-14000],[6178,-13898],[6181,-13720],[6192,-13532],
  [6206,-13463],[6199,-13300],[6191,-13112],[6193,-13008],
  [6185,-12935],[6174,-12820],[6208,-12741],[6202,-12646],
  [6172,-12542],[6174,-12514],[6197,-12504],[6198,-12472],[6175,-12414],[6177,-12339],[6146,-12295],[6150,-12229],
  [6174,-12131],[6170,-12006]
]

function marker(park,x,z,angle,lake=false){
  const y=park.data.land(x,z)+.07
  const stem=park.add('marker',x,z,{angle,lake,y})
  park.block(stem,0,0,1.49,.34,2.34,-.21)
}

function promenade(park){
  const stations=[]
  for(let i=0;i<east.length-1;i+=3){
    const line=east.slice(i,i+4)
    const {points}=trail(park,line,9.67,'greenway',{curve:3,offset:.164})
    const prev=stations.at(-1)
    if(prev){
      const p=points[0],d=hypot(prev.dx+p.dx,prev.dz+p.dz)
      prev.dx=(prev.dx+p.dx)/d
      prev.dz=(prev.dz+p.dz)/d
      for(const station of points)station.l+=prev.l
      points[0]=prev
    }
    stations.push(...points.slice(prev?1:0))
  }
  const meadow=['plane','poplar','shrub','shrub','grass','scholar']
  for(const [x,z,r] of [[6238,-13678,17],[6243,-13813,22],[6255,-13279,25],
    [6273,-13035,26],[6216,-12916,15],[6251,-12875,17],[6217,-12405,13],
    [6304,-13079,36],[6370,-12949,21],[6254,-13154,16],[6292,-13223,17]]){
    cluster(park,x,z,r,35,meadow)
  }
  park.plot({x:6178,z:-13300,angle:0},54,15,null)
  trail(park,[[6198,-13300],[6168,-13300]],5.16,'path')
  for(const sign of [-1,1]){
    seat(park,6184,-13300+sign*4.4,PI/2)
    lamp(park,6184,-13300+sign*7.2,PI/2,4.33)
  }
  trail(park,[[6181,-13722],[6220,-13730],[6252,-13712],[6284,-13722]],6.6,'path',{curve:2,spacing:21})
  trail(park,[[6191,-13114],[6251,-13093],[6301,-13116],[6400,-13023]],7.8,'path',{curve:2,spacing:22})
  trail(park,[[6193,-13010],[6255,-13035],[6326,-12952],[6405,-12990]],5.2,'path',{curve:2})
  trail(park,[[6178,-12962],[6202,-12962],[6288,-12979],[6301,-13036],[6356,-13051],[6405,-12998]],7.4,'stone',{curve:2,spacing:21})
  trail(park,[[6178,-12431],[6221,-12433]],5.4,'path')
  trail(park,[[5695,-13727],[5660,-13705],[5644,-13643]],5,'stone',{curve:1})
  trail(park,[[5581,-13112],[5578,-13098],[5550,-13082]],6,'stone',{curve:1})
  trail(park,[[5711,-12652],[5689,-12659]],4.9,'stone')
  trail(park,[[5695,-12243],[5689,-12218],[5658,-12207]],5.3,'stone',{curve:2})
  const side=(p,v)=>[p.x+p.dx*v,p.z+p.dz*v]
  let dist=0,step=0
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j]
    dist+=hypot(b.x-a.x,b.z-a.z)
    if(dist<21)continue
    const angle=atan2(-b.dx,b.dz)
    const [x,z]=side(b,6.28),[u,v]=side(b,-6.11)
    if(!park.reserve(x,z,.92)&&step%3===1)seat(park,x,z,angle-PI)
    if(!park.reserve(u,v,.82)&&step%3!==1)lamp(park,u,v,angle,5.77)
    if(step%3!==1&&!park.reserve(x,z,.59))lamp(park,x,z,angle-PI,1.135)
    const tree=side(b,-8.9),willow=side(b,10)
    if(!park.reserve(...tree,2.43))plant(park,...tree,'scholar',7.5+cos(u))
    if(step%2===0&&!park.reserve(...willow,2.42))plant(park,...willow,'willow',8.85+.91*sin(z))
    step++
    dist=0
  }
  for(let j=0;j<stations.length-1;j+=7){
    const a=stations[j],b=stations[Math.min(j+7,stations.length-1)]
    park.paths.push({
      from:side(a,2.39),to:side(b,2.39),height:(x,z)=>park.data.land(x,z)+.164,
      spacing:15,kind:'park',open:5.5,close:22.5
    })
  }
}

function platforms(park){
  for(const line of [westPier,libraryPier,eastPier,cloudPier,bridgePier]){
    walkway(park,line,5.22,{cap:true})
    const [x,z]=line[0],sign=line===eastPier?-1:1
    marker(park,x+3*sign,z-4.3,0)
    disc(park,x,z,8.84,'edge',.147)
    disc(park,x,z,7.81,'stone',.16)
    for(const side of [-1,1]){
      seat(park,x+4.25*sign,z+side*6.21,side>0?PI:0,3.1)
      lamp(park,x-3.7*sign,z+side*5,sign*PI/2,5.2)
      plant(park,x+5*sign,z+side*8.34,'willow',8.97)
    }
  }
}

function flora(park,x,z,j){
  const {shore}=park.data
  const d=shore.signed(x,z)
  if(d< -4.7||d>7.53||park.reserve(x,z,1.28))return
  if(d>1.32){
    for(let i=0;i<4;i++){
      const a=i*2.38+z,b=1.74*cos(x+a)
      const u=x+b*cos(a),v=z+b*sin(a)
      if(park.reserve(u,v,.3))continue
      plant(park,u,v,i?'grass':'shrub',(.74+.24*sin(v*7))*(i?.76:1.33))
    }
    return
  }
  const y=shore.level(x,z),seed=sin(x*.53+z*.353)
  if(d< -1.91){
    if(z< -16500&&j%3===1)park.add('lotus',x,z,{y,seed})
    return
  }
  if(j%18===1&&d<0){
    park.add('egret',x,z,{y,angle:seed*PI})
    return
  }
  const h=1.91+seed*.43
  for(let k=0;k<2;k++){
    const u=x+k*cos(21*seed),v=z+k*sin(21*seed)
    park.add('reed',u,v,{y:Math.max(y,park.data.land(u,v)),h:h+.22*sin(v),r:1.43+sin(u)*.46,seed:seed*2+k*2})
  }
}

function parkLife(park){
  const {shore}=park.data
  for(let i=0;i<365;i++){
    const z=-13956+i*5.29
    if(z> -13315&&z< -13289)continue
    for(const side of [-1,1]){
      let lo=side>0?6092:5581,hi=side>0?6201:5823
      for(let k=0;k<8;k++){
        const x=(hi+lo)/2
        if(shore.signed(x,z)*side>0)hi=x
        else lo=x
      }
      const d=sin(i*.113)
      if(d>.34)flora(park,lo-side*(.41+.6*sin(i*2.74)),z,i)
    }
  }
  for(let i=0;i<80;i++)for(let j=0;j<81;j++){
    const x=5142+i*7.4+2.8*sin(j+i),z=-17841+j*7.72+2.71*cos(i*3.91)
    flora(park,x,z,i*81+j)
    if(z> -17499&&z< -17412||z> -17785&&z< -17684)flora(park,x+3.67,z+4,i*79+j)
  }
}

function marsh(park){
  walkway(park,marshWalk,4.9,{spacing:26})
  walkway(park,northWalk,4.8,{spacing:23})
  walkway(park,[[5330,-17763],[5303,-17746,.32],[5291,-17679,.92],[5298,-17603,1.4],
    [5303,-17546,1.73],[5318,-17476,.89],[5308,-17439]],3.56)
  trail(park,[[5336,-17767],[5332,-17772],[5341,-17797]],4.21,'path')
  trail(park,[[5269,-17444],[5291,-17448],[5305,-17433],[5312,-17433]],5.7,'path')
  trail(park,[[5308,-17433],[5303,-17419],[5334,-17389],[5334,-17371.4]],5.7,'path',{curve:1,spacing:22})
  trail(park,[[5334,-17371.4],[5334,-17349],[5361,-17319],[5327,-17242],[5323,-17172],[5341,-17107],[5373,-17018]],4.2,'path',{curve:2})
  trail(park,[[5728,-17748],[5738,-17742],[5698,-17677],[5690,-17531],[5673,-17464],[5659,-17455]],6,'path',{curve:2,spacing:25})
  trail(park,[[5659,-17455],[5673,-17453],[5656,-17324],[5601,-17172],[5552,-17029],[5392,-16996]],5,'path',{curve:2})
  for(const [x,z] of [[5312,-17433],[5336,-17767],[5728,-17748],[5659,-17455]]){
    marker(park,x-1.4,z+5.73,PI,true)
    disc(park,x,z,7.83,'edge',.144)
    seat(park,x+2.11,z-6.1,0)
    lamp(park,x+4.68,z-5.93,PI/2,4.2)
  }
}

export function waterfront(park){
  platforms(park)
  promenade(park)
  marsh(park)
  hideaway(park)
  parkLife(park)
}
