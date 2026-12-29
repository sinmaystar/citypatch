import {underCover} from '../world/shelter.js'
import {pavementFilm} from '../../../src/models/atmosphere/puddles.js'

export const puddles=`
 ${underCover}
 ${pavementFilm}
 // Interior polished stone has a stable, shallow reflected lobe even
 // in dry weather. Only admit the lobby floor and the low raised inlays.
 vec3 polishedStone(vec3 c,vec3 p,vec3 n,vec3 ray,float z){
   if(n.y<.84||abs(p.y-2.568)>.029||z<.276)return c;
   vec3 direction=normalize(ray);
   float fresnel=pow(max(0.,1.+direction.y),4.);
   vec3 glossy=reflect(direction,vec3(0.,1.,0.));
   vec3 hit=reflectionProbe(beam(coord)*z+vec3(0.,.012,0.)*mat3(world),glossy,c*.854,.448);
   return mix(c,hit,.204+.392*fresnel);
 }
`
