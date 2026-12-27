// A CPU rasterizer can take several wall-clock seconds for a single view.
// This only expands a watchdog. Never advance the simulation or skip an input.
const slow=new WeakSet()

export async function identifyDisplay(page){
  const world=page.locator('#world')
  const software=await world.getAttribute('data-rasterizer')==='software'
  if(software){
    slow.add(page)
    page.setDefaultTimeout(75000)
  }
  return {software,canvas:await world.evaluate(c=>[c.width,c.height])}
}

export function watchdog(page,ms){
  return slow.has(page)?ms*4:ms
}
