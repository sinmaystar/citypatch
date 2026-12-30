import {houseRoof} from './roof-plan.js'
import {lodging} from './dwelling.js'
import {tenancy} from './tenancies.js'
import {eaves,lane} from './plan.js'

const south=0,west=1,north=2,east=3

// start/end run east along a north or south frontage, south along
// an east or west frontage. Each boundary breaks the roof and shop line.
function terrace(area,face,start,front,depth,parcels,street=false){
  const axis=face%2,dir=face===north||face===west?-1:1
  const leftToRight=face===south||face===west
  const depthAt=i=>parcels[i]?parcels[i][3]??depth:0
  let previous
  for(const [i,[end,n,use,customDepth]] of parcels.entries()){
    const mid=(start+end)/2,d=customDepth??depth,w=end-start
    const back=front-dir*d/2
    const s=area.site('house',axis?back:mid,axis?mid:back,w,d,face*Math.PI/2,
      {n,h:eaves(n),trade:use==='lodging'?undefined:use,street,seed:Math.floor(Math.abs(end*71+front*337))})
    area.plot(s,w,d)
    if(use==='lodging')lodging(area,s)
    else if(!tenancy(area,s))area.block(s,0,0,w,d,s.h+.36)
    if(!s.flat)houseRoof(area,s)
    const before=depthAt(i-1),after=depthAt(i+1)
    s.neighbours=[0,leftToRight?before:after,0,leftToRight?after:before]
    if(previous){
      if(leftToRight)s.feed=previous.y-s.y
      else previous.feed=s.y-previous.y
    }
    previous=s
    start=end
  }
}

function arcade(area){
  // The two connected yards on the north side of the lane are
  // narrower than a house. Leave slots behind the two short shops.
  terrace(area,south,5.52,lane-5.53,13.91,[
    [13.06,5,'rooms'],[20.02,6,'breakfast'],[28.43,5,'phone'],[36.04,5,'hotpot']
  ],true)
  terrace(area,south,39.38,lane-5.39,13.82,[
    [43.36,4,'nuts'],[49.36,5,'tailor',4.08],[53.37,6,'fruit']
  ],true)
  terrace(area,south,54.02,lane-5.24,13.97,[
    [61.04,5,'shoes',5.96],[68.74,4,'buns'],[76.06,6,'tea'],[81.68,5,'bakery']
  ],true)
  terrace(area,north,5.52,lane+5.57,11.87,[
    [13.8,4,'market'],[21.31,5,'dumplings'],[27.05,4,'barber'],[35.35,5,'pharmacy']
  ],true)
  terrace(area,north,38.52,lane+5.35,12.09,[
    [46.14,4,'rice'],[53.09,4,'stay'],[60.88,5,'clothing']
  ],true)
  terrace(area,north,63.81,lane+5.44,12.01,[
    [70.67,5,'snacks'],[76.32,4,'books'],[80.49,5,'coffee']
  ],true)
}

function courts(area){
  terrace(area,north,5.52,-98.16,17.73,[
    [14.85,5],[22.19,4],[30.82,5],[36.68,6]
  ])
  terrace(area,south,5.52,-60.62,17.36,[
    [13.57,5,'repair'],[20.14,4],[27.39,5,'lodging'],[36.22,5,'laundry']
  ])
  terrace(area,south,39.79,-60.51,7.48,[
    [46.36,6],[53.45,5],[61.91,4],[69.01,5],[75.48,5],[81.46,4]
  ])
  terrace(area,south,5.52,-7.89,9.17,[
    [12.34,4,'noodles'],[20.73,4,'food'],[27.61,5],[35.35,5,'barber']
  ])
  terrace(area,south,38.52,-8.12,8.85,[
    [47.39,4],[53.63,4,'tailor'],[60.88,5,'repair']
  ])
  terrace(area,south,63.81,-8.64,8.34,[
    [71.93,5,'fruit'],[80.49,4,'tea']
  ])
}

function opposite(area){
  // The notch in the back of way 1413302365 opens onto a small light well.
  terrace(area,east,-157.72,-5.29,25.82,[
    [-144.81,6,'rooms'],[-133.26,5],[-118.25,6,'phone'],[-106.12,5],[-94.24,7],
    [-82.46,6,'bakery'],[-74.3,5],[-64.97,6,'shoes']
  ])
  terrace(area,west,-157.73,-51.54,11.23,[
    [-147.58,5,undefined,5.36],[-139.4,5,undefined,5.36],[-129.3,5],[-116.2,4],
    [-106.9,5],[-96.24,6],[-83.41,6],[-73.49,5]
  ])
  terrace(area,east,-59.02,-5.17,28.43,[
    [-47.56,5,'rice'],[-38.17,6,'noodles'],[-28.1,5,'tea'],[-18,5,'clothing'],[-6.91,4,'buns']
  ])
  terrace(area,west,-65.87,-53.59,14.08,[
    [-54.6,4],[-46.34,5],[-35.42,5],[-24.68,4],[-16.13,6],[-7.11,5]
  ])
}

export function rows(area){
  arcade(area)
  courts(area)
  opposite(area)
  area.strip(3.52,-99.14,81.79,-6.29)
  area.strip(-54.86,-157.86,-3.54,-6.56)
  area.route(4.34,-97,4.34,-8,5.7,'street')
  area.route(-4.17,-151,-4.17,-8,7.8,'street')
  area.route(4.31,-58.61,78.02,-58.61,9.61,'street')
  area.route(5.32,-18.47,77.81,-18.47,10.62,'street')
  area.route(36.98,-8.29,37.69,-58.51,7.82,'street')
  area.route(-4.18,-61.72,-37.49,-61.72,10.77,'street')
}
