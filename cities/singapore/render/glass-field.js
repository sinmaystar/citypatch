// Nearby reflectors. Upload the most visible *finite* elevation planes of
// adjacent parcels. Camera rays see the correct block even outside the
// image. Far-away gaps still fall back to the national height raster.
// One vec4 stores the edge origin and unit tangent, another its limits.
const MAX=48,fields=new WeakMap()
const {abs,min,max,hypot,floor,sqrt}=Math
export function glassField(sg){
 let field=fields.get(sg)
 if(!field){
   const planes=new Float32Array(MAX*8)
   field={planes,x:Infinity,z:Infinity,y:Infinity,items:[],last:-1,
     uniforms:{sgWindows:{value:planes},sgWindowCount:{value:0}}}
   if(sg)fields.set(sg,field)
 }
 return field
}
function elevations(sg,p){
 const seen=new Set(),walls=[]
 for(let j=floor((p.z-287)/64);j<=floor((p.z+287)/64);j++){
   for(let i=floor((p.x-287)/64);i<=floor((p.x+287)/64);i++){
     const group=sg.walls.get(i+j*4096)
     if(!group)continue
     for(const f of group){
       if(seen.has(f))continue
       seen.add(f)
       if(sg.destruction?.structures.hides(f)||f.platform||f.h<8.5||f.h-f.bot<6||f.right-f.left<3.4||f.bottom-f.top<3.4)continue
       const base=sg.base(f),bottom=base+f.bot,top=base+f.h
       if(p.y>top+65)continue
       const a=f.pts,n=a.length
       let area=0
       for(let l=0,k=n-2;l<n;k=l,l+=2)area+=(a[k]-f.left)*(a[l+1]-f.top)-(a[l]-f.left)*(a[k+1]-f.top)
       const s=area<0?1:-1
       for(let l=0,k=n-2;l<n;k=l,l+=2){
         const ax=a[k],az=a[k+1],dx=a[l]-ax,dz=a[l+1]-az
         const width=hypot(dx,dz)
         if(width<5.45)continue
         const tx=dx/width,tz=dz/width,rx=p.x-ax,rz=p.z-az
         const lateral=max(0,abs(rx*tx+rz*tz-width/2)-width/2)
         const perpendicular=(rz*tx-rx*tz)*s
         const d=hypot(perpendicular,lateral,max(bottom-p.y,0,p.y-top))
         if(d>285||perpendicular<-29)continue
         const span=min(95,top-bottom)*min(width,106)
         const score=sqrt(span)*(perpendicular<0?.41:1)/((d+21)**1.28)
         walls.push({f,k,ax,az,tx,tz,width,bottom,top,score,s})
       }
     }
   }
 }
 walls.sort((a,b)=>b.score-a.score)
 return walls
}
export function surveyGlass(sg,p,t,force){
 if(typeof document==='undefined'||!sg?.walls)return
 const field=glassField(sg)
 const span=max(abs(p.x-field.x),abs(p.z-field.z),abs(p.y-field.y)*.66)
 const snap=force||span>46
 if(snap||span>6.1){
   field.x=p.x;field.z=p.z;field.y=p.y
   const next=p.y>336?[]:elevations(sg,p).slice(0,MAX-7)
   if(snap)field.items=next.map(k=>({...k,alpha:1,goal:1}))
   else{
     // Seven spare slots let outgoing elevations fade under new ones when
     // moving past a corner. Use (source object, edge) as a stable key.
     const kept=field.items
     for(const e of kept)e.goal=0
     for(const e of next){
       const older=kept.find(o=>o.f===e.f&&o.k===e.k)
       if(older){older.goal=1;older.score=e.score}
       else kept.push({...e,alpha:0,goal:1})
     }
     kept.sort((a,b)=>(b.goal-a.goal)||(b.score*b.alpha-a.score*a.alpha))
     if(kept.length>MAX)kept.length=MAX
   }
 }
 const dt=max(0,min(.18,t-field.last));field.last=t
 let count=0
 for(let j=0;j<field.items.length;j++){
   const q=field.items[j]
   if(sg.destruction?.structures.hides(q.f))q.goal=0
   q.alpha+=Math.sign(q.goal-q.alpha)*min(abs(q.goal-q.alpha),dt*3.77)
   if(q.alpha<.004&&!q.goal)continue
   field.items[count]=q
   const a=field.planes,i=count*8
   a[i]=q.ax;a[i+1]=q.az;a[i+2]=q.tx;a[i+3]=q.tz
   a[i+4]=q.width;a[i+5]=q.bottom;a[i+6]=q.top;a[i+7]=q.s*q.alpha
   count++
 }
 field.items.length=count;field.uniforms.sgWindowCount.value=count
}
export const glassPlanes=`
 uniform vec4 sgWindows[${MAX*2}];
 uniform int sgWindowCount;
 float crossBlock(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
 vec3 neighbouringElevation(vec3 pos,vec3 r,float viewing,vec3 behind){
   if(sgWindowCount==0||viewing>=211.||pos.y>248.||abs(r.y)>.964)return behind;
   float travel=367.,weight=0.;
   vec2 st=vec2(0.),edge=vec2(1.,0.);
   vec4 limits=vec4(0.);
   // Intersect each street-facing segment with the reflection in XZ.
   for(int i=0;i<${MAX};i++){
    if(i>=sgWindowCount)break;
    vec4 segment=sgWindows[2*i],dims=sgWindows[2*i+1];
    vec2 v=segment.xy-pos.xz,e=segment.zw;
    float det=crossBlock(r.xz,e);
    if(det*sign(dims.w)<.027)continue;
    float t=crossBlock(v,e)/det;
    if(t<1.84||t>=travel)continue;
    float u=crossBlock(v,r.xz)/det;
    float y=pos.y+t*r.y;
    if(u<.0||u>dims.x||y<dims.y||y>dims.z)continue;
    float end=min(min(u,dims.x-u),min(y-dims.y,dims.z-y));
    float aa=.058+.00086*(viewing+t);
    float fade=abs(dims.w)*smoothstep(.0,aa,end)*smoothstep(1.84,4.36,t);
    if(fade<.003)continue;
    weight=fade;travel=t;st=vec2(u,y-dims.y);edge=e;limits=dims;
   }
   if(weight<.001)return behind;
   float height=limits.z-limits.y;
   float id=lot(floor(limits.xz*vec2(1.87,2.46)));
   float office=smoothstep(21.,63.,height);
   float n=floor(height/mix(3.28,4.488,office)+.5);
   vec2 span=vec2(limits.x/max(1.,floor(limits.x/mix(2.76,1.546,office)+.5)),height/max(1.,n));
   vec2 grid=st/span;
   vec2 cell=floor(grid),sub=fract(grid);
   float lease=lot(floor(cell*vec2(.317,1.))+5.77*id);
   float pane=lot(cell+63.4*id);
   float resolution=1.-smoothstep(137.,442.,travel+viewing);
   float x=min(sub.x,1.-sub.x),y=min(sub.y,1.-sub.y);
   float feather=.019+.00164*(travel+viewing);
   float vertical=mix(.169,.041,office);
   float horizontal=mix(.114,.047,office);
   float openPane=smoothstep(vertical-feather,vertical+feather,x)*smoothstep(horizontal-feather,horizontal+feather,y);
   float bay=smoothstep(.14,.2,abs(fract((grid.x+1.)*.25)-.5));
   float post=step(.494,id)*smoothstep(.59,.71,office)*(1.-bay)*.629;
   float transom=1.-smoothstep(.0,.035+feather,abs(sub.y-.77));
   vec2 norm=vec2(-edge.y,edge.x)*sign(limits.w);
   float key=max(0.,dot(norm,sgLightDir.xz));
   float upland=smoothstep(4.,64.,pos.y+r.y*travel);
   vec3 trim=mix(vec3(.371,.353,.313),vec3(.646,.651,.635),id);
   vec3 front=mix(vec3(.114,.123,.131),vec3(.348,.41,.464),id);
   front*=.69+.16*lease+.29*pane+.23*upland;
   front*=1.-.51*smoothstep(.71,.756,sub.y);
   vec3 facade=mix(trim,front,openPane*(1.-post));
   facade*=.264+.205*upland+sgDirect*key*(.433+.593*upland);
   facade*=.884+.132*sub.y-.239*transom;
   facade=mix(facade,vec3(.136,.16,.173),.403*(1.-resolution));
   float lit=smoothstep(.738,.93,lease)*(.35+.65*pane);
   facade=mix(facade,.086*facade+vec3(.554,.433,.247)*lit*openPane,sgNight);
   weight*=(1.-smoothstep(152.,211.,viewing))*(1.-smoothstep(221.,362.,travel));
   return mix(behind,facade,weight);
 }
`
