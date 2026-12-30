// Survey signal positions, in the city grid. The police announcements
// describe the number of waiting positions. Spacing is estimated here.
export const school={x:604.5,z:-1576.375,flag:16384}
export const pitch=8
const turns=[
  {name:'长安中路',x:-101.25,z:4053.375,dir:1,bays:3,left:true},
  {name:'太华南路',x:2194.75,z:-2978.75,dir:-1,bays:5,left:false},
  {name:'太白北路',x:-2221.5,z:2040.25,dir:-1,bays:5,left:true}
]

export function turnLane(q,room){
  if(!q.divided||q.f.h<10)return
  return turns.find(s=>q.f.name===s.name&&q.uz*s.dir>.97&&
    Math.hypot(q.x-s.x,q.z-s.z)<1&&room>=s.bays*pitch)
}

export const stencils=`
 float xaDigit(float x,float y,int n,vec2 blur){
   if(n==1){
     float stem=xaBand(x,.102,blur.x)*xaBand(y,1.35,blur.y);
     float spur=xaBand(x-.6*(y-1.23),.102,blur.x+.6*blur.y)*xaBand(y-.99,.24,blur.y);
     return max(stem,spur);
   }
   float row=xaBand(x,.41,blur.x);
   float cap=n==4?0.:xaBand(abs(y)-1.18,.132,blur.y);
   float bar=row*max(cap,xaBand(y,.132,blur.y));
   bool upper=y>0.;
   bool left=upper?n>=4:n==2;
   bool right=upper?n!=5:n!=2;
   float l=left?xaBand(x+.322,.092,blur.x):0.;
   float r=right?xaBand(x-.322,.092,blur.x):0.;
   return max(bar,max(l,r)*xaBand(y,1.25,blur.y));
 }
 float xaReturn(float x,float y,vec2 blur){
   float arc=length(vec2(x,.49*(y-.66)));
   float curve=xaBand(arc-.5,.129,blur.x+.49*blur.y);
   float right=xaBand(x-.5,.129,blur.x)*xaBand(y+.72,1.42,blur.y);
   float left=xaBand(x+.5,.129,blur.x)*xaBand(y-.126,.58,blur.y);
   float stem=mix(max(left,right),curve,smoothstep(.55,.69,y));
   float tip=(abs(x+.5)-.257*(y+1.6))/(blur.x+.257*blur.y);
   float head=max(tip,(y+.202)/blur.y);
   return max(stem,1.-smoothstep(-1.,1.,head));
 }
`

// All four intersecting asphalt ribbons use the same world coordinates
// where the two diagonal crossings meet at Xiqi Road and Beixin Street.
export const diagonal=`
 if((flags&${school.flag})!=0){
   vec2 rel=p-vec2(${school.x},${school.z});
   vec2 crossAxis=vec2(rel.x-rel.y,rel.x+rel.y)*.70710678;
   float blur=length(cover);
   float a=xaBand(crossAxis.x,1.03,blur)*xaBand(mod(crossAxis.y+.45,.9)-.45,.222,blur);
   float b=xaBand(crossAxis.y,1.03,blur)*xaBand(mod(crossAxis.x+.45,.9)-.45,.222,blur);
   float boundary=xaBand(max(abs(rel.x),abs(rel.y)),4.72,blur);
   white=max(white,max(a,b)*boundary);
 }
`

export const waiting=`
 if(pocket&&metres>=0.&&metres<queue&&(metres<${pitch}.||metres>=${pitch}.+gap)){
   float offset=metres<${pitch}.?metres:metres-gap;
   int n=1+int(floor(offset/${pitch}.));
   float bay=mod(offset,${pitch}.);
   float mark=xaReturn(track+.47,3.24-bay,cover);
   float digit=xaDigit(track-.814,3.24-bay,n,cover);
   float bar=xaBand(bay-.24,.18,cover.y);
   white=max(white,max(max(mark,digit),bar));
   if(float(n)<bays){
     float slope=(.5*scale-.31)/.91;
     float diagonals=xaBand(abs(track-.12)-slope*abs(bay-6.78),.081,cover.x+slope*cover.y);
     median=max(median,diagonals*xaBand(bay-6.78,.91,cover.y));
   }
 }
`
