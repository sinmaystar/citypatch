const {floor,round}=Math

// Cell centres use a different tangent plane from the street survey.
// A value of zero is missing data. Never average it into a nearby cell.
export function blockHeights({west,north,dx,dz,width,height},cells){
  if(cells.length!==width*height||dx<=0||dz<=0)throw Error('Invalid Xi’an height raster')
  return (x,z)=>{
    const u=(x-west)/dx-.5,v=(z-north)/dz-.5
    if(u<-.5||v<-.5||u>=width-.5||v>=height-.5)return 0
    const left=floor(u),top=floor(v)
    let sum=0,weight=0
    for(let j=top;j<=top+1;j++){
      if(j<0||j>=height)continue
      for(let i=left;i<=left+1;i++){
        if(i<0||i>=width)continue
        const h=cells[j*width+i]
        if(!h)continue
        const w=(1-Math.abs(i-u))*(1-Math.abs(j-v))
        sum+=w*h
        weight+=w
      }
    }
    return weight>=.25?sum/weight:0
  }
}

export function attachHeights(data,{blockHeight,osmHeights,osmUses},cells){
  data.blockHeight=blockHeights(blockHeight,cells)
  data.osmUses=osmUses
  for(const [index,,metres,floors] of osmHeights){
    const f=data.buildings[index]
    if(!f||f.flags&6||f.bot||f.type===5)throw Error('Incompatible Xi’an height tag')
    const h=metres||floors*(f.type===3?3.6:3.08)+.55
    f.h=round(h*10)/10
    f.flags|=4
  }
}
