import {museumCuts,museumTile} from '../daming/openings.js'
import survey from '../geo/passage.json' with {type:'json'}
import square from '../yongning/survey.json' with {type:'json'}

const vec=(x,z)=>`vec2(${x.toFixed(7)},${z.toFixed(7)})`
const cuts=stairs=>stairs.map(({start:[x,z],end:[u,v],half})=>{
  const d=Math.hypot(u-x,v-z)
  const tangent=vec((u-x)/d,(v-z)/d)
  return `
  a=${tangent};
  b=p-${vec((x+u)/2,(z+v)/2)};
  if(all(lessThan(abs(vec2(dot(a,b),dot(vec2(-a.y,a.x),b))),${vec(d*.5,half)})))return true;`
}).join('')
export const stairwell=`
bool bellOpening(vec3 point){
 vec2 p=point.xz;
 if(distance(point,cameraPosition)>1350.)return false;
 vec2 a,b;
 if(p.y>1143.&&p.y<1198.&&p.x>-145.&&p.x<14.){
  ${cuts(square.stairs)}
 }else if(p.x>=-180.&&p.x<=43.&&p.y>=-108.&&p.y<=103.&&point.y>=411.&&point.y<=415.){
  ${cuts(survey.stairs)}
 }else if(p.x>1534.&&p.x<1541.&&p.y> -3237.&&p.y< -3220.){
  ${cuts(museumCuts)}
 }
 return false;
}
`
export const cutTile=(x,z,w)=>x<=43&&z<=103&&x+w>=-180&&z+w>=-108||
  x<=14&&z<=1198&&x+w>=-145&&z+w>=1143||museumTile(x,z,w)
