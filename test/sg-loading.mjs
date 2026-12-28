import assert from 'node:assert/strict'

// A failed startup packet must not discard the survey or create another page.
export async function retrySingapore({app,browser,build}){
  if(!build.cities.includes('singapore'))return
  const page=await browser.newPage()
  const requests=[],packets=['model-halls','gallery-base']
  page.on('request',r=>requests.push(new URL(r.url()).pathname))
  try{
    for(const id of packets)await page.route('**/assets/'+id+'-*.gz',route=>route.fulfill({status:503}),{times:1})
    await page.goto(new URL(build.routes.singapore,app.url).href,{waitUntil:'domcontentloaded'})
    for(const id of packets){
      const retry=page.locator('#error [data-action="retry"]')
      await retry.waitFor({timeout:155000})
      const repeated=page.waitForRequest(r=>r.isNavigationRequest()||r.url().includes('/'+id+'-'))
      await retry.click()
      assert(!(await repeated).isNavigationRequest(),'Retry reloaded the document for '+id)
    }
    await page.locator('#city:enabled').waitFor({timeout:155000})
    assert.equal(requests.filter(path=>path===build.routes.singapore).length,1,'Retry reloaded the document')
    for(const id of packets)assert.equal(requests.filter(path=>path.includes('/'+id+'-')).length,2)
    assert.equal(requests.filter(path=>path.includes('/distant-')).length,1)
    assert.equal(await page.locator('#error').isVisible(),false)
    await page.click('#city')
    await page.locator('#title').waitFor({state:'hidden'})
  }finally{await page.close()}
}
