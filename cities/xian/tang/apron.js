// The four cool floor lights sit just inside the north rim of the pool.
// Keep their light cones and the short shadows on the dry paving together.
export const axis=1512.375
export const first=4134.375
export const strip=first-.497
export const apronLamps=[9.76,21.747]
const [inner,outer]=apronLamps
const split=(inner+outer)/2

export function apronShadow(a,state,night,strength,mark){
  const z=strip-a.z
  if(z<=0||z>7.83)return
  const x=a.x-axis,r=Math.abs(x)
  if(r>30)return
  const dx=x-(r>split?outer:inner)*(x<0?-1:1)
  const distance=Math.hypot(dx,z)
  if(distance>=8.01||distance<.1)return
  const reach=Math.min(1.19,z*.57,(7.89-z)*.49)
  const u=dx/distance,v=-z/distance
  const power=(1-distance*.123)*(1-Math.max(0,Math.abs(z-3.7)-2.94))
  const slope=.01041*v
  mark(a.x+reach*u,a.y+slope*reach,a.z+reach*v,Math.atan2(u,v),
    .423*state.width,1.41*reach,slope,.61*night*strength*power)
}

export const apronGlow=/* glsl */`
  vec3 northApron(vec3 p,vec3 n){
    vec2 q=p.xz-vec2(${axis},${strip});
    if(abs(q.x)>31.||abs(q.y+3.)>6.2)return vec3(0.);
    float z=abs(q.x)>${split}?${outer}:${inner};
    float h=p.y-(424.02+.01041*q.y);
    vec3 ray=vec3((q.x<0.?-z:z)-q.x,.21-h,-q.y);
    float d=dot(ray,ray);
    float falloff=(1.-smoothstep(42.,77.,d))/(1.+.082*d);
    float bounced=.25+.35*max(0.,n.y);
    float lit=max(0.,dot(n,normalize(ray)));
    vec3 lamp=vec3(.834,.916,1.01)*falloff*(bounced+3.73*lit);
    return lamp*(1.-smoothstep(1.4,3.2,q.y));
  }
`
