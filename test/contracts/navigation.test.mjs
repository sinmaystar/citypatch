import assert from 'node:assert/strict'
import {test} from 'node:test'
import {index} from '../../src/engine/survey/data.js'
import {SurveyStreets} from '../../src/engine/survey/streets.js'
import {RoadGuidance} from '../../src/engine/navigation.js'

function street(name,pts,flags=0){
  const xs=pts.filter((_,i)=>i%2===0),zs=pts.filter((_,i)=>i%2===1)
  return {name,pts,flags,type:18,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)}
}

const survey=(...ways)=>{
  const lines=new Map()
  for(const f of ways)index(lines,f,2)
  return {ways,lines,roadY:()=>0}
}

test('a survey itinerary follows shared vertices, honors one-way streets and steers around disconnected crossings',()=>{
  const main=street('North Street',[0,170,0,0,0,-170],4)
  const side=street('East Street',[0,0,200,0])
  const bridge=street('Bridge',[125,155,125,-155],1)
  const closed=street('Closed Passage',[0,-170,200,0],2)
  const graph=new SurveyStreets(survey(main,side,bridge,closed))
  const origin={x:0,z:167},goal={x:196,z:0,name:'East corner'}
  const guide=new RoadGuidance({valid:()=>true,roads:()=>graph})
  guide.update({goal,origin,mode:'road',road:true,time:0})
  assert.deepEqual(guide.plan.points,[0,167,0,0,196,0])
  assert.equal(guide.next.name,'East Street')
  assert.equal(guide.next.turn,Math.PI/2)
  assert.ok(Object.isFrozen(guide.plan.points))
  assert.equal(graph.route(goal,origin),null)
  assert.equal(graph.route(origin,{x:125,z:-150}),null)
  guide.update({goal,origin,mode:'unavailable',road:false,time:1})
  assert.equal(guide.plan,undefined)
  assert.equal(guide.next,undefined)
})
