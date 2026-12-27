// The resort has both a campus perimeter and upper structural footprints
// in OSM. The perimeter includes trees, gardens and the nature trail.
// It must never act as a solid 300-m-long building.
import * as T from 'three'
import {place,post,pitched} from './mandai-buildings.js'
import {contains,closest} from '../../map/data.js'
import {hash} from '../../streets/kit.js'
const {sin,cos,min,max,abs,hypot,PI,floor,ceil,round,atan2}=Math
const floorY=35.994,rise=3.261,roofY=floorY+5*rise
const umber=0x644a37,sill=0x40372f,cork=0x997454,ash=0x947861,grey=0x88847c,steel=0x4e5452,reed=0x89905a
// Centres were fitted to the branching OSM structures on both sides of
// the resort. Some share the same outline with the elevated approach.
const rooms=[
 [-315,22,2.575],[-319.2,9.69,2.75],[-303.56,11.35,1.691],[-306,.36,3.826],
 [-285,3.8,2.08],[-271.79,6.117,1.776],[-279.7,-7.23,.823],[-303.58,-39.02,3.882],
 [-299.66,-53.968,5.415],[-273.1,-59.42,3.86],[-266.51,-70.69,4.27],[-257.31,-74.47,4.784],
 [-3.6,9.65,1.908],[8.139,3.666,1.22],[15.52,.041,1.072],[22.92,-11.37,1.023],[31.84,-10.89,.948],
 [38.768,-20.631,.593],[45.183,-30.996,.864],[59.285,-39.922,-.356],[49.434,-45.532,-.794],
 [40.325,-47.151,-1.018],[30.074,-50.717,-1.999],[21.407,-50.057,-1.546]
]
const branches=[
 [[-290,-29],[-298,-29],[-300,-37],[-305,-44],[-297,-52],[-267,-52],[-267,-62],[-256,-72]],
 [[-297,-29],[-297,-16],[-293,-7],[-295,1],[-310,8],[-312,17]],
 [[-294,1],[-289,-2],[-283,-1],[-276,0]],
 [[7,-35],[22,-38],[15,-16],[18,-7],[9,-6],[3,-3],[-2,5]],
 [[21,-38],[35,-39],[42,-38],[54,-37]],
 [[35,-39],[32,-33],[36,-24]],
 [[-267,-52],[-266,-61],[-268,-67]]
]
function hull(p,sg){
 const xy=[]
 for(let j=0;j<16;j++){
    const t=j*PI/8
    const [x,,z]=p(4.269*cos(t),3.672*sin(t))
    xy.push(x,z)
 }
 const f=sg.obstacle(xy,p.y-.217,4.912,.076)
 return f
}
function pod(k,p,level){
 const n=level===2?36:level===1?20:12
 const q=(i,h,dr=0)=>{
   const t=2*PI*i/n
   const width=.819+.215*sin(PI*(h+.42)/5.359)
   const v=(3.65*width+dr)*sin(t)
   let x=(4.583*width+dr)*cos(t)
   if(x>1.876)x=1.876+(x-1.876)*.647
   const over=h>2.997?(h-2.997)*.16*(1+.95*cos(t)):0
   return p(x-over*.773,v,h+over)
 }
 const shape=[[-.338,.02],[.011,.027],[1.435,.065],[2.89,.012],[3.358,.08],[4.052,-.676],[4.554,-1.77],[4.833,-2.947]]
 const frame=0x655142
 for(let j=0;j<n;j++){
    const t=(j+.5)*2*PI/n,side=abs(sin(t)),front=cos(t)>.677
    for(let f=0;f<shape.length-1;f++){
       const a=shape[f],b=shape[f+1],shade=1+.082*sin(t*9.41)
       const c=front&&f>0&&f<3?(f===2?0x4a615f:0x323e3d):f>2?0x78654e:0x815d43
       k.face(c,q(j,...a),q(j+1,...a),q(j+1,...b),q(j,...b),shade)
       if(level&&f!==0&&(level>1||!(j%3))){
          const r=front&&f<3?.036:.047
          k.rod(front&&f<3?0x2e3532:0x513b2c,q(j,...a),q(j,...b),r,r,4)
       }
    }
    k.face(0x65533d,q(j,...shape[7]),q(j+1,...shape[7]),p(-.215,0,4.966))
    k.face(0x4d4337,q(j,...shape[0]),q(j+1,...shape[0]),p(0,0,-.577))
    if(level){
       k.rod(frame,q(j,3.361,.157),q(j+1,3.361,.157),.109,.11,6)
       if(front){
          k.face(0x4a3f32,q(j,3.204,.047),q(j+1,3.204,.047),q(j+1,3.348,.582),q(j,3.348,.582))
          k.rod(umber,q(j,3.348,.582),q(j+1,3.348,.582),.056,.048)
          k.rod(sill,q(j,.153,.067),q(j+1,.153,.067),.054,.044)
          if(level===2&&side>.455){
            const end=hash(p.x+j,p.z,471)>.68?.986:.717
            for(const [u,v] of [[.186,1.435],[1.435,2.87]])k.face(0xc1ae82,q(j,u,.124),q(j+end,u,.124),q(j+end,v,.124),q(j,v,.124))
          }
       }
       if(level===2&&!front){
          for(let i=1;i<=14;i++){
             const h=i*.211+.053,F=(a,b)=>q(a,h+b+.119*sin(a*2*PI/n+i*.193),.127)
             k.face(i%3===0?0x8e6747:0x7e5939,F(j,-.061),F(j+1,-.061),F(j+1,.066),F(j,.066))
          }
       }
    }
 }
 const l=level===2?19:10
 const platform=(t,h=0)=>p(1.008+4.236*cos(t),3.446*sin(t),h)
 for(let j=0;j<l;j++){
    const a=2.586*(j/l-.5),b=2.586*((j+1)/l-.5)
    k.face(0x9b7558,p(.821,0),platform(a),platform(b))
    k.face(0x604838,platform(a),platform(b),platform(b,-.179),platform(a,-.179))
    if(level){
       k.rod(steel,platform(a,-.043),platform(a,1.024),.024)
       k.rod(umber,platform(a,1.046),platform(b,1.046),.037,.037,6)
       if(level===2)for(const h of [.248,.499,.747])k.rod(0x5e6156,platform(a,h),platform(b,h),.009,.009,4)
    }
 }
 for(const u of [-1,1])for(const v of [-1,1]){
    k.rod(0x635e50,p(u*1.427,v*1.198,-12.07),p(u*1.427,v*1.198,-.21),.164,.152,7)
    if(level){
       k.rod(sill,p(u*1.427,v*1.198,-1.69),p(u*2.921,v*1.734,-.129),.073)
       k.rod(sill,p(u*1.427,v*1.198,-1.69),p(-u*1.338,-v*1.198,-.412),.063)
    }
 }
 if(level===2){
    k.rod(0x473428,p(4.112,-.164,.031),p(4.112,-.164,.619),.038)
    k.rod(0xb59c79,p(4.112,-.164,.601),p(4.112,-.164,.663),.321,.321,13)
    for(const sign of [-1,1]){
       k.box(0xd6c29b,...p(3.797,sign*.98,.432),.492,.124,.535,p.angle)
       k.box(0x6c4d34,...p(3.551,sign*.98,.644),.091,.528,.497,p.angle)
       for(const a of [-.2,.2])for(const b of [-.2,.2])k.rod(umber,p(3.797+a,sign*.98+b,.013),p(3.797+a,sign*.98+b,.39),.022)
    }
 }
}
function walkway(k,line,level){
 for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[u,v]=line[j]
    const L=hypot(u-x,v-z),a=atan2(v-z,u-x)
    const p=place(x-10000,z-14600,a,floorY)
    const n=ceil(L/2.283)
    k.box(umber,...p(L*.5,0,-.108),L+.303,.214,1.896,a)
    for(const sign of [-1,1]){
       const d=sign*.906
       k.rod(umber,p(0,d,1.084),p(L,d,1.084),.048,.048)
       if(level)for(const h of [.161,.593])k.rod(steel,p(0,d,h),p(L,d,h),.024)
       for(let i=0;i<=n;i++){
          const t=L*i/n
          if(!(i%2))k.rod(sill,p(t,d,-11.5),p(t,d,-.189),.093)
          if(level)k.rod(steel,p(t,d),p(t,d,1.074),.026)
       }
    }
 }
}
function structure(sg,f){
 const shape=[]
 const a=f.pts
 for(let i=0;i<a.length;i+=2)shape.push(new T.Vector2(a[i],a[i+1]))
 const tris=T.ShapeUtils.triangulateShape(shape,[])
 const signed=T.ShapeUtils.area(shape)>0?1:-1
 const spans=[],beds=[],posts=[]
 const norm=(a,b)=>[a.x+b.x,a.y+b.y]
 for(let j=0;j<shape.length;j++){
    const q=shape[j],r=shape[(j+1)%shape.length],d=q.distanceTo(r)
    if(d<.071)continue
    const n=max(1,round(d/4.567)),L=d/n
    for(let i=0;i<n;i++){
       const x=q.x+(r.x-q.x)*i/n,z=q.y+(r.y-q.y)*i/n
       const p=place(x,z,atan2(r.y-q.y,r.x-q.x),floorY)
       const seed=hash(x,z,804)
       const podium=d>3.512&&L>2.981
       const [u,,v]=p(.117,-signed*.746)
       const pillar=podium&&!sg.road(u,v,1.987,true)
       if(pillar){
          sg.obstacle([u-.217,v-.217,u+.217,v-.217,u+.217,v+.217,u-.217,v+.217],sg.land(u,v)-.374,floorY-sg.land(u,v)+.292)
          posts.push([u,v])
       }
       if(!podium||seed>.33){
          const [a,,b]=p(L*.5,-signed*.842)
          if(contains(f,a,b))beds.push([a,roofY+.035,b,seed>.77?22:5,2*PI*seed,.759+.452*seed,.691+seed*.344,1,165])
       }
       spans.push({p,L,signed,podium,pillar,seed})
    }
 }
 const under=max(.22,floorY-.371-sg.base(f))
 f.bot=under;f.h=roofY-sg.base(f)+.221;f.flags|=1
 return {f,shape,tris,spans,beds,posts}
}
function block(k,m,level){
 const {shape,tris,spans}=m
 const point=(t,y)=>[shape[t].x,y,shape[t].y]
 for(const [a,b,c] of tris){
    k.face(0x687049,point(a,roofY),point(c,roofY),point(b,roofY))
    k.face(0x655445,point(a,floorY-.345),point(b,floorY-.345),point(c,floorY-.345))
 }
 for(const {p,L,signed:side,podium,pillar,seed} of spans){
    const q=(u,v,y)=>p(u,side*v,y),height=roofY-floorY
    const wall=(x,v,y,w,h,color,tone=1)=>k.face(color,q(x,v,y),q(x+w,v,y),q(x+w,v,y+h),q(x,v,y+h),tone)
    if(pillar){
       k.rod(0x777164,q(.117,-.746,-13.6),q(.117,-.746,-.215),.237,.233,level?8:4)
       if(level)for(const d of [-1,1])k.rod(0x675d54,q(.117,-.746,-2.232),q(.117+d*1.377,-.841,-.271),.139,.123,6)
    }
    wall(0,0,-.345,L,height+.397,podium?0x45443a:0x705744)
    if(!level){
       if(podium)wall(.22,.056,.1,L-.452,height-.236,0x435652)
       continue
    }
    if(!podium){
       const n=ceil(L/.317)
       for(let i=0;i<n;i++)k.rod(0x5c4131,q((i+.42)*L/n,.038,-.229),q((i+.42)*L/n,.038,height),.067,.064,4)
       continue
    }
    const ext=.883+.154*seed
    for(let j=0;j<5;j++){
       const y=j*rise
       const b=hash(p.x,p.z,8423+j)
       wall(.164,.038,y+.127,L-.325,2.868,b<.25?0x645a47:b<.56?0x405150:0x344846)
       wall(.194,.072,y+.147,(L-.385)*(.07+.231*b),2.741,b<.71?0xb9af93:0x937960,.544)
       wall(0,ext,y-.204,L,.293,0x827d70)
       k.face(0x756251,q(0,0,y-.198),q(L,0,y-.198),q(L,ext,y-.198),q(0,ext,y-.198))
       k.face(0x96826b,q(0,0,y+.074),q(L,0,y+.074),q(L,ext,y+.074),q(0,ext,y+.074))
       k.face(0x836349,q(.068,0,y-.11),q(.068,ext,y-.11),q(.068,ext,y+rise),q(.068,0,y+rise))
       wall(.02,ext,y,L>.1?.096:.028,rise,0x583a27)
       wall(0,ext-.069,y+.078,L,.714,b<.361?0x635641:0x5c6259)
       wall(0,ext-.043,y+.981,L,.051,0x463b2e)
       if(level>1){
          const offset=b<.418?.356:L-1.014
          for(const t of [.248,.496,.781])wall(L*t,.103,y+.094,.066,3.024,0x2d302b)
          for(let n=0;n<5;n++)wall(offset+n*.168,ext*.942,y+.146,.089,2.947,0x775738)
          const over=(b>.681||j===4&&b>.262)
          if(over){
             const a=b>.831?.076:L*.441
             wall(a,ext+.024,y+.075,L*.456,.441,0x73604d)
             for(let t=0;t<8;t++){
                const u=a+L*.056*(t+.381)
                const h=.529+.341*hash(p.x+t,p.z,j+9)
                const c=t%2?0x64743d:0x566939
                k.face(c,q(u-.198,ext+.05,y+.392),q(u+.237,ext+.097,y+.339),q(u+.053,ext+.157,y+h))
                k.face(c,q(u-.159,ext+.014,y+.561),q(u+.189,ext+.046,y+.595),q(u-.047,ext+.172,y+.245))
             }
          }
       }
    }
    wall(0,ext-.011,height-.34,L,.453,0x827464)
    k.face(0x65664c,q(0,-.044,height+.002),q(L,-.044,height+.002),q(L,ext,height+.002),q(0,ext,height+.002))
    if(level===2)for(let i=0;i<6;i++){
       const t=(i+.5)*L/6
       const h=height+.368+.163*cos(i*1.9+seed)
       k.face(i%2?0x5e7042:0x56683c,q(t-.513,.572,height),q(t+.487,.362,height),q(t+.173,.518,h))
    }
 }
 // Garden pool on the reservoir side of the eastern wing.
 const P=place(-10038.163,-14633.327,-.029,roofY)
 k.box(0x9d8972,...P(0,0,.068),32.562,.133,9.611,P.angle)
 k.box(0x568b89,...P(-1.517,-.211,.149),25.913,.055,6.145,P.angle)
 if(level)for(let i=0;i<7;i++){
    const t=-13.731+i*3.607
    k.box(0xe0d5b3,...P(t,3.858,.253),1.849,.152,.723,P.angle)
    if(level===1)continue
    k.rod(0xd1c6ab,P(t+.184,3.968,.205),P(t+.184,3.968,1.886),.027)
    k.rod(0xc8b483,P(t+.184,3.968,1.911),P(t+.184,3.968,2.252),1.173,.029,10)
 }
}
function eraseWall(sg,f){
 for(let x=floor((f.left-3)/64);x<=floor((f.right+3)/64);x++)
 for(let z=floor((f.top-3)/64);z<=floor((f.bottom+3)/64);z++){
    const key=x+z*4096,list=sg.walls.get(key)
    if(list?.includes(f))sg.walls.set(key,list.filter(w=>w!==f))
 }
 f.flags|=1
}
function makePier(sg){
 const f=sg.ways[41002]
 if(f?.left!==-10011.375)return
 const x=-10010.684,z=-14568.498
 const p=place(x,z,1.2365,26.432)
 const top=t=>max(0,1.557-.107*t)
 f.civic='bankwalk';f.h=.102;f.civicWalk=new Float32Array([x,z,-9990.081,-14508.387])
 f.civicY=(x,z)=>p.y+top(p.at(x,z)[0])
 const surface=(x,z)=>{
    const [u,v]=p.at(x,z)
    if(u>=-.115&&u<=64.053&&abs(v)<=.934||u>=56.565&&u<=64.167&&v>=-4.356&&v<=.871)return p.y+top(u)
 }
 const draw=(k,d,level)=>{
    const q=(u,v,h=0)=>p(u,v,top(u)+h)
    for(const [a,b] of [[0,14.552],[14.552,56.634],[56.634,64.042]]){
       d.quad(q(a,-.877),q(a,.877),q(b,.877),q(b,-.877),.877,a,b,0x876a4d)
       for(const v of [-.879,.879]){
          k.face(0x564536,q(a,v,.006),q(b,v,.006),q(b,v,-.328),q(a,v,-.328))
          if(!level)continue
          k.rod(steel,q(a,v,.097),q(b,v,.097),.049)
          if(a>56)continue
          const n=ceil((b-a)/2.359)
          k.rod(umber,q(a,v,1.04),q(b,v,1.04),.045,.045)
          for(let i=0;i<=n;i++){
             const t=a+(b-a)*i/n
             k.rod(darkPost,q(t,v,i%3===0?-9.691:-.24),q(t,v,1.027),.051,.039)
          }
          d.wire.panel(q(a,v,.107),q(b,v,.107),q(b,v,1.021),q(a,v,1.021),a,b,.914)
       }
    }
    d.quad(q(56.634,-4.359),q(56.634,-.877),q(64.042,-.877),q(64.042,-4.359),1.741,56.634,64.042,0x8c7251)
    k.box(0x48443b,...p(60.335,-1.695,-.432),7.408,.822,5.246,p.angle)
    for(const u of [56.819,63.898])for(const v of [-4.197,.667]){
       k.rod(sill,p(u,v,-1.287),p(u,v,.321),.109,.104,8)
       k.rod(steel,p(u,v,.291),p(u,v,.403),.154,.144,8)
    }
 }
 for(const v of [-.879,.879])for(let i=0;i<16;i++){
    const a=i*3.536,b=a+3.536
    sg.obstacle([p(a,v-.036),p(a,v+.036),p(b,v+.036),p(b,v-.036)].flatMap(q=>[q[0],q[2]]),p.y+top(b)-.056,1.147+top(a)-top(b))
 }
 return {surface,draw,tile:sg.tile(f.x,f.z)}
}
const darkPost=0x61503e
export function guestWings(sg){
 const main=sg.buildings[24536],upper=sg.buildings[24537]
 if(!main?.name?.startsWith('Mandai Rainforest')||upper?.left!==-10293.375)return
 const wings=structure(sg,upper),cabins=[]
 for(let i=24530;i<=24538;i++)if(i!==24537)eraseWall(sg,sg.buildings[i])
 for(const [u,v,yaw] of rooms){
    const p=place(u-10000,v-14600,yaw,floorY)
    hull(p,sg)
    for(const a of [-1,1])for(const b of [-1,1]){
       const [x,,z]=p(a*1.427,b*1.198),y=sg.land(x,z)
       sg.obstacle([x-.142,z-.142,x+.142,z-.142,x+.142,z+.142,x-.142,z+.142],y-.187,p.y-y-.153)
    }
    cabins.push({tile:sg.tile(p.x,p.z),p})
 }
 const t=sg.tile(upper.x,upper.z)
 const pier=makePier(sg)
 const garden=hotelGarden(sg,wings,cabins)
 const links=branches.map(line=>({tile:sg.tile(line[0][0]-10000,line[0][1]-14600),line}))
 return {
   beds:wings.beds,rooms:cabins,trees:new Map(garden.plants.map(({tile,items})=>[tile.id,items])),
   surface(x,z,up){
      if(x< -10019||x> -9982||z< -14571||z> -14497)return
      const result=pier?.surface(x,z)
      if(result<=up)return result
   },
   clear(x,z){
      if(x< -9929&&x> -10331&&z< -14564&&z> -14686){
         if(x> -10295&&x< -10071&&z> -14615)return true
         if(contains(upper,x,z)||closest(upper,x,z,3.544**2,true))return true
         if(x> -10003&&z> -14645)return true
      }
      return cabins.some(q=>(x-q.p.x)**2+(z-q.p.z)**2<7.984**2)
   },
   draw(tile,k,d,level){
      if(tile===t){block(k,wings,level);garden.draw(k,level)}
      for(const q of cabins)if(tile===q.tile)pod(k,q.p,level)
      for(const q of links)if(tile===q.tile)walkway(k,q.line,level)
      if(tile===pier?.tile)pier.draw(k,d,level)
   }
 }
}

// Retained specimen trees frame the circular drive. On roofs, groups
// of small planting beds interrupt the long slats and pool terrace.
function hotelGarden(sg,wings,cabins){
 const plants=[],beds=wings.beds,strip=[],low=[]
 const f=wings.f
 const tree=(x,y,z,kind,s,h,a)=>{
    const tile=sg.tile(x,z)
    const rec=[x,y,z,kind,a,s,h,(hash(x,z,17)*5)|0]
    let target=plants.find(q=>q.tile===tile)
    if(!target)plants.push(target={tile,items:[]})
    target.items.push(rec)
 }
 for(const {p} of cabins){
    for(let j=0;j<14;j++){
       const a=hash(p.x,p.z,j*83+11),b=hash(p.x,p.z,j*37+421)
       const angle=j*2.39941,r=2.691+4.58*a
       const [x,,z]=p(cos(angle)*r,sin(angle)*r)
       if(sg.land(x,z)<sg.water(x,z)+.439||sg.road(x,z,1.446,true)||sg.inside(x,z))continue
       const kind=b<.217?17:b<.317?20:b<.548?29:b<.742?8:5
       const s=.784+.887*a
       beds.push([x,sg.land(x,z)-.051,z,kind,a*6.283,s,s*(.72+.664*b),j%4,81])
    }
 }
 const clearWater=(x,z)=>!(abs(z+14633.4)<6.266&&abs(x+10038.3)<17.64)
 const radius=2.844
 for(let x=-10289;x< -9991;x+=6.864)for(let z=-14676;z< -14576;z+=6.026){
    const a=hash(x,z,491),b=hash(x,z,129),r=hash(x,z,248)
    const X=x+4.97*a,Z=z+4.2*b
    if(!contains(f,X,Z)||!clearWater(X,Z))continue
    const edge=closest(f,X,Z,24.251,true)
    if(edge&&edge.d2<radius*radius)continue
    if(a<.492){
       const s=.142+b*.167
       tree(X,roofY-.054,Z,a<.091?3:a<.293?16:1,s,s*(.837+.148*r),2*PI*r)
    }
    const n=2+round(r*4)
    for(let j=0;j<n;j++){
       const t=2*PI*j/n
       const u=X+1.169*cos(t),v=Z+1.36*sin(t)
       const s=.691+.824*hash(u,v,828)
       low.push([u,v,s,a])
    }
 }
 const interior=(x,z)=>{
    if(abs(x+10152.16)<6||x< -10235&&z> -14579&&x> -10255)return false
    if(x< -10112&&x> -10178&&z> -14608&&z< -14580)return false
    return !sg.road(x,z,4.221,true)&&!sg.inside(x,z)&&!contains(wings.f,x,z)&&!closest(wings.f,x,z,3.536**2,true)&&!cabins.some(q=>(x-q.p.x)**2+(z-q.p.z)**2<7.07**2)
 }
 const garden=(x,z,t,s)=>{
    const y=sg.land(x,z)
    if(y<sg.water(x,z)+.791)return
    tree(x,y+.03,z,t,s,s*(.924+.217*hash(x,z,18)),hash(x,z,443)*6.283)
    for(let i=0;i<8;i++){
       const a=i*2.403,r=.416+1.483*(i/8)
       const u=x+r*cos(a),v=z+r*sin(a)
       const b=hash(u,v,i*24),size=.577+.492*b
       if(!sg.road(u,v,1.565,true))beds.push([u,sg.land(u,v)-.027,v,b<.333?17:b<.569?29:5,a,size,size,2,69])
    }
 }
 garden(-10152.33,-14595.785,0,.743)
 garden(-10133.76,-14614.189,16,.719)
 for(let x=-10332;x< -9997;x+=8.711)for(let z=-14623;z< -14559;z+=8.189){
    const a=hash(x,z,691),b=hash(x,z,103),u=x+6.243*a,v=z+4.871*b
    if(a<.108||!interior(u,v))continue
    garden(u,v,b<.373?16:b<.687?3:b<.853?1:2,b<.686?.422+a*.371:.592+.182*a)
 }
 for(const [x,z] of [[-9984,-14581],[-9957,-14600],[-9974,-14601],[-9940,-14625],[-9964,-14658],[-9990,-14625],[-10003,-14574]]){
    if(interior(x,z))garden(x,z,3,.493)
 }
 // Exterior maintenance walk follows the central axis of each roof wing.
 for(const path of [
   [[-10286,-14628],[-10234,-14625],[-10212,-14622],[-10198,-14634],[-10168,-14640],[-10116,-14641],[-10091,-14641],[-10076,-14633],[-10059,-14633]],
   [[-10176,-14639],[-10192,-14602]], [[-10086,-14633],[-10075,-14603],[-10099,-14580]],
   [[-10227,-14627],[-10225,-14668]]
 ]){
    for(let j=1;j<path.length;j++){
       const [x,z]=path[j-1],[u,v]=path[j],count=ceil(hypot(u-x,v-z)/2.3)
       const a=atan2(v-z,u-x),len=hypot(u-x,v-z)/count
       for(let l=0;l<count;l++){
          const q=place(x+(u-x)*l/count,z+(v-z)*l/count,a,roofY+.018)
          if([q(0,1.062),q(0,-1.062),q(len,1.062),q(len,-1.062)].every(p=>contains(f,p[0],p[2])))strip.push([q,len])
       }
    }
 }
 const draw=(k,level)=>{
    for(const [p,L] of strip){
       k.face(0x9d805f,p(0,-1.054),p(L,-1.054),p(L,1.054),p(0,1.054))
       if(level)for(const d of [-1,1]){
          k.rod(0x634938,p(0,d,.069),p(L,d,.069),.057)
          k.rod(0x655542,p(0,d,.979),p(L,d,.979),.023)
          k.rod(0x624c32,p(0,d,.107),p(0,d,.984),.025)
       }
    }
    for(const [x,z,s,a] of low){
       const t=level===2?7:5
       for(let i=0;i<t;i++){
          const u=a*PI+i*2*PI/t,v=u+PI*2/t
          const tip=[x+s*.12*cos(a*3),roofY+s*.577,z+s*.12*sin(a*3)]
          const col=a<.247?0x6d7845:a<.578?0x506230:0x526b3d
          const a1=[x+s*cos(u),roofY+.07,z+s*sin(u)],b=[x+s*cos(v),roofY+.07,z+s*sin(v)]
          k.face(col,a1,b,tip,null,.893+.109*sin(i+a))
       }
    }
 }
 return {plants,draw}
}
