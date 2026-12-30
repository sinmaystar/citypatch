import {Box3,DynamicDrawUsage,Frustum,Matrix4} from 'three'

const clip=new Matrix4(),volume=new Frustum()
const stride=3*128

// City meshes are built in runs (a shop, a railing, a floor). A run
// shares one conservative box, padded for wind on awnings and banners.
function ranges(geometry){
  const {index,attributes:{position:p}}=geometry
  const spans=[],a=p.array,step=p.data?.stride??p.itemSize,start=p.offset??0
  for(let j=0;j<index.count;j+=stride){
    const box=new Box3()
    const end=Math.min(index.count,j+stride)
    let l=Infinity,b=Infinity,n=Infinity,r=-Infinity,t=-Infinity,f=-Infinity
    for(let i=j;i<end;i++){
      const k=index.array[i]*step+start
      const x=a[k],y=a[k+1],z=a[k+2]
      l=Math.min(l,x);b=Math.min(b,y);n=Math.min(n,z)
      r=Math.max(r,x);t=Math.max(t,y);f=Math.max(f,z)
    }
    box.min.set(l,b,n)
    box.max.set(r,t,f)
    spans.push({box:box.expandByScalar(.8),j,end,visible:true})
  }
  return spans
}

function pack(spans,live,original,count){
  let first=0,last=count
  for(let i=0;i<spans.length;){
    const {j,visible}=spans[i]
    while(++i<spans.length&&spans[i].visible===visible);
    const end=spans[i-1].end
    live.set(original.subarray(j,end),visible?first:last)
    if(visible)first+=end-j
    else last+=end-j
  }
}

// WebGLRenderer binds the index at renderBufferDirect, after onBeforeRender.
// Draw visible triangles in original order. All other triangles stay in
// the buffer for the light pass. Restore the full range on exit.
function prepare(geometry){
  const {index}=geometry,spans=ranges(geometry)
  const live=index.array
  let original,count=index.count
  return (camera,world)=>{
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(world)
    volume.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
    let reveal=false,seen=0
    for(const p of spans){
      if(!volume.intersectsBox(p.box))continue
      if(!p.visible){reveal=true;break}
      seen+=p.end-p.j
    }
    // Reveal immediately. Include a little extra around the frame and
    // wait for a substantial saving before shrinking it again.
    if(reveal||count-seen>Math.max(2*stride,count*.19)){
      for(let i=0;i<4;i++)volume.planes[i].constant+=3.1
      let used=0,dirty=false
      for(const p of spans){
        const show=volume.intersectsBox(p.box)
        if(p.visible!==show)dirty=true
        p.visible=show
        if(show)used+=p.end-p.j
      }
      count=used
      if(dirty&&count>0){
        original??=live.slice()
        pack(spans,live,original,count)
        index.needsUpdate=true
      }
    }
    geometry.setDrawRange(0,count)
  }
}

export function limitBatch(mesh){
  if(!mesh||mesh.material?.transparent)return mesh
  const g=mesh.geometry
  if(!g.index||g.index.count<stride*36||g.groups.length||g.drawRange.count!==Infinity)return mesh
  let update
  g.index.setUsage(DynamicDrawUsage)
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    if(!camera.isPerspectiveCamera)return
    update??=prepare(g)
    update(camera,mesh.matrixWorld)
  }
  mesh.onAfterRender=()=>g.setDrawRange(0,Infinity)
  return mesh
}
