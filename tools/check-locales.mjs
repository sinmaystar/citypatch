import {globSync,readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {Linter} from 'eslint'
import {messageParameters,readCatalog} from './locales.mjs'

const labelFields=new Set(['label','prompt','hint','description','caption','tooltip','ariaLabel','placeholder','title','detail','notice','button','textContent','innerText','alt'])
const labels=new Set(['fillText','strokeText','notify','toast','announce','showHint','setLabel','createTextNode'])
const attributes=new Set(['aria-label','aria-description','placeholder','title','alt'])
const nav='src/client/locales'
const literal=node=>node?.type==='Literal'&&typeof node.value==='string'?node.value:null
const name=node=>node?.name??literal(node)
const field=node=>node?.type==='MemberExpression'?name(node.property):name(node)
const reads=file=>readFileSync(file,'utf8')
const words=text=>/\p{Script=Han}|[a-z]{3,}/iu.test(text)
const marked=/(?:aria-label|aria-description|title|placeholder|alt)\s*=\s*["']([^"']+)["']/gi

const linter=new Linter()
const parseOptions={languageOptions:{ecmaVersion:'latest',sourceType:'module'}}

function walk(node,keys,visit){
  visit(node)
  for(const key of keys[node.type]){
    const child=node[key]
    if(Array.isArray(child)){for(const item of child)if(item)walk(item,keys,visit)}
    else if(child)walk(child,keys,visit)
  }
}

export function inspectMarkup(source,keys,complain,cityKeys={}){
  // Only the text of explicitly marked source credits stays verbatim.
  const page=source.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
  const markup=page.replace(/<(p|a|span) [^>]*translate="no"[^>]*>[\s\S]*?<\/\1>/g,'')
  for(const [,key] of page.matchAll(/data-i18n(?:-label)?="([^"]+)"/g)){
    const exists=key.startsWith('city:')?Object.hasOwn(cityKeys,key.slice(5)):Object.hasOwn(keys,key)
    if(!exists)complain('unknown page key '+key)
  }
  for(const [,text] of page.matchAll(marked)){
    if(words(text)&&text!=='CityPatch')complain('untranslated attribute '+text)
  }
  for(const [,text] of markup.matchAll(/>([^<>]+)</g)){
    const value=text.replaceAll('&nbsp;',' ').trim()
    if(words(value)&&!['City','Patch','CityPatch'].includes(value))complain('untranslated page text '+value)
  }
}

const sources=new Map()
function messageDirectory(file){
  if(!sources.has(file)){
    const src=reads(file).match(/from\s*['"]([^'"]+\/en\.json)['"]/)
    sources.set(file,src?dirname(join(dirname(file),src[1])):null)
  }
  return sources.get(file)
}

export function inspectModule(file,source,read){
  const lint=linter.verify(source,[parseOptions])
  if(lint.length)return lint.map(issue=>file+':'+issue.line+':'+issue.column+' — '+issue.message)
  const code=linter.getSourceCode()
  const errors=new Set()
  // City geometry includes real inscriptions, original storefront lettering
  // and survey names. Still check every user interface sink in those files.
  const scenery=/^cities\/[^/]+\/(streets|places|world|render|activities|transit)\//.test(file)
  const model=/^(src\/models|plugins\/[^/]+\/models)\//.test(file)
  const plugin=file.match(/^(plugins\/[^/]+)\//)?.[1]
  const navigationTranslator=['src/client/chooser.js','src/client/language.js','src/client/map-files.js','src/engine/download.js'].includes(file)

  function variable(node){
    if(node?.type!=='Identifier')return
    for(let scope=code.getScope(node);scope;scope=scope.upper){
      if(scope.set.has(node.name))return scope.set.get(node.name)
    }
  }
  function constant(node){
    const def=variable(node)?.defs[0]
    if(def?.parent?.kind==='const'&&def.node.id===def.name)return def.node.init
  }
  function pluginContext(node){
    return plugin&&node?.type==='Identifier'&&['ctx','context'].includes(node.name)
  }
  function messageOwner(node,seen=new Set()){
    if(!node||seen.has(node))return
    seen.add(node)
    if(node.type==='MemberExpression'&&field(node)==='t'&&pluginContext(node.object))return plugin+'/locales'
    const def=variable(node)?.defs[0]
    if(def?.type==='ImportBinding'){
      const from=def.parent.source.value
      if(def.node.imported?.name==='navText')return nav
      if(def.node.imported?.name==='t'&&from.endsWith('messages.js'))return messageDirectory(join(dirname(file),from))
    }
    if(navigationTranslator&&node.name==='t')return nav
    if(def?.parent?.kind==='const'&&def.node.id.type==='ObjectPattern'&&pluginContext(def.node.init)){
      if(def.node.id.properties.some(prop=>prop.value===def.name&&name(prop.key)==='t'))return plugin+'/locales'
    }
    return messageOwner(constant(node),seen)
  }
  function translated(node){
    const value=constant(node)??node
    return value?.type==='CallExpression'&&!!messageOwner(value.callee)
  }

  function problem(node,reason){
    errors.add(file+':'+node.loc.start.line+':'+(node.loc.start.column+1)+' — '+reason)
  }
  function hardcoded(node,text){
    if((scenery||model)&&/\/\* on sign \*\/\s*$/.test(source.slice(Math.max(0,node.start-32),node.start)))return
    if(file.startsWith('tools/studio/')&&/^\.?\/?[\w.-]*(?:\/[\w.-]*)+$/.test(text))return
    if(text&&words(text)&&!['CityPatch','CityPatch ·'].includes(text.trim()))problem(node,'untranslated player text '+JSON.stringify(text.slice(0,100)))
  }

  function localArguments(node){
    const def=variable(node)?.defs[0]
    if(def?.type!=='Parameter'||def.name!==def.node.params[def.index])return []
    const fn=def.node
    const id=fn.type==='FunctionDeclaration'?fn.id:fn.parent.type==='VariableDeclarator'?fn.parent.id:null
    return (variable(id)?.references??[]).flatMap(({identifier})=>{
      const call=identifier.parent
      return call.type==='CallExpression'&&call.callee===identifier?[call.arguments[def.index]]:[]
    })
  }

  function caught(node){
    return variable(node)?.defs[0]?.type==='CatchClause'
  }

  // Follow characters into player output. Tests of conditions and arguments to
  // formatters often contain unrelated identifiers, key codes or asset paths.
  function strings(node,emit,seen=new Set()){
    if(!node||seen.has(node))return
    seen.add(node)
    const follow=child=>strings(child,emit,seen)
    if(!file.startsWith('tools/studio/')&&(
      caught(node)||node.type==='MemberExpression'&&field(node)==='message'&&caught(node.object)||
      node.type==='CallExpression'&&(node.callee.name==='String'&&caught(node.arguments[0])||
      field(node.callee)==='toString'&&caught(node.callee.object))
    ))problem(node,'raw caught error in player text')
    switch(node.type){
      case 'Identifier':
        follow(constant(node))
        for(const argument of localArguments(node))follow(argument)
        break
      case 'Literal':if(literal(node))emit(node,node.value);break
      case 'TemplateLiteral':
        for(const part of node.quasis)emit(part,part.value.cooked)
        for(const part of node.expressions)follow(part)
        break
      case 'ConditionalExpression':follow(node.consequent);follow(node.alternate);break
      case 'LogicalExpression':if(node.operator!=='&&')follow(node.left);follow(node.right);break
      case 'BinaryExpression':if(node.operator==='+'){follow(node.left);follow(node.right)}break
    }
  }

  function keyChoices(node,seen=new Set()){
    if(!node||seen.has(node))return [null]
    const seenHere=new Set(seen).add(node)
    if(node.type==='Identifier')return keyChoices(constant(node),seenHere)
    if(node.type==='ConditionalExpression')return [...keyChoices(node.consequent,seenHere),...keyChoices(node.alternate,seenHere)]
    if(node.type==='TemplateLiteral'&&!node.expressions.length)return [node.quasis[0].value.cooked]
    return [literal(node)]
  }

  function checkMessage(first,second,dir){
    const ids=keyChoices(first)
    if(ids.every(id=>id===null))return
    const keys=read(dir)
    const args=constant(second)??second
    const props=args?.type==='ObjectExpression'?args.properties:[]
    const provided=new Map(props.filter(p=>p.type==='Property'&&(!p.computed||literal(p.key))).map(p=>[name(p.key),p]))
    const unknown=args&&args.type!=='ObjectExpression'||props.some(p=>p.type==='SpreadElement'||p.computed&&!literal(p.key))
    const allowed=new Set()
    for(const id of new Set(ids)){
      if(id===null)continue
      if(!Object.hasOwn(keys,id)){problem(first,'unknown key '+id+' in '+dir);continue}
      for(const param of messageParameters(keys[id])){
        allowed.add(param)
        if(!unknown&&!provided.has(param))problem(first,'missing parameter '+param+' for '+id+' in '+dir)
        const value=provided.get(param)?.value
        if(value?.type==='Literal'&&value.value===null)problem(value,'null parameter '+param+' for '+id+' in '+dir)
        else if(param==='count'&&typeof keys[id]==='object'&&value?.type==='Literal'&&typeof value.value!=='number'){
          problem(value,'expected numeric count for '+id+' in '+dir)
        }
      }
    }
    if(ids.every(id=>id!==null&&Object.hasOwn(keys,id))){
      for(const [param,prop] of provided){
        if(!allowed.has(param))problem(prop,'unexpected parameter '+param+' for '+[...new Set(ids)].join(', ')+' in '+dir)
      }
    }
  }
  walk(code.ast,code.visitorKeys,node=>{
    const text=literal(node)??(node.type==='TemplateElement'?node.value.cooked:null)
    if(!scenery&&text&&/\p{Script=Han}/u.test(text))hardcoded(node,text)
    if(node.type==='CallExpression'){
      const callee=field(node.callee)
      const [first,second]=node.arguments
      const dir=messageOwner(node.callee)
      if(dir)checkMessage(first,second,dir)
      if(labels.has(callee))strings(first,hardcoded)
      if(callee==='setAttribute'&&attributes.has(literal(first)))strings(second,hardcoded)
      if(callee==='insertAdjacentText')strings(second,hardcoded)
      if(['append','prepend','replaceChildren'].includes(callee))for(const argument of node.arguments)strings(argument,hardcoded)
    }else if(node.type==='AssignmentExpression'){
      const key=field(node.left)
      if(node.left.type==='MemberExpression'&&labelFields.has(key))strings(node.right,hardcoded)
      if(key==='innerHTML')strings(node.right,(part,html)=>inspectMarkup(html,read(nav),reason=>problem(part,reason)))
    }else if(node.type==='Property'&&labelFields.has(name(node.key))){
      if(model&&name(node.key)==='title')return
      strings(node.value,hardcoded)
    }else if(node.type==='BinaryExpression'&&['===','!==','==','!='].includes(node.operator)){
      if(literal(node.left)!==null&&translated(node.right)||literal(node.right)!==null&&translated(node.left)){
        problem(node,'compare a stable ID instead of translated text')
      }
    }
  })
  return [...errors]
}

export function audit(){
  const checked=new Map()
  function read(dir){
    if(!checked.has(dir))checked.set(dir,readCatalog(dir).en)
    return checked.get(dir)
  }
  const problems=[]
  const files=[...globSync('{src,cities,plugins}/**/*.{js,html,json}'),...globSync('tools/studio/**/*.{js,html,json}')].sort()
  const catalogs=new Set(files.filter(path=>path.includes('/locales/')&&path.endsWith('.json')).map(file=>dirname(file)))
  for(const dir of catalogs)read(dir)
  for(const file of files){
    const city=file.match(/^(cities\/[^/]+)\//)?.[1]
    if(file.endsWith('.html'))inspectMarkup(reads(file),read(file.startsWith('tools/studio/')?'tools/studio/locales':nav),problem=>problems.push(file+' — '+problem),city&&read(city+'/locales'))
    if(!file.endsWith('.js')||city&&file.startsWith(city+'/art/'))continue
    problems.push(...inspectModule(file,reads(file),read))
  }
  if(problems.length)throw Error(problems.length+' language issues\n'+problems.join('\n'))
  return {catalogs:checked.size,keys:[...checked.values()].reduce((n,words)=>n+Object.keys(words).length,0)}
}

if(import.meta.main){
  const {catalogs,keys}=audit()
  console.log('Locale checks passed · '+catalogs+' catalogs · '+keys+' keys in each language')
}
