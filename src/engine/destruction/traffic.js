import {atGrade,gradeClearance} from './asphalt.js'

// The street layer owns the mapping from a public way to its survey feature.
// Look up damage on demand, since the layer can predate the first strike.
export function roadConditions(survey,sourceWay){
  function roadY(way,x,z){
    const f=sourceWay(way),grade=survey.roadY(f,x,z)
    if(!atGrade(f))return grade
    return survey.destruction?.asphalt.elevation(x,z,grade)??grade
  }
  function laneBlocked(way,pose,width,length,height){
    const {x,z,fx,fz}=pose
    const {solids,asphalt}=survey.destruction
    const w=width*.5,l=length*.5
    if(solids.hasBarriers&&solids.blocksHull(pose,w,l,-fz,fx,
      w*Math.abs(fz)+l*Math.abs(fx),w*Math.abs(fx)+l*Math.abs(fz),.25,height))return true
    if(!asphalt.revision)return false
    const f=sourceWay(way)
    if(!atGrade(f))return false
    const a=x+fx*l*.67,b=z+fz*l*.67,rx=-fz*w*.8,rz=fx*w*.8
    if(asphalt.depression(x,z)<=gradeClearance&&asphalt.depression(a+rx,b+rz)<=gradeClearance&&
      asphalt.depression(a-rx,b-rz)<=gradeClearance)return false
    // A ramp can leave the ground part way along a single way.
    return !f.profile||Math.abs(survey.roadY(f,x,z)-survey.land(x,z))<=gradeClearance
  }
  return {
    roadY,
    get laneBlocked(){
      const world=survey.destruction
      return world&&(world.solids.hasBarriers||world.asphalt.revision)?laneBlocked:undefined
    },
    laneHazards(left,top,right,bottom){
      const world=survey.destruction
      return !!world&&(world.solids.barriersIn(left,top,right,bottom)||world.asphalt.deepCutsIn(left,top,right,bottom))
    }
  }
}
