import {Terrace,tape} from '../barrage/barrage-finish.js'
import {tau,hash,occupied} from '../../streets/kit.js'
import {box,blade} from '../botanic/botanic-kit.js'
import {postSigns,reserveSigns} from './punggol-signs.js'
import {suspended} from './punggol-span.js'
import {P,H,lower,linkBanks,edge,railings,luminaires,lampBase,terrace,startSteps,topSteps,tread,steps,riser,stairU,landingZone} from './punggol-plan.js'
const {abs,sin,cos,hypot,min,max,ceil}=Math
const plank=[0x7e5943,0x8b6653,0x926748,0x936c53,0x855e47]
const post=0x464740,hand=0x865539
function stairwell(k,lod){
 for(let i=0;i<steps;i++){
    const a=startSteps+i*tread,b=a+tread,y=riser(i+1)
    const u=stairU((a+b)/2)
    box(k,P,0xaca693,u,y-.416,(a+b)/2,2.514,.832,tread+.007,.0361)
    if(lod){
       box(k,P,0x766f60,u,y-.024,a+.034,2.484,.053,.067,.0361)
       box(k,P,0x494b44,u,y+.001,a+.093,2.413,.004,.026,.0361)
    }
 }
 for(const [a,b,y] of [[35.364,startSteps,riser(0)],[topSteps,48.673,H]]){
   box(k,P,0xb1ac9f,stairU((a+b)/2),y-.361,(a+b)/2,2.514,.722,b-a,.0361)
 }
 for(const s of [-1,1]){
   let prev
   for(const v of [35.688,startSteps,startSteps+5*tread,startSteps+10*tread,startSteps+15*tread,topSteps,46.534]){
      const f=(v-startSteps)/tread,y=riser(f)
      const u=stairU(v)+1.21*s,p=h=>P(u,y+h,v)
      k.rod(post,p(-.06),p(1.011),.039,.039,6)
      k.rod(post,p(.046),p(.139),.067,.067,7)
      if(prev){
         for(const h of [1.038,.628,.187])k.rod(h>1?hand:post,p(h),prev(h),h>1?.052:.029,h>1?.052:.029,7)
      }
      prev=p
   }
 }
}
function walk(k,lod){
 for(const [x,X,z,Z] of terrace){
   const count=lod===2?ceil((Z-z)/.172):1
   box(k,P,0x493d33,(x+X)*.5,H-.153,(z+Z)*.5,X-x,.145,Z-z)
   for(let i=0;i<count;i++){
      const c=lod===2?plank[Math.floor(hash(x,z,i+187)*plank.length)]:plank[0]
      box(k,P,c,(x+X)*.5,H-.046,z+(Z-z)*(i+.5)/count,X-x,.092,(Z-z)/count-.006)
   }
   if(lod){
     const n=ceil((X-x)/2.196)
     for(let i=0;i<=n;i++){
       const u=x+.153+(X-x-.306)*i/n
       box(k,P,0x554739,u,H-.327,(z+Z)/2,.141,.228,Z-z)
       if(i%2===0)k.rod(0x584432,P(u,-.284,Z-.246),P(u,H-.247,Z-.246),.188,.166,8)
     }
   }
 }
 for(const [[u,v],[U,V]] of railings){
   const n=ceil(hypot(U-u,V-v)/2.4)
   blade(k,hand,P(u,H+1.122,v),P(U,H+1.122,V),.151,.113)
   if(lod)for(const h of [.135,.24,.345,.45,.555,.66,.765,.87,.975]){
      k.rod(post,P(u,H+h,v),P(U,H+h,V),.009,.009,4)
   }
   for(let i=1;i<=n;i++){
      const x=u+(U-u)*i/n,z=v+(V-v)*i/n
      box(k,P,post,x,H+.492,z,.106,1.195,.111)
      if(lod)box(k,P,0x6f5342,x,H+.107,z,.139,.204,.147)
   }
 }
}
function banks(k,lod,sg){
 for(const [u,v] of luminaires){
    const y=lampBase(sg,u,v)
    const a=P(u,y+4.052,v)
    k.rod(post,P(u,y-.289,v),a,.074,.043,7)
    k.rod(post,P(u,y-.019,v),P(u,y+.227,v),.116,.096,8)
    k.rod(tape,P(u,y+3.798,v),a,.122,.209,10)
    k.rod(post,a,P(u,y+4.196,v),.324,.066,10)
    if(lod)for(let i=0;i<4;i++){
       const c=cos(i*tau/4)*.186,s=sin(i*tau/4)*.186
       k.rod(post,P(u+c*.622,y+3.765,v+s*.622),P(u+c,y+4.096,v+s),.011,.014,4)
    }
 }
 for(const n of [true,false]){
   let prev
   const sample=(u,height)=>{
      const v=edge(u,n)+(n?-1:1)*min(4.875,height*(n?1.686:6.084))
      return P(u,height+.021,v)
   }
   for(let i=-65;i<=65;i+=1){
      const u=i*.704
      const a=sample(u,.14),b=sample(u,-.675),c=sample(u,n?.45:.427)
      if(prev){
         k.face(0x736e5f,prev.a,a,b,prev.b,.831)
         k.face(0x737558,prev.c,c,a,prev.a)
      }
      prev={a,b,c}
      if(lod!==2)continue
      for(let j=0;j<4;j++){
        const x=u+.583*hash(i,n,j*65),y=hash(i,n,j*74)*.596
        const v=edge(x,n)+(n?-1:1)*(.147+y*(n?1.361:4.41))
        const [X,,Z]=P(x,0,v),Y=sg.land(X,Z)
        if(Y<-.282||Y>.546)continue
        const r=.129+.145*hash(i,j,361)
        const color=hash(i,j,456)<.5?0x807963:0x696858
        k.rod(color,P(x-.05,Y-r,v),P(x,Y+r*.492,v),r*.928,r,6)
        k.rod(color,P(x,Y+r*.492,v),P(x+.013,Y+r*.789,v+.036),r,r*.636,6)
      }
   }
 }
}
function riparian(sg){
 const trees=new Map(),beds=[],prev=[]
 function plant(u,v,kind,s,h,i){
    const [x,,z]=P(u,0,v),y=sg.land(x,z),rgb=i%5
    if(y<.16||sg.inside(x,z)||occupied(sg,x,z,kind<5?1.229:.308)||landingZone(u,v,.56))return
    if(kind<5){
       if(prev.some(a=>(x-a[0])**2+(z-a[2])**2<(kind===3?3.256:5.221)**2))return
       const id=sg.tile(x,z).id
       if(!trees.has(id))trees.set(id,[])
       const p=[x,y-.161,z,kind,tau*hash(u,v,93),s,h,rgb]
       trees.get(id).push(p);prev.push(p)
    }else beds.push([x,y-.059,z,kind,tau*hash(z,x,916),s,h,rgb,72])
 }
 for(const n of [true,false]){
   for(let i=0;i<241;i++){
      const u=(i-121)*.474+hash(i,n)*.312,skew=hash(i,n,985)
      if(abs(u)<1.926||skew<.13)continue
      const v=edge(u,n)+(n?-1:1)*(1.148+hash(i,n,181)*(n?3.612:5.714))
      const r=.83+hash(i,n,9651)*.459
      const kind=skew<.38?23:skew<.68?7:skew<.78?25:skew<.936?24:5
      plant(u,v,kind,r,r*(n?1.261:1.027),i)
   }
   for(let i=0;i<=15;i++){
     const u=(i-7)*5.906+hash(i,32,n)*3.412
     if(abs(u)<5.71||i%3===1)continue
     const v=n?edge(u,true)-5.567:lower(u)-3.751-hash(i,517)*2.514
     const palm=abs(u)<31||hash(i,n,37)>.423
     const a=.729+.303*hash(i,n,827)
     plant(u,v,palm?3:0,a,palm?a+.121:a,i)
   }
   for(let i=0;i<19;i++){
      const u=(i-9)*6.552+hash(i,n,783)*3.573
      const v=n?-9.821-hash(i,n,905)*8.32:38.16+hash(i,n,821)*11.638
      if(abs(u)<5.847||!n&&abs(u-6.61)<3.269)continue
      const r=.577+hash(i,n,116)*.293
      plant(u,v,[0,0,1,3,3,1][i%6],r,r+.1,i+14)
   }
 }
 // Dense bands of sun-tolerant ground cover along the retaining wall.
 for(let i=0;i<158;i++){
    const u=(i%79-39)*.702
    const v=55.879+abs(u)*.274+hash(u,i,701)*2.19
    plant(u,v,i%6===2?29:i%4===1?7:5,.86,1.136,i)
 }
 for(let i=0;i<14;i++){
    const u=(i-7)*4.579+hash(0,i,817)*1.756,v=61.928+sin(i*1.286)*3.479
    const r=.644+hash(311,i,63)*.446
    plant(u,v,i%4===3?1:3,r,r+.125,i)
 }
 return {trees,beds}
}
export function installPunggol(sg){
 if(sg.punggol||sg.ways[37871]?.name!=='Adventure Bridge')return
 linkBanks(sg)
 reserveSigns(sg)
 sg.punggol={id:sg.tile(P.x,P.z).id,...riparian(sg),clear(x,z){
    const [u,v]=P.at(x,z)
    return abs(u)<42&&v> -16&&v<54
 }}
}
export function punggolTile(root,sg,tile,level){
 if(sg.punggol?.id!==tile.id)return
 const k=new Terrace(sg)
 suspended(k,level)
 postSigns(sg,root,k,level)
 walk(k,level)
 stairwell(k,level)
 if(level)banks(k,level,sg)
 k.put(root,'Punggol Waterway Park • Adventure Bridge',level>0)
}
