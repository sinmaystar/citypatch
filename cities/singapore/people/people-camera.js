export function chaseSubject(g,camera){
 return camera===g.camera&&g.hero?.visible&&!g.mount&&!g.plugins?.current&&
   !g.air&&!g.swim&&camera.near>.137?g.p:null
}
