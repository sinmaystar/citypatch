import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// All the rigid details on one joint share a vertex-coloured mesh. Geometry
// is cached across the population, materials are per actor for damage flashes.
const library = new Map()
export const pi = Math.PI, half = pi / 2
export const sides = [-1, 1]
export const v = (x=0, y=0, z=0) => new T.Vector3(x, y, z)
export const paint = () => new T.MeshPhongMaterial({vertexColors:true, shininess:17, specular:0x181719})
export const glow = new T.MeshBasicMaterial({vertexColors:true, toneMapped:false})
export const p = {
  ivory:0xfff0cc, white:0xfffaf0, orange:0xff6019, red:0xdd3821, honey:0xffb51d,
  gold:0xffda57, teal:0x13d8bf, jade:0x058e8b, mint:0x9bffe0,
  night:0x142239, ink:0x0b1527, blue:0x274366, sky:0x5e87a3, steel:0x9db5bd,
  black:0x101725, tan:0xc6894d, leather:0x6b4030, dark:0x362534, rust:0xaf4828,
  hot:0xff284f, purple:0x463a67, plum:0x702b4d,
}
export function joint(parent, x=0, y=0, z=0) {
  const child = new T.Group()
  parent.add(child)
  child.position.set(x,y,z)
  return child
}
export function piece(parent, key, mat, make) {
  if (!library.has(key)) {
    const parts = []
    function add(geometry, tint, x=0,y=0,z=0, rx=0,ry=0,rz=0) {
      const g = geometry.index ? geometry.toNonIndexed() : geometry
      g.deleteAttribute('uv')
      if(!g.attributes.normal) g.computeVertexNormals()
      if(rx || ry || rz) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)))
      g.translate(x,y,z)
      const color = new T.Color(Array.isArray(tint)?tint[0]:tint)
      const occlusion=g.getAttribute('occlusion')
      if(mat.userData.pilotFinish) {
        const values=new Uint8Array(g.attributes.position.count)
        values.fill(Array.isArray(tint)?tint[1]:0)
        g.setAttribute('finish',new T.BufferAttribute(values,1))
      }
      const colors = new Float32Array(g.attributes.position.count*3)
      for(let i=0;i<colors.length;i+=3) {
        color.toArray(colors,i)
        if(occlusion) {
          const f=occlusion.getX(i/3)
          colors[i]*=f; colors[i+1]*=f; colors[i+2]*=f
        }
      }
      g.deleteAttribute('occlusion')
      g.setAttribute('color',new T.BufferAttribute(colors,3))
      parts.push(g)
    }
    function box(c,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0) {
      add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz)
    }
    function ball(c,x,y,z,w,h=w,d=w,n=12) {
      add(new T.SphereGeometry(1,n,Math.max(6,n/2)).scale(w,h,d),c,x,y,z)
    }
    function tube(c,x,y,z,r,h,rx=0,rz=0,rb=r,n=12) {
      add(new T.CylinderGeometry(r,rb,h,n),c,x,y,z,rx,0,rz)
    }
    function ring(c,x,y,z,r,t,rx=0,ry=0,n=18) {
      add(new T.TorusGeometry(r,t,6,n),c,x,y,z,rx,ry)
    }
    function bar(c,a,b,r,n=8,rb=r) {
      const start = v(...a), end = v(...b)
      const pos = start.clone().lerp(end,.5)
      const q = new T.Quaternion().setFromUnitVectors(v(0,1,0),end.clone().sub(start).normalize())
      add(new T.CylinderGeometry(r,rb,start.distanceTo(end),n).applyQuaternion(q),c,pos.x,pos.y,pos.z)
    }
    function quad(c,a,b,d,e) {
      const g = new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...a,...d,...e],3))
      add(g,c)
    }
    make({box,ball,tube,bar,ring,quad,add})
    const geometry = mergeGeometries(parts)
    geometry.computeBoundingSphere()
    library.set(key, geometry)
  }
  const mesh = new T.Mesh(library.get(key), mat)
  mesh.name = key
  mesh.castShadow = !mat.isMeshBasicMaterial && !mat.transparent
  mesh.receiveShadow = mesh.castShadow
  parent.add(mesh)
  return mesh
}

// Minimum projected coordinate of a rigid mesh in its joint's frame.
const projection=v(), inverse=new T.Quaternion()
export function lowest(mesh,normal,rotation){
  projection.copy(normal).applyQuaternion(inverse.copy(rotation).invert()).multiply(mesh.scale)
  const positions=mesh.geometry.attributes.position.array
  let value=Infinity
  for(let i=0;i<positions.length;i+=3)
    value=Math.min(value,projection.x*positions[i]+projection.y*positions[i+1]+projection.z*positions[i+2])
  return value
}

export function distant(root, rig, low, range, keepDetail=()=>false) {
  const lod = new T.LOD()
  root.add(lod)
  lod.addLevel(rig,0)
  lod.addLevel(low,range,.08)
  // Three accounts for camera.zoom. Also respond to changes in lens FOV.
  lod.update=function(camera) {
    const gain=camera.isPerspectiveCamera ? Math.tan(61*pi/360)/Math.tan(camera.fov*pi/360) : 1
    this.levels[1].distance=keepDetail()?Infinity:range*Math.max(1,gain)
    T.LOD.prototype.update.call(this,camera)
  }
  low.visible=false
}
