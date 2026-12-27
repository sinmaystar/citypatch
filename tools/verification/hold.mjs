import assert from 'node:assert/strict'

export async function hold(ui,keys,code,until){
  const {p,mobile,action}=ui
  if(!mobile){
    for(const key of keys)await action('hold '+key,()=>p.keyboard.down(key))
    try{await until()}
    finally{for(const key of keys)await action('release '+key,()=>p.keyboard.up(key))}
    return
  }
  const target='#deck [data-bind="'+code+'"]'
  const box=await p.locator(target).boundingBox()
  assert(box,'No visible control for '+code)
  const session=await p.context().newCDPSession(p)
  try{
    await action('hold '+code,()=>session.send('Input.dispatchTouchEvent',{
      type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]
    }),target)
    await until()
  }finally{
    await action('release '+code,()=>session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}),target)
    await session.detach()
  }
}
