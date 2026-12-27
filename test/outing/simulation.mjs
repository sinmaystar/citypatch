/* global qa */
import assert from 'node:assert/strict'

export async function boot(page,url,{touch=false}={}){
  await page.goto(url,{timeout:99000})
  await page.waitForSelector('#city:enabled',{timeout:99000})
  await page.evaluate(()=>qa.manual())
  const start=page.locator('#city')
  await (touch?start.tap():start.click())
}

export const tick=(page,n=1)=>page.evaluate(n=>qa.advance(n),n)

export async function press(page,key,n=1,{touch=false}={}){
  if(touch){
    const binding=key==='KeyJ'?'Mouse0':key
    await page.locator('#touch button[data-bind="'+binding+'"]:visible').tap()
  }else await page.keyboard.press(key)
  await tick(page,n)
}

export async function hold(page,keys,n){
  for(const key of keys)await page.keyboard.down(key)
  try{await tick(page,n)}
  finally{for(const key of keys)await page.keyboard.up(key)}
}

export async function choose(page,text,{touch=false,action='travel'}={}){
  if(touch)await page.locator('#map').tap()
  else await page.keyboard.press('m')
  await page.locator('#streetQuery').fill(text)
  const choices=page.locator('.browse button')
  const match=choices.filter({hasText:text})
  const choice=await match.count()===1?match:choices.first()
  const name=await choice.evaluate(row=>row.firstChild.textContent)
  await choice.click()
  assert.equal(await page.locator('.choice strong').innerText(),name)
  if(action)await page.locator('#'+action).click()
  await tick(page,3)
}
