import assert from 'node:assert/strict'
import {lstatSync,readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {installed} from './installation.mjs'
import {strictJSON} from './strict-json.mjs'

const slug=/^[a-z][a-z0-9-]{0,47}$/
const script=/^test\/(?:[a-z0-9-]+\/)*[a-z0-9-]+(?:\.test)?\.mjs$/

function file(path){
  assert(lstatSync(path,{throwIfNoEntry:false})?.isFile(),'Missing or linked test fixture input: '+path)
  return path
}

export function pluginsOnDisk(base='.'){
  const root=join(base,'plugins')
  const stat=lstatSync(root,{throwIfNoEntry:false})
  if(!stat)return []
  assert(stat.isDirectory(),'Expected an unlinked plugin directory: '+root)
  return readdirSync(root,{withFileTypes:true}).filter(entry=>!entry.name.startsWith('.')).flatMap(entry=>{
    assert(!entry.isSymbolicLink(),'Linked plugin '+join(root,entry.name))
    if(!entry.isDirectory())return []
    assert(slug.test(entry.name),'Invalid plugin directory '+join(root,entry.name))
    file(join(root,entry.name,'plugin.json'))
    return [entry.name]
  }).sort()
}

export function fixtureEdition(base='.'){
  const cities=new Set(installed(join(base,'cities'),null))
  const plugins=new Set(pluginsOnDisk(base))
  const choices=new Map()
  for(const city of cities){
    file(join(base,'cities',city,'city.json'))
    const dir=join(base,'cities',city,'plugins')
    const stat=lstatSync(dir,{throwIfNoEntry:false})
    if(stat)assert(stat.isDirectory(),'Expected an unlinked settings directory: '+dir)
    const selected=new Set()
    for(const name of stat?readdirSync(dir):[]){
      if(name.startsWith('.'))continue
      const id=name.slice(0,-5),path=join(dir,name)
      assert(name.endsWith('.json')&&slug.test(id),'Expected a plugin settings file: '+path)
      const {enabled}=strictJSON(readFileSync(file(path)))
      assert(typeof enabled==='boolean','Expected a boolean enabled field: '+path)
      assert(plugins.has(id),path+' — Unknown plugin '+id+'. Install it under plugins/ or remove the reference.')
      if(enabled)selected.add(id)
    }
    choices.set(city,selected)
  }
  return choices
}

export function readFixtures(base='.'){
  const dir=join(base,'test/fixtures')
  const cases=[]
  for(const name of readdirSync(dir).filter(name=>name.endsWith('.json')).sort()){
    const city=name.slice(0,-5),path=join(dir,name)
    assert(slug.test(city),'Invalid fixture city '+path)
    const suites=strictJSON(readFileSync(file(path)))
    assert(suites&&typeof suites==='object'&&!Array.isArray(suites)&&Object.keys(suites).length,path+' needs suites')
    for(const [suite,entries] of Object.entries(suites)){
      const diagnostic=suite==='diagnostics'
      assert(slug.test(suite)&&entries&&typeof entries==='object'&&!Array.isArray(entries)&&Object.keys(entries).length,
        path+' — '+suite+' needs test files')
      for(const [test,options] of Object.entries(entries)){
        const where=path+' — '+test
        assert(script.test(test),where+' — expected a reviewed script path')
        file(join(base,test))
        assert(options&&typeof options==='object'&&!Array.isArray(options),where+' — expected test options')
        for(const key of Object.keys(options)){
          assert(key==='plugins'||diagnostic&&['args','variants','env','simulation'].includes(key),where+' — unknown option '+key)
        }
        const {plugins=[],args=[],env={},simulation=false}=options
        assert(Array.isArray(plugins)&&plugins.every(id=>typeof id==='string'&&slug.test(id))&&
          new Set(plugins).size===plugins.length,where+' — expected distinct plugin IDs')
        assert(!('variants' in options&&'args' in options),where+' — choose args or variants')
        const {variants=[args]}=options
        assert(Array.isArray(variants)&&variants.length>0&&variants.every(list=>
          Array.isArray(list)&&list.every(arg=>typeof arg==='string'))&&
          new Set(variants.map(list=>JSON.stringify(list))).size===variants.length,
        where+' — expected distinct argument lists containing strings')
        assert(env&&typeof env==='object'&&!Array.isArray(env)&&Object.entries(env).every(([key,value])=>
          /^[A-Z][A-Z0-9_]*$/.test(key)&&typeof value==='string'),where+' — expected environment strings')
        assert(typeof simulation==='boolean',where+' — expected a boolean simulation option')
        for(const argv of variants)cases.push({city,suite,test,plugins,args:argv,env,simulation})
      }
    }
  }
  return cases
}

export function selectFixtures(fixtures,edition,suites){
  const matches=fixtures.filter(test=>suites.includes(test.suite))
  return matches.filter(test=>{
    const enabled=edition.get(test.city)
    const missing=enabled&&test.plugins.filter(id=>!enabled.has(id))
    if(enabled&&!missing.length)return true
    console.log('OMIT',test.test,enabled?'needs enabled '+missing.join(', '):'city '+test.city+' is absent')
    return false
  })
}
