import {gameURL} from './game-url.mjs'
// Test the actual title, keyboard, credits and pause transitions at
// desktop and handheld aspect ratios. SG_URL can point at the shipping build.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const [tag='title',...dims]=process.argv.slice(2)
const dir='test/output/sg-perf/'+tag+'/'
mkdirSync(dir,{recursive:true})
const browser=await launch(),errors=[],measurements=[]
const p=await browser.newPage({viewport:{width:1366,height:768}})
p.on('console',e=>{if(e.type()==='error'&&!/favicon/.test(e.text()))errors.push(e.text().slice(0,409))})
p.on('pageerror',e=>errors.push(e.stack?.slice(0,409)))
const snap=(name)=>p.screenshot({path:dir+name+'.jpg',type:'jpeg',quality:96})
const f=ms=>p.waitForTimeout(ms)
const sizes=dims.length?dims:['1440x810','1168x814','1280x944','2520x1080','852x393','640x320','768x1024','414x852','393x852','320x568','360x740']
try{
 await p.goto(gameURL(),{timeout:90000,waitUntil:'domcontentloaded'})
 await p.waitForSelector('#title')
 await snap('load')
 await p.waitForSelector('#city:enabled,#error:not([hidden])',{timeout:90000})
 assert(!await p.isVisible('#error'),await p.textContent('#error'))
 if(await p.evaluate(()=>!!window.qa))await p.evaluate(()=>qa.manual())
 await p.evaluate(()=>document.fonts.ready)
 for(const size of sizes){
   const [width,height]=size.split('x').map(Number)
   await p.setViewportSize({width,height});await f(120)
   const boxes=await p.evaluate(()=>[...document.querySelectorAll('#title button,#title a,.wordmark svg,.wordmark p')].map(e=>{
     const {x,y,right,bottom,width,height}=e.getBoundingClientRect()
     return {x,y,right,bottom,width,height,name:e.id||e.textContent||e.ariaLabel}
   }))
   measurements.push({width,height,boxes})
   for(const a of boxes)if(a.x<-.5||a.y<-.5||a.right>width+.5||a.bottom>height+.5||a.width<4||a.height<4)
      errors.push(size+' '+JSON.stringify(a))
   await snap(size)
 }
 await p.click('#title [data-sources]');await snap('licences')
 await p.keyboard.press('Escape')
 assert(!await p.isVisible('#sources'))
 await p.click('#how');await f(115);await snap('guide')
 await p.click('#back');await p.setViewportSize({width:1366,height:768})
 await p.click('#title [data-sources]');await snap('licences1366')
 await p.click('#sources button')
 await p.keyboard.press('Tab')
 await p.evaluate(()=>{document.activeElement.blur()})
 await p.keyboard.press('Enter')
 await p.waitForSelector('#title',{state:'hidden'})
 await f(400);await snap('city')
 await p.keyboard.press('m')
 if(!await p.isVisible('.legend'))await p.click('[data-page="atlas"]',{timeout:1600})
 await p.waitForSelector('.legend',{timeout:2000})
 await p.click('.legend')
 assert(await p.isVisible('#sources'))
 await p.keyboard.press('Escape')
 assert(!await p.isVisible('#sources'))
 assert(await p.isVisible('.legend'))
 await snap('atlas')
 assert.deepStrictEqual(errors,[])
 console.log('PASS',sizes.length,'viewports, guide, Enter, map attribution and Escape')
}finally{
 await browser.close()
 writeFileSync(dir+'measure.json',JSON.stringify({measurements,errors},null,2))
}

