export const languages=Object.freeze(['en','zh-CN','zh-TW'])
export const languageKey='citypatch:locale'

export function resolveLocale(requested=[],choice){
  if(languages.includes(choice))return choice
  for(const tag of requested){
    if(typeof tag!=='string')continue
    const [language,...parts]=tag.toLowerCase().replaceAll('_','-').split('-')
    if(language==='en')return 'en'
    if(language!=='zh')continue
    if(parts.includes('hans'))return 'zh-CN'
    if(parts.some(part=>['hant','tw','mo','hk'].includes(part)))return 'zh-TW'
    return 'zh-CN'
  }
  return 'en'
}

function currentLocale(){
  const client=globalThis.navigator
  let preference
  if(typeof window!=='undefined'){
    try{preference=window.localStorage.getItem(languageKey)}catch{}
    const query=new URLSearchParams(window.location.search).get('lang')
    if(languages.includes(query))preference=query
  }
  return resolveLocale(client?.languages??[client?.language],preference)
}

export const locale=currentLocale()
export const parameter=/\{([a-zA-Z][a-zA-Z0-9_]*)\}/g

function templateParameters(text){
  if(typeof text!=='string'||!text.trim()||/[{}]/.test(text.replace(parameter,'')))return
  return [...new Set([...text.matchAll(parameter)].map(([,name])=>name))].sort().join(' ')
}

function formatter(code){
  const rules=new Intl.PluralRules(code)
  const numbers=new Intl.NumberFormat(code)
  const formats=new Map()
  function cached(Type,options){
    const id=Type.name+JSON.stringify(options)
    if(formats.has(id))return formats.get(id)
    const format=new Type(code,options)
    if(formats.size>=64)formats.clear()
    formats.set(id,format)
    return format
  }
  return {
    plural:n=>rules.select(n),
    number:(n,opts)=>opts?cached(Intl.NumberFormat,opts).format(n):numbers.format(n),
    list:(names,opts)=>cached(Intl.ListFormat,opts).format(names)
  }
}

const cache=new Map()
export function translator(scope,tables,language=locale,report=message=>console.warn(message)){
  const selected=resolveLocale([language])
  if(!cache.has(selected))cache.set(selected,formatter(selected))
  const {number,list,plural}=cache.get(selected)
  const warned=new Set()
  function missing(key,reason){
    const notice='[CityPatch i18n] '+scope+' / '+selected+' / '+key+' — '+reason
    if(warned.has(notice))return
    warned.add(notice)
    report(notice)
  }
  function lookup(code,key){
    const dictionary=tables?.[code]
    if(dictionary&&Object.hasOwn(dictionary,key))return dictionary[key]
  }
  function fallback(key){
    missing(key,selected==='en'?'missing translation':'missing translation, using en')
    return lookup('en',key)
  }
  function invalid(key){
    missing(key,'missing English fallback or invalid message')
    return '['+scope+'.'+key+']'
  }
  function t(key,params={}){
    let code=selected,value=lookup(selected,key)
    if(value===undefined){
      code='en'
      value=fallback(key)
    }
    if(value&&typeof value==='object'){
      if(!Number.isFinite(params.count))missing(key,'expected numeric count')
      const form=code===selected?plural(params.count):formatter(code).plural(params.count)
      value=value[form]??value.other
    }
    if(typeof value!=='string')return invalid(key)
    return value.replace(parameter,(original,name)=>{
      if(!Object.hasOwn(params,name)||params[name]==null){
        missing(key,'missing parameter '+name)
        return original
      }
      return typeof params[name]==='number'?number(params[name]):String(params[name])
    })
  }
  // Bound field templates are formatted later, by the owner of the
  // interaction. Check their contract against English without filling slots.
  function template(key){
    const own=lookup(selected,key)
    const value=own===undefined?fallback(key):own
    if(value===undefined)return invalid(key)
    const actual=templateParameters(value)
    const english=own!==undefined&&selected!=='en'?lookup('en',key):undefined
    const expected=templateParameters(english)
    let reason
    if(actual===undefined)reason='invalid text template'
    else if(expected!==undefined&&expected!==actual)
      reason='expected parameters ['+expected+'], received ['+actual+']'
    if(!reason)return value
    if(expected!==undefined){
      missing(key,reason+', using en')
      return english
    }
    missing(key,reason)
    return invalid(key)
  }
  return Object.freeze(Object.assign(t,{locale:selected,number,list,template}))
}
