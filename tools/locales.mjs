import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {languages,parameter} from '../src/engine/locale.js'
import {localFile} from './content-file.mjs'
import {strictJSON} from './strict-json.mjs'

const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value)
const categories=new Map(languages.map(code=>[code,new Intl.PluralRules(code).resolvedOptions().pluralCategories]))
const keyPattern=/^[a-zA-Z][a-zA-Z0-9_.-]*$/

export function messageParameters(value){
  const plural=record(value)
  const forms=plural?Object.values(value):[value]
  return new Set([
    ...(plural?['count']:[]),
    ...forms.flatMap(text=>[...text.matchAll(parameter)].map(([,name])=>name))
  ])
}

function signature(value,code,where){
  const plural=record(value)
  const forms=plural?categories.get(code):['text']
  if(plural)assert.deepEqual(Object.keys(value).sort(),[...forms].sort(),where+' — expected plural forms '+forms.join(', '))
  let expected
  for(const form of forms){
    const text=plural?value[form]:value
    assert(typeof text==='string'&&text.trim()&&text.length<=4096,where+' — expected nonempty text under 4097 characters')
    assert(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(text),where+' — control characters')
    assert(!/[{}]/.test(text.replace(parameter,'')),where+' — use {variable} for parameters')
    assert(!/<[!/?a-z]/i.test(text),where+' — messages must be plain text, not HTML')
    const names=new Set(plural?['count']:[])
    for(const [,name] of text.matchAll(parameter))names.add(name)
    const actual=[...names].sort().join(' ')
    if(expected===undefined)expected=actual
    assert(actual===expected,where+' / '+form+' — inconsistent plural parameters ['+expected+'] and ['+actual+']')
  }
  return expected
}

export function validateCatalog(tables,owner,required=[]){
  const file=code=>join(owner,code+'.json')
  for(const code of languages){
    const where=file(code),table=tables[code]
    assert(record(table),where+' — expected an object of messages')
    for(const key of required)assert(Object.hasOwn(table,key)&&typeof table[key]==='string',where+' — missing text '+key)
    for(const key of Object.keys(tables.en)){
      assert(keyPattern.test(key)&&!['constructor','prototype','__proto__'].includes(key),where+' — invalid key '+key)
      assert(Object.hasOwn(table,key),where+' — missing translation '+key)
      const expected=signature(tables.en[key],'en',file('en')+' / '+key)
      const actual=signature(table[key],code,where+' / '+key)
      assert(actual===expected,where+' / '+key+' — expected parameters ['+expected+'], received ['+actual+']')
    }
    for(const key of Object.keys(table))assert(Object.hasOwn(tables.en,key),where+' — no English translation for '+key)
  }
  return tables
}

export function readCatalog(folder,required=[]){
  const tables={}
  for(const code of languages){
    const path=join(folder,code+'.json')
    try{tables[code]=strictJSON(localFile(path,512*1024))}
    catch(error){throw Error(path+' — '+error.message,{cause:error})}
  }
  return validateCatalog(tables,folder,required)
}

// A city may translate text that it owns, never an ID, coordinate, asset,
// dependency or script. Derive paths from the validated payload itself.
const copyFields=new Set([
  'title','name','description','label','button','text','message','prompt','tag',
  'notice','detail','hint','caption'
])

export function fieldCatalog(folder,source,required=[],extra=[]){
  const allowed=new Set([...copyFields,...extra])
  const fields=new Map()
  function collect(item,path=[],keys=[],label=''){
    if(typeof item==='string'){
      const key=keys.join('.')
      if(!allowed.has(label))return
      assert(!fields.has(key),folder+' — ambiguous label '+key)
      fields.set(key,{path,value:item})
    }else if(Array.isArray(item)){
      for(const [i,child] of item.entries()){
        const name=typeof child?.id==='string'&&/^[a-z][a-z0-9-]*$/.test(child.id)?child.id:String(i)
        collect(child,[...path,i],[...keys,name],label)
      }
    }else if(record(item)){
      for(const [name,child] of Object.entries(item)){
        if(['__proto__','constructor','prototype'].includes(name))continue
        collect(child,[...path,name],[...keys,name],/^-?\d+$/.test(name)?label:name)
      }
    }
  }
  collect(source)
  // Never infer a proper noun from script or capitalisation. An author
  // preserves an invariant name by spelling it explicitly in all catalogs.
  const needed=[...fields].filter(([,entry])=>entry.value.length).map(([key])=>key)
  if(!required.length&&!needed.length&&!existsSync(folder))return
  if(!existsSync(folder)&&needed.length)throw Error(folder+' — missing en, zh-CN and zh-TW catalogs for '+needed.join(', '))
  const tables=readCatalog(folder,[...required,...needed])
  const bindings=[]
  for(const key of Object.keys(tables.en)){
    if(!/^(?:map|models|sites|config)\./.test(key))continue
    const target=fields.get(key)
    assert(target,folder+' — unknown or non-display field '+key)
    assert(languages.some(code=>target.value===tables[code][key]),folder+' — outdated source for '+key)
    for(const code of languages){
      const value=tables[code][key]
      assert(typeof value==='string'&&!/[<>]/.test(value),folder+' — plain text required for '+code+' '+key)
    }
    bindings.push([target.path,key])
  }
  return {tables,bindings}
}
