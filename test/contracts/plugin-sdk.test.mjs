import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,PerspectiveCamera} from 'three'
import {preparePlugins} from '../../src/client/plugins.js'
import {touchLabels} from '../../src/client/action-deck.js'
import {channels} from '../../src/engine/plugin-events.js'

const __catalog={en:{title:'Travel'},'zh-CN':{title:'出行'},'zh-TW':{title:'出行'}}

function fixture(){
  const hero=new Group(),scene=new Scene(),headJoint=new Group()
  hero.userData.headJoint=headJoint
  hero.add(headJoint)
  scene.add(hero)
  return {hero,scene,pack:{city:{id:'arch'},map:{vehicles:[]}},p:new Vector3(0,0,0),
    camera:new PerspectiveCamera(),save:{},map:{},vehicles:[],space:{},vel:new Vector3(),face:0,
    t:0,turn(){},notify(){},audio:{},touch:true}
}

function example(g,defs){
  const links=[]
  g.pack.plugins=Object.entries(defs).map(([id,{requires=[],overlays=[],create,prepare}])=>{
    links.push({id,load:async()=>({create,prepare,__catalog})})
    return {id,requires,overlays,sites:[{id:'station',name:'站点',x:0,z:0}],config:{route:3}}
  })
  return preparePlugins(g.pack,links).then(mount=>g.plugins=mount(g))
}

test('a plugin cannot credit the wallet independently from the corresponding result',async()=>{
  const host=await example(fixture(),{
    book:{create(ctx){assert.equal('reward' in ctx,false);assert.equal('save' in ctx,false);return {}}}
  })
  host.dispose()
})

test('a caption drawn in the scene can be read without duplicating it in the city heading',async()=>{
  let caption='Hello'
  const host=await example(fixture(),{
    host:{create:()=>({ambientAnnouncement:()=>caption})},
    book:{create:()=>({ambientStatus:()=>'Page 1'})}
  })
  assert.equal(host.ambientStatus(),'Page 1')
  assert.equal(host.ambientAnnouncement(),caption)
  caption=undefined
  assert.equal(host.ambientAnnouncement(),undefined)
  host.dispose()
})

test('road guidance is granted by available motor vehicles and the active driver alone',async()=>{
  const g=fixture()
  let vehicle,passenger,mode
  const host=await example(g,{
    vehicle:{requires:['navigation'],create(ctx){
      vehicle=ctx.focus
      return {enter(kind){mode=kind},exit(){mode=undefined},get roadTravel(){return mode!=='pedal'}}
    }},
    passenger:{create(ctx){passenger=ctx.focus;return {}}}
  })
  assert.equal(host.roadTravel(false),true,'Trips from the street can preview an installed motor vehicle')
  assert.equal(host.roadTravel(true),false,'An installed vehicle alone does not grant driving rights to a seat')
  assert(vehicle.start('pedal'))
  assert.equal(host.roadTravel(true),false)
  assert(vehicle.end())
  assert(passenger.start())
  assert.equal(host.roadTravel(true),false)
  assert(passenger.end())
  assert(vehicle.start('motor'))
  assert.equal(host.roadTravel(true),true)
  host.dispose()
  assert.equal(host.roadTravel(false),false)
})

test('a plugin only gets declared capabilities and releases its artwork, camera and hull',async()=>{
  const g=fixture(),art=new Group(),start=g.camera.fov
  let context,prepared,ready,view
  const host=await example(g,{
    ticket:{prepare(data){prepared=data},create(ctx){
      assert.equal(ctx.save,undefined)
      assert.equal(ctx.vehicles,undefined)
      assert.equal(ctx.game,undefined)
      assert.equal(ctx.t('title'),__catalog[ctx.t.locale].title)
      assert.equal(ctx.host,undefined)
      assert.equal(ctx.avatar,undefined)
      assert.throws(()=>{ctx.config.route=4},TypeError)
      return {}
    }},
    cabin:{requires:['avatar','stage','camera','vehicles','events'],create(ctx){
      context=ctx
      ctx.stage.add(art)
      ctx.events.on('echo',e=>ready=e)
      ctx.vehicles.add({position:new Vector3(),kind:'car',spec:{width:1,length:3,height:1}})
      return {
        enter(){
          assert.throws(()=>ctx.avatar.seat(art,{transition:{}}),/A seat transition requires a create callback/)
          const mount=ctx.avatar.seat(art,{})
          assert.equal(mount.crossing,false)
          ctx.avatar.pose({offset:{x:2,y:1,z:0},scale:.84,headVisible:false})
        },
        eye(camera){view=camera;camera.fov=90;return true}
      }
    }}
  })
  assert.deepEqual(Object.keys(prepared),['t','config'])
  assert.throws(()=>context.avatar.pose({yaw:2}),/foreground/)
  context.camera.view.fov=20
  assert.equal(g.camera.fov,start)
  assert(context.focus.start())
  assert(context.player.seated)
  assert(host.eye(g.camera,.016))
  assert.notEqual(view,g.camera)
  assert.equal(g.camera.fov,90)
  view.fov=104
  assert.equal(g.camera.fov,90)
  assert.notEqual(g.hero.parent,art)
  assert(!art.children.includes(g.hero))
  assert.equal(art.parent.parent,null)
  assert.equal(art.parent.getObjectById(g.hero.id),undefined)
  art.position.set(41,7,-9)
  art.rotation.y=.46
  const expected=art.localToWorld(new Vector3(2,1,0))
  assert.ok(expected.distanceTo(g.hero.getWorldPosition(new Vector3()))<1e-9)
  art.position.z+=2
  g.scene.updateMatrixWorld(true)
  assert.ok(expected.add(new Vector3(0,0,2)).distanceTo(new Vector3().setFromMatrixPosition(g.hero.matrixWorld))<1e-9)
  assert.equal(g.hero.userData.headJoint.visible,false)
  const event={n:2}
  context.events.emit('echo',event)
  event.n++
  assert.equal(ready.n,2)
  host.dispose()
  context.events.emit('echo',event)
  assert.equal(ready.n,2)
  assert.equal(g.vehicles.length,0)
  assert.equal(g.camera.fov,start)
  assert.equal(g.hero.parent,g.scene)
  assert.equal(g.hero.scale.x,1)
  assert.equal(g.hero.userData.headJoint.visible,true)
  assert.equal(art.parent,null)
  assert.deepEqual(g.scene.children,[g.hero])
})

test('other nearby bodies are snapshots and a service never observes itself',async()=>{
  const g=fixture()
  const position={x:4,y:0,z:2}
  const body={type:'vehicle',kind:'bus',position,width:2,length:12,height:3.4,waterborne:false}
  const feeds=[]
  const plugin={requires:['vehicles','physics'],create(ctx){
    feeds.push(ctx)
    return {bodies:()=>[body],contact:()=>({speed:2})}
  }}
  const host=await example(g,{lilac:plugin,navy:plugin})
  const bodies=feeds[0].vehicles.nearby(0,0,10)
  assert.equal(bodies.length,1)
  bodies[0].position.x=90
  assert.equal(body.position.x,4)
  const spec={width:2,length:12,height:3.4,waterborne:false}
  assert.equal(feeds[0].physics.contact({kind:'bus',position,spec},.016).speed,2)
  host.dispose()
})

test('vehicle registration, contact and hull queries share one physical shape',async()=>{
  const g=fixture(),contactPose=new Vector3(),neighbourPose=new Vector3(.35,0,0)
  g.space={map:{},cells:new Map(),vehicles:g.vehicles}
  let driver,neighbour,road,observed
  const host=await example(g,{
    driver:{requires:['vehicles','physics'],create(ctx){driver=ctx;return {}}},
    dock:{requires:['vehicles'],create(ctx){neighbour=ctx;return {}}},
    road:{requires:['physics'],create(ctx){road=ctx;return {contact:body=>{observed=body}}}}
  })
  const id='same-name',kind='bespoke-low-loader'
  const spec={width:1.2,length:3,height:1.35,sections:[[.6,-1.5,1.5,1.35]],impactRetention:.42}
  const motion={id,kind,position:contactPose,yaw:0,speed:5,spec}
  driver.vehicles.add(motion)
  const water=neighbour.vehicles.add({id,kind,position:neighbourPose,spec:{...spec,waterborne:true}})
  const beside=driver.vehicles.nearby(0,0,10)
  assert.deepEqual(beside.map(v=>v.waterborne),[false,true])
  beside[0].sections[0][0]=5
  driver.physics.contact(motion,.016)
  assert.equal(observed.type,'vehicle')
  assert.equal(observed.width,1.2)
  assert.equal(observed.length,3)
  assert.equal(observed.height,1.35)
  assert.equal(observed.waterborne,false)
  assert.equal(observed.impactRetention,.42)
  assert.deepEqual(observed.sections,spec.sections)
  assert.equal(observed.spec,undefined)
  assert.equal(road.physics.hullBlocked(observed),false,'the proposed pose ignores only its own collider and watercraft')
  const blocker=neighbour.vehicles.add({id,kind,position:neighbourPose,spec})
  assert.equal(road.physics.hullBlocked(observed),true,'a separate ground collider with the same ID still blocks')
  blocker.remove();water.remove()
  assert.equal(road.physics.hullBlocked(observed),false)
  assert.throws(()=>driver.physics.contact({...motion,spec:undefined},.016),/Vehicle requires a spec/)
  assert.throws(()=>driver.physics.contact({...motion,speed:NaN},.016),/pose and speed must be finite/)
  assert.throws(()=>driver.vehicles.add({...motion,spec:{...spec,waterborne:'no'}}),/waterborne must be a boolean/)
  assert.throws(()=>driver.physics.contact({...motion,spec:{...spec,impactRetention:2}},.016),/impactRetention/)
  assert.throws(()=>road.physics.hullBlocked({...observed,sections:[[]]}),/Invalid compound hull section/)
  host.dispose()
})

test('an overlay can opt in to a touch action without leaking other plugins or held labels',()=>{
  const panel={current:{buttons:{KeyE:'走出'}},actions:()=>[{code:'KeyC',label:'相机',touch:true}],menus:[]}
  assert.deepEqual(touchLabels(panel,{KeyF:'抢占'}),{KeyE:'走出',KeyC:'相机'})
  panel.current=null
  panel.actions=()=>[]
  assert.deepEqual(touchLabels(panel,{KeyE:'互动'}),{KeyE:'互动'})
})

test('released subscriptions stop receiving requests and every response is private',()=>{
  const open=channels()
  const close=[]
  const a=open(fn=>close.push(fn)),b=open(()=>{})
  const value={x:6}
  a.on('signal',()=>value)
  const copy=b.query('signal')
  copy.x++
  assert.equal(value.x,6)
  close.forEach(fn=>fn())
  assert.equal(b.query('signal'),undefined)
})

test('only declared observers can record a platform frame and only while the owner is present',async()=>{
  const g=fixture(),evidence=[]
  g.renderer={domElement:{}}
  let cabin,viewer,outsider
  const host=await example(g,{
    cable:{create(ctx){cabin=ctx;return {platform:{role:'observation',profile:'carriage'}}}},
    window:{requires:['media'],overlays:['observation'],create(ctx){viewer=ctx;return {}}},
    street:{requires:['media'],create(ctx){outsider=ctx;return {}}}
  })
  const queue=ctx=>ctx.media.capture(()=>{evidence.push(ctx.focus.platform.profile);return null})
  assert.throws(()=>queue(viewer),/foreground/)
  assert(cabin.focus.start())
  assert.throws(()=>queue(outsider),/foreground/)
  queue(viewer)
  assert(host.capturing)
  assert(cabin.focus.end())
  assert(!host.capturing)
  host.presented()
  assert.deepEqual(evidence,[])
  assert(cabin.focus.start())
  queue(viewer)
  host.presented()
  assert.deepEqual(evidence,['carriage'])
  host.dispose()
})

test('published records expose only projections and multiple responders see separate requests',async()=>{
  const g=fixture()
  const result={n:3}
  const host=await example(g,{
    first:{requires:['events'],create(ctx){
      ctx.events.on('sample',q=>++q.x)
      return {record:options=>options?.summary?result:{}}
    }},
    last:{requires:['events'],create(ctx){
      ctx.events.on('sample',q=>q.x)
      return {record:()=>ctx.events.collect('sample',{x:4})}
    }}
  })
  assert.deepEqual(host.query('last.record'),[5,4])
  host.query('first.record',{summary:true}).n=0
  assert.equal(result.n,3)
  host.dispose()
  assert.equal(host.query('first.record'),undefined)
})

test('an active menu lock blocks atlas travel, even through an overlay',async()=>{
  const {controlStack}=await import('../../src/engine/focus.js')
  const stack=controlStack()
  const entry={api:{lockMenu:true,platform:{role:'seat'}}}
  const owner=stack.forEntry(entry),camera=stack.forEntry({api:{},overlays:['seat']})
  assert.ok(owner.start()&&camera.start())
  assert.equal(stack.menuLocked,true)
  assert.equal(stack.canTravel,false)
  entry.api.lockMenu=false
  assert.equal(stack.menuLocked,false)
  assert.equal(stack.canTravel,true)
  stack.close()
})

test('a temporary overlay cannot override a travel restriction of the moving platform',async()=>{
  const {controlStack}=await import('../../src/engine/focus.js')
  const stack=controlStack()
  const platform={api:{travel:false,platform:{role:'cab'}}}
  const overlay={api:{},overlays:['cab']}
  const vehicle=stack.forEntry(platform),guest=stack.forEntry(overlay)
  assert.equal(stack.canTravel,true)
  assert.equal(vehicle.start(),true)
  assert.equal(stack.canTravel,false)
  assert.equal(guest.start(),true)
  assert.equal(stack.canTravel,false)
  assert.equal(guest.end(),true)
  assert.equal(stack.canTravel,false)
  assert.equal(vehicle.end(),true)
  assert.equal(stack.canTravel,true)
  stack.close()
  assert.equal(stack.canTravel,false)
})

test('late layer imports do not split the shared archive preparation window',async()=>{
  const order=[]
  const pack={city:{id:'arch'},map:{vehicles:[]},plugins:['street','dock'].map(id=>({
    id,config:{},requires:[],layers:id==='dock'?['slow']:[]
  }))}
  const links=pack.plugins.map(({id})=>({id,
    async load(){return {__catalog,create(){return {}},async prepare(){
      order.push('start '+id)
      await Promise.resolve()
      order.push('end '+id)
    }}},
    layers:{async slow(){await Promise.resolve();order.push('layer');return {layer(){}}}}
  }))
  await preparePlugins(pack,links)
  assert.deepEqual(order,['layer','start street','start dock','end street','end dock'])
})

test('a mounted but idle pointer game cannot intercept free look',async()=>{
  let available=false,ctx
  const runtime=await example(fixture(),{paddle:{create(context){
    ctx=context
    return {directPointer:true,enter(){},actions:()=>available?[{code:'Mouse0',run(){}}]:[]}
  }}})
  assert.equal(runtime.directPointer,false)
  available=true
  assert.equal(runtime.directPointer,true)
  available=false
  assert(ctx.focus.start())
  assert.equal(runtime.directPointer,true)
  ctx.focus.end()
  assert.equal(runtime.directPointer,false)
  runtime.dispose()
})

test('nearby objects win over area prompts even when a city ranks ambient actions first',async()=>{
  for(const reverse of [false,true]){
    const g=fixture()
    let close=true
    const offers=[
      ['weather',{create:()=>({near:()=>({text:'Weather',priority:10,fallback:true})})}],
      ['open',{create:()=>({near:()=>({text:'Open water',priority:11,fallback:true})})}],
      ['shuttle',{create:()=>({near:()=>close?{text:'Shuttle',priority:-2}:null})}]
    ]
    const plugins=await example(g,Object.fromEntries(reverse?offers.reverse():offers))
    assert.equal(plugins.near().text,'Shuttle')
    close=false
    assert.equal(plugins.near().text,'Open water')
    plugins.dispose()
  }
})

test('compositors and private viewports get no independent write path to the album',async()=>{
  const g=fixture()
  const noop=()=>{}
  g.renderer={
    shadowMap:{enabled:true},domElement:{width:1024,height:768},
    getRenderTarget:noop,setRenderTarget:noop,getScissorTest:noop,setScissorTest:noop,
    getViewport:noop,setViewport:noop,getScissor:noop,setScissor:noop,
    getClearColor:noop,setClearColor:noop,getClearAlpha:noop
  }
  let preview,writer,frame,viewport
  const host=await example(g,{
    lobby:{requires:['render'],create(ctx){preview=ctx;return {}}},
    shutter:{requires:['media','composite'],create(ctx){writer=ctx;return {
      composite(value){frame=value;return true}
    }}}
  })
  assert.equal(preview.media,undefined)
  preview.render.viewport(null,value=>{viewport=value})
  assert.equal('capture' in viewport,false)
  assert(writer.focus.start())
  assert(host.composite())
  assert.equal('capture' in frame,false)
  const capture=writer.media.capture
  const evidence=[]
  capture(()=>{evidence.push('pending');return null})
  assert(host.capturing)
  assert(writer.focus.end())
  assert.throws(()=>capture('late',()=>{}),/foreground/)
  assert(writer.focus.start())
  host.presented()
  assert.deepEqual(evidence,[])
  host.dispose()
  assert.throws(()=>capture('late',()=>{}),/foreground/)
})

test('motion and collision hooks need declared capabilities even at rest',async()=>{
  for(const [hook,grant] of [['contact','physics'],['movement','avatar'],['buoyancy','water'],['bodies','vehicles'],['lens','camera'],['framing','camera']]){
    const def=value=>({test:{requires:[],create:()=>({[hook]:value})}})

    await assert.rejects(example(fixture(),def(()=>{})),new RegExp('test: '+hook+' requires '+grant))
    const invalid=def(true)
    invalid.test.requires=[grant]
    await assert.rejects(example(fixture(),invalid),new RegExp('test: '+hook+' must be a function'))
  }
})

test('water support is a side-effect-free query shared by pedestrians and vehicles',async()=>{
  let shore,updates=0
  const observer={requires:['water'],create:ctx=>{shore=ctx.water;return {}}}
  const gait={requires:['avatar','water'],create:()=>({
    movement(){updates++},
    buoyancy:(x,z)=>x===42?1:x>0&&z<0
  })}
  await assert.rejects(example(fixture(),{tank:{requires:['water'],create:()=>({buoyancy:()=>true})}}),/tank: buoyancy requires movement/)
  const dry=await example(fixture(),{observer})
  assert.equal(shore.canFloat(1,-2),false)
  dry.dispose()
  const wet=await example(fixture(),{observer,gait})
  assert.equal(shore.canFloat(-1,-2),false)
  assert.equal(shore.canFloat(1,-2),true)
  assert.throws(()=>shore.canFloat(42,5),/gait.buoyancy/)
  assert.throws(()=>shore.canFloat({},5),/finite water position/)
  assert.equal(updates,0)
  wet.dispose()
})

test('bad patches stop at the responsible plugin before they can corrupt a pose',async()=>{
  let movement,contact
  const g=fixture()
  const host=await example(g,{
    current:{requires:['avatar','physics'],create:()=>({movement:()=>movement,contact:()=>contact})}
  })
  const body={position:{x:1,y:2,z:3},speed:5}
  for(movement of [{vertical:Infinity},{speed:'walk'},{heading:NaN},{position:{}},false,[]])
    assert.throws(()=>host.movement({},.02),/current.movement returned an invalid/)
  for(contact of [{position:{x:1,z:2}},{position:{x:1,y:0,z:NaN}},{shake:Infinity},{yaw:null},{kind:'boat'}])
    assert.throws(()=>host.contact(null,body,.02),/current.contact returned an invalid/)
  movement={vertical:1,heading:0}
  assert.deepEqual(host.movement({},.02),movement)
  contact={position:{x:2,y:2,z:2},speed:0,shake:undefined}
  const result=host.contact(null,body,.02)
  contact.position.x=0
  assert.equal(result.position.x,2)
  assert.equal(body.position.x,1)
  assert.equal(result.speed,0)
  host.dispose()
})

test('scenery releases extras on unmount and after a failed activation',async()=>{
  for(const fail of [true,false]){
    const g=fixture()
    const extras=new Set()
    const scene=g.map
    const plugin={id:'parade',config:{},requires:[],layers:['marchers']}
    g.pack.plugins=[plugin]
    const mount=await preparePlugins(g.pack,[{
      id:plugin.id,load:async()=>({__catalog,create(){
        if(fail)throw Error('Parade cancelled')
        return {}
      }}),
      layers:{marchers:async()=>({layer(map,{onDispose}){
        assert.equal(map,scene)
        extras.add('drummer')
        onDispose(()=>extras.delete('drummer'))
        return {}
      }})}
    }])
    if(fail)assert.throws(()=>mount(g),/Parade cancelled/)
    else{
      const runtime=mount(g)
      assert(extras.has('drummer'))
      runtime.dispose()
    }
    assert.equal(extras.size,0)
  }
})

test('location labels receive detached points and an unused view cannot move the camera',async()=>{
  const g=fixture()
  g.p.set(3,2,1)
  let observed
  const host=await example(g,{
    marker:{create:()=>({at(point){observed=point;return 'Here'}})},
    sky:{requires:['camera'],create:()=>({ambientEye(view){view.position.y=-16;return false}})}
  })
  assert.equal(host.at(g.p),'Here')
  assert.deepEqual(observed,{x:3,y:2,z:1})
  assert.throws(()=>{observed.x=0},TypeError)
  assert.equal(g.p.x,3)
  host.ambientEye(g.camera,.016)
  assert.equal(g.camera.position.y,0)
  host.dispose()
})

test('an opt-in menu can use only grouped, currently available actions and never warms previews on a walk',async()=>{
  let current,choose,looks=0,runs=0
  const g=fixture()
  const host=await example(g,{
    palette:{create:()=>({menus({choices}){
      choose=choices
      const cards=choices('music-stands')
      return cards.length?[{id:'garden',label:'Garden',touch:'Pick'}]:[]
    }})},
    orchestra:{requires:['camera'],create(ctx){
      current=ctx
      return {preferences:['follow'],enter(){},actions:()=>[
        {code:'KeyI',label:'Inspect',run:()=>assert.fail()},
        {code:'Digit8',label:'Look',group:'music-stands',touch:false,
          get image(){looks++;return 'preview'},run:()=>++runs}
      ]}
    }}
  })
  assert.deepEqual([...host.preferences],['follow'])
  assert.equal(touchLabels(host,{})['menu-garden'],'Pick')
  assert.deepEqual(choose('drums'),[])
  const rows=choose('music-stands')
  assert.equal(looks,0)
  assert.equal(rows.length,1)
  assert.equal(rows[0].image,'preview')
  assert.equal(looks,1)
  rows[0].run()
  assert.equal(runs,1)
  assert(current.focus.start())
  assert.equal(host.menus.length,0)
  assert.equal(rows[0].run(),false)
  host.dispose()
  assert.equal(runs,1)
})

test('traffic alone has no follow preferences and a preference needs a camera',async()=>{
  const g=fixture()
  const traffic=await example(g,{buses:{requires:['vehicles'],create:()=>({})}})
  assert.equal(traffic.preferences.size,0)
  traffic.dispose()
  await assert.rejects(example(g,{roads:{create:()=>({preferences:['follow']})}}),/camera preference/)
})

test('stage resolution tracks the backing store without exposing the renderer or canvas',async()=>{
  const g=fixture()
  let stage
  g.renderer={domElement:{width:1280,height:720}}
  const host=await example(g,{dune:{requires:['stage'],create(ctx){stage=ctx.stage;return {}}}})
  assert(!Object.hasOwn(stage,'guest'))
  const first=stage.resolution
  assert.deepEqual(first,{width:1280,height:720})
  assert.throws(()=>{first.height=5},TypeError)
  g.renderer.domElement.height=360
  assert.equal(first.height,720)
  assert.equal(stage.resolution.height,360)
  host.dispose()
})

test('a touch menu replaces only its own grouped buttons while it is available',()=>{
  const group='arrivals'
  const host={menus:[],actions:()=>[
    {group,code:'Digit7',touch:true,label:'Parcel'},
    {group:'departures',code:'Digit0',touch:true,label:'Post'},
    {group,code:'KeyD',touch:false,label:'Unavailable'}
  ]}
  assert.deepEqual(touchLabels(host,{}),{Digit7:'Parcel',Digit0:'Post'})
  host.menus=[{id:'inbox',touchGroup:group,label:'Inbox'}]
  assert.deepEqual(touchLabels(host,{}),{Digit7:'Parcel',Digit0:'Post'})
  host.menus[0].touch='Inbox'
  assert.deepEqual(touchLabels(host,{}),{Digit0:'Post','menu-inbox':'Inbox'})
})

test('weather reads do not grant jumps and only the clock owner can preview changes',async()=>{
  const world=fixture()
  let view
  await example(world,{reader:{requires:['weather'],create(ctx){view=ctx;return {}}}})
  assert.equal(view.weather().hour,12)
  assert.equal(view.clock,undefined)
  assert.equal(view.weather.setHour,undefined)
  await assert.rejects(example(fixture(),{time:{requires:['clock'],create:()=>({})}}),/writable clock.*time/)
  const host=fixture()
  const sky={modes:['fog'],rates:[0,3],hour:4}
  host.map.clock={read:()=>sky,write(patch){Object.assign(sky,patch);return true}}
  let api,broken=false
  const runtime=await example(host,{
    light:{requires:['clock'],create(ctx){
      api=ctx
      assert.equal(ctx.clock.set({hour:2}),true)
      return {menus:()=>[{mount(){
        if(broken)throw Error('closed')
        assert.equal(ctx.clock.set({mode:'fog',rate:3}),true)
      }}]}
    }},
    other:{create:()=>({menus:()=>[{mount(){}}]})}
  })
  const jump=()=>api.clock.set({hour:9})
  assert(Object.isFrozen(api.clock.read().modes))
  assert.throws(jump,/ownership/)
  const unrelated=runtime.menus[1].mount()
  assert.throws(jump,/ownership/)
  unrelated.dispose()
  const handle=runtime.menus[0].mount()
  assert.equal(sky.rate,3)
  assert.equal(api.clock.set({month:6}),false)
  sky.months=[6,9,12]
  assert(api.clock.set({month:6}))
  for(const month of [0,1,9.05,'9',13,undefined]){
    assert.equal(api.clock.set({month,hour:7}),false)
  }
  assert.equal(sky.month,6)
  assert(Object.isFrozen(api.clock.read().months))
  for(const bad of [{mode:'unknown'},{hour:-1},{hour:24},{rate:NaN},{rate:11},{other:true},{hour:12,mode:'invalid'}]){
    assert.equal(api.clock.set(bad),false)
  }
  assert.equal(sky.hour,2)
  handle.dispose()
  assert.throws(jump,/ownership/)
  broken=true
  assert.throws(()=>runtime.menus[0].mount(),/closed/)
  assert.throws(jump,/ownership/)
  assert(api.focus.start())
  assert(jump())
  assert.equal(sky.hour,9)
  api.focus.end()
  runtime.dispose()
  assert.throws(jump,/ownership/)
})

test('only declared world grants render scenery, and each closes with its scope',async t=>{
  const g=fixture(),previous={},target={},worldDraws=[],copies=[]
  let bound=previous,screen='previous world frame'
  const doc=globalThis.document
  t.after(()=>{
    if(doc)globalThis.document=doc
    else delete globalThis.document
  })
  globalThis.document={createElement:()=>({
    remove(){},toDataURL:()=>'data:image/webp',
    getContext:()=>({clearRect(){},drawImage(){copies.push(screen)},
      createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){}})
  })}
  g.renderer={
    shadowMap:{enabled:true,autoUpdate:true},domElement:{width:1024,height:768},
    getRenderTarget:()=>bound,setRenderTarget:value=>{bound=value},
    render(scene,camera){
      if(scene===g.scene)worldDraws.push({scene,camera,bound})
      if(!bound)screen=scene===g.scene?'scoped world':'private preview'
    },
    getScissorTest(){},setScissorTest(){},getViewport(){},setViewport(){},
    getScissor(){},setScissor(){},getClearColor(){},setClearColor(){},getClearAlpha(){},
    getSize:()=>({x:1024,y:768}),getPixelRatio:()=>1,clear(){screen='clear'},
    readRenderTargetPixels(_target,_x,_y,_w,_h,pixels){pixels.fill(255)}
  }
  let preview,local,scenic,scenicFrame,windowed
  const host=await example(g,{
    preview:{requires:['render'],create(ctx){preview=ctx;return {}}},
    portrait:{requires:['composite'],create(ctx){local=ctx;return {
      composite(frame){assert.equal(frame.world,undefined);assert.equal(frame.hideAvatar,undefined)}
    }}},
    mirror:{requires:['composite','world-composite','render'],create(ctx){scenic=ctx;return {
      composite(frame){scenicFrame=frame;frame.world(g.camera,target)}
    }}},
    cabin:{requires:['render','world-viewport'],create(ctx){windowed=ctx;return {
      menus:()=>[{id:'interior',mount(){}}]
    }}}
  })
  assert.equal(preview.render.worldViewport,undefined)
  preview.render.viewport(null,frame=>{
    assert.equal(frame.world,undefined)
    assert.equal(frame.hideAvatar,undefined)
    assert.throws(()=>frame.render(g.scene,g.camera,target),/declared world grant/)
    assert.throws(()=>frame.render(new Scene(),g.camera),/requires a render target/)
    assert.throws(()=>frame.overlay(new Scene(),g.camera),/cannot draw a canvas overlay/)
  })
  assert.throws(()=>preview.render.image(target),/private render target/)
  assert.throws(()=>preview.render.environment(g.scene),/declared world grant/)
  const card={width:2,height:2}
  preview.render.viewport(null,frame=>frame.render(new Scene(),g.camera,card))
  assert.equal(preview.render.image(card),'data:image/webp')
  const slot={isConnected:true,prepend(){},getBoundingClientRect:()=>({width:50,height:40})}
  preview.render.viewport(slot,()=>{})
  assert.deepEqual(copies,['clear'],'An empty preview must never copy the previous world frame')
  assert.throws(()=>windowed.render.worldViewport(slot,()=>{}),/open menu/)
  assert(local.focus.start())
  host.composite()
  assert.deepEqual(worldDraws,[])
  assert(local.focus.end())

  assert(scenic.focus.start())
  host.composite()
  assert.deepEqual(worldDraws,[{scene:g.scene,camera:g.camera,bound:target}])
  assert.equal(g.renderer.getRenderTarget(),previous)
  assert.equal(g.renderer.shadowMap.autoUpdate,true)
  assert.throws(()=>scenicFrame.world(g.camera,target),/expired/)
  scenic.render.viewport(null,frame=>frame.render(new Scene(),g.camera,target))
  assert.throws(()=>scenic.render.image(target),/private render target/)
  assert(scenic.focus.end())

  const menu=host.menus.find(m=>m.id==='interior').mount({contains:node=>node===slot})
  assert.throws(()=>windowed.render.worldViewport({...slot},assert.fail),/open menu/)
  windowed.render.worldViewport(slot,frame=>frame.world(g.camera))
  assert.deepEqual(copies,['clear','scoped world'])
  assert.deepEqual(worldDraws.at(-1),{scene:g.scene,camera:g.camera,bound:null})
  menu.dispose()
  assert.throws(()=>windowed.render.worldViewport(slot,()=>{}),/open menu/)
  host.dispose()
  assert.throws(()=>preview.render.viewport(null,assert.fail),/closed/)
})

test('world depth gets one detached sample during a matching active capture',async()=>{
  const g=fixture(),previous={},seen=[]
  let bound=previous,shooting,observer,stranger
  g.renderer={
    shadowMap:{autoUpdate:true},domElement:{},
    getRenderTarget:()=>bound,setRenderTarget:value=>{bound=value},
    render(scene,camera){seen.push({scene,camera,bound})},
    readRenderTargetPixels(_target,_x,_y,_w,_h,pixels){pixels.fill(0);pixels[3]=255}
  }
  const grant=['media','world-depth']
  const host=await example(g,{
    parent:{requires:['media'],create(ctx){shooting=ctx;return {platform:{role:'observation',profile:'gate'}}}},
    observer:{requires:grant,overlays:['observation'],create(ctx){observer=ctx;return {}}},
    stranger:{requires:grant,create(ctx){stranger=ctx;return {}}}
  })
  const crop={x:.5,y:.5,width:.5,height:.5}
  const observe=()=>observer['world-depth'].sample(crop)
  assert.equal(shooting['world-depth'],undefined)
  assert.throws(observe,/requires an active capture/)
  assert(shooting.focus.start())
  assert.throws(observe,/requires an active capture/)
  shooting.media.capture(()=>{
    assert.throws(()=>stranger['world-depth'].sample(crop),/requires an active capture/)
    assert.throws(()=>observer['world-depth'].sample({...crop,width:2}),/normalized view coordinates/)
    const data=observe()
    assert.equal(data.columns*data.rows,data.distances.length)
    assert(Math.abs(data.distances[0]-g.camera.near)<1e-6)
    assert(Number.isNaN(data.distances[1]))
    data.distances[0]=109
    assert.throws(observe,/requires an active capture/)
    return null
  })
  host.presented()
  assert.equal(seen.length,2)
  assert.equal(seen[0].scene,g.scene)
  assert.equal(seen[0].camera,g.camera)
  assert.notEqual(seen[0].bound,previous)
  assert.equal(bound,previous)
  assert.equal(g.renderer.shadowMap.autoUpdate,true)
  assert.throws(observe,/requires an active capture/)
  assert(shooting.focus.end())
  host.dispose()
  assert.throws(observe,/requires an active capture/)
})

test('only registered site actions and near providers advertise walk-up interaction',async()=>{
  for(const [api,offers,book] of [[{},false,false],[{collection(){}},false,true],[{near(){}},true,false],[{enter(){}},true,false]]){
    const host=await example(fixture(),{sample:{create:()=>api}})
    assert.equal(host.hasInteraction,offers)
    assert.equal(host.hasCollection,book)
    host.dispose()
  }
})

test('the atlas requires navigation and a screen cannot silently accept an unrendered guest',async()=>{
  const atlas={}
  const defs=(requires,value)=>({art:{requires,create:()=>({atlas:value})}})
  await assert.rejects(example(fixture(),defs([],atlas)),/art: atlas requires navigation/)
  await assert.rejects(example(fixture(),defs(['navigation'],false)),/art: atlas must be an object/)
  const host=await example(fixture(),defs(['navigation'],atlas))
  assert.deepEqual(host.atlas,[atlas])
  host.dispose()
  const {frameCast}=await import('../../src/models/people/cast.js')
  const first=frameCast(),other=frameCast()
  assert.throws(()=>first.submit({x:2,z:0}),/positioned guest/)
  const pose={x:4,y:1,z:2}
  first.submit(pose)
  assert.deepEqual(first.poses,[pose])
  assert.deepEqual(other.poses,[])
  first.beginFrame()
  assert.deepEqual(first.poses,[])
})
