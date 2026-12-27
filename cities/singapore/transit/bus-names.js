// Only format display names. Routing and physical signs retain the bus
// survey's original names, stop codes and relation IDs.
import {t} from '../travel/messages.js'

const prefix={
 before:'before',bef:'before',after:'after',aft:'after',
 opposite:'opposite',opp:'opposite',between:'between',blk:'block',blks:'blocks'
}
const suffix=[
 [/ (?:Temporary (?:Bus )?Interchange)$/i,'temporaryInterchange'],
 [/ (?:Bus )?Interchange$/i,'interchange'],
 [/ (?:Bus )?Terminal$/i,'terminal'],
 [/ (?:MRT|Rail|Station) Exit ([A-Z0-9]+)$/i,'exit'],
 [/ (?:MRT(?: Station)?|Station)$/i,'mrt']
]
const stationNames=new Map([
 ['Ang Mo Kio','station.NS16'],['Bedok','station.EW5'],['Bishan','station.NS17'],
 ['Boon Lay','station.EW27'],['Bukit Batok','station.NS2'],['Buona Vista','station.EW21'],
 ['Choa Chu Kang','station.NS4'],['Clementi','station.EW23'],['Eunos','station.EW7'],
 ['HarbourFront','station.NE1'],['Hougang','station.NE14'],['Jurong East','station.EW24'],
 ['Kembangan','station.EW6'],['Kent Ridge','station.CC24'],['Pasir Ris','station.EW1'],
 ['Punggol','station.NE17'],['Punggol Coast','station.NE18'],['Raffles Place','station.EW14'],
 ['Sembawang','station.NS11'],['Serangoon','station.NE12'],['Tampines','station.EW2'],
 ['Toa Payoh','station.NS19'],['Woodlands','station.NS9'],['Yio Chu Kang','station.NS15'],
 ['Yishun','station.NS13']
])

function place(name){
 const key=stationNames.get(name)
 return key?t(key):name
}

function stopName(name){
 const directional=name.match(/^(Before|Bef|After|Aft|Opposite|Opp|Between|Blks?)\.? (.+)$/i)
 if(directional)return t('bus.'+prefix[directional[1].toLowerCase()],{name:stopName(directional[2])})
 for(const [form,key] of suffix){
   const match=form.exec(name)
   if(match)return t('bus.'+key,{name:place(name.slice(0,match.index)),exit:match[1]})
 }
 return place(name)
}

export function busStopName(name){
 return t.locale==='en'?name:stopName(name)
}

export function busTerminus(name){
 if(t.locale==='en'||!name)return undefined
 const hub=name.replace(/ (?:Temporary )?(?:Bus )?(?:Interchange|Terminal)$/i,'')
 return place(hub===name?busStopName(name):hub)
}
