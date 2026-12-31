// OpenStreetMap way 1416051119 defines the axis. The centre of the
// expanded square on it (way 1416052846) is an estimate for the censer.
export const courtX=1512.68
export const squareZ=4694.996
export const strip=1.8
export const plinth=1.12

export function incenseStand(data,top){
  const x=courtX,z=squareZ,y=top(x,z)
  const site={x,y,z,angle:0,w:plinth,d:plinth,h:3.4}
  const rect=[x-plinth,z-plinth,x+plinth,z-plinth,x+plinth,z+plinth,x-plinth,z+plinth]
  data.obstacle(rect,y,.4)
  function section(r,b,h){
    const ring=[]
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      ring.push(x+r*Math.cos(a),z+r*Math.sin(a))
    }
    data.obstacle(ring,y,h,b)
  }
  section(.764,.4,1.53)
  section(.572,1.53,2.06)
  section(.936,2.06,2.32)
  section(.518,2.32,2.888)
  section(.153,2.888,site.h)
  return site
}

export function visitors(top,subject){
  const paths=[]
  const route=(from,to,spacing,look=subject)=>{
    paths.push({from,to,spacing,kind:'qujiang',open:8.5,close:17.5,height:top,subject:look,social:true})
  }
  for(const side of [-1,1]){
    const x=courtX+side*2.564
    route([x,4750.97],[x+side*.367,4700.36],6.31)
    route([x,4702.163],[x+side*.372,4655.312],5.64,{x:courtX,z:4641.31})
    route([courtX+side*6.473,4700.91],[courtX+side*5.96,4689.13],4.35)
    route([courtX+side*10.1,4721.491],[x,4721.744],4.84,{x:courtX+side*13.13,z:4721.68})
  }
  route([1505.883,4700.347],[1519.298,4699.542],3.58)
  return paths
}
