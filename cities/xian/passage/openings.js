import survey from '../geo/passage.json' with {type:'json'}

const vec=(x,z)=>`vec2(${x.toFixed(7)},${z.toFixed(7)})`
const cuts=survey.stairs.map(({start:[x,z],end:[u,v],half})=>{
  const d=Math.hypot(u-x,v-z)
  const tangent=vec((u-x)/d,(v-z)/d)
  return `
  a=${tangent};
  b=p-${vec((x+u)/2,(z+v)/2)};
  if(all(lessThan(abs(vec2(dot(a,b),dot(vec2(-a.y,a.x),b))),${vec(d*.5,half)})))return true;`
})
export const stairwell=`
bool bellOpening(vec3 point){
 vec2 p=point.xz;
 if(p.x< -180.||p.x>43.||p.y< -108.||p.y>103.||point.y<411.||point.y>415.)return false;
 if(distance(point,cameraPosition)>1350.)return false;
 vec2 a,b;
 ${cuts.join('')}
 return false;
}
`
export const cutTile=(x,z,w)=>x<=43&&z<=103&&x+w>=-180&&z+w>=-108
