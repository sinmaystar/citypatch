import assert from 'node:assert/strict'
import {position,approachRoads} from '../../cities/xian/overhead/survey.js'
import {depth} from '../../cities/xian/railway/pairs.js'
import {closest} from '../../src/engine/survey/data.js'

function shidai(data){
  const q=data.overhead.sites.find(s=>s.shuttle==='shidai')
  const lines=q.rails.filter(f=>f.left<q.x&&f.right>q.x).sort((a,b)=>closest(a,-7402,10295).d2-closest(b,-7402,10295).d2)
  const cues=[
    [[-7402.375,10295],[-7339.125,10273.375]],
    [[-7402.875,10305.5],[-7335.625,10275]]
  ]
  assert.equal(lines.length,cues.length)
  for(const [j,line] of lines.entries()){
    for(const [x,z] of cues[j])assert.ok(closest(line,x,z,.2**2),'Shidai guideway survey')
    const points=[]
    assert.ok(line.cant.some(v=>Math.abs(v)>.052),'guideway must lean with the car')
    for(let i=0;i<line.pts.length;i+=2){
      const x=line.pts[i],z=line.pts[i+1]
      if(x> -7436&&x< -7310)points.push([x,z])
    }
    points.sort((a,b)=>a[0]-b[0])
    const headings=points.slice(1).map(([x,z],i)=>Math.atan2(z-points[i][1],x-points[i][0]))
    assert.ok(headings[0]>.01&&headings.at(-1)< -.72)
    const girder=points.filter(([x])=>x> -7408)
    const webs=girder.map(([x,z])=>depth(line,x,z))
    assert.ok(Math.max(...webs)-Math.min(...webs)>1.3)
    for(const [k,[x,z]] of girder.entries()){
      const ground=data.land(x,z)
      const soffit=data.roadY(line,x,z)+.008-webs[k]
      assert.ok(soffit-ground>8.5)
      assert.ok(Math.abs(data.soffit(x,z,ground)-soffit)<.002,'Clearance below Shidai')
    }
    for(let i=1;i<headings.length;i++){
      assert.ok(headings[i]-headings[i-1]<.006,'reverse bend at Shidai')
    }
  }
}

export function approaches(data,space){
  const {arrivals,sites}=data.overhead
  assert.equal(arrivals.length,36)
  const entrances=new Set()
  let steps=0
  for(const g of arrivals){
    const q=sites.find(q=>q.shuttle===g.code)
    const name=g.code+' '+g.ref
    entrances.add(name)
    const roads=approachRoads(data,q.f,92).filter(f=>f.type<20&&!(f.flags&2))
    const c=Math.sin(g.yaw),s=-Math.cos(g.yaw)
    assert.ok(Math.abs(space.height(g.x,g.z)-g.y)<.27,name+' arrival')
    for(const v of [-.646,.655,-.98,.981]){
      const p={x:g.x-s*v,z:g.z+c*v,y:g.y}
      for(let k=-4;k<48;k++){
        const x=g.x-s*v+c*k*.19,z=g.z+c*v+s*k*.19
        const y=space.height(x,z,p.y+.21)
        assert.ok(!space.move(p,x-p.x,z-p.z,.38,1.82,.2),name+' obstruction')
        assert.ok(Math.abs(p.y-y)<.2,name+' threshold')
        assert.ok(!roads.some(f=>closest(f,x,z,(f.h*.5+.1)**2)),name+' traffic')
        p.y=y
        steps++
      }
    }
    if(g.ref==='A')for(const l of q.links)if(l.ramp){
      for(let u=-5;u<=l.w;u+=.5){
        const [x,z]=position(l,u,0)
        assert.ok(data.shore.signed(x,z)>3.2,name+' bank')
        if(u>=0)assert.ok(!roads.some(f=>closest(f,x,z,(f.h*.5+2.35)**2)),name+' stair clearance')
      }
    }
  }
  assert.equal(entrances.size,36)
  shidai(data)
  console.log('Yunba street approaches',{entrances:entrances.size,steps})
}
