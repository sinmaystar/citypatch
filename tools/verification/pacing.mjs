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

// A CPU paint can take 8–12 s in the densest streets. A held direction
// advances by at most 200 ms per paint. Keep a bounded wall-clock deadline
// independent of the visual goal and of the unmodified movement duration.
export function walkBudget(page,duration=6000){
  return slow.has(page)?Math.min(420000,Math.max(124000,(Math.ceil(duration/200)+2)*12000)):31000
}
