import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {localizePack} from '../../src/engine/city-text.js'
import {resolveLocale,translator} from '../../src/engine/locale.js'

test('language preference, script and region are independent of city selection',()=>{
  for(const [expected,...codes] of [
    ['en','en-GB','EN-us','ko-KR','fr'],
    ['zh-CN','zh','zh-CN','zh-Hans','zh-Hans-TW','zh-SG'],
    ['zh-TW','zh-HK','zh-Hant-CN','zh-Hant','zh_MO','zh-tw']
  ]){
    for(const tag of codes)assert.equal(resolveLocale([tag]),expected,tag)
  }
  assert.equal(resolveLocale(['ja','zh-Hant','en-US']),'zh-TW')
  assert.equal(resolveLocale(['en'],'zh-CN'),'zh-CN')
  assert.equal(resolveLocale(['zh-Hant'],'it'),'zh-TW')
  assert.equal(resolveLocale([]),'en')
})

const words={
  en:{points:{one:'{name} won {count} point',other:'{name} won {count} points'},name:'{name}'},
  'zh-CN':{points:{other:'{name}得{count}分'}},
  'zh-TW':{points:{other:'{name}獲得 {count} 分'}}
}

test('namespace, numbers, names, plural categories and lists are scoped to the formatter',()=>{
  const en=translator('plugin:race',words,'en',assert.fail)
  const cn=translator('plugin:race',words,'zh-CN',assert.fail)
  const tw=translator('plugin:race',words,'zh-TW',assert.fail)
  const other=translator('city:river',{en:{name:'Station {name}'}},'en',assert.fail)
  assert.equal(en('points',{name:'Lee',count:1}),'Lee won 1 point')
  assert.equal(en('points',{name:'Jan',count:1234}),'Jan won 1,234 points')
  assert.equal(cn('points',{name:'林',count:3}),'林得3分')
  assert.equal(tw('points',{name:'林',count:3}),'林獲得 3 分')
  assert.equal(en('name',{name:'$& {count}'}),'$& {count}')
  assert.equal(other('name',{name:'M'}),'Station M')
  assert.equal(en.list(['Kent','Bay']),'Kent and Bay')
  assert.equal(en.number(1.299,{maximumFractionDigits:1}),'1.3')
  assert(Object.isFrozen(en))
})

test('missing translation falls back to English plural forms, emits scoped diagnostics once',()=>{
  const issues=[]
  const t=translator('city:port',{en:words.en,'zh-CN':{}},'zh-CN',message=>issues.push(message))
  for(let i=0;i<3;i++)assert.equal(t('points',{name:'Sam',count:1}),'Sam won 1 point')
  assert.equal(issues.length,1)
  assert.match(issues[0],/city:port.*zh-CN.*points.*en/)
  assert.equal(t('name'),'{name}')
  assert.match(issues.at(-1),/name.*missing parameter/)
  assert.equal(t('toString'),'[city:port.toString]')
  assert.match(issues.at(-1),/English fallback/)
})


test('field templates preserve named placeholders and use the normal missing-key fallback',()=>{
  const issues=[]
  const t=translator('city:port:plugin:walk',{
    en:{found:'Meet {guide} at {time}',sun:'Sunrise at {time}'},
    'zh-TW':{found:'{time} 和 {guide} 會合，再找 {guide}'}
  },'zh-TW',notice=>issues.push(notice))
  assert.equal(t.template('found'),'{time} 和 {guide} 會合，再找 {guide}')
  assert.deepEqual(issues,[])
  assert.equal(t('found',{guide:'林',time:'08:30'}),'08:30 和 林 會合，再找 林')
  assert.equal(t.template('sun'),'Sunrise at {time}')
  assert.equal(t('sun',{time:'06:14'}),'Sunrise at 06:14')
  assert.deepEqual(issues,['[CityPatch i18n] city:port:plugin:walk / zh-TW / sun — missing translation, using en'])
  assert.equal(t('sun'),'Sunrise at {time}')
  assert.match(issues.at(-1),/sun.*missing parameter time/)
})

test('malformed or mismatched field templates warn and use a usable English template',()=>{
  const issues=[]
  const t=translator('city:port',{
    en:{typo:'Visit {name} at {time}',omitted:'Today at {time}',plural:'Draw {name}',braces:'See {site}'},
    'zh-CN':{typo:'{time}去{names}',omitted:'今天参观',plural:{other:'画{name}'},braces:'参观{{site}}'}
  },'zh-CN',notice=>issues.push(notice))
  assert.equal(t.template('typo'),'Visit {name} at {time}')
  assert.equal(t.template('omitted'),'Today at {time}')
  assert.equal(t.template('plural'),'Draw {name}')
  assert.equal(t.template('braces'),'See {site}')
  assert.equal(t.template('typo'),'Visit {name} at {time}')
  assert.equal(issues.length,4)
  assert.match(issues[0],/typo.*expected parameters \[name time\], received \[names time\], using en/)
  assert.match(issues[1],/omitted.*expected parameters \[time\], received \[\], using en/)
  for(const notice of issues.slice(2))assert.match(notice,/invalid text template, using en/)
  assert.equal(t.template('constructor'),'[city:port.constructor]')
  assert.match(issues.at(-1),/constructor.*English fallback/)
  assert.equal(t.template('constructor'),'[city:port.constructor]')
  assert.equal(issues.length,6)
})

test('city map, models, chooser cards and local plugin bindings diagnose within the owning catalog',()=>{
  const source={
    city:{id:'harbour'},
    map:{spawn:{x:9,z:12,name:'Source quay'}},
    placements:[{id:'house',model:'tide-house',name:'Source house'}],
    labels:{
      tables:{
        en:{title:'Harbour',description:'By the water.','map.spawn.name':'Start quay','models.house.name':'Tide House'},
        'zh-TW':{title:'海港',description:'在水邊。','models.house.name':'潮汐小築'}
      },
      bindings:[[['map','spawn','name'],'map.spawn.name'],[['models',0,'name'],'models.house.name']]
    },
    plugins:[
      {id:'camera',sites:[{id:'view',x:48,name:'Source camera site'}],config:{route:{prompt:'Source cue'}},
        labels:{
          tables:{
            en:{'sites.view.name':'Harbour View','config.route.prompt':'Visit at {time}'},
            'zh-TW':{'config.route.prompt':'{time} 到訪'}
          },
          bindings:[[['sites',0,'name'],'sites.view.name'],[['config','route','prompt'],'config.route.prompt']]
        }},
      {id:'fishing',sites:[{id:'view',name:'Source fishing site'}],config:{},
        labels:{tables:{en:{'sites.view.name':'West Bank'},'zh-TW':{'sites.view.name':'西岸'}},
          bindings:[[['sites',0,'name'],'sites.view.name']]}},
      {id:'walking',sites:[],config:{speed:3}}
    ],
    cities:[{id:'ridge',status:'coming-soon',url:null,names:{
      en:{title:'The Ridge',description:'On the crest.'},'zh-TW':{title:'山脊'}
    }}]
  }
  const diagnostics=[]
  const t=localizePack(source,'zh-TW',notice=>diagnostics.push(notice))
  assert.equal(t('title'),'海港')
  assert.equal(source.city.description,'在水邊。')
  assert.deepEqual(source.map.spawn,{x:9,z:12,name:'Start quay'})
  assert.deepEqual(source.placements,[{id:'house',model:'tide-house',name:'潮汐小築'}])
  assert.deepEqual(source.plugins,[
    {id:'camera',sites:[{id:'view',x:48,name:'Harbour View'}],config:{route:{prompt:'{time} 到訪'}}},
    {id:'fishing',sites:[{id:'view',name:'西岸'}],config:{}},
    {id:'walking',sites:[],config:{speed:3}}
  ])
  assert.deepEqual(source.cities,[{id:'ridge',status:'coming-soon',url:null,title:'山脊',description:'On the crest.'}])
  assert.deepEqual(diagnostics,[
    '[CityPatch i18n] city:harbour / zh-TW / map.spawn.name — missing translation, using en',
    '[CityPatch i18n] city:harbour:plugin:camera / zh-TW / sites.view.name — missing translation, using en',
    '[CityPatch i18n] city:ridge / zh-TW / description — missing translation, using en'
  ])
})

test('the Studio placement selector uses bound templates without importing activity packs',async t=>{
  const {outputFiles,metafile}=await build({
    entryPoints:['tools/studio/messages.js'],bundle:true,write:false,format:'esm',metafile:true,
    define:{'globalThis.navigator':JSON.stringify({languages:['zh-TW']})}
  })
  assert(!Object.keys(metafile.inputs).some(path=>path.startsWith('plugins/')))
  const {placementName}=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].contents).toString('base64'))
  const key='models.house.name',notices=[]
  t.mock.method(console,'warn',notice=>notices.push(notice))
  const pack={city:{id:'quay'},labels:{
    bindings:[[['models',0,'name'],key]],tables:{en:{[key]:'Studio by {owner}'},'zh-TW':{}}
  }}
  for(let i=0;i<2;i++)assert.equal(placementName(pack,{id:'house',name:'Original'}),'Studio by {owner}')
  assert.equal(placementName(pack,{id:'new-placement',name:'New placement'}),'New placement')
  assert.deepEqual(notices,['[CityPatch i18n] city:quay / zh-TW / models.house.name — missing translation, using en'])
})
