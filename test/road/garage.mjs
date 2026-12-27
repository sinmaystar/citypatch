/* global qa */
import assert from 'node:assert/strict'

// Simulation staging only. Select and call through the mounted garage so
// searches, the model choice, delivery and isolated save follow normal play.
export async function callFromGarage(page,id,point,weather,ticks=22){
  await page.evaluate(({point,weather,ticks})=>{
    qa.clear()
    if(!qa.g.arrive(point))throw Error('Cannot reach the simulation starting point')
    if(weather)qa.g.sg.weather.set({...weather,rate:0})
    qa.advance(ticks)
  },{point,weather,ticks})
  await page.keyboard.press('Shift+8')
  await page.locator('#motItems [data-id="'+id+'"]').click()
  await page.locator('#motTake').click()
  const delivered=await page.evaluate(()=>{
    qa.advance(2)
    const {g}=qa
    return {
      model:g.vehicles.find(body=>body.id==='delivery')?.spec.id,
      favourite:g.plugins.records.driving.favourite,notice:g.message
    }
  })
  assert.equal(delivered.favourite,id)
  assert.equal(delivered.model,id,delivered.notice)
}
