const valid=id=>typeof id==='string'&&/^[a-z][a-z0-9-]{0,47}$/.test(id)&&!['constructor','prototype'].includes(id)
export function saveKey(city,plugin){
  if(!valid(city))throw Error('Invalid city ID: '+city)
  const root='citypatch:city:'+city+':v2'
  if(plugin===undefined)return root
  if(!valid(plugin))throw Error('Invalid plugin ID: '+plugin)
  return root+':plugin:'+plugin
}

function record(value){
  if(!value||typeof value!=='object'||Array.isArray(value))throw TypeError('Expected a JSON record')
  return value
}

function check(key,value){
  if(key==='__proto__'||key==='constructor'||key==='prototype')throw TypeError('Unsafe save key '+key)
  if(['undefined','symbol','function'].includes(typeof value)||typeof value==='number'&&!Number.isFinite(value)){
    throw TypeError('Save data must be JSON with finite numbers')
  }
  return value
}

function slot(key,storage,decode=record){
  let initial={},damaged=false,failure,expected
  function load(){
    storage??=globalThis.localStorage
    const raw=storage.getItem(key)
    const value=raw===null?{}:decode(JSON.parse(raw,check))
    expected=raw
    return value
  }
  try{initial=load()}catch(error){
    damaged=true
    failure=error
  }
  return {
    key,initial,
    get error(){return failure},
    latest(){
      if(damaged)return
      try{return load()}catch(error){failure=error}
    },
    persist(json){
      if(damaged)return false
      try{
        // A different tab may have modified a plugin since mount. Reject
        // a stale document rather than rolling its durable result back.
        if(storage.getItem(key)!==expected)throw Error('Progress changed in another tab')
        storage.setItem(key,json)
        expected=json
        failure=null
        return true
      }catch(error){
        failure=error
        return false
      }
    }
  }
}

function receiptMap({receipts}){
  return new Map(Object.entries(receipts??{}).filter(([id,n])=>valid(id)&&Number.isSafeInteger(n)&&n>0))
}

export function openProgress(city,{defaults,restore=data=>data,storage}){
  const file=slot(saveKey(city),storage)
  let receipts=receiptMap(file.initial)
  const data=restore({...defaults(),...file.initial})
  let base={...data}
  function refresh(){
    const latest=file.latest()
    if(!latest)return false
    const stored=restore({...defaults(),...latest})
    // Keep unsaved preference edits and apply only the locally earned
    // difference to the current wallet. Other tabs own their own edits.
    const delta=(data.coins??0)-(base.coins??0)
    for(const field of Object.keys(data)){
      if(data[field]===base[field])data[field]=stored[field]
    }
    if('coins' in data)data.coins=(stored.coins??0)+delta
    receipts=receiptMap(latest)
    base=stored
    return true
  }
  function flush(){
    if('coins' in data&&(!Number.isSafeInteger(data.coins)||data.coins<0))return false
    const success=file.persist(JSON.stringify(receipts.size?{...data,receipts:Object.fromEntries(receipts)}:data))
    if(success)base={...data}
    return success
  }
  return {
    key:file.key,data,refresh,
    persist(){return refresh()&&flush()},
    get error(){return file.error},
    receipt(id){
      if(!refresh())throw Error('Cannot resolve a transaction against unreadable progress')
      return receipts.get(id)??0
    },
    exchange(id,delta,serial){
      if(!refresh())return false
      const last=receipts.get(id)??0
      if(serial!==last+1||data.coins+delta<0)return false
      receipts.set(id,serial)
      data.coins+=delta
      if(flush())return true
      data.coins-=delta
      if(last)receipts.set(id,last)
      else receipts.delete(id)
      return false
    }
  }
}

// The plugin stages both snapshots. A single wallet write commits its
// serial with the award or debit. Before compaction either outcome can
// be reconstructed from the journal, even after an interrupted write.
export function pluginSave(city,id,{storage,status=()=>{},progress,earned=()=>{}}={}){
  const file=slot(saveKey(city,id),storage,value=>{
    if(!Array.isArray(value))return record(value)
    const [tag,serial,before,after]=value
    if(tag!=='exchange'||!Number.isSafeInteger(serial)||serial<1||value.length!==4)throw TypeError('Invalid exchange')
    const wallet=progress??openProgress(city,{defaults:()=>({}),storage})
    const committed=wallet.receipt(id)
    if(committed!==serial&&committed+1!==serial)throw TypeError('Unmatched exchange')
    return record(committed===serial?after:before)
  })
  let current=file.initial,durable=current
  if(file.error)status(false)
  function exchange(amount,direction,value){
    if(!Number.isSafeInteger(amount)||amount<0||amount>100000)throw TypeError('Invalid coin amount')
    if(!progress||progress.key!==saveKey(city))throw Error('Exchange requires the current city profile')
    const next=record(JSON.parse(JSON.stringify(record(value),check)))
    let serial
    try{serial=progress.receipt(id)+1}catch{status(false);return false}
    const delta=amount*direction
    if(progress.data.coins+delta<0)return false
    if(!Number.isSafeInteger(serial)||!file.persist(JSON.stringify(['exchange',serial,durable,next]))){
      status(false)
      return false
    }
    const committed=progress.exchange(id,delta,serial)
    if(committed)current=durable=next
    file.persist(JSON.stringify(durable))
    status(committed)
    if(committed&&delta>0)earned(delta)
    return committed
  }
  return Object.freeze({
    read:()=>structuredClone(current),
    write(value){
      const json=JSON.stringify(record(value),check)
      current=record(JSON.parse(json))
      const persisted=file.persist(json)
      if(persisted)durable=current
      status(persisted)
      return persisted
    },
    purchase:(cost,value)=>exchange(cost,-1,value),
    award:(reward,value)=>exchange(reward,1,value)
  })
}
