import {atlasPage} from '../travel/atlas.js'

export const $=s=>document.querySelector(s)
const icon=path=>'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
export function presentation(audio){
 const soundIcon=()=>$('#sound').innerHTML=icon('M3 9h4l5-5v16l-5-5H3Z '+(audio.active?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 9l6 6m0-6-6 6'))
 soundIcon()
 $('#full').innerHTML=icon('M3 9V4h5M16 4h5v5M21 15v5h-5M8 20H3v-5')
 $('.aux [data-page]').innerHTML=icon('M9.7 3h4.6l.7 2.5 2 .9 2.4-1.1 2.2 4-2.1 1.65v2.3l2.1 1.7-2.2 4-2.4-1.1-2 .9-.7 2.25H9.7L9 18.75l-2-.9-2.4 1.1-2.2-4 2.1-1.7v-2.3L2.4 9.3l2.2-4L7 6.4l2-.9Z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0')
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})
 return {
   soundIcon,preferences:{music:true,detail:true},
   chart(game,resume,open,study){
     return atlasPage(game,$('#page'),resume,open,study)
   }
 }
}
