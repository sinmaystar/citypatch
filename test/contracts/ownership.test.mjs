import test from 'node:test'
import assert from 'node:assert/strict'
import {mountPlugins} from '../../src/engine/plugins.js'

const input=(taps=[],keys=taps,mx=0)=>({keys:new Set(keys),taps:new Set(taps),mx,mz:0})
const dt=1/60
const enter=input(['KeyE'])
const history=[]
function mount(defs,world,ids=Object.keys(defs)){
  const plan=ids.map(id=>({id,...defs[id].settings}))
  return mountPlugins(plan,({id},focus,available)=>{
    history.push(['mount',id])
    return {api:defs[id](focus,available),close:()=>history.push(['release',id])}
  },world)
}
test('initialization order follows dependencies while proximity follows priority',()=>{
  history.length=0
  function point(id,priority){
    const create=focus=>({
      near:()=>({text:id,fn:()=>focus.owns?focus.end():focus.start()}),
      update:t=>history.push(['tick',id,t]),
      idle:t=>history.push(['idle',id,t]),
      exit:()=>history.push(['exit',id]),
      dispose:()=>history.push(['dispose',id])
    })
    create.settings={priority}
    return create
  }
  const host=mount({deck:point('deck',-2),studio:point('studio',3)})
  assert.equal(host.near().text,'studio')
  host.tick(dt,enter)
  host.tick(dt,input())
  assert.equal(host.id,'studio')
  host.dispose()
  host.dispose()
  assert.equal(host.near(),undefined)
  assert.deepEqual(history,[
    ['mount','deck'],['mount','studio'],['idle','deck',dt],
    ['tick','studio',dt],['idle','deck',dt],['exit','studio'],
    ['dispose','studio'],['release','studio'],['dispose','deck'],['release','deck']
  ])
})
test('no recast, footstep or prompt action from a closing sample, held key or displaced stick',()=>{
  const seen=[]
  const host=mount({
    workshop:focus=>({
      near:()=>({text:'enter',fn:()=>focus.owns?focus.end():focus.start()}),
      update:(_,i)=>seen.push(['active',...i.keys,i.mx])
    }),
    other:()=>({actions:()=>[{code:'KeyJ',run:()=>seen.push('leak')}]})
  })
  const step=raw=>host.tick(dt,raw,(_,i)=>seen.push(['street',...i.keys,i.mx]))
  step(input(['KeyE','KeyJ'],['KeyJ'],1))
  step(input([],['KeyJ'],1))
  step(input())
  step(input(['KeyW']))
  step(input(['KeyE','KeyJ'],['KeyW','KeyJ'],1))
  step(input([],['KeyW','KeyJ'],1))
  step(input([],['KeyW']))
  step(input())
  step(input(['KeyW']))
  assert.deepEqual(seen,[['active',0],['active',0],['active','KeyW',0],['street',0],['street',0],['street',0],['street','KeyW',0]])
  assert.equal(host.current,undefined)
})
test('deck pauses under a child, rejects unsafe exit and releases even on forced teardown',()=>{
  const log=[]
  let deck,child,signal
  const travel=focus=>{
    deck=focus
    return {
      platform:{role:'platform',speed:0},suspend:()=>log.push('suspend'),resume:()=>log.push('resume'),
      exit:()=>false,background:()=>log.push('drift'),update:()=>log.push('steer')
    }
  }
  const overlay=(focus,available)=>{
    child=focus
    return {
      enter(){signal=focus.signal;log.push(focus.platform.role)},
      actions:()=>available()&&focus.platform?[{code:'KeyJ',run:()=>focus.start()}]:[],
      update:()=>log.push('reel'),exit:reason=>log.push(reason)
    }
  }
  overlay.settings={overlays:['platform']}
  const host=mount({travel,overlay},{acquire:()=>reason=>log.push('restore '+reason)})
  assert(deck.start())
  host.tick(dt,input(['KeyJ']))
  assert(!deck.owns&&deck.active&&child.owns&&child.active)
  assert(!deck.end())
  host.tick(dt,input())
  host.tick(dt,input(['KeyE','KeyJ']))
  assert(signal.aborted&&deck.owns&&!child.active)
  host.tick(dt,input())
  assert(!host.leave())
  assert(deck.owns)
  assert.equal(deck.signal.aborted,false)
  host.dispose()
  assert(!child.start()&&!deck.active)
  assert.deepEqual(log,['platform','suspend','drift','reel','drift','leave','restore leave','resume','steer','restore dispose'])
})
test('partial mounts and broken exits still release all resources in reverse order',()=>{
  history.length=0
  const stable=()=>({dispose(){history.push('destroy')}})
  assert.throws(()=>mount({stable,invalid:()=>null}),/invalid/)
  assert.deepEqual(history,[['mount','stable'],['mount','invalid'],['release','invalid'],'destroy',['release','stable']])
  history.length=0
  let session
  const host=mount({stable,broken:focus=>{
    session=focus
    return {exit(){throw Error('broken exit')},dispose(){throw Error('broken teardown')}}
  }})
  session.start()
  const signal=session.signal
  assert.throws(()=>host.dispose(),AggregateError)
  assert(signal.aborted)
  assert.deepEqual(history.slice(-3),[['release','broken'],'destroy',['release','stable']])
  host.dispose()
})
test('sites supply stable map entries, prompts, activation and exit without shared UI code',()=>{
  let position={x:5,z:2},site
  const art=()=>({enter(value){site=value}})
  art.settings={sites:[{id:'gate',name:'Gallery',x:1,z:2}],title:'Browse'}
  const host=mount({art},{player:()=>position})
  assert.equal(host.destinations[0].id,'plugin-art:gate')
  assert.equal(host.near(),undefined)
  position={x:1,z:2}
  assert.equal(host.near().text,'Browse')
  host.tick(dt,enter)
  assert.equal(site.id,'gate')
  host.tick(dt,enter)
  assert.equal(host.current,undefined)
})

test('a transfer detaches only from a compatible platform and cannot bypass a refused exit',()=>{
  let parent,child,permitted=false
  const log=[]
  const ferry=focus=>{
    parent=focus
    return {platform:{role:'deck'},exit(reason){log.push(reason);return permitted}}
  }
  const swimmer=focus=>{
    child=focus
    return {enter(){log.push('swimming')}}
  }
  swimmer.settings={overlays:['deck']}
  const host=mount({ferry,swimmer})
  parent.start()
  assert.equal(child.start(undefined,{detach:true}),false)
  assert(parent.owns)
  permitted=true
  assert(child.start(undefined,{detach:true}))
  assert(!parent.active)
  assert.equal(child.platform.role,'deck')
  assert.deepEqual(log,['transfer','transfer','swimming'])
  child.end()
  assert.equal(host.current,undefined)
})

test('a deliberate map selection wins at shared coordinates until the player walks away',()=>{
  const p={x:7,z:2}
  const workshops=[]
  function stand(id,priority,count){
    const create=()=>({enter:site=>workshops.push([id,site.id])})
    create.settings={priority,title:id,sites:Array.from({length:count},(_,i)=>({...p,id:'table-'+i}))}
    return create
  }
  const market=mount({jars:stand('jars',100,1),candles:stand('candles',-1,2)},{player:()=>p})
  assert.equal(market.near().text,'jars')
  market.reset('arrival',market.destinations.find(row=>row.id==='plugin-candles:table-1'))
  assert.equal(market.near().text,'candles')
  market.tick(dt,enter)
  assert.deepEqual(workshops,[['candles','table-1']])
  market.tick(dt,enter)
  assert.equal(market.near().text,'candles')
  p.x=11
  assert.equal(market.near(),undefined)
  p.x=7
  assert.equal(market.near().text,'jars')
  market.dispose()
})

test('an authored pin can carry one local activity without hiding another',async()=>{
  const {identifyPin}=await import('../../src/client/arrival.js')
  const {atlasCaption,collectAtlas,findMapRow}=await import('../../src/client/atlas-content.js')
  const p={x:7,z:5,yaw:.25}
  const pin={...p,id:'market',name:'Market'}
  const jar={...p,id:'plugin-jar-store',plugin:'jar',name:'Jar stand'}
  const cup={...p,id:'plugin-cup-store',plugin:'cup'}
  const entry={...p,tag:'Community model'}
  const places={list:[{id:'hall',entry,tag:'Local model'}]}
  const atlas=[{rows:[{...p,id:'station'}]}]
  const plugins={destinations:[jar,cup],atlas,menus:[],describe:row=>row.place?{...row,label:'Lamp'}:row}
  const {sites:rows}=collectAtlas({places,plugins},[pin])
  assert.deepEqual(rows.map(row=>row.id),[jar.id,cup.id,'place-hall'])
  assert.equal(atlasCaption(rows[2]),'Local model · Lamp')
  const generic=collectAtlas({places:{list:[{id:'hall',entry}]},plugins},[]).sites.at(-1)
  assert.equal(atlasCaption(generic),'Lamp')
  assert.equal(rows[2].place,'hall')
  assert.equal(atlasCaption(rows[0]),'Market')
  assert.equal(findMapRow(rows,cup).id,cup.id)
  assert.equal(findMapRow(rows,{...p,id:'market'}).id,jar.id)
  const buttons=rows.map(entry=>{
    const button={dataset:{}}
    identifyPin(button,entry)
    return button.dataset
  })
  assert.deepEqual(buttons,[{stop:'market',landmarkName:'Market',plugin:'jar',destination:jar.id},
    {stop:cup.id,plugin:'cup',destination:cup.id},{stop:'place-hall'}])
  assert.deepEqual(collectAtlas({places:{list:[]},plugins:{...plugins,destinations:[]}},[pin]).sites,[pin])
})

test('site height gates arrival priority as well as interaction, regardless of declaration order',()=>{
  const p={x:1,y:0,z:2}
  const roof={...p,y:100,id:'roof',label:'Roof'}
  const lobby={...p,id:'lobby',label:'Lobby'}
  for(const sites of [[roof,lobby],[lobby,roof]]){
    let entered
    const hotel=()=>({enter(site){entered=site.id}})
    hotel.settings={sites}
    const host=mount({hotel},{player:()=>p})
    host.reset('arrival',host.destinations.find(row=>row.site==='roof'))
    assert.equal(host.near().text,'Lobby')
    host.tick(dt,enter)
    assert.equal(entered,'lobby')
    host.leave()
    p.y=98.5
    assert.equal(host.near().text,'Roof')
    p.y=98.499
    assert.equal(host.near(),undefined)
    p.y=0
    host.dispose()
  }
  const guide=()=>({near:()=>({text:'Visitor centre'})})
  guide.settings={priority:1}
  const shop=()=>({near:()=>({text:'Shop'})})
  const host=mount({guide,shop},{player:()=>p})
  host.reset('arrival',{...roof,plugin:'shop'})
  assert.equal(host.near().text,'Visitor centre')
  host.dispose()
})

test('independent hyphenated package and site pairs always have distinct default addresses',()=>{
  function at(id){
    const make=()=>({enter(){}})
    make.settings={sites:[{x:7,z:2,id}],title:id}
    return make
  }
  const host=mount({tour:at('v2-east'),'tour-v2':at('east')},{player:()=>({x:7,z:2})})
  assert.deepEqual(host.destinations.map(row=>row.id),['plugin-tour:v2-east','plugin-tour-v2:east'])
  host.reset('arrival',host.destinations[1])
  assert.equal(host.near().text,'east')
  host.dispose()
})
