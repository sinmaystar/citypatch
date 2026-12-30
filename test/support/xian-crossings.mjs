import assert from 'node:assert/strict'
import {position} from '../../cities/xian/overhead/survey.js'
import {clearOfRoads} from '../../cities/xian/streets/verge.js'

function tunnels(data){
  let count=0,covered=0,length=0
  for(const {f,panels,id,length:d} of data.passages){
    length+=d
    assert.ok(d>0&&panels.length)
    const r=Math.min(1.27,f.h*.188)
    for(const q of panels){
      assert.ok(Math.abs(q.rise/q.w)<.1,'Steep approach at '+id)
      const n=Math.ceil(q.w/2)
      for(let i=0;i<=n;i++)for(const v of [-.27,0,.27]){
        const [x,z]=position(q,q.w*i/n,v*f.h),y=data.roadY(f,x,z)
        assert.equal(data.push({x,z},y,r,3.77,.16),false,'Obstacle below rail at '+id)
        const ceiling=data.soffit(x,z,y)
        if(ceiling!=null){
          assert.ok(ceiling-y>4.55,'Low beam at '+id)
          covered++
        }
        count++
      }
    }
  }
  assert.ok(length>8000&&count>17000&&covered>count*.95)
  return count
}

export function crossingChecks(data){
  const points=tunnels(data)
  let boards=0,tracks=0
  for(const q of data.railGates){
    const {x,z,road}=q
    const y=data.roadY(road,x,z)
    for(const f of q.tracks){
      assert.ok(f.planks.some(p=>p.x===x&&p.z===z))
      assert.ok(Math.abs(data.roadY(f,x,z)-y)<.05,'Step at crossing '+q.id)
      tracks++
    }
    for(const p of q.posts){
      const [a,b]=position(q,p.u,p.v)
      assert.ok(p.u*p.v<0&&Math.abs(p.v)>road.h/2+1)
      assert.ok(clearOfRoads(data,a,b,.56),'Warning marker in road at '+q.id)
      boards++
    }
  }
  assert.ok(data.railGates.length>=370&&boards>=290&&tracks>=410)
  console.log('Xi’an railway crossings',{points,boards,tracks})
}
