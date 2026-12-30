import assert from 'node:assert/strict'
import {crossingChecks} from './xian-crossings.mjs'
import {trackProfiles} from './xian-track-profile.mjs'
import {Group,Raycaster,Vector3} from 'three'
import {closest} from '../../src/engine/survey/data.js'
import {approachRoads,local,position} from '../../cities/xian/overhead/survey.js'
import {screenDoors} from '../../cities/xian/overhead/platform.js'
import {drawOverhead} from '../../cities/xian/overhead/view.js'

function boardingEdges(data,q){
  let checked=0
  const doors=screenDoors(q)
  assert.equal(doors.length,q.line?24:2)
  for(const p of q.platforms){
    for(const x of doors)assert.ok(Math.abs(x-p.u)+1.06<p.w/2)
    const half=q.line?55.8:9
    assert.ok(Math.abs(p.u-q.halt)+half<=p.w*.5+.001,'Short boarding edge at '+q.id)
  }
  for(const p of q.platforms)for(const s of [-1,1]){
    if(s>0?!p.right:!p.left)continue
    const v=p.v+s*(p.d/2+(q.line?1.65:1.24))
    for(let i=-8;i<=8;i++){
      const [x,z]=position(q,p.u+i*(p.w/2-.16)/8,v)
      const hit=q.rails.map(f=>closest(f,x,z,.024**2)).find(Boolean)
      assert.ok(hit,'No rail beside platform at '+q.id)
      const height=data.roadY(hit.f,x,z)
      assert.ok(Math.abs(height-q.y-q.track)<.051,'Uneven rail at '+q.id)
      checked++
    }
  }
  return checked
}

function coveredRoads(data,q){
  let points=0
  for(const f of approachRoads(data,q.f)){
    if(f.type>19||f.flags&2)continue
    for(let k=2,p=f.pts;k<p.length;k+=2){
      const [a,b]=local(q,p[k-2],p[k-1]),[c,d]=local(q,p[k],p[k+1])
      if(Math.min(a,c)>q.w/2||Math.max(a,c)<-q.w/2||
        Math.min(b,d)>q.d/2||Math.max(b,d)<-q.d/2)continue
      const n=Math.ceil(Math.hypot(c-a,d-b))
      for(let j=0;j<n;j++){
        const u=a+(c-a)*j/n,v=b+(d-b)*j/n
        if(Math.abs(u)>q.w/2||Math.abs(v)>q.d/2)continue
        const [x,z]=position(q,u,v),y=data.roadY(f,x,z)
        assert.equal(data.push({x,z},y,1.07,3.52,.19),false,'Column in road at '+q.id)
        assert.ok((data.soffit(x,z,y)??Infinity)-y>3.8,'Low beam at '+q.id)
        points++
      }
    }
  }
  return points
}

function sight(data,q,level){
  const root=new Group()
  drawOverhead(root,data,data.tile(q.f.x,q.f.z),level,{})
  const [x,z]=position(q,0,0)
  const roof=new Raycaster(new Vector3(x,q.y+100,z),new Vector3(0,-1,0)).intersectObject(root)[0]
  assert.ok(roof&&Math.abs(roof.point.y-q.y-q.eave-q.rise)<.11,'Wrong roof at '+q.id)
  for(const v of [...q.center,...(q.branch??[])]){
    const [a,b]=position(q,-q.w*.5-1,v)
    const ray=new Raycaster(new Vector3(a,q.y+q.track+2.1,b),new Vector3(q.c,0,q.s),0,q.w+2)
    assert.equal(ray.intersectObject(root).length,0,'Obstructed track at '+q.id)
  }
}

export function overheadChecks(data,reserved){
  trackProfiles(data)
  crossingChecks(data)
  const {sites,covered,onPlaza}=data.overhead
  let edges=0,points=0
  assert.equal(sites.filter(q=>q.line===0).length,18)
  assert.equal(sites.filter(q=>q.line>0).length,33)
  assert.equal(sites.filter(q=>q.line<0).length,22)
  const exits=data.metro.stops.get('319')
  const north=exits.find(t=>t.ref==='B1'),south=exits.find(t=>t.ref==='B2')
  const gap=Math.hypot(north.x-south.x,north.z-south.z)
  assert.ok(gap>9&&gap<11,'Lost one of the paired portals')
  for(const path of covered){
    assert.equal(path.profile,undefined)
    assert.ok(data.ways.includes(path),'Removed a way addressed by a packed itinerary')
  }
  for(const f of data.lines.values())assert.equal(f.some(g=>covered.has(g)),false)
  for(const q of sites){
    if(q.id>=0)assert.ok(reserved(q.f))
    assert.ok(q.posts.length>=2,'Missing piers at '+q.id)
    if(q.line<0){
      assert.ok(onPlaza(q.x,q.z))
      assert.ok(q.booths.length>=2)
    }else edges+=boardingEdges(data,q)
    points+=coveredRoads(data,q)
    if([70,12235,142037,132663,-1017,326].includes(q.id)){
      for(const level of [-1,0,1,2])sight(data,q,level)
    }
  }
  assert.ok(points>2400&&edges>=1700)
  console.log('Xi’an elevated structures',{roads:points,boarding:edges})
}
