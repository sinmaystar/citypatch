import {P} from './finish.js'

const {sin,cos,atan2,PI}=Math

// Cloth and stitching share fabric coordinates so both follow the wind.
export function banner(g){
  const at=([u,v],lift=0)=>[.043+u*2.39,22.84-(1-v)*1.59-.62*u,.52*u+lift]
  for(let i=0;i<18;i++){
    const a=i/18,b=(i+1)/18
    g.quad(P.flag,at([a,0]),at([b,0]),at([b,1]),at([a,1]),[a,0,b,1])
  }
  const thread={...P.yellow,layer:10}
  for(const [x,y] of [[5,5],[10,2],[12,4],[12,7],[10,9]]){
    const a=x===5?PI/2:atan2(y-5,5-x)
    const centre=[x/30,1-y/20]
    const point=i=>{
      const angle=a+i*PI/5
      const r=(x===5?3:1)*(i%2?.382:1)
      return [(x+r*cos(angle))/30,1-(y-r*sin(angle))/20]
    }
    for(let i=0;i<10;i++)for(const side of [-1,1]){
      const p=point(i),q=point(i+1)
      const z=.023*side
      g.quad(thread,at(centre,z),at(p,z),at(q,z),at(centre,z),[...centre,...p,...q,...centre])
    }
  }
}
