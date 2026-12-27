// The compact heritage stream stores a shared index, followed by flat
// normals for each face. Rejoin only the paired, two-sided blade sheets.
// The petioles, ceramic lip and motorised fittings retain their own normals.
export function canopyShading(vertex,normal,color,n){
  const blend=new Float32Array(n*7)
  function paired(j){
    return vertex[j]===vertex[j+5]&&vertex[j+1]===vertex[j+4]&&vertex[j+2]===vertex[j+3]
  }
  for(let j=0;j<vertex.length-5;j+=3){
    if(!paired(j))continue
    for(let u=j;u<j+3;u++){
      const v=vertex[u]*7,i=u*3
      blend[v]+=normal[i];blend[v+1]+=normal[i+1];blend[v+2]+=normal[i+2]
      blend[v+3]+=color[i];blend[v+4]+=color[i+1];blend[v+5]+=color[i+2]
      blend[v+6]++
    }
    j+=3
  }
  for(let j=0;j<vertex.length-5;j+=3){
    if(!paired(j))continue
    for(let u=j;u<j+6;u++){
      const v=vertex[u]*7,i=u*3
      const x=blend[v],y=blend[v+1],z=blend[v+2],m=Math.sqrt(x*x+y*y+z*z)
      if(m<=97)continue
      const k=(u<j+3?127:-127)/m
      normal[i]=Math.round(k*x);normal[i+1]=Math.round(k*y);normal[i+2]=Math.round(k*z)
      // Veins are separate strips of folded surface. Do not blur the
      // pale central rib into the more deeply shaded tissue beside it.
      const t=color[i]>color[i+1]*.598?.13:.762
      const a=t/blend[v+6]*(u<j+3?1:1.119)
      for(let c=0;c<3;c++)color[i+c]=Math.round(color[i+c]*(1-t)+blend[v+3+c]*a)
    }
    j+=3
  }
}
