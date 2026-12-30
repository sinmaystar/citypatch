import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {location} from '../cities/xian/kerbside/layout.js'
import {claimsNanshaomen} from '../cities/xian/nanshaomen/layout.js'
import transit from '../cities/xian/plugins/road-transit.json' with {type:'json'}
import {drawNanshaomen} from '../cities/xian/nanshaomen/view.js'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import map from '../cities/xian/map.json' with {type:'json'}
import survey from '../cities/xian/survey.json' with {type:'json'}

const city=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const {data}=city
const space=city.createSpace(map)
const replaced=new Set(data.buildings.filter(claimsNanshaomen))
assert.equal(replaced.size,39)
for(const tile of data.blocks.values())assert.ok(!tile.buildings.some(f=>replaced.has(f)))
for(const walls of data.walls.values())assert.ok(!walls.some(f=>replaced.has(f)))

function walk(label,route,r=.38,h=1.84,drive=false){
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
        if(drive){
          const road=data.road(u,v,6)
          assert.ok(road&&road.d<road.f.h/2&&Math.abs(top-data.roadY(road.f,u,v))<.012,location)
        }
        assert.ok((data.soffit(u,v,top)??Infinity)>top+h,location)
        p.y=top
      }
    }
  }
}

const arrival=[-98.9,1843.1],yaw=-1.11,pitch=.34
const [x,z]=arrival,y=data.surface(x,z)
const subject=new Vector3(x,y+1.56,z)
const away=new Vector3(-Math.sin(yaw)*Math.cos(pitch),.13-Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).normalize()
assert.ok(!data.push({x,z},y,.94,1.86,.19))
assert.equal(space.cameraClearance(subject,away,4.53),4.53)
walk('Arrival',[arrival,[x+Math.sin(yaw)*18,z-Math.cos(yaw)*18]])
walk('Zhongmao east entrance',[[-102,1837],[-180.3,1837]])
walk('Shopping street',[[-150.5,1788],[-150.5,1888],[-102,1888]])
walk('Food street',[[-180.3,1788],[-180.3,1934],[-101,1934]])
walk('Plaza frontage',[[-104.6,1791],[-104.6,1935]])

const approaches={
  A:[-124.5,2066],B:[-104,2183.8],C:[-42.3,2154],D:[-45,2076],F:[-276,2053],G:[-101,1941.47]
}
const gates=data.metro.gates.filter(g=>g.code==='215'||g.code==='523')
assert.deepEqual(gates.map(g=>g.ref).sort(),Object.keys(approaches))
for(const {ref,x,z} of gates)walk('Metro '+ref,[[x,z],approaches[ref]])
walk('A to crossing',[approaches.A,[-124.5,2058.58],[-104.01,2058.58],[-104.01,2062.17],[-100.3,2062.17]])
walk('F to A',[approaches.F,[-276,2043.56],[-117.57,2043.56],[-117.57,2058.58],[-124.5,2058.58],approaches.A])
walk('G to plaza',[[-109.45,1941.47],[-104.45,1941.47],[-104.45,z],arrival])
const platforms=[...data.kerbside.tiles.values()].flat().filter(p=>p.name===gates[0].name)
assert.ok(platforms.length>=5)
for(const p of platforms){
  const queue=t=>location(p,t,p.kind===2?-1.53:-.72)
  walk('Waiting at '+p.index,[queue(-4.61),queue(0),queue(4.61)])
}
const stop=id=>{
  const {x,z}=transit.sites.find(p=>p.id===id)
  return [x,z]
}
walk('Y1 outbound',[stop('nanshao-south'),[-99.5,1961.4],[-100,1941.49],[-109.4,1941.47]])
walk('Y1 return',[stop('nanshao-north'),[-44.1,1868],[-44.1,1934],[-44.1,1994]])
walk('west side',[[-101,1605],[-101,1777],[-103.9,1789],[-103.9,1935],
  [-100,1940],[-100,2058],[-103.7,2064],[-103.7,2194]])
walk('east side',[[-44.39,1605],[-44.39,1987],[-44.39,2075],[-43.64,2098],
  [-43.64,2168],[-44.51,2172],[-44.51,2198]])
walk('cross north',[[-102,1993.73],[-81.5,1993.73],[-61,1994.63],[-44,1994.63]])
walk('cross south',[[-102,2044],[-78.6,2043.8],[-59.56,2039.6],[-51.62,2037.87],[-45.2,2037.87],[-44.55,2040.41]])
walk('cross west',[[-100.3,1993.73],[-100.3,2004.31],[-96.2,2004.31],[-96.2,2011.51],
  [-94.47,2019],[-94.47,2028],[-92,2035.76],[-92.8,2041],[-96.22,2044],[-100.3,2044]])
walk('cross east',[[-44.48,1994.62],[-44.48,2005.02],[-46.67,2005.02],[-46.67,2008.12],
  [-50.12,2012.15],[-48.53,2020],[-48.52,2029],[-46.95,2035.55],[-44.53,2044.17]])
walk('Zhongmao Street',[[-101,1750.3],[-109.37,1750.3],[-109.37,1767],[-101,1767]])
walk('Nanguo Road',[[-44.48,1757],[-47.275,1757],[-47.275,1772],[-44.48,1772]])

const drive=(name,route)=>walk(name,route,1.31,3.93,true)
drive('main south',[[-80.8,1620],[-81.5,1756],[-81.5,2019],[-81.7,2026],[-78.7,2044],[-79.6,2193]])
drive('main north',[[-61,2193],[-59.6,2044],[-59.6,2023],[-61,1995],[-61,1892],[-59.1,1620]])
drive('service south',[[-90.3,1620],[-90.7,2036],[-92.1,2071],[-93.5,2193]])
drive('service north',[[-51.9,2193],[-50.8,2052],[-52.4,2031],[-52.4,2000],[-50.4,1620]])
drive('Youyi west',[[-235,2019.5],[-90.6,2019],[-59.7,2019.3],[65,2020.5]])
drive('Youyi east',[[-235,2026.3],[-90.6,2026.13],[-59.7,2026.32],[65,2027.2]])

drive('Youyi north service',[[-245,2011.5],[-105,2011.5],[-48.33,2012.15],[50,2012.92]])
drive('Youyi south service',[[-245,2036],[-91.85,2035.7],[-52,2035.6],[50,2035.45]])
drive('Zhongmao Street',[[-220,1759.71],[-109,1759.37],[-81.75,1759.25]])
drive('Nanguo Road',[[-60.25,1764.38],[-51.125,1764.5],[82,1763.05]])

// A centre-line drive misses the outer edge of a service lane at a kerb ramp.
for(const f of data.ways){
  if(f.type<16||f.type>18||f.flags&3||f.top>2212||f.bottom<1588||f.left>91||f.right<-298)continue
  for(let i=2;i<f.pts.length;i+=2){
    const x=f.pts[i-2],z=f.pts[i-1],dx=f.pts[i]-x,dz=f.pts[i+1]-z
    const length=Math.hypot(dx,dz)
    for(let q=0;q<length;q+=.45)for(const r of [f.h/2-.05,.05-f.h/2]){
      const u=x+(q*dx-r*dz)/length,v=z+(q*dz+r*dx)/length
      const road=data.roadY(f,u,v)
      assert.equal(data.nanshaomen.surface(u,v,Infinity,road),road,'raised asphalt at '+[u,v])
    }
  }
}

for(const p of data.nanshaomen.paths)walk('Pedestrians',[p.from,p.to],.33)
for(const [x,z] of [[-125.7,1844.52],[-106.27,1829.52],[-181.96,1828.3],[-119.3,1840.97],
  [-112,1911],[-119,1802],[-169,1869],[-111,1906],[-108.23,1892.79]]){
  assert.ok(data.push({x,z},data.surface(x,z),.35,1.83,.19),'solid '+[x,z])
}
for(const [x,z,covered] of [[-150.5,1820,true],[-180.3,1858,true],[-126,1837,true],
  [-107,1888,true],[-101,1837,false],[-149,1934,false]]){
  assert.equal(city.enclosed({x,z,y:data.surface(x,z)}),covered,'shelter '+[x,z])
}
const towerRoof=data.ground(-128,1812)
assert.ok(data.push({x:-125.25,z:1813.53},towerRoof,.34,1.83,.19),'roof vent')
assert.ok(!data.push({x:-128,z:1812},towerRoof,.34,1.83,.19),'service roof')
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
    if(level>=0){
      const hood=first(-125.25,600,1813.53,0,-1,0)
      assert.ok(hood&&Math.abs(hood.point.y-data.ground(-125.25,1813.53))<.04,'vent cap')
      ray.set(new Vector3(-118.3,500,2068.31),new Vector3(0,-1,0))
      const hits=ray.intersectObjects(meshes,false)
      assert.ok(hits.length>=2&&hits[1].distance-hits[0].distance>.018,'station roof surfaces')
    }
    for(const [a,b,h] of [[-128,1812,80],[-131,1862,50],[-117,1912,65],[-161,1915,64],
      [-196,1917,70],[-161,1879,12],[-122,1836,18],[-112,1888,26],[-196,1864,15],
      [-148.5,1818,10],[-106.5,1837,8],[-131,1638,25],[-25,1642,31],[-12,1970,64],
      [-33,1936,70],[-18,1992,18],[8,2053,35],[-20,2161,15],[43,1840,24],[-46.6,2166,3],
      [-108,1947,3.7],[-118.3,2068.31,3.8],[-110.48,2073,4]]){
      const hit=first(a,600,b,0,-1,0)
      const roof=data.ground(a,b)
      assert.ok(roof>data.surface(a,b)+h&&hit&&Math.abs(hit.point.y-roof)<.24,
        'roof contact '+[level,a,b,hit?.point.y,roof])
    }
  }
  root.traverse(o=>o.geometry?.dispose())
}
console.log('Nanshaomen roads, metro access, courtyards, storefronts and roofs passed')
