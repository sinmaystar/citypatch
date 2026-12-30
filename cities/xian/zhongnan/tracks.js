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
