// A notice and the top-right buttons share one strip on narrow phones.
// Prefer a balanced pair of lines to covering a button or cutting a name.
const words=new Intl.Segmenter(undefined,{granularity:'word'})
const clusters=new Intl.Segmenter(undefined,{granularity:'grapheme'})

export function noticeLayout(message,screen,buttonLeft,measure){
  const left=16,right=Math.min(screen-16,buttonLeft-10)
  const room=Math.max(1,right-left-26)
  let rows=[message]
  if(measure(message)>room){
    let best=Infinity
    for(const segmenter of [words,clusters]){
      for(const {index} of segmenter.segment(message)){
        if(!index)continue
        const a=message.slice(0,index).trimEnd(),b=message.slice(index).trimStart()
        if(!a||!b||/^[·，。：、]/u.test(b))continue
        const first=measure(a),second=measure(b)
        const cost=Math.abs(first-second)
        if(first<=room&&second<=room&&cost<best){
          best=cost
          rows=[a,b]
        }
      }
      if(best!==Infinity)break
    }
    if(best===Infinity){
      const letters=Array.from(clusters.segment(message),piece=>piece.segment)
      const first=[]
      while(letters.length&&measure(first.join('')+letters[0])<=room)first.push(letters.shift())
      while(letters.length&&measure(letters.join('')+'…')>room)letters.pop()
      rows=[first.join(''),letters.join('')+'…']
    }
  }
  const width=Math.max(...rows.map(measure))+26
  const x=Math.min(screen/2,right-width/2)
  return {x,width,rows}
}
