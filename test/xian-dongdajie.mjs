import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {contains} from '../src/engine/survey/data.js'
import {drawDongdajie} from '../cities/xian/dongdajie/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(map),{data}=scene
const bookstore=map.stops.find(s=>s.id==='dongdajie')
assert.ok(bookstore)
const start=[bookstore.x,bookstore.z]

function walk(route,radius=.36){
  for(const points of [route,[...route].reverse()]){
    const [x,z]=points[0]
    const p={x,z,y:data.surface(x,z)}
    for(const [a,b] of points.slice(1)){
      const count=Math.ceil(Math.hypot(a-p.x,b-p.z)/.15)
      const dx=(a-p.x)/count,dz=(b-p.z)/count
      for(let i=0;i<count;i++){
        const u=p.x+dx,v=p.z+dz
        const message='walk '+route+' stopped at '+[u,v]
        assert.ok(!space.move(p,dx,dz,radius,1.82,.196),message)
        const top=data.surface(u,v)
        assert.ok(Math.abs(top-p.y)<.196&&Math.hypot(u-p.x,v-p.z)<.01,message)
        assert.ok((data.soffit(u,v,top)??Infinity)>top+1.82,message)
        p.y=top
      }
    }
  }
}

walk([[71,-29],[90,-31],[95.31,-32],[95.23,-43.55]])
walk([start,[140.5,-25.4],[140.39,-33.5]])
walk([[99,-25.4],[140.5,-25.4],[140.39,-33.5]])
walk([[140.64,-24.36],[140.4,-33.53]])
walk([[140,-26.4],[171,-26.4],[171,-45.84]])
walk([[207.48,-51.91],[196.12,-51.7],[195.7,-76.7],[163.36,-77],[163.36,-86.2]])
walk([[236,-66],[236,-31],[248.4,-31],[248.4,-41]])
walk([[248,-31],[351,-31],[381.25,-30.7],[381.25,-37.82]])
walk([[385,-30.85],[404,-31],[427,-32.3],[456,-32.44],[462,-35.36],[527,-36.4],[530,-39.2],[530,-47.48]])
walk([[129,13.3],[161.25,13.3],[161.31,22.1]])
walk([[281,16.19],[273.95,15.92],[273.95,23.97]])
walk([[240,10.21],[376.8,9.63]])
walk([[305,13.8],[322.88,13.8],[322.88,21.71]])
walk([[418,10.8],[445,9.48],[520,8.74],[535,10.92],[535,20]])
walk([[624,-108],[624,-46.7],[682.2,-46.7],[682.2,-58]])
walk([[566,11.2],[566,78.84],[557,78.85]])
walk([[121.17,11.65],[121.13,71]],1.23)
walk([[88,-11.5],[227.98,-17.5],[325.25,-19.9],[425,-20.4],[558,-19.4]],1.28)
walk([[535,-6.3],[396.5,-5.65],[320,-4.1],[282.8,-4.1],[219,-1.6],[121,2.38]],1.28)

for(const path of data.dongdajie.paths)walk([path.from,path.to],.31)
for(const sites of data.dongdajie.tiles.values())for(const site of sites){
  if(site.kind!=='block'||!site.plant.length)continue
  const xs=site.edges.map(e=>e.x),zs=site.edges.map(e=>e.z)
  const ring={pts:site.edges.flatMap(e=>[e.x,e.z]),left:Math.min(...xs),right:Math.max(...xs),
    top:Math.min(...zs),bottom:Math.max(...zs)}
  for(const {x,z,w,d} of site.plant){
    for(const a of [-1,1])for(const b of [-1,1]){
      assert.ok(contains(ring,x+a*(w*.5+.11),z+b*(d*.5+.11)),'unsupported roof equipment '+[x,z])
    }
  }
}
const entries=[
  [95.31,-39.81,0,-1],[140.5,-29.62,0,-1],[163.35,-82.2,0,-1],[171,-42,0,-1],
  [239.48,-64.1,1,0],[248.38,-37.06,0,-1],[290.11,-36.17,0,-1],[346.28,-37.7,0,-1],
  [381.28,-34.06,0,-1],[420.5,-34.28,0,-1],[475.31,-39.44,0,-1],[530,-43.56,0,-1],
  [557.66,-73.2,-1,0],[629.94,-82.11,1,0],[682.19,-53.87,0,-1],
  [127.46,31.79,1,0],[161.31,18.25,0,1],[208.98,16.96,0,1],[242.34,52.8,1,0],
  [273.96,20.06,0,1],[322.88,17.75,0,1],[421,17.44,0,1],[493.72,11.19,0,1],
  [535,16.38,0,1],[561.06,78.81,-1,0]
]
for(const [u,v,a,b] of entries){
  const x=u+a*3.87,z=v+b*3.87
  walk([[u-2*a,v-2*b],[x,z]])
  const p={x,z,y:data.surface(x,z)}
  assert.ok(scene.enclosed(p),'missing shelter '+[x,z])
  const vendors=[]
  data.districts.vendors(vendors,p,3)
  assert.ok(!vendors.some(v=>Math.hypot(v.x-x,v.z-z)<7))
  data.districts.vendors(vendors,p,13)
  assert.ok(vendors.some(v=>Math.hypot(v.x-x,v.z-z)<7))
  for(const v of vendors)assert.ok(!data.push({...v},v.y,.3,1.8,.2),'staff '+[v.x,v.z])
}
for(const [x,z] of [[137,-29.52],[171,-47.82],[248.41,-44.63],[245.35,-64.02],[322.79,25.73],[108,-28.73]]){
  assert.ok(data.push({x,z},data.surface(x,z),.35,1.82,.21),'missing obstruction '+[x,z])
}
assert.ok(!scene.enclosed({x:196,y:data.surface(196,-42),z:-42}))

const uniforms={},ray=new Raycaster()
const up=new Vector3(0,1,0),down=new Vector3(0,-1,0)
for(const level of [-2,0,1,2]){
  const root=new Group()
  for(const id of data.dongdajie.tiles.keys())drawDongdajie(root,data,{id},level,uniforms)
  root.traverse(m=>{
    if(!m.isMesh)return
    m.geometry.computeBoundingSphere()
    assert.ok(Number.isFinite(m.geometry.boundingSphere.radius))
  })

  const camera=new PerspectiveCamera(61,16/9,.1,3000)
  for(const offset of level===2?[900,45,0]:[0]){
    camera.position.set(140.5,415.6,-25.4+offset)
    camera.updateMatrixWorld()
    root.traverse(o=>{if(o.isLOD)o.update(camera)})
    const meshes=[]
    root.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
    function hit(x,y,z,direction){
      ray.set(new Vector3(x,y,z),direction)
      return ray.intersectObjects(meshes,false)[0]
    }
    for(const [u,v,a,b] of entries){
      const x=u+3.87*a,z=v+3.87*b
      const y=data.surface(x,z)
      const name=[level,offset,u,v]
      const roof=hit(x,510,z,down)
      assert.ok(roof&&Math.abs(roof.point.y-data.ground(x,z))<.13,'roof '+name)
      if(level<0)continue
      const door=hit(u-2*a,y+1.64,v-2*b,new Vector3(a,0,b))
      assert.ok(door&&door.distance>6&&door.distance<10,'entrance '+name)
      const floor=hit(x,y+1.47,z,down)
      assert.ok(floor&&Math.abs(floor.point.y-y)<.025,'floor '+name)
      const ceiling=hit(x,y+1.47,z,up)
      const soffit=data.soffit(x,z,y)
      assert.ok(ceiling&&Math.abs(ceiling.point.y-soffit)<.29,'ceiling '+name)
    }
  }
}
console.log('Dongdajie shops, pedestrian approaches, clerks, vehicle lanes and roof contacts passed')
