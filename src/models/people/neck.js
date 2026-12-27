// Continue the original open contour to the shirt, instead of closing
// it inside another cylinder. The jaw rotates with the head. The back of
// the neck follows the first cervical vertebrae, then the collarbone.
import {MathUtils} from 'three'
const {lerp,smoothstep}=MathUtils
const {sin,cos,atan2,abs,exp}=Math
function shape(angle,y,fitted){
 const t=(-y-.053)/.145,s=sin(angle),c=cos(angle)
 const band=exp(-((abs(s)-(.917-.611*t))**2)/.031)*Math.max(-c,0)
 const ridge=band*.0048*sin(t*3.142)
 const reach=(fitted?.0412:.0471)+.036*Math.max(t,0)**5.73-.0029*sin(3.142*t)
 const center=.025-.015*(1-t)**2
 const width=(.0495+.007*t*t)+ridge-.0057*sin(3.142*t)
 return [(reach+ridge)*s,y,center+width*c,.691+.096*sin(t*3.142)+.038*band-.087*c*c]
}
const angleOf=(x,z)=>atan2(x,z-.022)
export function neckPosition(x,y,z,fitted){
 const back=smoothstep(z,-.031,.057)
 const anchor=smoothstep(-y,.117-.077*back,.138)*smoothstep(z,-.061,-.019)
 const attached=smoothstep(-y,.108-.065*back,.127)*smoothstep(z,-.075,-.023)
 const [a,,v,tone]=shape(angleOf(x,z),y,fitted)
 return [lerp(x,a,anchor),lerp(z,v,anchor),attached,tone]
}
export function joinNeck({idx,pos,dye},start,fitted){
 // Walk the wound boundary once. Only inspect the bottom band.
 const edges=new Map()
 for(let i=start;i<idx.length;i+=3){
    for(let j=0;j<3;j++){
       const a=idx[i+j],b=idx[i+(j+1)%3]
       if(pos[3*a+1]>-.123||pos[3*b+1]>-.123)continue
       const key=Math.min(a,b)*65536+Math.max(a,b)
       if(edges.has(key))edges.delete(key)
       else edges.set(key,[a,b])
    }
 }
 const rim=new Map(edges.values())
 const loop=[],angles=[]
 let vertex=rim.keys().next().value
 while(vertex!==undefined&&loop.length<rim.size){
    const k=3*vertex
    loop.push(vertex)
    angles.push(atan2(pos[k],pos[k+2]-.027))
    vertex=rim.get(vertex)
 }
 if(vertex!==loop[0]||loop.length!==rim.size)throw new Error('Broken neck contour')
 const count=angles.length
 const starts=angles.map((u,i)=>{
    const prev=angles[(i+count-1)%count],next=angles[(i+1)%count]
    return u+.268*(sin(prev-u)+sin(next-u))
 })
 let previous=loop
 for(const y of [-.141,-.149,-.157,-.164,-.173,-.182,-.191,-.201]){
    const next=starts.map(a=>{
       const i=pos.length/3,[x,h,z,c]=shape(a,y,fitted)
       dye(1,[x,h,z],c,0,0,1)
       return i
    })
    for(let i=0;i<count;i++){
       const j=(i+1)%count
       idx.push(previous[j],previous[i],next[i],next[i],next[j],previous[j])
    }
    previous=next
 }
}
