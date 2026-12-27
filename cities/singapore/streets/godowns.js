// Two-storey warehouses around the four arms of Clarke Quay and a
// handful of non-rectangular Boat Quay party-wall returns. These meshes
// use the original perimeter vertices, even for reentrant corners.
import * as T from 'three'
import earcut from 'three/src/extras/lib/earcut.js'
import {CityKit,hash} from './kit.js'
import {plate} from '../../../src/models/materials/stone.js'
import {kitchenFront,profile} from './shopfronts.js'
const {abs,min,max,floor,ceil,round,sin,cos,hypot,atan2,PI}=Math
const cream=0xf1e6ca,wash=0xf2eddf,iron=0x373d3e,teak=0x69462f,lime=0xd8d4c6
const shop=0x314344,shadow=0x2c2924
const facade=[
 [0xedabb4,0xe798a4,0xf39e91,0xc17176,0xf6bcac],
 [0xafc8bb,0x89bab7,0x86bec7,0xd2dfc4,0x75aaa7],
 [0xefd98d,0xdfb879,0xf2e1a3,0xf2bd80,0xe6bc76],
 [0xecbd91,0xf99976,0xe9ac8a,0xee9e77,0xe7bd9f],
 [0xf2edde,0xdedfd4,0xe6d4b8,0xd2d3ce,0xf3e6c9]
]
const shutters=[0x394c48,0x225650,0x564634,0x923b38,0x435260,0xe3d5b9]
const letter=['RIVER HOUSE','CANDLELIGHT','CAFE   73','CHĀ   •   茶','THE WHARF','OPEN KITCHEN','LEMON GRASS','LILY & LIME',
 '南 洋 小 馆','COFFEE  &  CO.','TAPROOM','GOLDEN WOK','THE  LOFT','CANAL  CLUB','CHOPSTICKS','港 湾','MARINER','RAINTREE',
 'THE LANDING','海 鲜 大 排 档','LANTERN','WEST  END','FLORA','ROAST HOUSE','ICE   •   COLD','NIGHT BAZAAR','小 笼 包','HONEY & SPICE',
 'RIVERSIDE','DUMPLING CO.','NANYANG','FIVE   •   STONES','KOPI   1968','STUDIO   35','TROPICAL','BAMBOO','水 乡','THE OLD QUAY']
function edgeFrame(k,x,z,X,Z){
 const d=hypot(X-x,Z-z),ux=(X-x)/d,uz=(Z-z)/d,yaw=atan2(uz,ux)
 const p=(u,h,v=0)=>[x+ux*u+uz*v,2+h,z+uz*u-ux*v]
 const box=(c,u,h,v,w,y,l)=>k.box(c,...p(u,h,v),w,y,l,yaw)
 const panel=(c,u,h,v,w,y,b=1)=>{
   const a=u-w*.5,d=u+w*.5,s=h-y*.5,t=h+y*.5
   k.face(c,p(a,s,v),p(d,s,v),p(d,t,v),p(a,t,v),b)
 }
 const rod=(c,a,b,r)=>k.rod(c,p(...a),p(...b),r,r,5)
 const sign=(labels,text,style,u,h,v,w,y)=>{
   labels.label(text,style,p(u+w*.5,h-y*.5,v),p(u-w*.5,h-y*.5,v),
     p(u-w*.5,h+y*.5,v),p(u+w*.5,h+y*.5,v))
 }
 return {k,d,p,box,panel,rod,sign,yaw}
}
// Clip the survey triangulation against pairs of roof planes. This keeps
// the geometry watertight at valleys rather than overlapping flat caps.
function shed(k,profile,f,model,level){
 const flat=Array.from(f.pts),ix=earcut(flat),n=flat.length
 const [,,h,,spacing,edge,block]=model
 const x=flat[2*edge],z=flat[2*edge+1]
 const a=flat[(2*edge+2)%n]-x,b=flat[(2*edge+3)%n]-z,d=hypot(a,b)
 const y0=2+h+.037
 const pts=[]
 for(let j=0;j<n;j+=2){
   const u=flat[j],v=flat[j+1]
   const s=((v-z)*a-(u-x)*b)/d
   pts.push({x:u,z:v,s})
 }
 const pitch=block===6?.157:block===5?.258:.317
 const ht=v=>y0+pitch*abs(v-spacing*round(v/spacing))
 const cap=q=>[q.x,ht(q.s),q.z]
 const cut=(a,b,t)=>{
   const w=(t-a.s)/(b.s-a.s)
   return {x:a.x+(b.x-a.x)*w,z:a.z+(b.z-a.z)*w,s:t}
 }
 const slice=(list,at,side)=>{
   const out=[]
   for(let i=0,j=list.length-1;i<list.length;j=i++){
     const A=list[j],B=list[i]
     const L=(A.s-at)*side>=0,R=(B.s-at)*side>=0
     if(L!==R)out.push(cut(A,B,at))
     if(R)out.push(B)
   }
   return out
 }
 for(let j=0;j<ix.length;j+=3){
   const tri=[pts[ix[j]],pts[ix[j+1]],pts[ix[j+2]]]
   const values=tri.map(a=>a.s)
   const lo=floor(min(...values)*2/spacing),hi=ceil(max(...values)*2/spacing)
   for(let r=lo;r<hi;r++){
     const lower=r*spacing*.5,upper=lower+spacing*.5
     const part=slice(slice(tri,lower,1),upper,-1)
     if(part.length<3)continue
     const o=part[0]
     const col=block===6?0x7c7e70:r%3===0?0xae5336:0xb86040
     for(let j=2;j<part.length;j++)k.face(col,cap(o),cap(part[j-1]),cap(part[j]))
     if(level&&r%2===0){
       const on=part.filter(q=>abs(q.s-upper)<.0002)
       if(on.length===2)profile.rod(0xdf8963,cap(on[0]),cap(on[1]),.121,.121,5)
     }
   }
 }
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
   let A=pts[j],B=pts[i]
   if(A.s>B.s)[A,B]=[B,A]
   const marks=[A]
   for(let t=(1+floor(A.s*2/spacing))*spacing*.5;t<B.s-.0001;t+=spacing*.5)marks.push(cut(A,B,t))
   marks.push(B)
   for(let j=1;j<marks.length;j++){
      const a=marks[j-1],b=marks[j]
      const color=block===6?lime:block===5?0xcca489:facade[model[3]][2]
      profile.face(color,[a.x,y0-.065,a.z],[b.x,y0-.065,b.z],cap(b),cap(a))
      if(level)profile.rod(0xb55f41,cap(a),cap(b),.138,.138,5)
   }
 }
}
function windowPane(F,x,h,w,paint,color,fan,near,modern){
 const {k,p,box,panel}=F
 const dh=modern?1.776:2.383,v=.074
 panel(0x56514a,x,h,v-.044,w+.157,dh+.137)
 panel(modern?0x3b5361:color,x,h,v,w,dh)
 if(!near){
   panel(cream,x,h+dh*.5,v+.035,w+.14,.127)
   return
 }
 const frame=modern?0x626766:wash
 panel(0x293938,x,h,v+.013,w*.842,dh*.936)
 for(const s of [-1,1])panel(frame,x+s*(w*.5+.046),h,v+.066,.091,dh+.195)
 if(!modern){
   // Modelled leaves and stiles, with the dark blades represented by a
   // separate depth plane. The close viewing edge has a real raised lip.
   for(const side of [-1,1]){
      const u=x+side*w*.236
      panel(color,u,h,v+.036,w*.449,dh*.939)
      panel(color,u,h,v+.058,w*.343,dh*.748,.586)
      const h1=h-.777
      for(let l=0;l<9;l++)panel(color,u,h1+l*.189,v+.074,w*.343,.056,1.133)
      panel(color,u,h+.035,v+.081,w*.412,.089,1.072)
   }
 }else{
   for(let j=-1;j<=1;j++)panel(0x454d4a,x+j*w*.31,h,.122,.059,dh)
 }
 const y0=h+dh*.5
 box(frame,x,h-dh*.5-.079,.101,w+.332,.145,.314)
 if(fan){
    const pt=(r,t,d)=>p(x+cos(t)*r,y0+sin(t)*r*.676,d)
    const u=w*.5
    for(let l=0;l<7;l++){
      const a=PI*l/7,b=PI*(l+1)/7
      k.face(0x374546,p(x,y0,.065),pt(u,a,.065),pt(u,b,.065))
      k.face(wash,pt(u,a,.121),pt(u,b,.121),pt(u+.125,b,.121),pt(u+.125,a,.121))
      if(l&&l%2===0)k.face(frame,p(x,y0,.094),pt(u,a-.042,.094),pt(u,a+.042,.094))
    }
    box(cream,x,y0+w*.357,.158,.147,.184,.155)
 }else panel(frame,x,h+dh*.5+.083,.13,w+.218,.173)
 panel(frame,x,h+dh*.5,.126,w+.192,.081)
}
function bay(F,labels,c,w,h,scheme,block,n,level,sign,center){
 const {k,p,box,panel,rod}=F
 const near=level===2,cq=block<5
 const col=facade[scheme][n%5],glaze=shutters[(n>>3)%shutters.length],width=w-.382
 const modern=block===6
 const counter=near&&cq&&w>4.873
 if(counter)kitchenFront(F,c,w,h,n,col,sign,labels)
 else panel(col,c,h*.5-.588,0,w,h+1.182)
 const top=cq?4.452:3.673
 const trimColor=(n>>3)%3===0?cream:wash
 if(!level){
    panel(0x343739,c,top*.44,.083,width,top*.88)
    panel(0x645749,c,top*.973,.084,width,.62)
    panel(0x585455,c,top+(h-top)*.47,.062,width*.854,(h-top)*.551)
    return
 }
 const half=width*.5
 if(!counter){
 panel(shop,c,1.698,.016,width,3.531)
 panel(0x3c2c26,c,1.465,.021,width-.277,2.811)
 const divisions=w>5?4:3
 const dw=(width-.467)/divisions
 for(let j=0;j<divisions;j++){
   const a=c+dw*(j+.5-divisions*.5)
   panel(j===1?0x20302f:0x2d3d40,a,1.576,.043,dw-.089,2.557)
   panel(0x3e4b4e,a,2.662,.063,dw-.067,.274)
   if(near){
     panel(j%2?0x445054:0x425055,a-.053,1.766,.052,dw*.757,1.338)
     panel(0x674a37,a,.399,.059,dw-.067,.473)
     panel(0x8a694c,a,.401,.072,dw-.218,.312)
     panel(0x756451,a,1.034,.081,dw-.094,.124)
     panel(0x443b31,a,2.389,.071,dw-.055,.104)
     panel(0x2b3434,a,1.691,.079,.043,1.413)
     if(j===1||j===2)panel(0xdcc18a,a+(j===1?1:-1)*(dw*.5-.165),1.272,.122,.052,.423)
   }
 }
 }
 const nameH=top-.717
 const tab=n%4===0?0x804238:n%4===2?0x20383a:0x44362f
 panel(tab,c,nameH,.126,width,.721)
 if(!near){
   for(const s of [-1,1])panel(trimColor,c+s*(w*.5-.136),2.009,.208,.276,4.167)
   if(cq&&n%5!==2){
     const depth=n%3?1.565:1.232
     const fabric=[0x743e33,0x243e3c,0x373332,0xb18556,0x414643][n%5]
     k.face(fabric,p(c-half,3.149,.06),p(c+half,3.149,.06),p(c+half,2.674,depth),p(c-half,2.674,depth))
     panel(fabric,c,2.577,depth,width,.211)
   }
 }
 if(near){
   for(const y of [-.322,.322])panel(0xba9762,c,nameH+y,.149,width-.061,.036)
   F.sign(labels,sign,4,c,nameH,.164,min(4.39,w-.76,.528+sign.length*.273),.582)
   for(const s of [-1,1]){
      box(trimColor,c+s*(w*.5-.136),1.952,.111,.27,4.021,.294)
      box(lime,c+s*(w*.5-.178),.201,.161,.352,.454,.392)
      box(lime,c+s*(w*.5-.182),top-.254,.178,.363,.307,.387)
   }
   if(cq&&n%5!==2){
      const fabric=[0x743e33,0x243e3c,0x373332,0xb18556,0x414643][n%5]
      const high=3.149,low=2.674,depth=n%3?1.565:1.232
      k.face(fabric,p(c-half,high,.06),p(c+half,high,.06),p(c+half,low,depth),p(c-half,low,depth))
      panel(fabric,c,low-.104,depth,width,.211,.863)
      panel(0xcdaf81,c,low-.172,depth+.012,width,.025)
      for(const s of [-1,1]){
        rod(iron,[c+s*(half-.202),2.274,.123],[c+s*(half-.202),low,depth-.129],.036)
        rod(iron,[c+s*(half-.202),high,.109],[c+s*(half-.202),low,depth-.129],.041)
      }
   }
 }
 panel(0x9a9077,c,top-.013,.145,w,.184)
 panel(trimColor,c,top+.047,.179,w,.119)
 const floors=modern?4:h>9.687?2:1
 const win=w>=5.6?3:2,step=width/(win+.191)
 for(let r=0;r<floors;r++){
   const hh=top+(h-top)*(r+.472)/floors
   for(let j=0;j<win;j++){
     const x=c+(j-(win-1)*.5)*step
     windowPane(F,x,hh,min(1.325,step*.697),col,glaze,n%5!==2&&!modern&&floors===1,near,modern)
   }
 }
 if(!near)return
 for(const side of [-1,1]){
    box(trimColor,c+side*(w*.5-.118),top+(h-top)*.5,.116,.236,h-top,.285)
    panel(col,c+side*(w*.5-.119),top+(h-top)*.5,.276,.092,h-top-.602)
 }
 panel(trimColor,c,h-.51,.108,w,.163)
 box(cream,c,h-.201,.212,w,.178,.485)
 box(0x855a43,c,h-.033,.198,w,.133,.585)
 if(center&&cq){
    const b=['MERCHANTS’ COURT','THE FOUNDRY','THE CANNERY','BLOCK D','TRADERS’ MARKET'][block]
    panel(tab,c,top+.47,.257,width-.369,.538)
    F.sign(labels,b,4,c,top+.48,.296,width-.907,.459)
 }
}
function segments(q,k,visit){
 const {model,f}=q,a=f.pts,n=a.length
 const [,,h,scheme,,front,block]=model
 let area=0
 for(let j=0,i=n-2;j<n;i=j,j+=2)area+=a[i]*a[j+1]-a[i+1]*a[j]
 for(let j=0;j<n;j+=2){
   const r=(j+2)%n,i=area<0?r:j,v=area<0?j:r
   const F=edgeFrame(k,a[i],a[i+1],a[v],a[v+1])
   const D=F.d,e=j>>1
   if(!D)continue
   const count=max(1,round(D/(block===5?5.899:6.478)))
   const w=D/count
   if(D<3.11||block>=5&&e!==front){
      if(k)visit(F,D)
      continue
   }
   const t=hash(f.x,f.z,e*3664+211)
   for(let u=0;u<count;u++){
      const c=(u+.5)*w
      const p=F.p(c,0,0)
      const seed=floor(hash(p[0],p[2],661)*1955)
      const index=(seed+floor(t*82))%letter.length
      const s=block>=5?scheme:(scheme+floor(u/3+t))%4
      const center=u===floor(count*.5)&&D>22
      visit(F,D,c,w,h,s,block,seed,letter[index],center)
   }
 }
}
export function vendors(q,staff){
   segments(q,null,(F,D,c,w,h,s,block,seed,name)=>{
     if(c==null||w<=4.873||block>=5)return
     const bay=profile(F,c,seed,name)
     if(!bay.serviceBay||!bay.inside)return
     const [x,y,z]=F.p(c+(seed%2?-.472:.472),.116,-.726)
     const yaw=F.yaw+.194*sin(seed*1.363)
     staff.push({x,y,z,yaw,role:'staff',face:seed%3})
   })
}
function godown(k,slopes,q,level,labels){
 const {f,model}=q
 if(slopes)shed(slopes,k,f,model,level)
 else shed(new CityKit(),k,f,model,0)
 segments(q,k,(F,D,c,w,h,scheme,block,seed,sign,center)=>{
    if(c==null){
      F.panel(facade[model[3]][0],D*.5,model[2]*.5-.523,0,D,model[2]+1.062)
      if(level&&D>6.2)F.panel(0xd9cab2,D*.5,model[2]-.544,.041,D,.187)
      return
    }
    bay(F,labels,c,w,h,scheme,block,seed,level,sign,center)
 })
}
let mortar,terracotta
function finish(roof){
 if(roof&&terracotta)return terracotta
 if(!roof&&mortar)return mortar
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:roof?.796:.673,metalness:.029,side:T.DoubleSide})
 const rock=plate('rock')
 if(!rock)return m
 m.customProgramCacheKey=()=>roof?'Red clay corrugation • godowns':'Tinted lime • godowns'
 m.onBeforeCompile=s=>{
   s.uniforms.singaporeLime={value:rock}
   s.vertexShader='varying vec3 limePt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     limePt=position;`)
   s.fragmentShader='varying vec3 limePt; uniform sampler2D singaporeLime;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 limeN=normalize(cross(dFdx(limePt),dFdy(limePt)));
    vec2 limeD=normalize(limeN.xz+vec2(.00002));
    vec2 renderAxis=vec2(dot(limePt.xz,vec2(limeD.y,-limeD.x)),limePt.y);
    float limestone=texture2D(singaporeLime,renderAxis*.554).b-.5;
    diffuseColor.rgb*=clamp(1.+limestone*.69,.721,1.222);
    diffuseColor.rgb*=.813+.187*smoothstep(1.889,3.413,limePt.y);
    `+(roof?`
     float r=renderAxis.x*32.2,v=renderAxis.y*49.36;
     float mask=1.-smoothstep(.35,3.4,max(fwidth(r),fwidth(v)));
     diffuseColor.rgb*=1.+mask*(.274*cos(r)+.135*sin(r)-.143*max(0.,cos(v)));
    `:`
     float clearGlass=step(.01,diffuseColor.b-diffuseColor.r)*(1.-step(.1429,diffuseColor.b));
     vec3 refl=reflect(normalize(limePt-cameraPosition),limeN);
     float glint=smoothstep(.031,.345,refl.y+.23);
     diffuseColor.rgb+=vec3(.032,.06,.079)*glint*clearGlass;
    `))
 }
 if(roof)terracotta=m
 else mortar=m
 return m
}

export function godownTile(root,sg,blocks,level,labels){
 if(!blocks.length)return
 const k=new CityKit(),slopes=new CityKit()
 for(const q of blocks){
   const detail=level===2?new CityKit():k
   godown(detail,slopes,q,level,labels)
   if(level===2){
     // A tile can include two sides of the river. Limit close metalwork
     // to the actual block in front of the viewer, independently of LOD.
     const base=new CityKit()
     godown(base,null,q,1,labels)
     const far=base.put(root,'Clarke Quay • shuttered fronts',false,finish(false))
     const near=detail.put(root,'Clarke Quay • restored godowns',true,finish(false))
     const {f}=q
     sg.riverMarket.track(near.geometry,p=>{
       const x=max(0,p.x-f.right,f.left-p.x),z=max(0,p.z-f.bottom,f.top-p.z)
       const d=x*x+z*z+(p.y-6)**2
       near.visible=d<=(near.visible?102:91)**2
       far.visible=!near.visible
     })
   }
 }
 k.put(root,'Clarke Quay • shuttered fronts',false,finish(false))
 slopes.put(root,'Singapore River • pitched tiled roofs',level===2,finish(true))
}

