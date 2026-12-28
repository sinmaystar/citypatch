import assert from 'node:assert/strict'

// A failed startup packet must not discard the survey or create another page.
export async function retrySingapore({app,browser,build}){
  if(!build.cities.includes('singapore'))return
  const page=await browser.newPage()
  const requests=[]
  page.on('request',r=>requests.push(new URL(r.url()).pathname))
  try{
    await page.route('**/assets/model-halls-*.gz',route=>route.fulfill({status:503}),{times:1})
    await page.goto(new URL(build.routes.singapore,app.url).href,{waitUntil:'domcontentloaded'})
    await page.locator('#error [data-action="retry"]').click({timeout:60000})
    await page.locator('#city:enabled').waitFor({timeout:155000})
    assert.equal(requests.filter(path=>path===build.routes.singapore).length,1,'Retry reloaded the document')
    assert.equal(requests.filter(path=>path.includes('/model-halls-')).length,2)
    assert.equal(requests.filter(path=>path.includes('/distant-')).length,1)
    assert.equal(await page.locator('#error').isVisible(),false)
    await page.click('#city')
    await page.locator('#title').waitFor({state:'hidden'})
  }finally{await page.close()}
}
