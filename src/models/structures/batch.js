// All dimensions are in world metres. Bake transforms and tint once, in local
// chunks, so thousands of slats and fittings cost only one draw per district.
import * as T from 'three'

const shapes = new Map()
const cached = (key, fn) => {
  if (!shapes.has(key)) shapes.set(key, fn())
  return shapes.get(key)
}
const cube = new T.BoxGeometry(1,1,1)
const sphere = new T.IcosahedronGeometry(1, 0)
const m = new T.Matrix4(), p = new T.Vector3()
const col = new T.Color(), q = new T.Quaternion(), angles = new T.Euler()
const up = new T.Vector3(0, 1, 0), v = new T.Vector3()
const material = new T.MeshStandardMaterial({vertexColors: true, flatShading: true, roughness:.87})
const bright = new T.MeshBasicMaterial({vertexColors:true, side:T.DoubleSide})

export function batch() {
  const layers = new Map(), origin = new T.Matrix4()
  let layer = material
  function add(g, c, x,y,z, sx,sy,sz, rx=0,ry=0,rz=0, rotation=null) {
    if (!layers.has(layer)) layers.set(layer, {pos:[],index:[],colors:[]})
    const {pos,index,colors} = layers.get(layer)
    const i0 = pos.length/3
    m.compose(p.set(x,y,z),rotation || q.setFromEuler(angles.set(rx,ry,rz,'YXZ')),v.set(sx,sy,sz)).premultiply(origin)
    const a = g.attributes.position
    col.set(c)
    for (let i=0;i<a.count;i++) {
      p.fromBufferAttribute(a,i).applyMatrix4(m)
      pos.push(p.x,p.y,p.z)
      colors.push(col.r,col.g,col.b)
    }
    if (g.index) {
      for(const i of g.index.array) index.push(i0+i)
    } else {
      for(let i=0;i<a.count;i++) index.push(i0+i)
    }
  }
  function box(c,x,y,z,w,h,d,rx,ry,rz) { add(cube,c,x,y,z,w,h,d,rx,ry,rz) }
  function cap(top, bottom, sides) {
    const scale = Math.max(top,bottom)
    return cached('c'+[top/scale,bottom/scale,sides],()=>new T.CylinderGeometry(top/scale,bottom/scale,1,sides))
  }
  function cyl(c,x,y,z,rt,rb,h,sides=12,rx,ry,rz) {
    const r = Math.max(rt,rb)
    add(cap(rt,rb,sides),c,x,y,z,r,h,r,rx,ry,rz)
  }
  function ball(c,x,y,z,w,h=w,d=w) { add(sphere,c,x,y,z,w,h,d) }
  function hoop(c,x,y,z,r,t,rx=0,ry=0,rz=0) {
    add(cached('o'+[r,t],()=>new T.TorusGeometry(r,t,6,22)),c,x,y,z,1,1,1,rx,ry,rz)
  }
  function bar(c,a,b,r,square=false) {
    const L = v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).length()
    const rot=q.setFromUnitVectors(up, v.normalize())
    add(square?cube:cap(1,1,6),c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,L,r,0,0,0,rot)
  }
  function frame(x,y,z,ry,fn) {
    const old=origin.clone()
    origin.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,y,z))
    fn()
    origin.copy(old)
  }
  function glow(fn) { const old=layer; layer=bright;fn();layer=old }
  function face(c,...points) {
    if (!layers.has(layer)) layers.set(layer, {pos:[],index:[],colors:[]})
    const {pos,index,colors}=layers.get(layer)
    const start=pos.length/3
    col.set(c)
    for(let i=0;i<points.length;i++) {
      p.set(...points[i]).applyMatrix4(origin)
      pos.push(p.x,p.y,p.z)
      colors.push(col.r,col.g,col.b)
      if(i>1) index.push(start,start+i-1,start+i)
    }
  }
  function finish(parent,name) {
    for(const [mat,{pos,colors,index}] of layers) {
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      geo.setIndex(index)
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
      const mesh=new T.Mesh(geo,mat)
      mesh.name=name
      mesh.receiveShadow=mesh.castShadow=mat===material
      parent.add(mesh)
    }
    layers.clear()
  }
  return {box,cyl,ball,hoop,bar,face,glow,frame,finish}
}
