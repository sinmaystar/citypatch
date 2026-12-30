import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(map),{data}=scene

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
walk([[99,-25.4],[140.5,-25.4],[140.39,-33.5]])
walk([[140,-26.4],[171,-26.4],[171,-45.84]])
walk([[207.48,-51.91],[196.12,-51.7],[195.7,-76.7],[163.36,-77],[163.36,-86.2]])
walk([[236,-66],[236,-31],[248.4,-31],[248.4,-41]])
walk([[248,-31],[351,-31],[381.25,-30.7],[381.25,-37.82]])
walk([[385,-30.85],[404,-31],[427,-32.3],[456,-32.44],[462,-35.36],[527,-36.4],[530,-39.2],[530,-47.48]])
walk([[129,13.3],[161.25,13.3],[161.31,22.1]])
walk([[281,16.19],[276.8,15.92],[276.8,23.97]])
walk([[305,13.8],[322.88,13.8],[322.88,21.71]])
walk([[418,10.8],[445,9.48],[520,8.74],[535,10.92],[535,20]])
walk([[566,11.2],[566,78.84],[557,78.85]])
walk([[121.17,11.65],[121.13,71]],1.23)
walk([[88,-11.5],[227.98,-17.5],[325.25,-19.9],[425,-20.4],[558,-19.4]],1.28)
walk([[535,-6.3],[396.5,-5.65],[320,-4.1],[282.8,-4.1],[219,-1.6],[121,2.38]],1.28)

for(const path of data.dongdajie.paths)walk([path.from,path.to],.31)
for(const [x,z] of [[140.5,-33.4],[248.4,-41],[290.1,-39.9],[420.51,-38],[161.37,22.22],[322.8,21.7],[535,20.37]]){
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
console.log('Dongdajie shops, pedestrian approaches, clerks and through lanes passed')
