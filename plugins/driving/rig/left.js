import {carSpec} from '../../../src/models/vehicles/fleet/cars.js'

const reflect=([x,...rest])=>[-x,...rest]

function leftSeat(spec){
  const {eye,driverSeat,wheel,grip,mirror,displays,wipers}=spec
  return {...spec,eye:reflect(eye),driverSeat:reflect(driverSeat),wheel:reflect(wheel),
    grip:reflect(grip),mirror:reflect(mirror),displays:displays.map(reflect),
    wipers:wipers.map(w=>({...w,pivot:reflect(w.pivot),axis:reflect(w.axis),sweep:-w.sweep,
      guide:w.guide.map(reflect),tip:reflect(w.tip),heel:reflect(w.heel)}))}
}

// Only the blades have pivot tags. Their fixed mounts are the complete
// trim triangles within 39 mm of a spindle (art/sg-cars/wipers.py).
function wiperVertices(mesh,spec){
  const {position,pivot,treatment}=mesh.attributes
  const near=new Uint8Array(position.count)
  for(let i=0;i<position.count;i++){
    if(pivot.getW(i)>=4)near[i]=1
    else if(!pivot.getW(i)&&!treatment.getX(i)){
      for(const {pivot:[x,y,z]} of spec.wipers){
        if((position.getX(i)-x)**2+(position.getY(i)-y)**2+(position.getZ(i)-z)**2<.039**2)near[i]=1
      }
    }
  }
  return near
}

function flip(mesh,body){
  const {position,normal,pivot,door,treatment}=mesh.attributes
  const faces=mesh.index.array,near=body&&wiperVertices(mesh,body)
  const moved=body&&new Uint8Array(position.count)
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i],b=faces[i+1],c=faces[i+2]
    if(near&&!(near[a]&&near[b]&&near[c]))continue
    faces[i+1]=c;faces[i+2]=b
    if(moved)moved[a]=moved[b]=moved[c]=1
  }
  for(let i=0;i<position.count;i++){
    if(moved&&!moved[i])continue
    position.setX(i,-position.getX(i))
    normal.setX(i,-normal.getX(i))
    pivot.setX(i,-pivot.getX(i))
    door.setX(i,-door.getX(i))
    // Keep text, map directions and the rear feed upright in the new cabin.
    const part=treatment.getX(i)
    if(part===8||part===9)treatment.setY(i,1-treatment.getY(i))
  }
  if(!body){
    mesh.boundingBox.setFromBufferAttribute(position)
    mesh.boundingSphere.center.x*=-1
    mesh.name=mesh.name.replace('Right hand drive','Left hand drive')
  }
}

// A decoded archive belongs to one city. Convert each mesh once on demand,
// including the detailed bodies shared with parked cars. Keep the shared
// catalogue and the exterior badges, wing mirrors, lamps and plates intact.
export function leftHandDrive(fleet,source){
  const converted=new WeakSet()
  function orient(mesh,body){
    if(!converted.has(mesh)){
      flip(mesh,body)
      converted.add(mesh)
    }
    return mesh
  }
  const geometry={
    cabin:id=>orient(source.cabin(id)),
    roadCar(id,lod=2){
      const mesh=source.roadCar(id,lod)
      return lod===2?orient(mesh,carSpec(id)):mesh
    }
  }
  return {fleet:fleet.map(leftSeat),geometry}
}
