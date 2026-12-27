// Directed OSM no_* and only_* relations. A turn through a median can
// span multiple directed ways. Entering the same median from the other
// side is a different manoeuvre and does not inherit the restriction.
import data from '../art/sg-street-markings/turns.json' with {type:'json'}
import {gunzipSync} from 'three/addons/libs/fflate.module.js'
let rules
const {abs}=Math
export function installTurns(sg,graph){
 if(graph.turns||sg.ways.length!==data.ways||!graph.spans)return
 if(!rules){
    const bytes=gunzipSync(Uint8Array.from(atob(data.bytes),a=>a.charCodeAt(0)))
    rules=new Int32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength>>2)
 }
 const byApproach=graph.turns=new WeakMap()
 let count=0
 for(let i=0;i<rules.length;){
   const n=rules[i]>>3,j=i+n,from=rules[j-1],to=rules[j]
   const start=graph.spans.get(sg.ways[abs(from)-1]),end=graph.spans.get(sg.ways[abs(to)-1])
   const e=from>0?start?.at(-1)?.forward:start?.[0]?.reverse
   const q=to>0?end?.[0]?.forward:end?.at(-1)?.reverse
   let contiguous=e&&q&&e.end===q.start
   for(let k=i+1;contiguous&&k<j-1;k++){
      const way=rules[k],spans=graph.spans.get(sg.ways[abs(way)-1])
      contiguous=way>0?spans?.at(-1)?.forward:spans?.[0]?.reverse
   }
   if(contiguous){
     const a=byApproach.get(e)
     if(a)a.push(i)
     else byApproach.set(e,[i])
     count++
   }
   i=j+1
 }
 graph.turnCount=count
}
function approaches(v,e,i,j){
 let a=e
 for(let k=v.path.length-1;k>=0&&j>i;k--){
   const p=v.path[k].e
   if(p.f===a.f&&p.step===a.step)continue
   const mark=rules[j--]
   if(v.sg.ways[abs(mark)-1]!==p.f||(p.step<0)!==(mark<0))return false
   a=p
 }
 return j===i
}
export function forbiddenTurn(v,e,q){
 const indices=v.graph?.turns?.get(e.basis??e)
 if(!indices)return false
 let exclusive=false,allowed=false
 for(const i of indices){
   const flags=rules[i],j=i+(flags>>3)
   if((flags&2)&&v.kind==='bus'||(flags&4)&&v.kind==='taxi')continue
   const target=rules[j]
   const same=v.sg.ways[abs(target)-1]===q.f&&(q.step<0)===(target<0)
   if(!(flags&1)&&!same)continue
   if(j>i+2&&!approaches(v,e,i,j-2))continue
   if(flags&1){
      exclusive=true
      if(same)allowed=true
   }else if(same)return true
 }
 return exclusive&&!allowed
}

// Partial routes that arrive on the same edge are equivalent only if
// they can legally take the same turns later. Track the longest suffix
// that is still a prefix of a restriction. A failure link handles a
// second restriction starting halfway through the first one's median.
export function turnPrefixes(sg,graph){
 if(graph.prefixes)return graph.prefixes
 installTurns(sg,graph)
 const root={next:new Map(),path:[]}
 if(graph.turns){
   for(let i=0;i<rules.length;){
      const n=rules[i]>>3,j=i+n
      let at=root
      if(n>2)for(let k=i+1;k<j;k++){
         const way=rules[k],rows=graph.spans.get(sg.ways[abs(way)-1])
         if(!rows?.length)break
         if(way<0&&!rows[0].reverse)break
         const e=way>0?rows[0].forward:rows[0].reverse
         if(!e.token)for(const row of rows)(way>0?row.forward:row.reverse).token=way
         let next=at.next.get(way)
         if(!next){
           next={token:way,next:new Map(),path:at.path.concat({e}),keys:new WeakMap()}
           at.next.set(way,next)
         }
         at=next
      }
      i=j+1
   }
 }
 const pending=[root]
 for(const state of pending)for(const child of state.next.values()){
   let at=state.fail
   while(at&&!at.next.has(child.token))at=at.fail
   child.fail=at?at.next.get(child.token):root
   pending.push(child)
 }
 function step(state,edge){
   const key=(edge.basis??edge).token
   if(!key)return root
   if(key===state.token)return state
   while(state!==root&&!state.next.has(key))state=state.fail
   return state.next.get(key)??root
 }
 function identity(state,edge){
   const basis=edge.basis??edge
   if(state===root||state.path.length===1)return basis
   let key=state.keys.get(basis)
   if(!key)state.keys.set(basis,key={})
   return key
 }
 return graph.prefixes={root,step,identity}
}
