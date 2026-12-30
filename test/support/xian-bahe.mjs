import assert from 'node:assert/strict'
import map from '../../cities/xian/map.json' with {type:'json'}
import {clearOfRoads,freeOfWalls} from '../../cities/xian/streets/verge.js'
import {laneCount} from '../../cities/xian/transit/signals.js'
import {xianghuwan} from '../../cities/xian/chanba/skyline.js'
import {guangyunSpan} from '../../cities/xian/chanba/guangyun.js'

const {abs,cos,sin,hypot}=Math

function cross(data,f){
  const foot=f.type===20,n=foot?1:laneCount(f),p=f.pts
  let samples=0
  for(let j=2;j<p.length;j+=2){
    const a=p[j-2],b=p[j-1],d=hypot(p[j]-a,p[j+1]-b)
    const c=(p[j]-a)/d,s=(p[j+1]-b)/d
    for(let u=0;u<d;u+=.789){
      for(let i=0;i<n;i++){
        const v=(i+.5-n/2)*f.h/n
        const x=a+c*u-s*v,z=b+s*u+c*v
        const hit=data.push({x,z},data.roadY(f,x,z),foot?.41:1.24,foot?1.94:4.18,.21)
        assert.equal(hit,false,'Obstruction on Ba River crossing at '+[x,z])
        samples++
      }
    }
  }
  return samples
}

function riverside(data,f){
  const [x,z,a,b]=f.pts,d=hypot(a-x,b-z),u=(a-x)/d,v=(b-z)/d
  const stand=new Set(),canopy=[],street=[]
  for(const p of data.chanba.trees){
    if(p.kind!=='shrub'||p.h<1.6)continue
    const along=(p.x-x)*u+(p.z-z)*v,across=(p.z-z)*u-(p.x-x)*v
    if(along<12||along>d-1||across<12||across>25)continue
    assert.ok(clearOfRoads(data,p.x,p.z,p.h),'Undergrowth encroaches on a path')
    assert.ok(freeOfWalls(data,p.x,p.z,p.h),'Undergrowth inside a building')
    stand.add(Math.floor(along/12))
  }
  // Include any automatically generated trees behind the kerbs.
  for(const p of data.plants.trunks(x,z,25,a,b)){
    const along=(p.x-x)*u+(p.z-z)*v,across=(p.z-z)*u-(p.x-x)*v
    if(along<12||along>d-1)continue
    if(across< -11&&across> -15)street.push(p.h)
    if(across<12||across>25)continue
    assert.ok(freeOfWalls(data,p.x,p.z,.6),'Planting overlaps the Line 3 pier')
    canopy.push(p.h)
  }
  // The photograph shows a low, broken layer below the riverside crowns.
  assert.ok(stand.size>=12,'The bank lost its understorey')
  assert.ok(canopy.length>=50&&Math.max(...canopy)<11,'Trees obscure the bridge')
  assert.ok(street.length>=10&&Math.max(...street)<10,'Check sidewalk tree heights')
  const stop=map.stops.find(p=>p.id==='baliu')
  for(let i=-24;i<=24;i++){
    const p={x:stop.x+i*.2*u,z:stop.z+i*.2*v}
    assert.equal(data.push(p,data.land(p.x,p.z),.37,1.82,.34),false,'Baliu sidewalk obstructed')
  }
}

function skyline(data){
  const c=cos(.9475),s=sin(.9475),cp=cos(.033),sp=sin(.033)
  const roofs=[],focal=480/Math.tan(Math.PI/9)
  // Projection uses the rendered footprint, including any trims at road edges.
  for(const original of data.buildings){
    const height=xianghuwan(original)
    if(height===undefined)continue
    assert.equal(xianghuwan({...original,flags:original.flags|4}),undefined)
    assert.equal(xianghuwan({...original,bot:1}),undefined)
    const tile=data.tile(original.x,original.z)
    const f=tile.buildings.find(b=>hypot(b.x-original.x,b.z-original.z)<.25)
    assert.ok(f&&abs(f.h-height)<.051)
    const x=f.x-9047.15,z=f.z+6586.54,y=data.base(f)+f.h-395.61
    const along=x*s-z*c,scale=focal/(along*cp+y*sp)
    roofs.push([640+scale*(x*c+z*s),480+scale*(along*sp-y*cp)])
  }
  roofs.sort((a,b)=>a[0]-b[0])
  assert.equal(roofs.length,19)
  // The first five roofs form a shorter group to the left of a notch.
  assert.ok(roofs[0][0]>25&&roofs[4][0]<86&&roofs[5][0]>104)
  assert.ok(roofs.at(-1)[0]>330&&roofs.at(-1)[0]<342)
  for(const [,y] of roofs)assert.ok(y>483&&y<497)
}

export function bahe(data,cluster,below){
  skyline(data)
  const spans=[...data.chanba.tiles.values()].flat().filter(p=>p.kind==='guangyun')
  assert.equal(spans.length,3)
  let tested=0,over=0,beams=0
  for(const f of data.ways){
    const main=f.type===16&&f.profile&&abs(f.x-9283)<140&&abs(f.z+6839)<271
    const exit=f.type===17&&f.profile&&abs(f.x-9283)<151&&abs(f.z+6839)<311
    const shore=f.pts[0]===9148.25&&f.pts[2]===8960.875
    const path=f.pts[0]===9161.625&&f.pts[1]===-6585.375
    if(main){
      assert.equal(laneCount(f),4)
      over++
    }
    if(shore){
      assert.equal(laneCount(f),6)
      riverside(data,f)
    }
    if(main||exit||shore||path)tested+=cross(data,f)
  }
  assert.equal(over,4)
  assert.ok(tested>14600)
  for(const list of data.supports.values())for(const q of list){
    if(guangyunSpan({type:16,profile:true},q.x,q.z))assert.fail('Pier below clear span')
    if(!q.girder)continue
    assert.equal(q.rapid,3)
    assert.ok(q.girder.length>6&&q.columns.length===1)
    const section=q.girder[0]
    const y=section.y-section.h
    assert.ok(y>data.land(section.x,section.z)+6.8)
    const mid=q.girder[q.girder.length>>1]
    assert.ok(mid.h<.71)
    const limit=data.soffit(mid.x,mid.z,mid.y-6.42)
    assert.ok(abs(limit-mid.y+mid.h)<.15,'Deck below the visible girder')
    beams++
  }
  assert.equal(beams,15)
  for(const level of [-2,0,2]){
    const group=cluster(9263,-6781,115,level)
    for(const p of spans){
      for(const v of p.rib){
        const x=p.x-sin(p.angle)*v,z=p.z+cos(p.angle)*v
        assert.ok(abs(below(group,x,445,z)-p.y-p.rise-.961)<.06)
      }
      for(const v of [-10,10]){
        const x=p.x-sin(p.angle)*v,z=p.z+cos(p.angle)*v
        assert.ok(abs(below(group,x,p.y+5,z)-p.y)<.2)
      }
    }
    for(const mesh of group.children)mesh.geometry.dispose()
  }
  console.log('Ba River road, bridge deck and girder samples',tested,beams)
}
