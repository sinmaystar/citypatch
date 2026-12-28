import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {after,before,test} from 'node:test'
import {build} from 'esbuild'
import {launch} from './launch.mjs'

const out='test/output/atlas'
let browser,bundle

function rehearsal(atlasPage,populateAtlas,atlasOf,Journey,services,networkOf,flightFixture,singaporeGuidance){
  const panel=document.querySelector('main')
  const start={x:-3074,y:2,z:-1295}
  const stops=[
    {code:'X1',name:'Bay',zh:'湾畔',x:start.x,z:start.z,d:0,index:0},
    {code:'X2',name:'Street',zh:'市街',x:-4193,z:-930,d:1180,index:1}
  ].map(q=>{
    const entrance={x:q.x,z:q.z,y:2,yaw:0}
    return {...q,entrance,gates:[entrance]}
  })
  const line={id:'X',color:0x127e90,count:2,length:1180,stations:stops,
    sample(d,side,out){return Object.assign(out,{x:start.x-1119*d/1180,z:start.z+365*d/1180})}}
  const notes=[],arrivals=[],menus=[]
  let complete,handle,allow=true,accept=true,standard=false
  const g={
    p:{...start},yaw:0,active:true,down:false,city:{},
    map:{spawn:{...start,name:'海旁起点'},bounds:{west:-4700,east:-2800,north:-1800,south:-700},
      lots:[],blocks:[],courts:{all:[]},plants:[],stops:[{id:'data-lookout',name:'海岸观景点',
        description:'由城市声明提供',x:-3750,z:-1750,yaw:0},
        {id:'harbour-gate',name:'港口大门',description:'港口入口',x:-3780,z:-1734,yaw:.5}]},
    sg:{blocks:new Map(),dest:{'Example Lane':[-3300,-1230]},cover:()=>0,
      land:()=>-.5,surface:()=>-.01,water:()=>0,road:()=>null,inside:()=>null},
    space:{height:()=>2},
    places:{
      list:[{id:'workroom',area:{x:-3081,z:-1301,hx:2,hz:1},entry:{name:'练习作坊',en:'Open Workshop',x:-3081,y:2,z:-1301,raw:true}}],
      prepare(row){
        if(row.id!=='place-workroom')return
        return new Promise(resolve=>{complete=resolve})
      }
    },
    notify:text=>notes.push(text),
    arrive(row,onReject){
      arrivals.push({id:row.id,x:row.x,y:row.y,z:row.z,raw:row.raw})
      if(accept)Object.assign(g.p,row)
      else onReject('落点有障碍')
      return accept
    }
  }
  g.pack={map:g.map,labels:{tables:{en:{'map.spawn.name':'Waterfront start','map.stops.data-lookout.name':'Shore Lookout',
    'map.stops.harbour-gate.name':'Harbour Gate'}}}}
  g.guidance=singaporeGuidance(g.sg)
  g.markRoute=point=>{
    g.waypoint=point&&{...point,y:point.y??g.space.height(point.x,point.z)}
    g.guidance.update({goal:point,origin:g.p,mode:'walk',road:false,time:0})
  }
  const ctx={get player(){return g.p},notify:g.notify,navigation:{mark:point=>{g.waypoint=point}}}
  const network=networkOf({lines:[line]}, {})
  services(network)
  const rail=atlasOf(ctx,network,new Journey(ctx,network),()=>undefined)
  const plannedLayer=Object.assign(Object.create(rail),{
    footprints:[{x:-3580,z:-1595,width:42,length:38,tint:'#ef360b'}],
    markers:[{x:-3586,z:-1675,radius:5,color:'#d301eb'}]
  })
  const pin=flightFixture.destinations[0]
  const shared={...pin,id:'plugin-tour:roof',plugin:'tour',name:'Shared rooftop',en:'Shared rooftop'}
  const gate={id:'plugin-tour:meeting',plugin:'tour',name:'港口会面',
    aliases:['Harbour Meeting'],x:-3780,z:-1734,yaw:.5}
  const menu={id:'logbook',atlasLabel:'城市行程 ↗'}
  const candidates={
    atlas:[plannedLayer,...flightFixture.atlas],destinations:[shared,pin,gate],menus:[menu],
    describe(row){return row.place?{...row,label:'灯光可开关'}:flightFixture.describe(row)},
    get canTravel(){return allow}
  }
  g.plugins=candidates
  function dismiss(){
    handle?.dispose()
    panel.hidden=true
  }
  function open(study){
    handle?.dispose()
    panel.hidden=false
    const menu=id=>{menus.push(id);dismiss()}
    if(standard){
      panel.innerHTML='<div id="chart"><canvas></canvas></div><p id="tip"></p><section id="places"></section>'
      handle=populateAtlas(g,dismiss,menu,study)
    }else handle=atlasPage(g,panel,dismiss,menu,study)
  }
  document.querySelector('#open').onclick=()=>open()
  document.querySelector('#close').onclick=dismiss
  return {
    open,complete:()=>complete(),
    standard(survey){
      standard=true
      if(survey)g.map.data={grid:{x:-4700,z:-1800,width:240,height:150},
        classes:new Uint8Array(36000),dem:new Float32Array(36000),ways:[],blocks:new Map(),dest:{}}
      open()
    },
    block(){allow=false},
    reject(){accept=false},
    unblock(){accept=true},
    hidePlugins(){
      candidates.atlas=[]
      candidates.destinations=[]
      candidates.menus=[]
    },
    state:()=>({notes,arrivals,menus,waypoint:g.waypoint,current:rail.current})
  }
}

before(async()=>{
  const {outputFiles}=await build({
    stdin:{
      resolveDir:process.cwd(),
      contents:`
        import {atlasPage} from './cities/singapore/travel/atlas.js'
        import {populateAtlas} from './src/client/atlas.js'
        import {singaporeGuidance} from './cities/singapore/transit/roadnet.js'
        import {runFlight} from './plugins/flight/support.mjs'
        import {atlasOf} from './plugins/rail/atlas-hud.js'
        import {Journey} from './plugins/rail/journey.js'
        import {services} from './plugins/rail/service.js'
        import {networkOf} from './plugins/rail/network.js'
        import flight from './cities/singapore/plugins/flight.json'
        const {runtime}=runFlight({config:flight.config,sites:flight.sites})
        window.atlasRehearsal=(${rehearsal.toString()})(atlasPage,populateAtlas,atlasOf,Journey,services,networkOf,runtime,singaporeGuidance)
      `
    },
    write:false,bundle:true,loader:{'.jpg':'dataurl'}
  })
  bundle=outputFiles[0].text
  mkdirSync(out,{recursive:true})
  browser=await launch()
})

after(async()=>browser?.close())

async function run(t,touch=false){
  const page=await browser.newPage({viewport:touch?{width:393,height:852}:{width:1150,height:850},hasTouch:touch})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
  await page.setContent(`
    <style>
      .explorer{display:grid;grid-template-columns:520px 550px;gap:12px}
      #islandMap,#chart canvas{display:block;width:520px;height:410px}
      #results{max-height:360px;overflow:auto;display:grid}
      @media(max-width:500px){.explorer{grid-template-columns:100%}#islandMap{width:100%;height:240px} #results{max-height:120px}}
    </style>
    <button id="open">打开地图</button><button id="close">退出地图</button><main hidden></main>
  `)
  await page.evaluate(bundle)
  if(touch)await page.tap('#open')
  else await page.click('#open')
  return page
}

const inspect=page=>page.evaluate(()=>window.atlasRehearsal.state())

test('the atlas opens at the start, finds Chinatown and pins a venue using the current route',async t=>{
  const page=await run(t)
  assert.equal(await page.locator('.choice strong').textContent(),'海旁起点')
  assert.equal(await page.locator('#finder #results [data-stop="start"]').count(),1)
  assert.equal(await page.locator('[data-stop="chinatown"]').count(),1)
  await page.fill('#streetQuery','Chinatown')
  assert.equal(await page.locator('.choice strong').textContent(),'牛车水')
  await page.fill('#streetQuery','Example Lane')
  assert.equal(await page.locator('.choice strong').textContent(),'Example Lane')
  await page.fill('#streetQuery','1.28410, 103.86459')
  assert.equal(await page.locator('.choice strong').textContent(),'1.28410, 103.86459')
  await page.fill('#streetQuery','Flight Deck')
  await page.locator('[data-stop="plugin-flight-flight-deck"]').click()
  assert.match(await page.locator('.choice small').textContent(),/自由飞行 · 南岬飞行甲板/)
  await page.screenshot({path:out+'/search.png'})
  await page.click('#route')
  assert.equal(await page.locator('main').isVisible(),false)
  const result=await inspect(page)
  assert.equal(result.waypoint.name,'南岬航母')
  assert.equal(result.waypoint.y,4.5)
  assert.deepEqual(result.arrivals,[])
  assert.match(result.notes.at(-1),/直线指引/)
  await page.click('#open')
  assert.equal(await page.locator('.choice strong').textContent(),'南岬航母')
  await page.click('#unmark')
  assert.equal((await inspect(page)).waypoint,null)
  await page.getByRole('button',{name:'城市行程 ↗'}).click()
  assert.deepEqual((await inspect(page)).menus,['logbook'])
})

test('both atlases visit city-data stops and return to the declared spawn',async t=>{
  const page=await run(t)
  await page.fill('#streetQuery','Shore Lookout')
  assert.equal(await page.locator('.choice strong').textContent(),'海岸观景点')
  await page.click('#travel')
  assert.equal((await inspect(page)).arrivals.at(-1).id,'stop-data-lookout')
  await page.click('#open')
  await page.fill('#streetQuery','Waterfront start')
  await page.click('#travel')
  assert.equal((await inspect(page)).arrivals.at(-1).id,'start')
  await page.evaluate(()=>window.atlasRehearsal.standard())
  await page.click('[data-stop="stop-data-lookout"]')
  assert.equal((await inspect(page)).arrivals.at(-1).id,'stop-data-lookout')
  await page.click('#open')
  await page.evaluate(()=>window.atlasRehearsal.reject())
  const destination=page.locator('[data-stop="start"]')
  await destination.click()
  assert.equal(await page.locator('main').isVisible(),true)
  assert.equal(await page.locator('#tip').textContent(),'落点有障碍')
  assert(await destination.evaluate(node=>document.activeElement===node))
  await page.evaluate(()=>window.atlasRehearsal.unblock())
  await destination.click()
  assert.equal(await page.locator('main').isVisible(),false)
  assert.equal((await inspect(page)).arrivals.at(-1).id,'start')
})

test('both atlas searches keep shared pin IDs and the city and plugin aliases',async t=>{
  const page=await run(t)
  const shared='[data-stop="stop-harbour-gate"][data-destination="plugin-tour:meeting"]'
  const queries=['stop-harbour-gate','plugin-tour:meeting','Harbour Gate','Harbour Meeting']
  for(const query of queries){
    await page.fill('#streetQuery',query)
    assert.equal(await page.locator('#results '+shared).count(),1,query)
    assert.equal(await page.locator('.choice strong').textContent(),'港口会面')
  }
  await page.evaluate(()=>window.atlasRehearsal.standard(true))
  for(const query of queries){
    await page.fill('#places input[type="search"]',query)
    assert.equal(await page.locator('#places '+shared).count(),1,query)
  }
})

test('study uses the exact package destination before a row with the same pose',async t=>{
  const page=await run(t)
  await page.evaluate(()=>window.atlasRehearsal.open({
    id:'plugin-flight-flight-deck',plugin:'flight',x:41.54,y:4.5,z:178.31,name:'Fallback label'
  }))
  assert.equal(await page.locator('.choice strong').textContent(),'南岬航母')
  await page.click('#travel')
  assert.equal((await inspect(page)).arrivals[0].id,'plugin-flight-flight-deck')
})

test('the map plans a rail trip through an enabled layer and clears both plan and guidance',async t=>{
  const page=await run(t)
  await page.getByRole('button',{name:'地铁线路'}).click()
  await page.fill('#streetQuery','X2')
  assert.equal(await page.locator('[data-stop="rail-x2"]').count(),1)
  assert.match(await page.locator('.itinerary').textContent(),/湾畔 → 市街/)
  await page.screenshot({path:out+'/rail-preview.png'})
  await page.getByRole('button',{name:'乘 1 站'}).click()
  assert.equal(await page.locator('main').isVisible(),false)
  const result=await inspect(page)
  assert.equal(result.waypoint.code,'X1')
  assert.equal(result.current.code,'X2')
  await page.click('#open')
  assert.equal(await page.locator('.choice strong').textContent(),'市街站')
  await page.click('#unmark')
  assert.equal((await inspect(page)).current,undefined)
  assert.equal((await inspect(page)).waypoint,null)
})

test('both atlas clients show the same contributed marker, footprint, planner and menu',async t=>{
  const page=await run(t)
  const documentPixels=async selector=>page.locator(selector).evaluate(canvas=>{
    const rgba=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
    const count=[0,0]
    for(let i=0;i<rgba.length;i+=4){
      const [r,g,b]=rgba.subarray(i,i+3)
      if(r===211&&g===1&&b===235)count[0]++
      if(r===239&&g===54&&b===11)count[1]++
    }
    return count
  })
  const island=await documentPixels('#islandMap')
  assert(island.every(n=>n>2),'Island marker and footprint pixels: '+island)
  await page.evaluate(()=>window.atlasRehearsal.standard())
  const standard=await documentPixels('#chart canvas')
  assert(standard.every(n=>n>2),'Standard marker and footprint pixels: '+standard)
  await page.evaluate(()=>window.atlasRehearsal.open({
    id:'plugin-flight-flight-deck',plugin:'flight',x:41.54,y:4.5,z:178.31,name:'Fallback label'
  }))
  assert.equal(await page.locator('#places .selected').getAttribute('data-destination'),'plugin-flight-flight-deck')
  assert.equal(await page.locator('[data-stop="place-workroom"] span').textContent(),'灯光可开关')
  await page.locator('[data-atlas-menu="logbook"]').click()
  assert.deepEqual((await inspect(page)).menus,['logbook'])
  await page.click('#open')
  await page.locator('[data-atlas-layer="rail"]').click()
  await page.locator('[data-stop="rail-x2"]').click()
  assert.match(await page.locator('.itinerary').textContent(),/湾畔 → 市街/)
  await page.getByRole('button',{name:'乘 1 站'}).click()
  assert.equal((await inspect(page)).waypoint.code,'X1')
  assert.equal((await inspect(page)).current.code,'X2')
})

test('rapid arrival uses the authored pose and rejects blocked or dismissed arrivals',async t=>{
  const page=await run(t)
  await page.fill('#streetQuery','Flight Deck')
  await page.click('#travel')
  assert.equal(await page.locator('main').isVisible(),false)
  assert.deepEqual((await inspect(page)).arrivals,[{
    id:'plugin-flight-flight-deck',x:41.54,y:4.5,z:178.31,raw:true
  }])
  await page.click('#open')
  await page.fill('#streetQuery','Open Workshop')
  assert.match(await page.locator('.choice small').textContent(),/灯光可开关/)
  await page.click('#travel')
  assert.equal(await page.locator('#travel').getAttribute('aria-busy'),'true')
  await page.click('#close')
  await page.evaluate(()=>window.atlasRehearsal.complete())
  assert.equal((await inspect(page)).arrivals.length,1)
  await page.click('#open')
  await page.evaluate(()=>window.atlasRehearsal.reject())
  await page.fill('#streetQuery','Chinatown')
  await page.click('#travel')
  assert.equal(await page.locator('main').isVisible(),true)
  assert.equal((await inspect(page)).arrivals.length,2)
  assert.equal(await page.locator('.arrivalFeedback').textContent(),'落点有障碍')
  assert.equal(await page.locator('#travel').evaluate(node=>document.activeElement===node),true)
  assert.equal((await inspect(page)).notes.filter(n=>n.startsWith('已抵达')).length,1)
  await page.evaluate(()=>window.atlasRehearsal.block())
  await page.fill('#streetQuery','海旁起点')
  assert.equal(await page.locator('#travel').isDisabled(),true)
  assert.equal((await inspect(page)).arrivals.length,2)
})

test('a study focuses an authored place and an edition without plugins has no plugin controls',async t=>{
  const page=await run(t)
  await page.evaluate(()=>{
    const fixture=window.atlasRehearsal
    fixture.hidePlugins()
    fixture.open({name:'新的考察点',x:-4193.2,z:-930.4})
  })
  assert.equal(await page.locator('.choice strong').textContent(),'新的考察点')
  assert.equal(await page.locator('.atlasLayers button,.openBook,[data-plugin]').count(),0)
  assert.equal(await page.locator('.atlasAction').isVisible(),false)
  await page.fill('#streetQuery','Flight Deck')
  assert.match(await page.locator('#results').textContent(),/未找到/)
  assert.equal(await page.locator('.choice strong').textContent(),'新的考察点')
  await page.fill('#streetQuery','Chinatown')
  await page.click('#travel')
  assert.equal((await inspect(page)).arrivals[0].id,'chinatown')
})

test('touch selects a station and starts its itinerary',async t=>{
  const page=await run(t,true)
  await page.getByRole('button',{name:'地铁线路'}).tap()
  await page.locator('[data-stop="rail-x2"]').tap()
  await page.screenshot({path:out+'/rail-touch.png'})
  await page.getByRole('button',{name:'乘 1 站'}).tap()
  assert.equal(await page.locator('main').isVisible(),false)
  assert.equal((await inspect(page)).current.code,'X2')
})
