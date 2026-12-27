const graphemes=new Intl.Segmenter(undefined,{granularity:'grapheme'})
const lettersOf=text=>Array.from(graphemes.segment(text),part=>part.segment)

// Keep the distance intact and give the end of long names more room.
// Terminal numbers, compass qualifiers and level names often appear there.
export function fitWaypointText(name,distance,maxWidth,measure){
  const caption=text=>text+'  '+distance
  const full=caption(name)
  if(measure(full)<=maxWidth)return full
  if(measure(distance)>maxWidth)return ''
  const letters=lettersOf(name)
  // In Chinese names the identifier can precede a short noun, e.g. 二號航站樓.
  const ordinal=name.match(/[\d０-９零〇一二三四五六七八九十百兩两]+[號号]\S{0,6}$/u)
  const numbered=ordinal??name.match(/\p{L}[\p{L}\p{M}'-]*\s+\p{Nd}+[a-z]?$/iu)
  const suffix=numbered?lettersOf(numbered[0]):[]
  let best=distance,low=1,high=letters.length-1
  while(low<=high){
    const count=(low+high)>>1
    const tail=Math.ceil(count*.58)
    const keep=Math.max(tail,Math.min(count,suffix.length))
    const head=letters.slice(0,count-keep).join('').trimEnd()
    const end=ordinal&&suffix.length>tail?suffix.slice(0,keep).join('')+(keep<suffix.length?'…':''):
      letters.slice(-keep).join('').trimStart()
    const label=caption(head+'…'+end)
    if(measure(label)<=maxWidth){
      best=label
      low=count+1
    }else high=count-1
  }
  return best
}
