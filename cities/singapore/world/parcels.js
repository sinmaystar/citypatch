import {contains,closest} from '../map/data.js'
import {estate,survey,USE,FINISH} from '../places/buildings/survey.js'
const {max,abs}=Math
function parentMatch(f,parent){
 if(f.left<parent.left-1.5||f.right>parent.right+1.5||f.top<parent.top-1.5||f.bottom>parent.bottom+1.5)return false
 const a=f.pts
 let count=0
 for(let i=0;i<a.length;i+=2){
   if(contains(parent,a[i],a[i+1])||closest(parent,a[i],a[i+1],1.94,true,{}))count++
 }
 return count*2>=a.length*.87
}
function area(f){
 const a=f.pts
 let cross=0
 for(let i=0,j=a.length-2;i<a.length;j=i,i+=2)cross+=a[i]*a[j+1]-a[j]*a[i+1]
 return abs(cross)*.5
}
// Parts of a single tower frequently carry no usage tags. Material hints
// are insufficient: a repeated ring with an HDB parent takes precedence.
export function apartments(sg){
 const grouped=new Map(),skip=new Set()
 let inferred=0,inherited=0
 for(const f of sg.buildings){
  if(f.h<12.1||f.h>194||f.type===5||f.type===6)continue
  if(f.flags&2||f.type===3||f.bot>1){
   const [use,skin]=survey(f)
   if(use===USE.PARKING||use===USE.GARAGE||use===USE.COVER||use===USE.HOTEL||skin===FINISH.GLASS)continue
   const cells=sg.walls.get(Math.floor(f.x/64)+4096*Math.floor(f.z/64))||[]
   let parent=null,areaP=1e9
   for(const p of cells){
    if(p===f||p.flags&2||p.bot>1||p.type!==2||p.h<11||!parentMatch(f,p))continue
    const size=area(p)
    if(size<areaP){areaP=size;parent=p}
   }
   if(parent){
     // Classify the original survey name, which may be English or Chinese.
     if(!estate(parent)&&f.name&&!/residence|apartment|residential|blok|^block |^blk |view|公寓|组屋/i.test(f.name))continue
     if(f.h-f.bot>7){
      f.hdbParent=parent;inherited++
     }
     let group=grouped.get(parent)
     if(!group)grouped.set(parent,group=[])
     group.push(f)
   }else if((f.type===3||f.type===2)&&!f.bot&&estate(f)?.floors>=6){
     f.hdbParent=true;inferred++
   }
  }
 }
 for(const [p,features] of grouped){
  const a=area(p)
  for(const f of features){
   // A coincident mass produces alternating facades at a distance. Hide
   // the unmeasured envelope, leaving podiums and smaller parts intact.
   if(f.h>=p.h-.06&&area(f)>a*.83&&f.flags&4&&f.bot<=max(15,p.h*.28)){
     skip.add(p);sg.customBuildings.add(p)
     if(f.bot<1.2)p.h=f.h
     else p.h=f.bot
     break
   }
  }
 }
 sg.apartmentParts={inferred,inherited,envelopes:skip.size}
 return skip
}

