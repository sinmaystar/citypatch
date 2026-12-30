import assert from 'node:assert/strict'
import {Box3,Raycaster,Vector3} from 'three'
import {lengths,doors,rolling} from '../cities/xian/rolling/model.js'

function close(a,b,why){
  assert.ok(Math.abs(a-b)<.001,why+' '+a+' != '+b)
}

function formation(line){
  const cars=lengths(line),openings=doors(line)
  const span=cars.reduce((a,b)=>a+b,0)
  assert.equal(cars.length,line?6:2)
  assert.equal(span,line?115:15)
  assert.equal(openings.length,cars.length)
  let offset=span*.5
  const centres=[]
  for(const [i,length] of cars.entries()){
    assert.equal(openings[i].length,line?4:1)
    for(const x of openings[i]){
      assert.ok(Math.abs(x)<length*.5-1)
      centres.push(offset-length*.5+x)
    }
    offset-=length
  }
  centres.sort((a,b)=>a-b)
  for(const [i,x] of centres.entries()){
    close(-x,centres.at(-1-i),'asymmetric door layout')
    assert.ok(Math.abs(x)+(line?.758:.84)<(line?55.8:9),'door beyond platform')
    if(i)assert.ok(x-centres[i-1]>4,'overlapping boarding positions')
  }
}

function contacts(root,line){
  const rail=line?.16:.105,half=line?.7175:.61
  const axles=line?[-7.4,-5.2,5.2,7.4]:[-2.2,2.2]
  for(const x of axles)for(const z of [-half,half]){
    const ray=new Raycaster(new Vector3(x,rail-.02,z),new Vector3(0,1,0))
    const [hit]=ray.intersectObject(root)
    assert.ok(hit,'missing wheel at '+[x,z])
    close(hit.point.y,rail,'wheel misses running surface')
  }
}

// Missing or reversed panels can leave holes when casting shadows.
function faces(geometry){
  const {position,normal}=geometry.attributes
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),n=new Vector3()
  const index=geometry.index
  for(let i=0;i<index.count;i+=3){
    const first=index.getX(i)
    a.fromBufferAttribute(position,first)
    b.fromBufferAttribute(position,index.getX(i+1)).sub(a)
    c.fromBufferAttribute(position,index.getX(i+2)).sub(a)
    n.fromBufferAttribute(normal,first)
    assert.ok(b.cross(c).dot(n)>0,'inverted or degenerate surface')
  }
}

function inspect(line,level,outbound){
  const train=rolling(line,level,{},outbound)
  assert.deepEqual(train.cars.map(c=>c.length),lengths(line))
  const gap=line?1.65:1.24,roof=line?6.62:5.67
  let triangles=0,collectors=0
  const resources=new Set()
  for(const {root,length} of train.cars){
    const {min,max}=new Box3().setFromObject(root)
    assert.ok(min.x>=-length*.5-.001&&max.x<=length*.5+.001,'coupling overhang')
    assert.ok(min.z> -gap&&max.z<gap,'platform strike')
    assert.ok(min.y>=0,'track bed strike')
    assert.ok(max.y<roof&&max.y<5.321,'overhead strike')
    if(max.y>5){
      close(max.y,5.32,'collector misses wire')
      collectors++
    }
    contacts(root,line)
    let draws=0
    root.traverseVisible(o=>{
      if(!o.isMesh)return
      draws+=Array.isArray(o.material)?o.geometry.groups.length:1
      triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
      resources.add(o.material)
      if(!resources.has(o.geometry))faces(o.geometry)
      resources.add(o.geometry)
    })
    assert.equal(draws,1,'one draw per car')
  }
  assert.equal(collectors,line?2:0)
  assert.ok(triangles<=(line?[2400,6000,15000]:[1000,2500,5000])[level])
  for(const item of resources)item.addEventListener('dispose',()=>resources.delete(item))
  train.dispose()
  assert.equal(resources.size,0,'inactive rolling stock still allocated')
  return triangles
}

for(const line of [0,3,5,10,14]){
  formation(line)
  const costs=[0,1,2].map(level=>inspect(line,level,true))
  assert.ok(costs[0]<costs[1]&&costs[1]<costs[2])
  assert.deepEqual([0,1,2].map(level=>inspect(line,level,false)),costs)
  console.log('line',line,'triangles per formation',costs)
}
