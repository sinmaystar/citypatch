// North-bank reach of 330 kV way 205386662, tower nodes 2153570916–923.
const towers=[
  [-5579.125,-15699.375],[-5235.5,-15955.5],[-5064.875,-15993.625],[-4635.25,-16131.875],
  [-4151.125,-16284.25],[-3842.875,-16372],[-3427.125,-16399.75],[-3422.5,-16659.875]
]
const {atan2,ceil,hypot}=Math
export const base=4.1

export function line(park){
  const poles=towers.map(([x,z],i)=>{
    const [a,b]=towers[i-1]??towers[i],[u,v]=towers[i+1]??towers[i]
    const angle=atan2(a-u,v-b)
    const mast=park.add('pylon',x,z,{angle,y:park.data.land(x,z)})
    for(const k of [-base,base])for(const l of [-base,base]){
      park.block(mast,k,l,1.76,1.76,.948,-2)
      park.block(mast,k,l,.64,.64,3.54,.88)
    }
    park.plot(mast,19,17,null)
    return mast
  })
  for(let j=1;j<poles.length;j++){
    const a=poles[j-1],b=poles[j],d=hypot(b.x-a.x,b.z-a.z)
    const n=ceil(d/94)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      park.add('cables',a.x+t*(b.x-a.x),a.z+t*(b.z-a.z),{a,b,i,n,sag:d*d*.000043})
    }
  }
}
