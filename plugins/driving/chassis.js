const shells=new WeakMap()
export function chassis(s){
 if(shells.has(s))return shells.get(s)
 const w=s.width*.5,l=s.length*.5
 if(!Number.isFinite(s.rearZ))return {...s,sections:[[w,-l,l,s.height]]}
 const h=s.height*.595
 const hard=s.category==='sports'||s.category==='coupe'
 const flat=s.category==='mpv'||s.category==='van'
 const shape=[
  [w,-l+.203,l-.194,h],[w*.884,-l,l,h*.875],
  [w*.914,flat?s.frontZ:-.873,flat?l-.149:s.rearZ+.304,s.height*.84],
  [w*.841,flat?-.9:hard?-.413:-.536,flat?l-.287:hard?.862:s.rearZ+.176,s.height],
  [w*.88,s.rearZ+.262,l-.117,flat?s.height*.931:s.height*.654]
 ]
 const result={...s,sections:shape}
 shells.set(s,result)
 return result
}
