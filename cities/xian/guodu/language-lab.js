import {offset} from './campus.js'

const {PI}=Math

function entrance(q,s){
  for(const sign of [-1,1]){
    q.solid(s,sign*5.22,0,-.153,3.88,3.961,.314,'earth')
    q.solid(s,sign*2.294,0,-.073,1.983,3.362,.139,'entryGlass')
    q.solid(s,sign*1.216,0,-.567,.117,2.453,1.128,'slate')
  }
  q.solid(s,0,3.362,-.153,6.618,.601,.312,'chalkBrick')
  q.solid(s,0,2.482,-.073,2.681,.886,.142,'daylight')
  q.solid(s,-4.873,0,-3.154,3.263,.878,.847,'beech')
  q.solid(s,-4.873,.878,-3.154,3.326,.069,.913,'ivory')
  q.attendant(s,-4.68,-4.082,7.5,19,3)
  for(const [x,z] of [[-6.535,-1.153],[6.412,-1.14],[-4.78,-26.57],[6.459,-7.561]]){
    const p=q.place('pot',{...offset(s,x,z),y:s.y},.652,.66)
    q.block(p,0,0,.648,.648,1.28)
  }
  for(const z of [-10.95,-14.59,-18.23]){
    const b=q.place('bench',{...offset(s,-6.57,z,-PI/2),y:s.y},2.48,.79)
    q.block(b,0,0,2.48,.71,.94)
  }
}

// A rear entrance from the foyer and a second door beside the lectern
// connect to the same corridor. Leave the centre aisle clear throughout.
export function seminar(q,door,depth){
  const {x,y,z,angle}=door
  const s=q.place('languageLab',{x,y,z,angle},14.32,depth,{tables:[]})
  q.solid(s,0,3.941,-depth/2,14.32,.256,depth,'ivory',true)
  q.solid(s,0,0,-depth+.073,14.32,3.941,.151,'cream')
  for(const sign of [-1,1])q.solid(s,7.07*sign,0,-depth/2,.173,3.941,depth,'cream')
  entrance(q,s)
  const wall=(a,b,z)=>q.solid(s,(a+b)/2,0,z,b-a,3.941,.192,'chalkBrick')
  wall(-3.61,1.013,-8.804)
  wall(3.095,7,-8.804)
  q.solid(s,2.054,2.498,-8.804,2.085,1.443,.192,'chalkBrick')
  q.solid(s,-3.61,0,-15.067,.231,3.941,12.666,'ivory')
  q.solid(s,-3.61,0,-25.694,.231,3.941,5.1,'ivory')
  q.solid(s,-3.61,2.461,-22.287,.231,1.48,1.926,'ivory')
  wall(-3.61,7,-25.533)
  for(const x of [-.56,4.652]){
    for(let j=0;j<5;j++){
      const z=-12.11-j*2.012
      s.tables.push({x,z,w:3.226,d:.799})
      q.block(s,x,z,3.226,.799,1.282)
      for(const i of [-1,0,1])q.block(s,x+i,z+.554,.473,.452,.851)
    }
  }
  q.solid(s,1.932,0,-23.172,1.617,.986,.831,'beech')
  q.solid(s,1.932,.986,-23.172,1.776,.07,.892,'walnut')
  for(const [x,z,u,v] of [[0,1.172,0,-6.342],[-5.083,-6.371,5.733,-6.371],[-5.083,-6.371,-5.083,-24.728]]){
    q.path(q.point(s,x,z),q.point(s,u,v),8.72,true)
  }
}
