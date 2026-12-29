import test from 'node:test'
import assert from 'node:assert/strict'
import {realpathSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {languages} from '../../src/engine/locale.js'
import {validateCatalog,fieldCatalog,readCatalog} from '../../tools/locales.mjs'
import {inspectModule,inspectMarkup} from '../../tools/check-locales.mjs'

const dir='plugins/rowing/locales'
const sample=()=>({
  en:{title:'Results',score:{one:'{team} · {count} win',other:'{team} · {count} wins'}},
  'zh-CN':{title:'成绩',score:'{team} 赢了 {count} 局'},
  'zh-TW':{title:'成績',score:'{team} 贏了 {count} 局'}
})
test('a fallback cannot satisfy any part of a published language pack',()=>{
  assert.doesNotThrow(()=>validateCatalog(sample(),dir,['title']))
  for(const [change,pattern] of [
    [x=>delete x['zh-TW'].score,/zh-TW.json.*missing translation score/],
    [x=>delete x.en.score,/no English translation for score/],
    [x=>delete x.en.score.other,/expected plural forms/],
    [x=>x.en.score.one='A single win',/score.*plural parameters/],
    [x=>x['zh-CN'].score='胜场 {value}',/zh-CN.json.*score.*count team.*value/],
    [x=>x['zh-CN'].score='{count 贏了}',/zh-CN.json.*parameters/],
    [x=>x.en.title='<img src=bad>',/plain text/],
    [x=>x.en.title='   ',/nonempty/],
    [x=>x.en.prototype='wrong',/invalid key/]
  ]){
    const dict=sample()
    change(dict)
    assert.throws(()=>validateCatalog(dict,dir),pattern)
  }
})

test('only display fields can be localized, even with stable IDs or proper names',t=>{
  const folder=mkdtempSync(join(realpathSync(tmpdir()),'citypatch-i18n-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const source={sites:[{id:'pier',name:'海湾',x:21.4}],config:{mode:'tour'}}
  const write=extra=>languages.forEach((language,i)=>writeFileSync(join(folder,language+'.json'),
    JSON.stringify({'sites.pier.name':['Bay','海湾','海灣'][i],...extra})))
  write({})
  assert.deepEqual(fieldCatalog(folder,source).bindings,[[['sites',0,'name'],'sites.pier.name']])
  for(const key of ['sites.pier.x','sites.pier.id','config.mode','sites.missing.name','sites.pier.__proto__']){
    write({[key]:'evil'})
    assert.throws(()=>fieldCatalog(folder,source),/unknown or non-display field/)
  }
  write({})
  assert.throws(()=>fieldCatalog(folder,{sites:[{id:'pier',name:'新名字'}]}),/outdated source/)
  writeFileSync(join(folder,'zh-TW.json'),'{"score":"A","score":"B"}')
  assert.throws(()=>readCatalog(folder),/zh-TW.json.*Duplicate JSON key/)
})

test('basement numbers inherit translation permission only from a display field',t=>{
  const folder=mkdtempSync(join(realpathSync(tmpdir()),'citypatch-i18n-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const source={config:{labels:{'-2':'Subway'},routing:{'-2':'metro'}}}
  for(const code of languages)writeFileSync(join(folder,code+'.json'),
    JSON.stringify({'config.labels.-2':'Subway'}))
  assert.deepEqual(fieldCatalog(folder,source,[],['labels']).bindings,[
    [['config','labels','-2'],'config.labels.-2']
  ])
  for(const code of languages)writeFileSync(join(folder,code+'.json'),
    JSON.stringify({'config.labels.-2':'Subway','config.routing.-2':'metro'}))
  assert.throws(()=>fieldCatalog(folder,source,[],['labels']),/unknown or non-display field/)
})

test('authoring guard catches literal player text and unknown namespaced keys at the source',()=>{
  const file='plugins/rowing/index.js'
  const read=folder=>{
    if(folder==='src/client/locales')return {}
    assert.equal(folder,dir)
    return sample().en
  }
  const check=source=>inspectModule(file,source,read).join('\n')
  assert.equal(check("const title=ctx.t('title'); c.fillText(ctx.t('score',{count:2,team}),0,0)"),'')
  assert.equal(check("const {t: text}=ctx; const paint=copy=>c.fillText(copy,0,0); paint(text('score',{['count']:2,team}))"),'')
  assert.equal(check("const text=ctx.t; function model(text){return text('a private id')} model(g.make)"),'')
  assert.equal(check("try{open()}catch(error){console.error(error); ctx.notify(ctx.t('title'))}"),'')
  for(const code of [
    "ctx.notify('Collect medals')", "p.textContent='Collect'", "c.fillText('比赛',0,0)",
    "const info={label:won?'Congratulations':'Race again'}", "n.title='RESTART'",
    "n.setAttribute('aria-label','Restart game')", "const done=s==='结算'",
    "panel.innerHTML='<button>Stop race</button>'", "ctx.t('missing')", "ctx.t(done?'title':'wrong')",
    "const {t: text}=ctx; text(`wrong`)", "const name='wrong'; const text=ctx.t; text(name)",
    "const draw=words=>c.fillText(words,0,0); draw('GO NOW')",
    "function write(s){n.textContent=s} const msg='WAIT'; write(msg)",
    "n.insertAdjacentText('beforeend','Leave game')", "n.append('Retry countdown')"
  ])assert.match(check(code),/plugins\/rowing\/index.js:1:\d+ — (unknown key|untranslated)/,code)
  assert.match(check("ctx.t('score',{score:1,team})"),/missing parameter count[\s\S]*unexpected parameter score/)
  assert.match(check("const args={count:'2',team}; ctx.t('score',args)"),/expected numeric count for score/)
  assert.match(check("ctx.t('score')"),/missing parameter team/)
  assert.match(check("ctx.t('score',{count:2,team:null})"),/null parameter team/)
  assert.match(check("try{boot()}catch(error){ctx.notify(''+error.message)}"),/raw caught error in player text/)
  assert.match(check("const shown=ctx.t('title'); if(shown==='Ready')start()"),/compare a stable ID/)
  const page=[]
  inspectMarkup('<b data-i18n="unknown"></b><div data-i18n-label="city:saved"></div><button title="Open">开始</button>',{},m=>page.push(m))
  assert.equal(page.length,4)
})

test('all display fields require explicit locale coverage, regardless of spelling',t=>{
  const folder=mkdtempSync(join(realpathSync(tmpdir()),'citypatch-labels-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  const source={sites:[{id:'pier',name:'Start tour'}],config:{label:'BOARD NOW'},models:[{id:'home',name:'Studio'}]}
  for(const entry of ['sites.pier.name','config.label','models.home.name']){
    assert.throws(()=>fieldCatalog(join(folder,'missing'),source),error=>error.message.includes(entry))
  }
  const messages={'sites.pier.name':'T1','config.label':'T2','models.home.name':'Studio'}
  const exact={sites:[{id:'pier',name:'T1'}],config:{label:'T2'},models:source.models}
  for(const lang of languages)writeFileSync(join(folder,lang+'.json'),JSON.stringify(messages))
  assert.equal(fieldCatalog(folder,exact).bindings.length,3)
  writeFileSync(join(folder,'zh-CN.json'),JSON.stringify({...messages,'config.label':undefined}))
  assert.throws(()=>fieldCatalog(folder,exact),/zh-CN.json.*missing text config.label/)
})
