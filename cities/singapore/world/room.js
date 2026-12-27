// Eye rays enter a shallow rectangular room aligned to each physical
// opening. All calculations are in metres. Strips on the suspended ceiling
// and blinds at the glass have different parallax as the visitor passes.
export const roomLight=`
 float fineLine(float p,float halfW,float aa){
   return min(1.,halfW/max(.001,aa))*(1.-smoothstep(max(.0,halfW-aa),halfW+aa,abs(p)));
 }
 vec3 bayInterior(vec2 face,vec2 size,vec3 direction,vec3 N,vec2 number,float business,float lobby,float footprint){
   vec3 tangent=vec3(N.z,0.,-N.x);
   float lease=lot(number*vec2(1.,.923)+vec2(1.117,.246));
   float sector=lot(floor(number*vec2(.358,1.))+vec2(5.117,.933));
   float owner=lot(floor(number*vec2(.106,.238))+vec2(.341,4.044));
   float warm=.3*owner+.7*sector;
   float occupancy=1.-smoothstep(20.31,23.77,sgHour);
   occupancy*=smoothstep(6.28,9.08,sgHour);
   float open=smoothstep(.847-.343*occupancy,.922-.349*occupancy,.831*sector+.169*lease);
   open=max(open,lobby*.834);
   float azimuth=max(.091,-dot(direction,N));
   vec2 ray=vec2(dot(direction,tangent),direction.y)/azimuth;
   vec2 p=clamp(face,.00001,.99999)*size;
   float depth=mix(3.18+3.8*lease,7.264,lobby);
   // Intersect the five planes seen through a window.
   vec2 side=mix(p,size-p,step(vec2(0.),ray))/max(vec2(.0003),abs(ray));
   float z=min(depth,min(side.x,side.y));
   vec2 hit=clamp(p+ray*z,vec2(0.),size);
   vec2 edge=min(size-hit,hit);
   float ceiling=step(side.y,min(depth,side.x))*step(.0,ray.y);
   float floorTile=step(side.y,min(depth,side.x))*(1.-step(.0,ray.y));
   float back=step(depth,min(side.x,side.y));
   float wall=1.-max(max(floorTile,ceiling),back);
   float aa=clamp(footprint*mix(1.,1.67,z/depth),.009,.364);
   float fwidthZ=aa*(1.+.33*abs(ray.x));
   float fwidthX=aa*(1.+.39*abs(ray.y));
   vec3 tile=mix(vec3(.239,.264,.268),vec3(.372,.308,.242),owner);
   vec3 paint=mix(vec3(.541,.577,.599),vec3(.61,.561,.467),lease);
   vec3 lamp=mix(vec3(.894,1.031,1.076),vec3(1.224,.866,.51),warm*.78+.216*lobby);
   vec2 uv=vec2(hit.x,z);
   vec2 grid=mod(uv+vec2(.31,.11),vec2(.604,1.213));
   float lines=max(fineLine(grid.x-.302,.009,aa),fineLine(grid.y-.6065,.012,aa));
   float louver=fineLine(mod(z+.067,1.838)-.919,.148,fwidthZ);
   float lightWell=1.-smoothstep(.439-fwidthX,.439+fwidthX,abs(mod(hit.x+1.01,1.827)-.9135));
   float panel=lightWell*louver;
   float pool=max(.0,cos(z*3.418-.888))*max(.0,cos(hit.x*3.438));
   vec3 top=paint*(.89+.11*pool)*(1.-.48*lines-.28*panel);
   top*=mix(.826,1.167,open);
   vec3 under=tile*(.58-.389*lines);
   under+=lamp*open*.034*pool;
   float frame=1.-smoothstep(.0,.023+aa,abs(mod(hit.x+z*.9,1.246)-.623));
   float baseBoard=1.-smoothstep(.084,.147+aa,hit.y);
   float transom=1.-smoothstep(.0,.036+aa,abs(hit.y-size.y*.829));
   vec3 partitions=paint*(.653+.14*back)*(1.-.631*frame-.55*baseBoard-.429*transom);
   vec3 interior=top*ceiling+under*floorTile+partitions*max(wall,back);
   float ambient=(.139+.212*sgDay+.354*open)*(1.-.58*z/depth)*(.451+.549*sgDay);
   float edgeDist=min(min(p.x,p.y),min(size.x-p.x,size.y-p.y));
   float jamb=smoothstep(.014,.235,edgeDist);
   interior*=ambient;
   interior+=lamp*panel*ceiling*open*(.844+.448*sgNight);
   // Desks, cabinets and display shelves stand closer than the rear wall.
   float mid=mix(1.32,2.21,lease);
   vec2 shelf=p+ray*mid;
   if(mid<z){
      float bay=mod(shelf.x+.567,1.872);
      float xBar=fineLine(bay-.397,.028,aa);
      float lip=fineLine(shelf.y-.825,.038,aa);
      float cabinet=(1.-smoothstep(.62,.62+aa,shelf.y))*smoothstep(.387-aa,.387+aa,bay)*smoothstep(.0,.059,lease-.27);
      float monitor=(1.-smoothstep(.271,.271+aa,abs(bay-1.128)))*(1.-smoothstep(.165,.165+aa,abs(shelf.y-1.176)));
      float display=max(lip,max(monitor,max(cabinet,xBar*step(shelf.y,.875))));
      vec3 desk=mix(vec3(.061,.056,.054),vec3(.228,.146,.08),lease);
      interior=mix(interior,desk*ambient*(1.-.711*monitor),display);
   }
   // The blind moves with the lease, not the view. At glancing incidence
   // only the inner reveal can be seen between the curtain and the pane.
   float height=step(.686,lease)*(.15+.769*fract(lease*8.381))*(1.-lobby);
   float blind=smoothstep(size.y*(1.-height)-aa,size.y*(1.-height)+aa,p.y+ray.y*.101)*step(.112,z)*step(.019,height);
   float slats=.81+.19*cos((p.y+.103*ray.y)*114.)*(1.-smoothstep(.017,.045,aa));
   interior=mix(interior,paint*slats*(.193+.39*sgDay+.11*open),blind);
   float exposed=mix(.56,.977,jamb);
   vec3 indirect=vec3(.015,.02,.023)*(.053+.762*sgDay);
   return indirect+interior*exposed*(.436+.281*business+.149*lobby);
 }
`
// Blender evaluates each insulated glass unit as an adjacent pair of
// triangles. Recover the continuous unit normal and its four frame corners,
// even for a tapered, non-planar pane. Only coated layers allocate this field.
export function unitCoordinates(pos,finishes,normals,compact){
 if(!finishes.includes(9))return null
 const units=new Uint8Array(finishes.length*4)
 const centres=new Int16Array(finishes.length*2)
 const scale=compact?.01:1
 for(let j=0;j+5<finishes.length;j+=3){
   if(finishes[j]!==9||finishes[j+3]!==9)continue
   const n=j*3
   // A shared normal is insufficient. Consecutive faces in a packed mesh
   // may be two different windows. Require their common diagonal.
   let joined=0,low=Infinity,high=-Infinity
   for(let a=n;a<n+9;a+=3){
     for(let b=n+9;b<n+18;b+=3){
       if(pos[a]!==pos[b]||pos[a+1]!==pos[b+1]||pos[a+2]!==pos[b+2])continue
       low=Math.min(low,pos[a+1]);high=Math.max(high,pos[a+1]);joined++;break
     }
   }
   if(joined!==2||low===high)continue
   let nx=normals[n]+normals[n+9],ny=normals[n+1]+normals[n+10],nz=normals[n+2]+normals[n+11]
   const len=Math.hypot(nx,ny,nz)
   if(len<250||Math.abs(ny)>86)continue
   nx/=len;ny/=len;nz/=len
   let base=Infinity,top=-Infinity
   for(let i=n;i<n+18;i+=3){
    base=Math.min(base,pos[i+1]);top=Math.max(top,pos[i+1])
   }
   const height=(top-base)*scale
   if(height<.29)continue
   let a=1e6,b=-1e6,A=1e6,B=-1e6
   const u=i=>pos[i]*nz-pos[i+2]*nx
   for(let i=n;i<n+18;i+=3){
     const t=u(i)
     if(pos[i+1]===base){a=Math.min(t,a);b=Math.max(t,b)}
     if(pos[i+1]===top){A=Math.min(t,A);B=Math.max(t,B)}
   }
   if(a>b||A>B||Math.min(b-a,B-A)*scale<.088)continue
   const width=(b-a+B-A)*.5*scale
   const centre=Math.round((a+b+A+B)*scale*25),level=Math.round((top+base)*50*scale)
   const w=Math.min(255,Math.max(1,Math.round(width*8)))
   const h=Math.min(255,Math.max(1,Math.round(height*16)))
   for(let i=n;i<n+18;i+=3){
     const l=i*4/3,t=u(i),upper=pos[i+1]===top
     units[l]=t>(upper?A+B:a+b)*.5?255:0
     units[l+1]=upper?255:0
     units[l+2]=w;units[l+3]=h
     centres[l/2]=centre;centres[l/2+1]=level
     normals[i]=Math.round(nx*127);normals[i+1]=Math.round(ny*127);normals[i+2]=Math.round(nz*127)
   }
   j+=3
 }
 return {units,centres}
}
