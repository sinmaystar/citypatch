// Paint and concrete are evaluated on each clipped road triangle. UVs
// remain in true metres right up to the marked corners of a bay.
export const parkingNumbers=`
 float carParkBar(vec2 p,vec2 d,float aa){
   vec2 v=abs(p)-d;
   return 1.-smoothstep(-aa,aa,max(v.x,v.y));
 }
 float carParkNumeral(vec2 p,int n,float aa){
   // Redrawn stencil face sized for the 32 cm marking at the bay front.
   int marks=n==0?63:n==1?6:n==2?91:n==3?79:n==4?102:n==5?109:n==6?125:n==7?7:n==8?127:111;
   vec2 u=vec2(.306,.069),v=vec2(.071,.427);
   int test=abs(p.y)<.399?64:p.y>0.?1:8;
   int side=p.y>0.?(p.x>0.?2:32):(p.x>0.?4:16);
   vec2 a=vec2(p.x,abs(p.y)<.399?p.y:abs(p.y)-.802);
   vec2 b=abs(p)-vec2(.315,.401);
   return max(carParkBar(a,u,aa)*float((marks&test)!=0),carParkBar(b,v,aa)*float((marks&side)!=0));
 }
 float bayNumber(vec2 p,float id,float aa){
   float number=mod(id,10000.);
   float width=1.+step(10.,number)+step(100.,number)+step(1000.,number);
   p=p*vec2(4.47,5.18)+vec2(width*.5,0.);
   if(abs(p.y)>1.26||p.x<0.||p.x>=width)return 0.;
   float scale=pow(10.,width-floor(p.x)-1.);
   int n=int(mod(floor(number/scale+.00001),10.));
   return carParkNumeral(vec2(fract(p.x)-.5,p.y),n,aa*4.12);
 }
`
export const parkingPaint=`
   // Base asphalt and verge. A bay carries its own signed axis, bay
   // number and length so numbering and tyre wear never drift off-centre.
   tint=vec3(.112,.117,.122);
   float nearParking=1.-smoothstep(.056,.193,eps+dy);
   if(mode==13.||mode==14.){
     float L=ends.x;
     float track=1.-smoothstep(.075,.342,abs(a-.811));
     float stain=1.-smoothstep(.09,.62,length(vec2(u*.96,(s-.766)*.882)));
     float paverShade=fract(path.w);
     tint*=.976+.16*paverShade;
     tint*=1.-track*.173-.141*stain;
     if(mode==14.&&edge>.11&&s>.16&&s<L-.644){
       // Interlocking concrete cell pavers and grass growing through
       // their open centres. The wheel tracks polish the leading faces.
       vec2 c=vec2(u+1.31,s)*vec2(3.48,4.67);
       c.x+=floor(c.y)*.5;
       vec2 cell=floor(c);
       vec2 a1=abs(fract(c)-.5);
       float radius=length(max(a1-vec2(.209,.144),0.))-.069;
       float occlusion=1.-smoothstep(-.018,.079,radius);
       float green=fract(sin(dot(cell,vec2(33.27,13.59))+paverShade)*214.7);
       vec3 turf=mix(vec3(.037,.043,.016),vec3(.109,.143,.052),green*(1.-track*.719));
       vec3 body=mix(vec3(.271,.269,.228),vec3(.414,.417,.357),paverShade*.63+track*.37);
       vec3 concreteTile=mix(body,turf,occlusion);
       concreteTile*=1.-.374*smoothstep(.437,.483,max(a1.x,a1.y));
       tint=mix(body*.732,concreteTile,nearParking);
     }
     float rim=1.-smoothstep(.049-eps,.049+eps,edge);
     float endCap=ribbon(s-.081,.057,dy);
     float head=ribbon(L-.093-s,.061,dy);
     white=max(rim,max(endCap,head*smoothstep(w-.529,w-.413,a)));
     if(nearParking>.002&&s>L-.674)white=max(white,nearParking*bayNumber(vec2(-u,L-.343-s),ends.y,max(eps,dy)));
   }
   if(mode==16.){
     // Tapered direction arrow. Actual left-hand entry direction.
     float tip=ends.x-s;
     float head=1.-smoothstep(.008,eps+.043,a-tip*.581);
     head*=1.-smoothstep(.813-dy,.813+dy,tip);
     white=max(head,ribbon(u,.114,eps)*smoothstep(.42,.57,tip));
     if(white<.04)discard;
   }
   if(mode==17.){
     float band=mod(u+s*.613+10.,.984);
     tint=vec3(.046,.045,.036);
     yellow=1.-smoothstep(.475-eps,.475+eps,band);
     if(a>w-.08)discard;
   }
`
