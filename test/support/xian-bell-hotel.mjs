import assert from 'node:assert/strict'
import {position} from '../../cities/xian/heritage/layout.js'

const {abs,hypot,ceil}=Math

export function hotelWalk(space,stops){
  const {frame}=space.map.data.zhonglou.foyer
  const at=(u,v)=>position(frame,u,v)
  const street=[at(0,7.56),at(0,.36),at(0,-10.46),at(8.23,-10.46),at(11.57,-11.41),at(36.86,-11.41)]
  const terrace=[at(42.62,-11.41),at(45,-11.41),at(49.46,-11.41),at(51.2,-8.276)]
  let n=0
  function visit(points,y,roof){
    let [x,z]=points[0]
    const p={x,z,y}
    for(const [a,b] of points.slice(1)){
      const distance=hypot(a-x,b-z),steps=ceil(distance/.11)
      const dx=(a-x)/steps,dz=(b-z)/steps
      for(let k=0;k<steps;k++){
        assert.ok(!space.move(p,dx,dz,.38,1.8,.18),'Hotel obstruction at '+[p.x,p.y,p.z])
        const next=space.ground(p.x,p.z,p.y+.18)
        assert.ok(abs(next-p.y)<(roof?.141:.123),'Step at '+[p.x,p.z,p.y,next])
        p.y=next
        n++
      }
      assert.ok(hypot(a-p.x,b-p.z)<.002,'Left intended hotel path')
      x=a;z=b
    }
    return p
  }
  const start=space.ground(...street[0],stops[0].y+.1)
  for(const [path,y,roof] of [[street,start,false],[terrace,stops[1].y,true]]){
    const end=visit(path,y,roof)
    const raised=roof?.54:0
    assert.ok(abs(end.y-stops[Number(roof)].y-raised)<.007)
    assert.equal(space.map.enclosed(end),!roof)
    const back=visit(path.slice().reverse(),end.y,roof)
    assert.ok(abs(back.y-y)<.01)
  }
  const [x,z]=terrace.at(-1)
  assert.ok(hypot(x+172.35,z-42.2)<.11,'Southwest viewpoint moved off the roof')
  for(const {u,v,y} of space.map.data.zhonglou.foyer.lights){
    const [x,z]=at(u,v)
    assert.ok(space.move({x,y:y+frame.site.y,z},0,0,.17,1.8,.18),'Roof lamp at '+[x,z])
  }
  for(const [u,v] of [[51.2,-7.718],[51.2,-15.34],[56.17,-11.4]]){
    const [x,z]=at(u,v)
    assert.ok(space.move({x,y:stops[1].y+.54,z},0,0,.38,1.8,.18),'Terrace edge '+[x,z])
  }
  for(const [u,v] of [[-3.91,.19],[2.97,-15.57],[5.03,-4.17],[28.49,-13.93]]){
    const [x,z]=at(u,v)
    assert.ok(space.move({x,y:stops[0].y,z},0,0,.38,1.8,.18),'No foyer solid at '+[x,z])
  }
  console.log('Bell Tower Hotel entrance, lift corridor and rooftop return',n,'steps')
}
