// The waterfront geometry, the player's footing and planted heights all
// use the same metre contours. Keep the Merlion disk, the river launch,
// Jubilee Bridge and the northern walkway as independent entrances.
import {CityKit,hash,tau} from '../../streets/kit.js'
import {weatherUniforms} from '../../render/weather.js'
import earcut from 'three/src/extras/lib/earcut.js'
import * as T from 'three'
import {plate} from '../../../../src/models/materials/stone.js'
import {fountainJet} from './fullerton-jet.js'
import {waveBloom} from '../landmarks/fountain.js'
import {prepareEstates,estateTile} from './fullerton-estates.js'
const {min,max,abs,hypot,sin,cos,atan2,floor,ceil,PI}=Math
const deck=2.074,ash=0x999c93,bright=0xc8c8b7,deep=0x373e3d,steel=0x717c79,cream=0xe7dfc6,granite=0xb8b2a6
const sills=[0,.373,.741,1.649,2.024,2.41,3.328]
const rise=.151
const plan=[
 [-3107.446,-1300.137],[-3085.174,-1296.294],[-3073.258,-1288.099],
 [-3067.539,-1279.606],[-3069.293,-1263.813],[-3076.38,-1244.393],
 [-3085.576,-1240.766],[-3105.842,-1256.543],[-3112.718,-1269.021]
]
function contour(vertices,d){
 const n=vertices.length
 const inward=(a,b)=>{
   const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)
   return [-dz/l,dx/l]
 }
 return vertices.map(([x,z],i)=>{
   const a=inward(vertices[(i+n-1)%n],vertices[i]),b=inward(vertices[i],vertices[(i+1)%n])
   const s=d/max(.286,1+a[0]*b[0]+a[1]*b[1])
   return [x+s*(a[0]+b[0]),z+s*(a[1]+b[1])]
 })
}
const ledges=sills.map(d=>contour(plan,d))
function inside(a,x,z){
 let hit=false
 for(let i=0,j=a.length-1;i<a.length;j=i++)
    if((a[j][1]>z)!==(a[i][1]>z)&&x<a[i][0]+(z-a[i][1])*(a[j][0]-a[i][0])/(a[j][1]-a[i][1]))hit=!hit
 return hit
}
export function parkGround(x,z){
 if(x< -3113||x> -3067||z< -1301||z> -1240)return
 for(let j=ledges.length-1;j>=0;j--)if(inside(ledges[j],x,z))return deck+rise*(j+1)
}
// The cub is OSM 6283080658. It looks back inland across its own pool.
const cub=[-3082.593,-1304.504],pool=[-3083.143,-1304.538]
const angle=.1737
export const parkTrees=[
 // x, z, species, scale, ground grille or raised planter
 [-3068.48,-1284.08,0,.723,1],[-3058.92,-1263.82,3,.795,0],
 [-3077.91,-1279.83,1,.77,1],[-3073.163,-1268.49,3,.761,1],
 [-3087.718,-1283.502,0,.821,1],[-3096.43,-1290.537,1,.803,1],
 [-3094.77,-1310.173,0,.82,1],[-3086.876,-1311.831,1,.714,1],
 [-3077.316,-1315.477,0,.591,1],[-3077.223,-1255.861,3,.87,1],
 [-3069.504,-1251.022,3,.782,0],[-3089.78,-1301.974,1,.736,1],
 [-3098.16,-1300.97,0,.653,1],[-3071.436,-1315.251,1,.542,1],
 [-3097.336,-1282.187,0,.753,1]
]
const streetPoles=[
 [-3097.1,-1310.13],[-3075.69,-1321.74],[-3043.37,-1331.84],[-3034.54,-1322.86],
 [-3048.875,-1284.52],[-3062.364,-1255.91],[-3094.119,-1286.09],
 [-3074.747,-1286.269],[-3088.335,-1294.918],[-3077.442,-1309.918],
 [-3063.854,-1316.113],[-3078.331,-1265.184]
]
const spillPaint=new WeakMap()
function amberWash(sg){
 let m=spillPaint.get(sg)
 if(m)return m
 m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,
    blending:T.AdditiveBlending,forceSinglePass:true})
 m.customProgramCacheKey=()=> 'Fullerton • soft spill on stone'
 m.onBeforeCompile=s=>{
   s.uniforms.sgNight=weatherUniforms(sg).sgNight
   s.fragmentShader='uniform float sgNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     outgoingLight*=sgNight*sgNight;
     diffuseColor.a*=sgNight;
     #include <opaque_fragment>
   `)
 }
 spillPaint.set(sg,m)
 return m
}
const ready=new WeakMap()
function glow(sg){
 let m=ready.get(sg)
 if(m)return m
 m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'Fullerton Heritage • amber light marks'
 m.onBeforeCompile=s=>{
    s.uniforms.sgNight=weatherUniforms(sg).sgNight
    s.vertexShader='varying float parkStrip;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float dist=length(position-cameraPosition);
      parkStrip=0.;
      if(color.r>2.66){
         parkStrip=smoothstep(14.,84.,dist);
         transformed.y+=parkStrip*(color.b>.825?.029:-.04);
      }
    `)
    s.fragmentShader='varying float parkStrip;\n'+'uniform float sgNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 drift=outgoingLight;
       float blade=step(2.66,drift.r);
       drift*=1.-blade*(.21+.511*parkStrip);
       outgoingLight=mix(vec3(.336,.337,.286)*min(vec3(1.),drift*1.614),drift,sgNight);
       #include <opaque_fragment>
    `)
 }
 ready.set(sg,m)
 return m
}
export const strip={r:2.784,g:1.774,b:.821},warm={r:1.279,g:.812,b:.389}
export function shine(k,root,sg){k.put(root,'Fullerton • luminous stone details',false,glow(sg))}
function obstacle(sg,x,z,y,r,h){
 const pts=[]
 for(let j=0;j<12;j++)pts.push(x+r*cos(j*tau/12),z+r*sin(j*tau/12))
 sg.obstacle(pts,y,h)
}
export function attachFullerton(sg){
 if(sg.fullerton||!sg.walls)return
 const lamps=streetPoles.map(([x,z])=>[x,(parkGround(x,z)??deck)+3.891,z,.946])
 const site=sg.fullerton={lamps,top:parkGround,trees:parkTrees,shine}
 // The plinth is climbable. Protect the sculpture above its highest
 // step independently of the waterfront slab and underlying OSM land.
 obstacle(sg,-3060,-1303,2.08,2.417,8.633)
 obstacle(sg,-3071.894,-1288.413,deck,.281,2.345)
 obstacle(sg,...pool,deck-.112,2.204,.711)
 for(const [x,h,z] of lamps)obstacle(sg,x,z,h-4.061,.089,4.104)
 // Leave plaza tracks in the pedestrian routing graph. They use the
 // level surface and riser elevations below rather than duplicate paving.
 for(let j=-6;j<=-5;j++)for(let i=-13;i<=-12;i++){
    for(const f of sg.tile(i*256+1,j*256+1).ways){
       if(f.type===20&&!(f.flags&3)&&f.x> -3120&&f.x< -3016&&f.z> -1339&&f.z< -1110
          &&(f.name==='Fullerton Promenade'||f.name==='Merlion Park'||!f.name&&f.x> -3108&&f.z< -1280)){
          f.concourse=true
          if(!f.name&&f.pts.length===4&&abs(f.pts[0]+3098.875)<.224&&abs(f.pts[2]+3068.75)<.224)
             f.civicWalk=new Float32Array([-3098.875,-1303,-3088.09,-1307.88,-3082.1,-1308.99,-3068.75,-1309.5])
          f.civicY=(x,z)=>parkGround(x,z)??deck
       }
    }
 }
 prepareEstates(sg,site)
}
function stepLight(g,wash,p,a,b,r,depth){
 // A diffused integral LED in a shallow groove. The two per-face fades are
 // evaluated in linear light and use the same terrain contour as the tread.
 g.face(strip,p(a,-.076,-.011),p(b,-.076,-.011),p(b,-.043,-.011),p(a,-.043,-.011))
 g.c[g.c.length-1]=g.c[g.c.length-4]=.83
 const tint={r:.218,g:.118,b:.039}
 const fade=(h,d,H,D,u,v)=>{
   const n=wash.c.length
   wash.face(tint,p(a,h,d),p(b,h,d),p(b,H,D),p(a,H,D))
   for(let i=0;i<12;i++)wash.c[n+i]*=i<6?u:v
 }
 fade(-.113,-.009,-.042,-.009,.407,.964)
 fade(-r+.004,-.009,-.113,-.009,.243,.407)
 fade(-r+.004,-.007,-r+.004,-depth,.294,0)
}
function seaLights(k,g,wash,flight){
 const {x,z,ux,uz,L,tread,rise,lip,steps}=flight
 for(let j=0;j<steps;j++){
    const v=lip+j*tread,H=deck-j*rise,n=ceil(L/2.187)
    const p=(a,y,d=0)=>[x+ux*a+uz*(v-d),H+y,z+uz*a-ux*(v-d)]
    for(let i=0;i<n;i++)stepLight(g,wash,p,(i+.046)*L/n,(i+.954)*L/n,rise,tread-.038)
    k.face(0x685f53,p(0,-.046,-.002),p(L,-.046,-.002),p(L,-.026,-.018),p(0,-.026,-.018))
    k.face(0xc6bbac,p(0,-.026,-.018),p(L,-.026,-.018),p(L,0,-.018),p(0,0,-.018))
 }
}
function stairs(k,g,wash,slabs,level){
 const count=plan.length
 for(let j=0;j<ledges.length;j++){
   const edge=ledges[j],inner=ledges[j+1],h=deck+(j+1)*rise
   for(let i=0;i<count;i++){
      const v=(i+1)%count
      const A=edge[i],B=edge[v]
      const L=hypot(A[0]-B[0],A[1]-B[1]),x=(B[0]-A[0])/L,z=(B[1]-A[1])/L
      const p=(a,y,d=0)=>[A[0]+x*a-z*d,h+y,A[1]+z*a+x*d]
      const band=(col,u,t,b,T)=>k.face(col,p(0,u,t),p(L,u,t),p(L,b,T),p(0,b,T))
      band(0x706f68,-rise-.014,0,-.047,0)
      band(0x5f5a4c,-.047,0,-.024,-.025)
      band(0xb4aca1,-.024,-.025,.003,-.025)
      band(0xd0cbbf,.003,-.025,.003,.046)
      if(inner){
         const U=inner[i],V=inner[v]
         slabs.face(j%3===2?0xb2aa9e:0xbfb9ad,p(0,0),p(L,0),[V[0],h,V[1]],[U[0],h,U[1]])
      }
      if(!level)continue
      // A slight setback keeps the illuminated strip under the nosing.
      const n=ceil(L/2.373)
      for(let q=0;q<n;q++){
        const a=L*q/n+.073,b=L*(q+1)/n-.073
        stepLight(g,wash,p,a,b,rise,.319)
        if(level===2)k.face(0x4e4e49,p(a,-.136,-.003),p(a+.013,-.136,-.003),
            p(a+.013,-.046,-.003),p(a,-.046,-.003))
      }
   }
 }
 const ring=ledges.at(-1),idx=earcut(ring.flat()),top=deck+rise*ledges.length
 const at=j=>[ring[j][0],top,ring[j][1]]
 for(let i=0;i<idx.length;i+=3)slabs.face(0xc3bdb0,at(idx[i]),at(idx[i+1]),at(idx[i+2]))
}
function grille(k,x,z,kind,near){
 const h=parkGround(x,z)??deck
 const a=angle,R=kind===3?.627:1.028,r=kind===3?.299:.407
 const at=(u,y,v)=>[x+u*cos(a)+v*sin(a),h+y,z+u*sin(a)-v*cos(a)]
 const box=(c,u,y,v,w,H,D)=>k.box(c,...at(u,y,v),w,H,D,a)
 box(0x4b4b43,0,.009,0,R*2,.018,R*2)
 for(const s of [-1,1]){
   box(steel,s*R,.017,0,.063,.045,R*2+.029)
   box(steel,0,.017,s*R,R*2-.021,.045,.055)
 }
 if(!near)return
 const n=kind===3?8:12
 for(let i=0;i<n;i++){
    const a=i*tau/n,b=(i+1)*tau/n
    k.rod(steel,at(r*cos(a),.032,r*sin(a)),at(r*cos(b),.032,r*sin(b)),.021,.021,4)
 }
 for(let i=-n+1;i<n;i++){
   const u=i*R/n
   if(abs(u)>=r)box(0x686f68,u,.027,0,.036,.022,2*R)
   else{
     const t=Math.sqrt(r*r-u*u)
     for(const s of [-1,1])box(steel,u,.027,s*(t+R)*.5,.039,.023,R-t)
   }
 }
 for(const s of [-1,1])for(let i=1;i<=3;i++)
   box(0x464d48,0,.036,s*(r+(R-r)*i/4),R*2,.016,.033)
}
function lamps(k,g,site,detail){
 for(const [x,h,z] of site.lamps.slice(0,streetPoles.length)){
   const shaft=(c,b,t,r,R=r)=>k.rod(c,[x,h+b,z],[x,h+t,z],r,R,detail?12:6)
   shaft(0x5e6968,-4.083,-3.742,.173,.171)
   shaft(0x9ba9a7,-3.744,-.481,.11,.089)
   shaft(0x697575,-.488,-.419,.109,.167)
   shaft(0x89918c,-.419,.316,.164)
   if(detail)for(const b of [-3.74,-3.694,-.496,-.326,.294])
     shaft(0x555b54,b,b+.028,b< -3?.184:.174)
   shaft(0xa9aea1,.325,.348,.185,.149)
   shaft(0x676e70,.346,.369,.151,.004)
   if(detail){
      for(let j=0;j<8;j++){
         const a=j*tau/8
         const p=(d,y)=>[x+.169*cos(a)-d*sin(a),h+y,z+.169*sin(a)+d*cos(a)]
         g.face(warm,p(-.039,-.278),p(.039,-.278),p(.039,.211),p(-.039,.211))
      }
   }
 }
}
let liquid
function fountainWater(sg){
 if(liquid)return liquid
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.198,metalness:.16,side:T.DoubleSide})
 m.customProgramCacheKey=()=> 'Wave Bloom miniature • pool'
 m.onBeforeCompile=s=>{
   const u=weatherUniforms(sg)
   s.uniforms.sgTime=u.sgTime;s.uniforms.sgNight=u.sgNight;s.uniforms.poolSand={value:plate('sand')}
   s.vertexShader='varying vec3 smallPool;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       smallPool=position-vec3(-3084.432,2.452,-1304.625);`)
   s.fragmentShader='varying vec3 smallPool;uniform float sgTime,sgNight;uniform sampler2D poolSand;\n'+s.fragmentShader
   .replace('#include <normal_fragment_maps>',`
     #include <normal_fragment_maps>
     float r=length(smallPool.xz);
     vec2 noiseA=texture2D(poolSand,smallPool.xz*.683+sgTime*vec2(.139,.031)).gb-.491;
     vec2 noiseB=texture2D(poolSand,smallPool.zx*1.237-sgTime*vec2(.081,.149)).rg-.493;
     float cap=cos(r*41.-9.99*sgTime+noiseA.x*9.+noiseB.y*6.);
     float crest=max(0.,cap-.173);
     vec2 slope=normalize(smallPool.xz+.001)*.118*cap+noiseA*.483+noiseB*.611;
     normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
   `)
   .replace('#include <opaque_fragment>',`
     float rim=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
     float foam=1.-smoothstep(.074,.541,r+.537*noiseA.x+.199*noiseB.y);
     vec2 q=smallPool.xz*9.1+slope*1.694;
     float joint=smoothstep(.424,.498,max(abs(fract(q.x)-.5),abs(fract(q.y)-.5)));
     float lit=1.-smoothstep(.731,1.889,length(smallPool.xz-vec2(1.289,.087)));
     outgoingLight*=.661+.117*lit-.091*joint;
     outgoingLight+=vec3(.376,.671,.733)*(.012+.123*sgNight+.526*rim+.036*crest+.568*foam);
     outgoingLight+=vec3(1.,.816,.638)*.418*sgNight*smoothstep(1.632,1.879,length(smallPool.xz-vec2(1.289,.087)));
     #include <opaque_fragment>
   `)
 }
 return liquid=m
}
function poolTile(k,g,root,sg,detail){
 const [x,z]=pool,y=deck
 const N=detail?56:28
 const p=(i,h,r)=>[x+r*cos(tau*i/N),y+h,z+r*sin(tau*i/N)]
 const water=new CityKit()
 for(let i=0;i<N;i++){
   const ring=(col,h,r,H,R)=>k.face(col,p(i,h,r),p(i+1,h,r),p(i+1,H,R),p(i,H,R))
   ring(deep,-.127,2.127,.349,2.127)
   ring(ash,.349,2.19,.449,2.19)
   ring(i%3===1?0xa7a598:granite,.45,2.191,.45,1.881)
   ring(0x566865,.45,1.881,.127,1.881)
   g.face(warm,p(i,.274,2.135),p(i+1,.274,2.135),p(i+1,.301,2.135),p(i,.301,2.135))
   water.face(0x287b7c,p(i,.378,1.893),p(i+1,.378,1.893),p(0,.378,0))
   if(detail&&i%4===2)k.rod(steel,p(i,.451,2.187),p(i,.451,1.883),.008,.008,4)
 }
 k.rod(0x2d8397,[cub[0],deck+.139,cub[1]],[cub[0],deck+.635,cub[1]],.685,.574,20)
 const sculpture=new T.Group()
 const change=waveBloom(sculpture,sg)
 sculpture.scale.setScalar(.224)
 sculpture.rotation.y=PI-.065
 sculpture.position.set(cub[0],deck+.449,cub[1])
 sculpture.children[0].name='Wave Bloom • miniature'
 change(detail?66:325)
 root.add(sculpture)
 fountainJet(root,sg,cub[0]-1.839,deck+.381,cub[1]-.121,detail)
 water.put(root,'Wave Bloom miniature • fountain',false,fountainWater(sg))
}
export function parkTile(root,sg,slabs,level,flight){
 const k=new CityKit(),g=new CityKit(),wash=new CityKit()
 stairs(k,g,wash,slabs,level)
 if(level){
    if(flight)seaLights(k,g,wash,flight)
    lamps(k,g,sg.fullerton,level===2)
    for(const [x,z,knd,,pit] of parkTrees)if(pit)grille(k,x,z,knd,level===2)
    poolTile(k,g,root,sg,level===2)
 }
 k.put(root,'Fullerton • lamp pillars, grilles and terrace nosings',level===2)
 shine(g,root,sg)
 if(wash.p.length)wash.put(root,'Fullerton • light beneath risers',false,amberWash(sg))
}
export {estateTile}

