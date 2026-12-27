/* global qa */
export async function travelToSite(page,id){
 await page.keyboard.press('m')
 await page.locator('[data-stop="'+id+'"]').click()
 await page.locator('#travel').click()
 await page.locator('#atlas').waitFor({state:'hidden'})
 await page.evaluate(()=>qa.advance(3))
}

// Search the real camera heading for a framed specimen. A render is
// required because the photo subject is selected from the painted image.
export function frameSpecimen(){
 const {g,look,advance}=qa
 for(const pitch of [-.15,.1,.32,-.32])for(let i=0;i<32;i++){
   const yaw=i*Math.PI/16
   look(Math.atan2(Math.sin(yaw-g.yaw),Math.cos(yaw-g.yaw)),g.pitch-pitch)
   advance(4)
   const {subject}=g.plugins.states.diving
   if(subject)return subject
 }
}
