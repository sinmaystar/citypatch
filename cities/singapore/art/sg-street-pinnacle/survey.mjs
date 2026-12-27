import {Singapore} from '../../map/data.js'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
const home='test/output/sg-street/pinnacle'
mkdirSync(home,{recursive:true})
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const subset=arr=>arr.map(({type,x,z,left,right,top,bottom,bot,h,name,flags,pts},i)=>left<-4390&&right>-4680&&top<32&&bottom>-400?{type,x,z,bot,h,name,i,flags,pts:Array.from(pts)}:null).filter(Boolean)
writeFileSync(home+'/osm.json',JSON.stringify({b:subset(sg.buildings),w:subset(sg.ways)}))
