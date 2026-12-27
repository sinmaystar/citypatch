// OSM 590374267 is a -1 layer, three-lane road below the T3 arrivals
// to T4/City slip. The crossed carriageway stays at the 4.065 m grade.
// The portal length is controlled by the skew crossing, including both
// shoulders. The signed 4.5 m is clear even under the dropped lights.
import {CityKit} from '../../streets/kit.js'

const {sin,cos,min,max,abs,ceil,floor,hypot}=Math
const yaw=.40362,c=cos(yaw),s=sin(yaw),X=11986.86,Z=-9412.2
const U=(x,z)=>(x-X)*c+(z-Z)*s,V=(x,z)=>(z-Z)*c-(x-X)*s
const at=(u,v,y)=>[X+c*u-s*v,y,Z+s*u+c*v]
const low=-1.546,high=4.065,roof=3.386,verge=5.366,wall=5.947
const enter=696.74,exit=646.24,first=847.636,last=514.178
const axis=v=>v>691.874?-8.156925-.00886*(v-691.874):
 v>655.8787?-8.8497457+.019248*(v-655.8787):-8.8497457-.003712*(v-655.8787)
const within=(x,z)=>x>11623&&x<11796&&z> -8970&&z< -8601
const cover=v=>v<=enter&&v>=exit
function station(x,z,r=6.258){
 if(!within(x,z))return null
 const v=V(x,z)
 if(v<last||v>first||abs(U(x,z)-axis(v))>r)return null
 return v
}
function grade(v){
 const t=min(1,max(0,(v-enter)/(first-enter),(exit-v)/(exit-last)))
 return low+(high-low)*t*t*(3-2*t)
}
export const cutT1=`
 bool t1Boulevard(vec2 p){
    if(p.x<11623.||p.x>11796.||p.y< -8970.||p.y> -8601.)return false;
    vec2 q=p-vec2(11986.86,-9412.2);
    float u=dot(q,vec2(`+c.toFixed(8)+`,`+s.toFixed(8)+`)),v=dot(q,vec2(-`+s.toFixed(8)+`,`+c.toFixed(8)+`));
    if(v<514.178||v>847.636)return false;
    float center=v>691.874?-8.156925-.00886*(v-691.874):
      v>655.8787?-8.8497457+.019248*(v-655.8787):-8.8497457-.003712*(v-655.8787);
    return abs(u-center)<6.134;
 }
`
function spine(){
 const rows=[]
 function add(v){
   const u=axis(v),p=(j,y)=>at(u+j,v,y)
   const y=grade(v),d=897.35-v
   rows.push({v,u,p,y,d})
 }
 function range(start,end,count){
   for(let i=1;i<=count;i++)add(i===count?end:start+(end-start)*i/count)
 }
 add(897.463)
 range(897.463,first,3)
 range(first,enter,56)
 range(enter,exit,20)
 range(exit,last,52)
 range(last,507.783,2)
 return rows
}
export function installT1(sg){
 if(sg.t1Cut||sg.ways[110914]?.name!=='T1 Boulevard'||sg.ways[110919]?.pts[0]!==11721.125)return
 const f=sg.ways[110914]
 f.flags&=~2
 // The source index skipped all negative layers when it was built.
 // Restore the missing span for navigation, kerb lookup and NPC spawning.
 const pad=f.h/2+.4
 for(let i=floor((f.left-pad)/64);i<=floor((f.right+pad)/64);i++)
 for(let j=floor((f.top-pad)/64);j<=floor((f.bottom+pad)/64);j++){
   const k=i+4096*j
   if(!sg.lines.has(k))sg.lines.set(k,[])
   const array=sg.lines.get(k)
   if(!array.includes(f))array.push(f)
 }
 const level=(x,z)=>grade(V(x,z))
 for(const i of [115361,110914,110919]){
   const a=sg.ways[i]
   a.civic='T1 cut';a.civicY=level
 }
 const other=sg.inT4Tunnel,clear=sg.clearT4,road=sg.airportY,ceiling=sg.airportCeiling
 sg.inT1Tunnel=(x,z,y)=>{
   const v=station(x,z)
   return v!=null&&(!cover(v)||y==null||y<=roof+.062)
 }
 sg.inT4Tunnel=(x,z,y)=>!!(sg.inT1Tunnel(x,z,y)||other?.(x,z,y))
 sg.clearT4=(x,z)=>station(x,z,7.148)!=null||!!clear?.(x,z)
 sg.airportY=(x,z,up=Infinity)=>{
   const v=station(x,z)
   if(v==null)return road?.(x,z,up)
   if(cover(v)&&up>=roof+.125)return high
   return grade(v)+(abs(U(x,z)-axis(v))>verge?.152:0)
 }
 sg.airportCeiling=(x,z,y)=>{
   if(y<roof-.024&&within(x,z)){
     const v=station(x,z)
     if(v!=null&&cover(v))return roof
   }
   return ceiling?.(x,z,y)
 }
 const rows=spine()
 sg.t1Cut={tile:sg.tile(f.x,f.z),rows}
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i]
   if(a.v>first||b.v<last)continue
   const covered=cover((a.v+b.v)*.5)
   const edge=(l,r)=>[a.p(l,0),a.p(r,0),b.p(r,0),b.p(l,0)].flatMap(p=>[p[0],p[2]])
   if(covered)sg.obstacle(edge(-6.182,6.182),low,4.021-low,roof-low)
   for(const dir of [-1,1]){
      const bottom=min(a.y,b.y)-.098
      sg.obstacle(edge(dir*wall,dir*6.281),bottom-3,(covered?roof:4.946)-bottom+3,3)
   }
 }
}


const stone=0xb8b9b2,iron=0x3d4748,metal=0x8e9b9d,shade=0x5a6260,amber=0xe8ae42
export function t1CutTile(root,sg,tile,level,bed,concrete,fittings){
 const info=sg.t1Cut
 if(!info||tile!==info.tile)return
 const {rows}=info,highDetail=level>0,k=new CityKit(),lit=new CityKit()
 const yellow=0xe6ac32,black=0x2f3438
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i],A=a.p,B=b.p
   const covered=cover((a.v+b.v)*.5)
   bed.ribbon(A(-verge,a.y+.006),A(verge,a.y+.006),B(verge,b.y+.006),B(-verge,b.y+.006),a.d,b.d,verge,301.19)
   if(a.v>first||b.v<last)continue
   for(const dir of [-1,1]){
      const P=(u,y)=>A(dir*u,y),Q=(u,y)=>B(dir*u,y)
      const panel=(tone,u,h,H,h1=h,H1=H)=>k.face(tone,P(u,h),Q(u,h1),Q(u,H1),P(u,H))
      const beam=(tone,u,h,w,baseA=a.y,baseB=b.y)=>k.rod(tone,P(u,baseA+h),Q(u,baseB+h),w,w,6)
      panel(0x494a45,verge,a.y-.17,a.y+.153,b.y-.17,b.y+.153)
      k.face(0xada998,P(verge,a.y+.152),P(wall,a.y+.152),Q(wall,b.y+.152),Q(verge,b.y+.152))
      const rim=covered?roof+.031:4.238
      panel(i%6===0?0x999d99:i%4===3?0xafb2ad:0xa7a9a5,wall,a.y+.148,rim,b.y+.148,rim)
      if(covered){
        if(highDetail){
           // Cable return + joints are kept above the curb, out of the
           // clearance envelope. Alternate service doors on the haunch.
           for(const h of [.591,.684,2.828])beam(h<.632?0xae723d:iron,wall-.063,h,.036)
           beam(shade,wall-.128,4.594,.114)
           if((i+dir*2)%11===0){
              const u=dir*5.899
              k.box(0x373e40,...A(u,low+1.413),.068,2.491,1.096,yaw)
              k.box(0x738883,...A(u-dir*.034,low+1.419),.076,2.313,.831,yaw)
              k.box(metal,...A(u-dir*.117,low+1.239),.058,.062,.574,yaw)
              lit.box(0x80f2ba,...A(u-dir*.094,low+2.856),.043,.178,.498,yaw)
           }
        }
      }else{
        k.face(stone,P(wall,rim),Q(wall,rim),Q(6.417,rim),P(6.417,rim))
        panel(shade,6.417,3.497,rim)
        if(highDetail){
          k.rod(metal,P(6.175,rim),P(6.175,4.971),.04,.04,5)
          for(const y of [4.548,4.929])beam(metal,6.175,0,.039,y,y)
        }
      }
      if(highDetail&&rim-a.y>.817&&rim-b.y>.817){
        k.rod(0x585d59,P(wall-.009,a.y+.156),P(wall-.009,rim),.012,.012,4)
        panel(0x686b62,wall-.008,a.y+.153,a.y+.437,b.y+.153,b.y+.437)
        panel(0x324a4e,wall-.011,a.y+.678,a.y+.762,b.y+.678,b.y+.762)
        if(!(i%3)){
          k.box(iron,...P(wall-.028,a.y+.725),.045,.153,.523,yaw)
          lit.box(0xf4cc7e,...P(wall-.054,a.y+.725),.017,.085,.314,yaw)
        }
      }
   }
   if(covered){
      k.face(0x958e78,A(-6.326,3.981),B(-6.326,3.981),B(6.326,3.981),A(6.326,3.981))
      k.face(i%2?0x656967:0x606463,A(-wall,roof),B(-wall,roof),B(wall,roof),A(wall,roof))
      if(highDetail){
        k.box(iron,...A(0,roof-.042),11.94,.101,.169,yaw)
        for(const j of [0,-3.531,3.531]){
           k.rod(shade,A(j,roof-.119),B(j,roof-.119),.092,.092,6)
           if(!(i%2)){
             k.box(0x353938,...at((a.u+b.u)*.5+j,(a.v+b.v)*.5,roof-.195),.276,.12,1.827,yaw)
             lit.box(0xfce8c6,...at((a.u+b.u)*.5+j,(a.v+b.v)*.5,roof-.262),.223,.018,1.735,yaw)
           }
        }
      }
   }
 }
 for(const v of [enter,exit]){
   const dir=v===enter?1:-1
   const p=(u,y,h=0)=>at(axis(v)+u,v+dir*h,y)
   k.box(0xc5c4bb,...p(0,3.69,-.196),12.831,.609,.4,yaw)
   k.box(black,...p(0,3.77,.015),12.796,.369,.064,yaw)
   for(let j=-10;j<10;j++){
      const u=.628*j
      k.face(yellow,p(u,3.617,.054),p(u+.293,3.617,.054),p(u+.545,3.916,.054),p(u+.252,3.916,.054))
   }
   for(const d of [-1,1]){
      k.box(0xaaaea9,...p(d*6.134,.618,.11),.428,4.934,.483,yaw)
      k.box(black,...p(d*6.134,.438,.368),.378,3.773,.061,yaw)
      for(let j=-2;j<4;j++){
         const y=.581*j-.146
         k.face(amber,p(d*6.309,y,.401),p(d*6.309,y+.276,.401),p(d*5.961,y+.493,.401),p(d*5.961,y+.217,.401))
      }
   }
   if(dir===1){
     k.box(metal,...p(0,4.993,.156),8.219,1.181,.186,yaw)
     for(const d of [-1,1])k.box(iron,...p(d*3.565,4.594,-.041),.12,1.759,.202,yaw)
   }
 }
 k.put(root,'T1 Boulevard • approach retaining walls and T3 slip soffit',true,concrete)
 lit.put(root,'T1 Boulevard • recessed light housings and road studs',false,fittings)
}

export function t1Labels(sg,tile,labels){
 const a=sg.t1Cut
 if(!a||a.tile!==tile)return
 const point=(u,h)=>at(axis(enter)+u,enter+(abs(u)<1?.286:.273),h)
 labels.label('↑  T1   Jewel  ↑',0,point(-4.026,4.437),point(4.026,4.437),point(4.026,5.548),point(-4.026,5.548))
 labels.label('4.5m','height',point(-.484,3.423),point(.484,3.423),point(.484,4.379),point(-.484,4.379))
}

