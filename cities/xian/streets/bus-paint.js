// Centres on the one-way service roads. In the north approach to
// Nanshaomen the edge tint stops short of the shared right-turn lanes.
export const busSites=[
  {x:-48,z:121.5,dir:-1},
  {x:-76.5,z:121.5,dir:1},
  {x:-90.625,z:1947.5,dir:1,red:true,shared:true},
  {x:-52,z:1947.5,dir:-1,red:true}
]
export const labelOffset=16000

// Original stroke paths, measured in a 20-unit square with Y up.
// The road stretches each square to 1.45 by 3.25 metres.
const strokes=[
  [ // 公
    [-3,9,-5,5,-9,1],[2,9,5,5,9,1],
    [-1,4,-4,-2,-8,-7,6,-6],[3,-2,8,-9]
  ],
  [ // 交
    [-1,9,1,6],[-9,6,9,6],[-3,4,-8,0],[3,4,8,0],
    [-5,1,-3,-3,2,-6,9,-9],[5,1,3,-3,-2,-6,-9,-9]
  ],
  [ // 专
    [-7,6,7,6],[-9,2,9,2],[1,9,-4,-2,6,-2,1,-7],
    [-5,-5,0,-6,5,-9]
  ],
  [ // 用
    [-9,-9,-7,-5,-7,8,7,8,7,-9,4,-9],
    [-7,3,7,3],[-7,-2,7,-2],[0,8,0,-8]
  ]
]

function letter(paths,n){
  const lines=[]
  for(const path of paths){
    for(let j=2;j<path.length;j+=2){
      const segment=path.slice(j-2,j+2)
      lines.push(`d=min(d,xaStroke(p,vec4(${segment})));`)
    }
  }
  return `if(n==${n}){${lines.join('\n')}}`
}

export const characters=`
 float xaStroke(vec2 p,vec4 line){
   vec2 u=p-line.xy,v=line.zw-line.xy;
   return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));
 }
 float xaCycle(float x,float s,vec2 cover){
   vec2 unit=vec2(1.25,.56);
   vec2 p=unit*vec2(x,s);
   float rim=length(vec2(abs(p.x)-.61,p.y+.19));
   float d=abs(rim-.334);
   d=min(d,xaStroke(p,vec4(-.61,-.19,-.31,.55)));
   d=min(d,xaStroke(p,vec4(-.31,.55,-.66,.55)));
   d=min(d,xaStroke(p,vec4(-.41,.3,.27,.3)));
   d=min(d,xaStroke(p,vec4(-.41,.3,.1,-.19)));
   d=min(d,xaStroke(p,vec4(.61,-.19,.1,-.19)));
   d=min(d,xaStroke(p,vec4(.61,-.19,.27,.3)));
   d=min(d,xaStroke(p,vec4(.1,-.19,.34,.5)));
   d=min(d,xaStroke(p,vec4(.19,.5,.5,.5)));
   float frame=xaBand(d,.055,length(cover*unit));
   vec2 shape=vec2(.65,.42);
   float tip=xaArrow(x/shape.x,(s-3.34)/shape.y,cover/shape,true,false,false);
   return max(frame,tip);
 }
 float xaLabel(float x,float s,vec2 cover){
   vec2 unit=vec2(20./1.45,20./3.25);
   int n=int(floor(.2*s+2.));
   vec2 p=unit*vec2(x,s-5.*(float(n)-1.5));
   float d=20.;
   ${strokes.map(letter).join('else ')}
   return xaBand(d,1.13,length(unit*cover));
 }
`

export const reservedLane=`
 if(service){
   float s=.01*(guide.y-sign(guide.y)*${labelOffset}.);
   float x=field-.5*scale;
   if(abs(s)<26.){
     float dash=xaBand(mod(s+4.,8.)-4.,2.,cover.y);
     float bar=xaBand(field-scale,.115,cover.x)*dash;
     if(abs(field-scale)<.37)white=0.;
     median=max(median,bar);
     if(guide.y<0.){
       if(abs(x-scale)<1.&&abs(s)<5.)white=max(white,.84*xaCycle(x-scale,s,cover));
       float edge=xaBand(abs(x-.137)-(.5*scale-.387),.144,cover.x);
       float tint=edge*(1.-smoothstep(184.,264.,litSpan));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.326,.046,.03)*wear,.72*tint);
     }
     if(abs(x)<1.&&abs(s)<10.)white=max(white,.84*xaLabel(x,s,cover));
   }
 }
`
