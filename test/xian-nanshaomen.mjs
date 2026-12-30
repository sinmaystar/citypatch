import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {drawNanshaomen} from '../cities/xian/nanshaomen/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}

const city=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=city
const space=city.createSpace(map)

function walk(label,route,r=.38,h=1.84){
  for(const points of [route,route.toReversed()]){
    const [x,z]=points[0]
    const p={x,z,y:data.surface(x,z)}
    for(const [a,b] of points.slice(1)){
      const dx=a-p.x,dz=b-p.z,steps=Math.ceil(Math.hypot(dx,dz)/.15)
      for(let i=0;i<steps;i++){
        const u=p.x+dx/steps,v=p.z+dz/steps
        const location=label+' at '+[u,v].map(n=>n.toFixed(2))
        assert.equal(space.move(p,dx/steps,dz/steps,r,h,.19),false,location)
        assert.ok(Math.hypot(u-p.x,v-p.z)<.001,location)
        const top=data.surface(u,v,p.y+.19)
        assert.ok(Math.abs(top-p.y)<.19,location)
        assert.ok((data.soffit(u,v,top)??Infinity)>top+h,location)
        p.y=top
      }
    }
  }
}

walk('Zhongmao east entrance',[[-102,1837],[-180.3,1837]])
walk('Shopping street',[[-150.5,1788],[-150.5,1888],[-102,1888]])
walk('Food street',[[-180.3,1788],[-180.3,1934],[-101,1934]])
walk('Plaza frontage',[[-104.6,1791],[-104.6,1935]])

for(const p of data.nanshaomen.paths)walk('Pedestrians',[p.from,p.to],.33)
for(const [x,z] of [[-125.7,1844.52],[-106.27,1829.52],[-181.96,1828.3],[-119.3,1840.97],
  [-112,1911],[-119,1802],[-169,1869],[-111,1906],[-108.23,1892.79]]){
  assert.ok(data.push({x,z},data.surface(x,z),.35,1.83,.19),'solid '+[x,z])
}
for(const [x,z,covered] of [[-150.5,1820,true],[-180.3,1858,true],[-126,1837,true],
  [-107,1888,true],[-101,1837,false],[-149,1934,false]]){
  assert.equal(city.enclosed({x,z,y:data.surface(x,z)}),covered,'shelter '+[x,z])
}
const staff=[]
const eye={x:-129,z:1836,y:data.surface(-129,1836)}
data.districts.vendors(staff,eye,3)
assert.equal(staff.length,0)
data.districts.vendors(staff,eye,14)
assert.ok(staff.some(p=>Math.hypot(p.x-eye.x,p.z-eye.z)<4.1))
for(const {x,y,z} of staff)assert.ok(!data.push({x,z},y,.28,1.82,.19),'counter '+[x,z])

const uniforms={}
for(const level of [-2,-1,0,1,2]){
  const root=new Group()
  for(const id of data.nanshaomen.tiles.keys())drawNanshaomen(root,data,{id},level,uniforms)
  const camera=new PerspectiveCamera(64,16/9,.1,3000)
  for(const x of level===2?[1500,-103]:[-103]){
    camera.position.set(x,412.94,1837)
    camera.updateMatrixWorld()
    root.traverse(o=>{if(o.isLOD)o.update(camera)})
    const meshes=[]
    root.traverseVisible(o=>{
      if(!o.isMesh)return
      o.geometry.computeBoundingSphere()
      assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
      meshes.push(o)
    })
    const ray=new Raycaster()
    function first(x,y,z,dx,dy,dz){
      ray.set(new Vector3(x,y,z),new Vector3(dx,dy,dz))
      return ray.intersectObjects(meshes,false)[0]
    }
    for(const [a,b,dx,dz,d] of [[-101,1837,-1,0,79],[-180.3,1796,0,1,138],[-150.5,1798,0,1,90]]){
      const hit=first(a,data.surface(a,b)+1.62,b,dx,0,dz)
      assert.ok(!hit||hit.distance>d,'line of sight '+[level,a,b,hit?.distance])
    }
    for(const [a,b,h] of [[-128,1812,80],[-131,1862,50],[-117,1912,65],[-161,1915,64],
      [-196,1917,70],[-161,1879,12],[-122,1836,18],[-112,1888,26],[-196,1864,15],
      [-148.5,1818,10],[-106.5,1837,8]]){
      const hit=first(a,600,b,0,-1,0)
      const roof=data.ground(a,b)
      assert.ok(roof>data.surface(a,b)+h&&hit&&Math.abs(hit.point.y-roof)<.24,
        'roof contact '+[level,a,b,hit?.point.y,roof])
    }
  }
  root.traverse(o=>o.geometry?.dispose())
}
console.log('Zhongmao passages, street vendors, views and rooftop contacts passed')
