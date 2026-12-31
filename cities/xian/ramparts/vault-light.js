import {zhuque} from './zhuque.js'

const {rise,sill,rake,plinth}=zhuque[0][3]
const span=([x,width])=>'vec2('+x.toFixed(3)+','+(width/2).toFixed(3)+')'
const openings=zhuque.slice(1).map((gate,i)=>{
 const pier=(zhuque[i][0]+gate[0])/2
 return 'if(site.x>'+pier.toFixed(3)+')arch='+span(gate)+';'
})

// The sun can graze the inside of a jamb even from behind the
// sloping face. Trace to the opposite jamb or the elliptical barrel.
// Light reaches the brick if the ray clears either mouth first.
export const vaultLight=`
 float shaft(vec3 sun,bool vault,bool stone){
  vec2 arch=${span(zhuque[0])};
  ${openings.join('\n  ')}
  float r=arch.y;
  float u=(site.x-arch.x)/r;
  float h=vault?${rise}*sqrt(max(0.,1.-u*u)):coat.y;
  if(stone)h-=${12+sill-plinth};
  vec2 p=vec2(u,h/${rise});
  vec2 v=sun.xy/vec2(r,${rise});
  float a=max(.000001,dot(v,v)),b=dot(p,v);
  float hit=(sqrt(max(0.,b*b+a*(1.-dot(p,p))))-b)/a;
  if(-h*abs(sun.x)>2.*r*sun.y)hit=2.*r/max(.001,abs(sun.x));
  float lengthAtHeight=14.+${2*rake}*(${-sill}-h);
  vec2 inset=vec2(coat.z,1.-coat.z)*lengthAtHeight;
  vec2 reach=(vec2(-sun.z,sun.z)+${rake}*sun.y)*hit-inset;
  float edge=max(reach.x,reach.y);
  float blur=clamp(.7*fwidth(edge),.036,.174);
  vec2 normal=vault?normalize(p/vec2(r,${rise})):vec2(sign(u),0.);
  float beam=max(0.,-dot(normal,sun.xy));
  return beam*smoothstep(-blur,blur,edge)*smoothstep(.014,.191,sun.y);
 }
`
