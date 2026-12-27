import assert from 'node:assert/strict'

// Walk the rendered line boxes. A button can have a perfectly valid border box
// while its last letter has wrapped onto an extra line.
export async function touchLayout(page,label){
  const result=await page.locator('#deck button').evaluateAll(buttons=>{
    const rows=[]
    for(const button of buttons){
      const box=button.getBoundingClientRect()
      if(!box.width||!box.height)continue
      const key=button.dataset.bind
      const item={key,text:button.textContent,width:box.width,height:box.height,issues:[]}
      rows.push(item)
      if(box.left<-.5||box.right>innerWidth+.5||box.top<-.5||box.bottom>innerHeight+.5)item.issues.push('outside viewport')
      if(button.scrollWidth>button.clientWidth+1||button.scrollHeight>button.clientHeight+1)item.issues.push('clipped')
      if(box.width<40||box.height<40)item.issues.push('small target')
      if(button.firstChild?.nodeType!==Node.TEXT_NODE)continue
      const range=document.createRange(),text=button.firstChild
      for(const match of text.data.matchAll(/[A-Za-z]{3,}/g)){
        range.setStart(text,match.index)
        range.setEnd(text,match.index+match[0].length)
        if(new Set([...range.getClientRects()].map(rect=>Math.round(rect.top))).size>1)item.issues.push('split '+match[0])
      }
    }
    return rows
  })
  const broken=result.filter(item=>item.issues.length)
  assert(!broken.length,'Touch controls at '+label+' — '+JSON.stringify(broken))
  return result
}

export function overlaps(a,b){
  const width=Math.min(a.right,b.right)-Math.max(a.left,b.left)
  const height=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
  return width>1&&height>1
}

// A screenshot is the contract even if the controls remain clickable.
// For example a ride prompt used to sit directly on top of its key guide.
export async function walkLayout(page,label){
  const boxes=await page.locator('#walk nav button,#actions > *,#stick,#deck button').evaluateAll(nodes=>
    nodes.flatMap(el=>{
      const {left,top,right,bottom,width,height}=el.getBoundingClientRect()
      if(!width||!height||getComputedStyle(el).visibility==='hidden')return []
      return [{control:el.id||el.dataset.bind,text:el.textContent.trim(),left,top,right,bottom}]
    }))
  for(let i=0;i<boxes.length;i++)for(const other of boxes.slice(i+1)){
    assert(!overlaps(boxes[i],other),'Overlapping controls at '+label+' — '+JSON.stringify([boxes[i],other]))
  }
  return boxes
}
