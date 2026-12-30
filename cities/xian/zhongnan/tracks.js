import {trail,climb} from './flights.js'

function path(area,points,stops=[]){
  const last=points.length-1
  let start=0
  for(const end of [...stops,last]){
    climb(area,points.slice(start,end+1),1.6,0)
    start=end
  }
}

// Continue OSM 835738485 down both sides of the summit section.
// 835738488 returns to the south junction. 835738487 splits off near
// its lower end, and carries the spur 835738486 at its thirtieth bend.
export function outerRidge(area,crest){
  const {data}=area
  const north=trail(data,[3626,29321.25],[5168.75,27680.25])
  const south=trail(data,[3191.5,30372],[2855.5,30242.875])
  north[0][2]=crest.at(-1)[2]
  north.at(-1)[2]=data.grade(...north.at(-1))+.065
  south.at(-1)[2]=crest[0][2]
  path(area,north)
  path(area,south)
  const eastern=trail(data,[4578.125,29684.375],south[0])
  eastern[0][2]=data.grade(...eastern[0])+.065
  path(area,eastern,[107])
  path(area,trail(data,eastern[107],south[0]),[30])
  path(area,trail(data,[3346.625,30467.25],[3448.875,30541.5]))
}

// The two northern approaches meet the same lane below Mituo Temple.
// The western arm passes a spur at 1209,27144 and climbs to Shengshou.
export function northRidge(area){
  const {data}=area
  const west=trail(data,[1093.375,28099.875],[1859.75,26648.625],1049)
  for(const i of [0,14])west[i][2]=data.grade(...west[i])+.065
  west[144]=[...west[144],area.road(...west[144]),4.47]
  path(area,west,[14,63])
  path(area,trail(data,west[63],[1099.125,26931.75]))

  const east=trail(data,[1808.25,26865],[1727,27857.625])
  east[0]=[...east[0],area.road(...east[0]),4.52]
  east[70]=[...east[70],area.road(...east[70]),4.52]
  for(const i of [22,61])east[i]=[...east[i],area.terrain(...east[i])+.42,2.64]
  // Two successive inside mitres would overlap on this 1.03 m neck.
  const level=data.grade(1511.875,27510)+.42
  for(const i of [46,47])east[i]=[...east[i],level,1.19]
  path(area,east.slice(0,47),[22])
  area.path(east.slice(46,48).map(p=>p.slice(0,3)),1.6,'track')
  path(area,east.slice(47),[14])
  return east
}
