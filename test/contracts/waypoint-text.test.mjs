import assert from 'node:assert/strict'
import {test} from 'node:test'
import {fitWaypointText} from '../../src/client/waypoint-text.js'

const measure=text=>[...text].reduce((n,c)=>n+(/[\u3400-\u9fff]/u.test(c)?13:c===' '?4:7),0)

test('a route label keeps the whole place name when it fits and always preserves the supplied distance',()=>{
  const name='North Quay',distance='12.34 km'
  assert.equal(fitWaypointText(name,distance,180,measure),name+'  '+distance)
  assert.equal(fitWaypointText(name,distance,measure(distance),measure),distance)
  assert.equal(fitWaypointText(name,distance,measure(distance)-1,measure),'')
})

test('narrow labels retain different terminal suffixes and localized distances',()=>{
  for(const [names,distance] of [
    [['Changi Airport Terminal 1','Changi Airport Terminal 2','Changi Airport Terminal 3'],'12.34 km'],
    [['樟宜机场一号航站楼','樟宜机场二号航站楼','樟宜机场三号航站楼'],'12.34公里'],
    [['樟宜機場一號航站樓','樟宜機場二號航站樓','樟宜機場三號航站樓'],'12.34 公里']
  ]){
    const rows=names.map(name=>fitWaypointText(name,distance,132,measure))
    assert.equal(new Set(rows).size,3)
    for(const [index,row] of rows.entries()){
      assert(row.endsWith('  '+distance))
      assert(row.includes(String(names[0].startsWith('Changi')?index+1:'一二三'[index])))
      assert(measure(row)<=132)
      assert(row.includes('…'))
    }
  }
})

test('middle omission does not split a composed grapheme',()=>{
  const segments=new Intl.Segmenter(undefined,{granularity:'grapheme'})
  const measureText=text=>Array.from(segments.segment(text)).length
  const cluster='👩🏽‍🚒'
  const label=fitWaypointText(cluster+'A long lookout '+cluster,'1 m',9,measureText)
  assert.equal(label,cluster+'…'+cluster+'  1 m')
})
