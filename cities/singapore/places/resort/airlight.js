// Keep the opaque depth behind translucent water, then estimate how much
// of that opaque surface can still shade the final image.
export const jewelMist=`
 // The vaulted room and the permanent light strips are part of the
 // local material. Only add the changing reflections of nearby objects.
 // Reject the black pool, glass rail, planting shelves and raised trim.
 vec3 jewelTerrazzo(vec3 colour,vec3 p,vec3 n,vec3 ray,float z){
   vec2 off=p.xz-vec2(11986.86,-9412.2);
   if(z>28.||n.y<.885||dot(off,off)>1592.||p.y>4.26||ray.y>-.008)return colour;
   float radius=length(off);
   float lower=step(p.y,-5.);
   float dy=abs(p.y-mix(4.18,-6.22,lower));
   float coverage=(1.-smoothstep(.012,.028,dy))*smoothstep(.897,.987,n.y);
   float rim=mix(12.586,5.52,lower);
   coverage*=smoothstep(rim,rim+.21,radius)*(1.-smoothstep(28.,39.8,radius))*(1.-smoothstep(16.,28.,z));
   if(coverage<.012)return colour;
   // Use a broad response, even at grazing incidence. Scuffed terrazzo
   // should carry the silhouettes of people without mirroring the roof.
   vec2 axis=vec2(dot(off,vec2(.919645,.39275)),dot(off,vec2(-.39275,.919645)));
   vec2 grain=textureLod(grit,axis*vec2(.121,.173),1.+log2(1.+.076*z)).rg-.5;
   vec3 gloss=normalize(vec3(.014*grain.r,1.,.014*grain.g));
   vec3 dir=normalize(ray);
   vec3 viewed=reflect(dir,gloss);
   // Reflections on the floor end at the curved acrylic return.
   float along=-dot(off,viewed.xz);
   float a=max(.001,dot(viewed.xz,viewed.xz));
   float r=mix(4.18,5.16,lower);
   float det=along*along-a*(dot(off,off)-r*r);
   float limit=9.86;
   if(along>0.&&det>0.)limit=mix(limit,min(limit,(along-sqrt(det))/a+.63),smoothstep(0.,1.96,det));
   vec3 reflected=traceReflections(beam(coord)*z+vec3(0.,.014,0.)*mat3(world),viewed,colour,.914+.26*grain.g,limit);
   float f=pow(clamp(1.+dir.y,0.,1.),3.);
   float reflectance=(.117+.239*f)*(.884+.116*lower)*(.984+.244*grain.x);
   return mix(colour,min(colour*1.47+.317,reflected),reflectance*coverage);
 }
 float backgroundTransmission(vec3 origin,vec3 ray,float depth,out float mistAmount){
   mistAmount=0.;
   vec2 v=origin.xz-vec2(11986.86,-9412.20);
   float d2=dot(v,v);
   // Constant across a frame. Do not trace during street or flight views.
   if(d2>12256.||origin.y>54.||origin.y< -8.)return 1.;
   float along=-dot(v,ray.xz);
   if(along<0.&&d2>43.)return 1.;
   float t=clamp(along/max(.0001,dot(ray.xz,ray.xz)),.0,depth);
   vec2 foot=v+t*ray.xz;
   float radius=dot(foot,foot);
   if(radius>58.1)return 1.;
   float y=origin.y+ray.y*t;
   // The depth buffer sees through acrylic and aerated water. Use the
   // near crossing of the vessel to keep shop and ceiling occlusion
   // behind the mist, but stop at a passer-by in front of the glass.
   float transverse=max(.0001,dot(ray.xz,ray.xz));
   float reach=sqrt(max(0.,26.102-radius)/transverse);
   float entry=max(0.,t-reach);
   float h=origin.y+entry*ray.y;
   float skirt=5.109+2.096*pow(clamp((h+2.231)/6.673,0.,1.),3.28);
   float chamber=(1.-smoothstep(skirt-.147,skirt+.043,sqrt(radius)))
      *smoothstep(-6.189,-5.958,h)*(1.-smoothstep(4.217,4.518,h));
   chamber*=smoothstep(.016,.86,t)*(1.-smoothstep(7880.,12256.,d2));
   if(y>36.1||y< -6.51)return 1.-chamber*.977;
   float age=(sqrt(.568516+19.62*max(0.,33.78-y))-.754)*.101936799;
   float stream=5.448-1.714*age+.083*age*age;
   float width=sqrt(radius)-stream;
   float sheet=(1.-smoothstep(-.148,.866,width))*.984;
   float drift=(1.-smoothstep(-.714,3.231,width))*.38;
   float mist=exp(-.056*(y-6.23)*(y-6.23));
   float veil=max(sheet,drift*mist);
   float inside=smoothstep(-6.51,-5.11,y)*(1.-smoothstep(33.81,36.1,y));
   float visible=inside*(1.-smoothstep(7880.,12256.,d2))*smoothstep(.031,.876,t);
   // Fine mist spreads as the curtain accelerates. Estimate scattering
   // along the visible chord and truncate it against the first surface.
   float lower=smoothstep(1.83,2.53,age);
   float sigma=.146+.14*age+.87*lower;
   float outside=max(width,0.)/sigma;
   float air=exp(-.672*outside*outside)*smoothstep(.19,1.51,age);
   vec2 uv=vec2(foot.x*.116+foot.y*.108,.23*y+.384*clock);
   float eddy=textureLod(grit,uv,2.).g;
   float plume=air*(.10+.186*lower)+.186*drift*mist;
   mistAmount=visible*plume*(.83+.478*eddy)*smoothstep(-4.12,3.65,y);
   return 1.-max(.984*chamber,veil*visible);
 }
`
