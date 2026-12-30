import {BufferGeometry,Float32BufferAttribute,Uint8BufferAttribute,Vector3} from 'three'
import {screenFrame} from './grasp.js'

// One indexed silhouette for the whole avenue. Keep the cuffs and knees
// joined to the next segment as the rig bends, even at a few pixels wide.
export function distantFigure(season=0){
  const points=[],colours=[],swatches=[],joints=[],links=[],faces=[]
  function rings(bone,dye,n,profile,top=false,bottom=false){
    const start=swatches.length
    const calf=bone===4||bone===5
    const reach=calf?-.418:bone<4?.418:.292
    const nextBone=calf?bone-2:bone+2
    function cap(k,up){
      for(let i=1;i<n-1;i++)faces.push(k,k+i+(up?0:1),k+i+(up?1:0))
    }
    if(top)cap(start,true)
    for(const [j,[y,w,d,z=0,k=1,x=0,weight=0]] of profile.entries()){
      for(let i=0;i<n;i++){
        const a=Math.PI*(2*i+1)/n
        const s=Math.sin(a)/(n===4?Math.SQRT1_2:1),c=Math.cos(a)/Math.cos(Math.PI/n)
        const h=y-(dye===2&&j===2?.022*(1+c)**2+.008:0)
        const index=swatches.length,next=i+1<n?index+1:index+1-n
        points.push(x+w*s,h,z+d*c)
        joints.push(bone,weight?nextBone:bone)
        links.push(0,weight?reach:0,0,weight)
        colours.push(k,k,k)
        swatches.push(dye)
        if(j)faces.push(index-n,next,next-n,index-n,index,next)
      }
    }
    if(bottom)cap(swatches.length-n,false)
  }
  rings(1,1,6,[[.069,.076,.079],[.001,.078,.096,-.004,.952],[-.115,.046,.057,-.029,.701]])
  rings(1,2,6,[[.117,.047,.059,.013],[.085,.082,.101,.01],[.045,.079,.102,.005,.689]],true)
  rings(1,14,4,[[.051,.044,.031,.077],[-.16,.026,.034,.099]])
  if(season===2)rings(1,20,6,[[.151,.059,.074],[.096,.093,.109],[.016,.097,.118]],true)
  else if(!season)rings(1,15,6,[[.134,.066,.082],[.067,.097,.11],[.028,.169,.191]],true)
  rings(0,1,4,[[.666,.045,.046,-.009,.397],[.49,.056,.052,0,.772]])
  if(season)rings(0,18,6,[[.573,.106,.108],[.476,.219,.128],[.227,.209,.144],[-.1,.237,.152,0,.799]])
  else rings(0,3,6,[[.536,.079,.076],[.462,.193,.113],[.277,.174,.125],[.035,.167,.122,0,.77]])
  rings(0,4,6,[[.051,.173,.122,0,.557],[-.1,.143,.092,0,.71]])
  if(!season)rings(0,9,6,[[.14,.182,.14],[-.579,.262,.217,0,.82]])
  rings(0,6,4,[[.434,.103,.064,.171],[.047,.109,.087,.176,.81]],true)
  rings(12,7,4,[[-.026,.017,.029],[-.126,.048,.128],[-.359,.05,.133,0,.739]])
  // The phone turns around its screen normal. Its two orientations
  // share face normals, so link.xyz can carry the other set of corners.
  for(const side of [-1,1]){
    const k=swatches.length
    for(const [y,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const corner=new Vector3(.005*side,.035*y,.071*z*side)
      const flat=corner.clone().applyMatrix4(screenFrame(false))
      const tall=corner.applyMatrix4(screenFrame(true))
      points.push(flat.x,flat.y,flat.z)
      joints.push(12,12)
      links.push(tall.x,tall.y,tall.z,0)
      colours.push(.018,.025,.03)
      swatches.push(22)
    }
    faces.push(k,k+1,k+2,k,k+2,k+3)
  }
  for(let i=0;i<2;i++){
    const side=i?1:-1
    const knee=[-.418,.069,.068,0,.854,0,.5]
    rings(2+i,4,5,[[.036,.091,.103],knee])
    rings(4+i,4,5,[[0,...knee.slice(1)],[-.408,.061,.059,0,.786]])
    rings(6+i,5,4,[[.013,.04,.054],[-.048,.046,.122,-.061],[-.087,.045,.12,-.061,.77]],false,true)
    rings(8+i,3,4,[[.044,.044,.042,-.001,.978,-.054*side],[.007,.05,.052,0,.916,-.009*side],[-.176,.05,.051,0,.687]],true)
    if(season){
      rings(8+i,3,4,[[-.144,.053,.052],[-.292,.052,.056,0,.95,0,.5],[-.527,.039,.038,0,.86,0,1]])
      rings(10+i,1,4,[[-.21,.031,.038],[-.346,.024,.033,0,.834]])
    }else{
      rings(8+i,1,4,[[-.158,.04,.042,0,.766],[-.292,.034,.037,0,.972,0,.5],[-.512,.025,.029,0,1,0,1]])
      rings(10+i,1,4,[[-.219,.024,.027],[-.348,.016,.025,0,.922]])
    }
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('color',new Float32BufferAttribute(colours,3))
  g.setAttribute('jointID',new Uint8BufferAttribute(joints,2))
  g.setAttribute('link',new Float32BufferAttribute(links,4))
  g.setAttribute('swatch',new Uint8BufferAttribute(swatches,1))
  g.setIndex(faces)
  g.computeVertexNormals()
  return g
}
