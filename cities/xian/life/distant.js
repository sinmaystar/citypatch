import {BufferGeometry,Float32BufferAttribute,Uint8BufferAttribute} from 'three'

// Keep the same joints and bind points as the portrait. Across the avenue
// the side of a bag is visible, but its handles are narrower than a pixel.
export function distantFigure(season=0){
  const points=[],colours=[],swatches=[],joints=[],faces=[]
  function rings(bone,dye,n,profile){
    for(const [j,[y,w,d,z=0,k=1]] of profile.entries()){
      for(let i=0;i<n;i++){
        const a=2*Math.PI*i/n
        const index=swatches.length,next=i+1<n?index+1:index+1-n
        points.push(w*Math.sin(a),y,z+d*Math.cos(a))
        joints.push(bone,bone)
        colours.push(k,k,k)
        swatches.push(dye)
        if(j){
          if(profile[j-1][1])faces.push(index-n,next,next-n)
          if(w)faces.push(index-n,index,next)
        }
      }
    }
  }
  rings(1,1,6,[[.071,.076,.082],[.002,.082,.097,0,.89],[-.113,.038,.056,-.032,.68]])
  rings(1,2,6,[[.136,0,0],[.084,.084,.107,.008],[.034,.09,.107,.016],[-.071,.066,.042,.058]])
  rings(1,14,4,[[.028,.052,.046,.084],[-.196,.024,.032,.123]])
  if(season===2)rings(1,20,6,[[.172,0,0],[.111,.098,.118],[.014,.109,.132]])
  else if(!season)rings(1,15,6,[[.153,0,0],[.058,.113,.124],[.013,.192,.197]])
  rings(0,1,4,[[.647,.048,.053],[.486,.069,.069,0,.67]])
  if(season)rings(0,18,6,[[.579,.106,.108],[.473,.238,.148],[.227,.217,.149],[-.1,.241,.16,0,.799]])
  else rings(0,3,6,[[.54,.062,.066],[.47,.207,.128],[.288,.193,.14],[.004,.189,.133,0,.74]])
  rings(0,4,6,[[.018,.199,.139,0,.85],[-.11,.142,.086,0,.68]])
  if(!season)rings(0,9,6,[[.123,.202,.161],[-.579,.273,.229,0,.82]])
  rings(0,6,4,[[.462,0,0,.17],[.405,.145,.111,.17],[.081,.132,.108,.17,.71],[.063,0,0,.17]])
  rings(12,7,4,[[0,0,0],[-.132,.086,.165],[-.363,.082,.164,0,.69],[-.375,0,0]])
  for(let i=0;i<2;i++){
    rings(2+i,4,5,[[.041,.109,.116],[-.449,.073,.081,0,.84]])
    rings(4+i,4,5,[[.039,.073,.083],[-.427,.057,.062,0,.73]])
    rings(6+i,5,4,[[.021,.051,.069],[-.044,.079,.17,-.063],[-.089,.078,.17,-.063,.66]])
    rings(8+i,3,4,[[.052,0,0],[.008,.075,.083],[-.183,.066,.068,0,.79]])
    rings(8+i,season?3:1,4,[[-.147,.059,.07],[-.327,.052,.058,0,.87]])
    if(season){
      rings(10+i,3,4,[[.051,.067,.067],[-.246,.046,.051]])
      rings(10+i,1,4,[[-.219,.029,.04],[-.345,.039,.05,0,.799]])
    }else rings(10+i,1,4,[[.04,.053,.055],[-.197,.034,.041],[-.345,.039,.05,0,.8]])
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(colours,3))
  g.setAttribute('jointID',new Uint8BufferAttribute(joints,2))
  g.setAttribute('link',new Float32BufferAttribute(swatches.length*4,4))
  g.setAttribute('swatch',new Uint8BufferAttribute(swatches,1))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}
