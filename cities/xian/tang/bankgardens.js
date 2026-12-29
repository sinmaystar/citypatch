import {axis,interval} from './dayan.js'

// Three 14.25 m square walks flank the first terraces. Keep planting low
// between the steps, the view over the water and the shop galleries.
export function bankGardens(t){
  const height=(x,z)=>t.data.grade(x,z)+.15
  for(const side of [-1,1]){
    const x=axis+side*41.5
    t.plot({x,z:4178.25,angle:0},16.35,91.25)
    for(let i=0;i<3;i++){
      const z=4150+i*interval
      function edge(u,v,w,d){
        const p=t.add('paving',x+u,z+v,{w,d,y:0,height})
        t.plot(p,w,d,height)
      }
      const seed=side+6.531*i
      // The inner side shares 1.3 m of its width with the promenade.
      edge(side*7.125,0,2.1,12.15)
      edge(-side*6.475,0,.8,12.15)
      for(const s of [-1,1]){
        edge(side*.65,s*7.125,15.05,2.1)
        const a=x+s*3.59,b=z+s*2.968
        t.trees.push({x:a,z:b,kind:s===side?'scholar':'ginkgo',h:6.166+1.48*Math.sin(seed+s)})
        for(let j=-3;j<=3;j++){
          const h=.752+.209*Math.sin(seed+4.31*j)
          t.trees.push({x:x+s*4.716,z:z+1.431*j,kind:'shrub',h})
          t.trees.push({x:x+j*1.306,z:z+s*4.831,kind:'shrub',h})
        }
      }
      const outer=x+side*7.125
      t.walk([outer,z-7],[outer,z+7],height,5.78)
      t.walk([x-side*7,z+7.125],[outer,z+7.125],height,5.24)
    }
  }
}
