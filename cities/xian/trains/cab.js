export const BULLET=10,CAB=11,MOTOR=12

export const coachwork=`
 float maskEdge(float distanceToEdge){
   float w=max(.0014,fwidth(distanceToEdge)*.633);
   return 1.-smoothstep(-w,w,distanceToEdge);
 }
 float trim(vec2 cell){
   vec2 q=cell*cell;
   return sqrt(sqrt(dot(q,q)));
 }
 void front(float kind,vec2 uv,inout vec3 tint,inout float metal,inout vec3 lum){
   bool express=kind==${BULLET}.;
   bool power=kind==${MOTOR}.;
   bool white=(uv.x<1.5)==(xaEast>.5);
   float p=mod(uv.x,2.);
   float t=uv.y;
   float z=abs(xaLocal.z);
   vec3 ink=vec3(.008,.014,.021);
   vec3 base=express?vec3(.616,.645,.683):vec3(.204,.438,.065);
   vec3 stripe=express?vec3(.558,.0078,.023):vec3(.963,.65,.049);
   vec3 ash=express?vec3(.316,.37,.421):vec3(.038,.114,.072);
   float fairing=smoothstep(.012,.42,p);
   float tip=smoothstep(.806,.993,p);
   float lift=express?.054:.179;
   // Dark glass band inside a painted return that tapers towards the nose.
   float u=power?p*.837:express?p:p*.89;
   float upper=.686+.064*fairing-.591*pow(u*1.576,2.8);
   float lower=.423-.19*pow(u*1.411,2.5);
   float blade=.682+.102*fairing-.574*pow(u*1.163,2.46);
   float below=lower-lift;
   float sweep=maskEdge(max(t-blade,below-t));
   float glass=maskEdge(max(t-upper,lower-t));
   tint=mix(base,ash,maskEdge(max(t-.758,below-t))*(1.-smoothstep(.015,.189,u)));
   tint=mix(tint,stripe,sweep);
   tint=mix(tint,base,maskEdge(max(t-upper-.014,lower-lift*.35-t)));
   tint=mix(tint,ink,glass);
   vec2 quarter=vec2((u-.17)/.117,(t-.535+u*.083)/.105);
   float pane=maskEdge(trim(quarter)-1.)*glass;
   tint=mix(tint,vec3(.019,.037,.046),pane);
   metal=.122+.142*pane;
   float rail=maskEdge(max(t-.212,.15-t));
   tint=mix(tint,ash,rail*(1.-smoothstep(.162,.549,p)));
   float skirt=maskEdge(t-.15-.03*fairing);
   tint=mix(tint,vec3(.045,.061,.078),skirt);
   if(!express)tint=mix(tint,vec3(.065,.098,.114),maskEdge(.95-t)*(1.-fairing));
   // Framed, curved windscreen over the compound upper surface.
   float centre=power?.731:express?.411:.578;
   float radius=power?.164:express?.142:.202;
   float aft=express?.035:.046;
   vec2 wind=vec2((p-centre+aft*z*z)/radius,z/(express?.953:1.043));
   float windshield=trim(wind);
   float top=maskEdge(.774-t);
   float ridge=maskEdge(1.25*z-.228*fairing-1.136);
   float arch=maskEdge(max((p-centre)/radius-2.195+z*z*.154,(centre-p)/radius-2.35));
   float spine=top*ridge*arch;
   tint=mix(tint,stripe,spine);
   tint=mix(tint,mix(ash,ink,.35),maskEdge(1.25*z-.228*fairing-1.091)*top*
     maskEdge(max((p-centre)/radius-2.092+z*z*.154,(centre-p)/radius-2.307)));
   float window=maskEdge(windshield-.977)*top;
   tint=mix(tint,ink,maskEdge(windshield-1.072)*top);
   tint=mix(tint,vec3(.05,.079,.097),window);
   metal+=.467*window;
   if(!express)metal*=.891;
   float seal=maskEdge(abs(p-.91)-.0019);
   float middle=maskEdge(z-.006)*tip;
   float pressed=1.-smoothstep(.155,.236,t);
   tint=mix(tint,base,smoothstep(.848,.932,p));
   tint*=1.-pressed*.37*tip;
   tint*=1.-.804*max(seal,middle);
   float spot=express?.558:power?.865:.695;
   float span=express?.091:.103;
   vec2 socket=vec2((p-spot)/span,(t-.823+(p-spot)*.23)/.046);
   float cone=abs(socket.y)+max(0.,abs(socket.x)-.441)*.876+socket.x*.33;
   float reflector=maskEdge(max(abs(socket.x)-1.,cone-.963));
   float edge=maskEdge(max(abs(socket.x)-1.071,cone-1.164));
   tint=mix(tint,vec3(.053,.066,.092),edge);
   tint=mix(tint,vec3(.24,.25,.265),reflector);
   float points=1.-maskEdge(abs(fract(2.4*socket.x+.5)-.5)-.088);
   float leds=reflector*max(maskEdge(abs(socket.y+.48)-.183),
     maskEdge(abs(socket.y-.11)-.481)*(.367+.633*points));
   vec3 bulb=white?vec3(1.1,1.01,.83):vec3(1.23,.038,.0084);
   lum=leds*(1.36+sgNight*1.86)*bulb;
   tint=mix(pow(xaPaint.rgb,vec3(1.016)),tint,smoothstep(.0,.094,p));
   tint*=.739+.261*smoothstep(.428,1.97,xaLocal.y);
 }
`
