import {survey} from '../streets/sections.js'

// Keep the slip lane which turns back to the north and the one
// which feeds Xiaozhai West Road open under the two long spans.
export function islands(data){
  const east=survey(data,{from:-212,to:162,left:-4068,right:-4052,across:true,centreOnly:true})
  const north=survey(data,{from:4031,to:4048.08,left:-102,right:-73,centreOnly:true})
  const south=survey(data,{from:4072.17,to:4084,left:-102,right:-73,centreOnly:true})
  for(const road of [north,south])road.junctions.push([road.axis.from,road.axis.to])
  east.junctions.push([-133.3,-41.49])
  east.axis.planted=(x)=>x> -40||x< -141
  for(const road of [east,north,south])road.axis.asphalt=0x595959
  return [east,north,south]
}

export function trees(data,rows){
  const trees=[]
  let last=-Infinity
  const sections=[]
  for(const list of rows.values())for(const row of list){
    const {a,b}=row
    if(row.shrub&&a.across&&a.z>4059&&a.z<4062&&a.x>=-212&&b.x<=162)sections.push(row)
  }
  sections.sort((a,b)=>a.a.x-b.a.x)
  for(const {a,b,i,start,end} of sections){
    if(start||end||a.x-last<9.7+2.31*Math.cos(i*3.31))continue
    const x=last=(a.x+b.x)*.5,z=(a.z+b.z)*.5
    trees.push({x,z,y:data.grade(x,z)+.145,h:5.78+1.29*Math.sin(i*.621),
      kind:'scholar',width:.847,origin:'avenue'})
  }
  return trees
}

export function overpass(x,z){
  return x> -136&&x< -39&&z>4027&&z<4095
}

// The four surveyed signal nodes make two short sides of each road
// overlap. Give their shared turning area one continuous wearing course.
export function junction(data,bed){
  const at=(x,z)=>[x,data.land(x,z)+.085,z]
  const left=-124.23,right=-52.193
  const arms=data.crossings.get(data.tile(-88,4060)).lights.filter(q=>q.overpass&&Math.abs(q.ux)>.99)
  const count=8
  for(let j=0;j<count;j++)for(let i=0;i<count;i++){
    const u=left+(right-left)*i/count,v=left+(right-left)*(i+1)/count
    const a=4048.025+24.2*j/count,b=4048.025+24.2*(j+1)/count
    const entry=arms.find(q=>Math.abs((a+b)*.5-q.z)<q.half)
    bed.court(0x595959,[at(u,a),at(u,b),at(v,b),at(v,a)],0,entry)
  }
}

export function throat(x,z){
  return x> -109.1&&x< -65.7&&z>4033&&z<4082||
    x> -125&&x< -52&&z>4050&&z<4069
}
