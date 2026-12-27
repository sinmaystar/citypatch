import {occupied} from '../streets/kit.js'

export function layer(survey){
 return {
   treesNear:(x,z,radius)=>survey.streetTrees?.some(tree=>(x-tree.x)**2+(z-tree.z)**2<(tree.radius+radius)**2),
   protectedGround(x,z){
     const mandai=survey.mandai
     if(!mandai||x< -10357||x> -9251||z< -14795||z> -13735)return false
     return occupied(survey,x,z,2.827)||mandai.sites.some(q=>(x-q.x)**2+(z-q.z)**2<16.5**2)||mandai.clear(x,z)
   }
 }
}
