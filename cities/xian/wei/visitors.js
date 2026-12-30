import {seat} from '../chanba/parks.js'

const {PI,atan2,hypot}=Math

function stroll(park,from,to,height,spacing,options={}){
  park.paths.push({from,to,height,spacing,kind:'park',open:5.5,close:22,...options})
}

export function visitors(park,kind,line,height,merge=0){
  for(let j=1;j<line.length;j++){
    const [x,z]=line[j-1],[u,v]=line[j]
    const d=hypot(x-u,z-v)
    if(d<6)continue
    const offset=(a,b,r)=>[a+(z-v)*r/d,b+(u-x)*r/d]
    if(kind==='cycle'){
      // A warm stone shoulder on the river side leaves both painted
      // bike lanes clear. Groups run together on the separate pond loop.
      const pad=j===1?merge/d:0,shorten=j===line.length-1?merge/d:0
      const start=r=>offset(x+pad*(u-x),z+pad*(v-z),r)
      const end=r=>offset(u-shorten*(u-x),v-shorten*(v-z),r)
      const pair=d>64||j%2===1
      const r=pair?3.67:2.84
      stroll(park,start(r),end(r),height,24+j%6*3)
      if(pair)stroll(park,end(2.78),start(2.78),height,37+j%5)
    }else if(kind==='run'){
      stroll(park,[x,z],[u,v],height,10+j%6,{social:true})
    }else{
      const r=j%2?.57:-.56
      stroll(park,offset(x,z,r),offset(u,v,r),height,23+j%7)
    }
  }
}

export function landing(park,path){
  const {data}=park
  for(let j=1;j<path.length;j++){
    const [x,z]=path[j-1],[u,v]=path[j]
    const angle=atan2(v-z,u-x),d=hypot(u-x,v-z)
    const start=data.grade(x,z)+.18,rise=data.grade(u,v)+.18-start
    const height=(p,q)=>start+rise*((p-x)*(u-x)+(q-z)*(v-z))/(d*d)
    const at=(t,r)=>[x+(u-x)*t+(z-v)*r/d,z+(v-z)*t+(u-x)*r/d]
    const [a,b]=at(j===1?.44:.32,1.84)
    seat(park,a,b,angle+PI,2.72,height(a,b))
    if(j===1){
      const [x,z]=at(.19,-2.12)
      const ring=park.add('buoy',x,z,{angle,y:height(x,z)})
      park.block(ring,0,0,.94,.35,1.33)
    }
    const from=at(j===1?.3:.04,-1.68),to=at(j===1?.97:.7,-1.68)
    stroll(park,from,to,height,4.7,{waiting:angle,subject:{x:u+100,z:v-54}})
  }
}
