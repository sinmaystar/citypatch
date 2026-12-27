import {t as msg} from './messages.js'
import {fishes} from '../../src/models/angling/species.js'

export function album(parent,media,sites,recovered,photos,touch,labelAt){
 const document=parent.ownerDocument
 const page=document.createElement('section')
 page.className='prints surveyBook'
 const heading=document.createElement('h2')
 heading.textContent=msg('journal',{count:recovered.size,total:sites.length})
 const intro=document.createElement('p')
 intro.textContent=[msg(touch?'journalTouch':'journalKeys'),msg('journalPlaces')].join(' ')
 const stations=document.createElement('div')
 stations.className='surveyStations'
 for(const q of sites){
   const tag=document.createElement('span'),done=recovered.has(q.id)
   tag.classList.toggle('done',done);tag.textContent=(done?'✓  ':'○  ')+q.name
   stations.append(tag)
 }
 const title=document.createElement('h3')
 title.textContent=msg('album',{count:Object.keys(photos).length,total:fishes.length})
 const help=document.createElement('p')
 help.textContent=[msg(touch?'albumTouch':'albumKeys'),msg('albumRules')].join(' ')
 const group=document.createElement('div')
 group.className='album waterPrints'
 for(const [i,[name]] of fishes.entries()){
   const photo=photos[i]
   media.mount(group,'dive-'+i,photo?msg('photoCaption',{name,score:photo.rating}):name,photo,
     photo?msg('photoDetail',{length:photo.cm,depth:photo.depth,place:labelAt(photo.x,photo.z)}):msg('noPhoto'))
 }
 page.append(heading,intro,stations,title,help,group)
 parent.append(page)
}
