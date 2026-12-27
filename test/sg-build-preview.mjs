// Isolate building materials and LOD without the gameplay HUD. The preview
// uses the real terrain, atmosphere, optics, streets and vegetation.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,existsSync,unlinkSync,rmdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {launch} from './launch.mjs'
import {FLYER} from '../cities/singapore/places/resort/orbit.js'
import {photos as bridge} from '../cities/singapore/art/sg-resort/helix.js'
import {photos as square} from '../cities/singapore/art/sg-resort/square.js'
import * as north from '../cities/singapore/art/sg-resort/island-north.js'
import * as south from '../cities/singapore/art/sg-resort/island-south.js'
import {photos as airside} from '../cities/singapore/art/sg-resort/airside.js'
import {photos as banking,origin as originCBD} from '../cities/singapore/art/sg-resort/finance.js'
import {photos as beach,origin as originBeach} from '../cities/singapore/art/sg-resort/beach.js'
import {site as jewel,photos as airport} from '../cities/singapore/art/sg-resort/jewel.js'
const [width='1024',...args]=process.argv.slice(2)
const resort=(x,y,z,u,v,w,f)=>{
 const c=Math.cos(1.148),s=Math.sin(1.148)
 return [-2376+c*x+s*z,y+2,-954-s*x+c*z,-2376+c*u+s*w,v+2,-954-s*u+c*w,f]
}
const wheel=(x,y,z,u,v,w,f)=>{
 const c=Math.cos(FLYER.angle),s=Math.sin(FLYER.angle)
 return [FLYER.x+c*x+s*z,y+2,FLYER.z-s*x+c*z,FLYER.x+c*u+s*w,v+2,FLYER.z-s*u+c*w,f]
}
const shots={
 ...Object.fromEntries(banking.map(([name,a,b,fov])=>[name,[...a.map((v,i)=>v+originCBD[i]),...b.map((v,i)=>v+originCBD[i]),fov]])),
 ...Object.fromEntries(beach.map(([name,a,b,fov])=>[name,[...a.map((v,i)=>v+originBeach[i]),...b.map((v,i)=>v+originBeach[i]),fov]])),
 cbdRiver:[-3319,12,-1403,-3477,110,-1108,58],
 cbdPlaza:[-3427,5.78,-1202,-3514,52,-1163,72],
 cbdCrown:[-3304,256,-1308,-3518,226,-1051,43],
 cbdLand:[-3111,4.784,-1333,-3322,71,-1127,65],
 cbdHelix:[-2327,19,-1282,-3399,116,-773,29],
 cbdSouth:[-2841,119,-279,-3446,144,-833,44],
 cbdPark:[-2624,197,-1149,-3171,123,-676,49],
 cbdDBS:[-3020,19.71,-713,-3063,93,-515,64],
 cbdQuay:[-3068,5.82,-1289,-3229,101,-752,38],
 cbdSpring:[-3655,156,-1120,-3553,127,-1002,54],
 cbdTwin:[-3611,381,-1513,-3476,151,-992,49],
 cbdMission:[-2484,209.71,-1136,-3208,101,-705,51],
 cbdGuoco:[-3584,246,-552,-4039,156,-261,46],
 ...Object.fromEntries([...airport,...airside,
  ['eastTerrace',[38.615,22.084,1.408],[-.05,17.9,-.25],54],
  ['valleyLight',[.54,23.075,34.411],[0,17.783,0],57],
  ['lipDetail',[12.579,29.048,-17.315],[0,31.51,0],27],
  ['T3belt',[-145.39,11.754,291.374],[-146.1,11.14,282.55],66],
  ['T3corn',[-145.9,11.77,63.5],[-102,10.636,33.9],61],
  ['T3travel',[-143.596,11.725,219.71],[-144.08,10.894,207.13],66],
  ['T2turn',[84.876,11.711,122.84],[87.46,10.933,119.611],67],
  ['T2arch',[125.7,11.68,59.121],[115.113,11.586,73.63],74],
  ['T3door',[-128.38,5.81,301.413],[-128.17,5.782,291.54],63],
  ['T3info',[-127.66,5.798,346.12],[-109.671,5.723,362.18],66],
  ['T3east',[-136.67,5.812,343.54],[-111.24,5.711,343.54],63],
  ['T1meet',[-3.351,5.83,-148.716],[-2.464,5.83,-171.191],64],
  ['T1taxi',[-33.772,5.74,-166.873],[-25.546,5.714,-172.99],63],
  ['greet',[-3.351,5.83,-170.153],[-2.464,5.83,-149.186],64],
  ['l2Bags',[-71.16,11.735,18.24],[-64.293,11.89,22.531],65],
  ['l2Choc',[-75.13,11.731,16.81],[-72.706,11.835,12.61],62],
  ['l2Beauty',[-68.896,11.731,15.44],[-65.513,11.772,12.526],67],
  ['l2Books',[-52.181,11.719,18.773],[-48.424,11.738,21.938],64],
  ['l2Reverse',[-41.581,11.741,17.346],[-62.748,11.389,17.321],63],
 ].map(([name,[x,y,z],[u,v,w],f])=>{
  const {X,Z,yaw}=jewel,c=Math.cos(yaw),s=Math.sin(yaw)
  return [name,[X+c*x-s*z,y,Z+s*x+c*z,X+c*u-s*w,v,Z+s*u+c*w,f,...(['airborne','taxiJet','flareJet'].includes(name)?[0]:[])]]
 })),
 ...Object.fromEntries([north,south].flatMap(({photos,site:{X,Z}})=>photos.map(([name,[x,y,z],[u,v,w],f])=>[name,[X+x,y,Z+z,X+u,v,Z+w,f]]))),
 ...Object.fromEntries(square.map(([name,[x,y,z],[u,v,w],f])=>{
  const c=Math.cos(Math.PI/8),s=Math.sin(Math.PI/8)
  return [name,[-2594+c*x-s*z,2+y,-1461+s*x+c*z,-2594+c*u-s*w,2+v,-1461+s*u+c*w,f]]
 })),
 ...Object.fromEntries(bridge.map(([name,[x,y,z],[u,v,w],f])=>[name,[-2391+x,y,-1393+z,-2391+u,v,-1393+w,f]])),
 orbit:wheel(55,45,247,0,79,0,44),
 flyerEntry:wheel(-76,2.03,-2.4,-55,4,-2.4,52),
 substation:wheel(-108,61,84,0,20,0,53),
 pod:wheel(38,156,16,20,160,0,36),
 flyerTicket:wheel(-67.2,1.709,-2.4,-58,2.231,-2.9,69),
 flyerLobby:wheel(-59,1.709,-3.86,-37,6.317,-7.3,61),
 flyerStairs:wheel(-42,6.04,-6.32,-21,13.31,-6.32,70),
 flyerPlatform:wheel(-16,17.18,-6.32,3,17.811,-3.523,69),
 flyerDoor:wheel(0,17.18,-6.32,0,17.22,0,69),
 glasshouses:[-1760,76,-1264,-1860,20,-1029,40],
 orchid:[-1886,7,-1158,-1930,17,-1055,40],
 shells:[-1829,268,-855,-1863,17,-1018,50],
 forest:[-1651,19,-1070,-1772,24,-979,40],
 trellis:[-1865,4.2,-901,-1848,11,-1000,47],
 domeArch:[-1889,4.1,-1094,-1927,15,-1071,63],
 silver:[-2117,4.1,-1098,-2045,15,-1027,51],
 flowerfield:[-1995,6,-1004,-1934,14,-1053,65],
 lotus:[-2661.76,16,-1322.89,-2540.76,28,-1226.89,33],
 frp:[-2436.76,16,-1323.89,-2540.76,28,-1226.89,34],
 petals:[-2428.76,113,-1133.89,-2540.76,25,-1226.89,42],
 pond:[-2585.76,5,-1192.89,-2540.76,12,-1226.89,39],
 lotusGate:[-2490.41,4.29,-1275.53,-2515.4,8.1,-1252.6,52],
 lotusBelow:[-2564.88,3.912,-1195.32,-2542.81,11,-1225.3,54],
 lotusEast:[-2469,4.1,-1266,-2541,17,-1227,44],
 shade:[-2521.31,3.92,-1284.04,-2541.79,4.16,-1286,45],
 hull:resort(167,34,-542,0,104,0,29),
 atrium:resort(-254,123,266,-21,102,0,38),
 pools:resort(-194,239,-35,-67,197,.6,29),
 prow:resort(171,219,-59,114,207.5,-8,24),
 front:resort(-12,94,-442,-4,96,0,31),
 porte:resort(-68,3.1,-63,-90,31,0,56),
 south:resort(-349,69,-473,-55,64,-92,32),
 mall:resort(132,6.4,-238,19,12,-207,49),
 podium:resort(-239,7,-281,-188,9,-239,51),
 seats:resort(-94,2.18,-264,-38,6,-228,59),
 event:resort(-72,13,-322,-49,9,-217,42),
 canopy:resort(-132,2.3,-241,-209,10,-254,65),
 aerial:resort(170,356,-397,-61,53,-97,57),
 oculus:resort(-50,4,-234,-59,3.1,-207,43),
 basin:resort(-56,8.1,-224,-60,.5,-211.1,45),
 ocean:resort(-73,2.25,-232,-153,11,-219,57),
 fan:resort(-131,76,-31,-34,14,-146,51),
 eastHotel:resort(313,75,21,42,96,0,53),
 poolSide:resort(-32,208.81,-2.82,-66,209,-11.2,49),
 infinitySteps:resort(-2.1,208.82,1.59,-4,207.126,-1.705,51),
 infinityBasin:resort(-7.69,206.671,-3.17,-4,206.522,-.673,66),
 infinityEdge:resort(-72.34,207.449,-12.67,-57.263,207.263,-13.897,51),
 infinityBanks:resort(-7.313,207.561,-9.54,-694,138.,-203.,51),
 balcony:resort(-171,74,81,-116,67,0,52),
 lift:[-2357.59,3.78,-1057.17,-2355.16,3.74,-1056.50,69],
 entry:[-2364.4,3.75,-1058.74,-2355.16,4.17,-1056.5,52],
 liftView:[-2345.98,210.78,-1054.15,-2346.61,210.72,-1051.88,70],
 upper:[-2347.9,210.75,-1060.51,-2346.61,211.43,-1051.88,59],
 lookout:[-2345.98,210.78,-1054.15,-3024.16,102,-1235.81,52],
 apex:resort(152.41,209.1,-14.18,112.65,209.3,-3.71,58),
 pier:[-2054,9,521,-2094,10,449,45],
 pierSide:[-2021,6.3,473,-2090,9,442,53],
 clifford:[-3170,6,-1143,-3184,4,-1101,61],
 cliffordSide:[-3183,4,-1091,-3173,4,-1102,68],
 hdb:[-3741,20,-6971,-3720,28,-6991,63],
 hdbBack:[-3728,21,-7018,-3734,31,-6993,63],
 hdbUnits:[-3740,26,-7012,-3733,30,-7001,48],
 hdbRoof:[-3741,91,-6946,-3704,28,-7010,62],
 hdbVoid:[-3750,20.8,-6994,-3697,20.6,-6996,62],
 hdbLetters:[-3736.88,20.32,-6993.47,-3733.31,20.14,-6992.31,53],
 hdbBoard:[-3731.11,20.37,-6997.982,-3730.541,20.12,-6994.164,59],
 hdbCabinet:[-3724.605,19.695,-6991.886,-3727.83,19.998,-6992.43,61],
 hdbLifts:[-3729.174,19.961,-6987.402,-3730.46,19.745,-6990.78,65],
 hdbGround:[-3750,20.6,-6983,-3739,21,-6988,50],
 hdbWest:[-3778,29,-6991,-3754,34,-6991,56],
 profile:[-3060,8,-1319,-3059,7.2,-1303,39],
 lionFace:[-3046,8,-1300,-3060,8,-1303,28],
 lionWake:[-3081,5,-1306,-3060,7,-1303,38],
 lily:[-2605,96,-1271,-2530,20,-1223,48],
 spawn:[-3078,4.02,-1297,-2374,20,-950,61],
 waterfront:[-3075,6,-1290,-2325,87,-1036,38],
 across:[-2430,43,-1245,-3348,99,-835,55],
 hotel:[-2804,145,-1162,-2371,115,-954,38],
 deck:[-2491,239,-817,-2307,181,-1100,58],
 skyline:[-2680,56,-1187,-3332,109,-709,43],
 finance:[-2977,13,-640,-3141,53,-514,56],
 crowns:[-2888,317,-642,-3165,202,-520,45],
 core:[-3316,335,-692,-3440,139,-1067,43],
 lobby:[-3163,4,-733,-3244,8,-690,48],
 glass:[-2836,166,-811,-3173,154,-648,36],
 spray:[-3032,4,-1273,-3051,5.8,-1302,32],
 tower:[-2957,43,-727,-3190,84,-631,54],
 pagoda:[-4195.26,3.86,-799.77,-4140,6,-769,68],
 chinatown:[-4265,47,-829,-4069,7,-828,52],
 shophouses:[1895,8.6,-4325,1873,11,-4335,62],
 flyer:[-2360,16,-1468,-2090,80,-1591,43],
 grove:[-1944,12,-760,-2030,28,-782,64],
 trunks:[-2018.6,4.26,-721.5,-2028,15,-729,68],
 walkway:[-2050.67,25.71,-762.79,-2046,26,-785,55],
 groveGate:[-2023.29,3.866,-728.02,-2033,4.15,-728.02,52],
 rose:[-1991.6,15.6,-776,-2010,33,-767,53],
 groveN:[-1985.08,3.807,-798.642,-1985.08,4.12,-810.04,52],
 ringS:[-2033.13,25.72,-734.132,-2041,26,-736,58],
 ringN:[-1985.08,25.72,-803.812,-1995.875,26,-813.875,58],
 observatory:[-2010.74,53.54,-777,-2360,120,-966,54],
 observatoryGate:[-2010.74,3.83,-781.71,-2010.74,4.4,-767.68,51],
 centralGarden:[-1997,4.1,-748,-2020,23,-773,62],
 gg:[-2024,123,-579,-1985,25,-819,45],
 garden:[-2136,130,-560,-1940,45,-985,49],
 museum:[-2638,9,-1324,-2530,27,-1225,46],
 stadium:[-1158,192,-3014,-851,35,-3254,58],
 jewel:[11756,153,-9257,11990,28,-9422,45],
 esplanade:[-2842,67,-1459,-2953,18,-1640,58],
 merlion:[-3043,4,-1289,-3061,7,-1303,42],
 plan:[-4140,112,-822,-4140,0,-823,55],
}
const set=process.env.CITYPATCH_SHOT_SET
if(set&&!/^[a-z0-9][a-z0-9-]{0,47}$/.test(set))throw Error('Expected a lowercase shot label')
const dir=set?join('test/output/architecture',set):'test/sg-build-output'
mkdirSync(dir,{recursive:true})
const surfaces=Object.fromEntries(['sky','rock','asphalt','sand','wood','basalt'].map(k=>[k,'data:image/jpeg;base64,'+readFileSync('art/surfaces/'+k+'.jpg').toString('base64')]))
surfaces.myrtle='data:image/webp;base64,'+readFileSync('cities/singapore/art/sg-resort/myrtle.webp').toString('base64')
const browser=await launch()
// Let Chrome stream the large city script directly from a private local
// preview folder. Passing it through CDP as escaped JSON created several
// redundant copies just when the renderer was allocating render targets.
const preview=mkdtempSync(join(tmpdir(),'citypatch-architecture-'))
const js=join(preview,'scene.js'),html=join(preview,'scene.html')
try{
 await build({entryPoints:['test/sg-build-scene.js'],bundle:true,outfile:js,format:'iife',loader:{'.gz':'binary','.jpg':'dataurl','.png':'dataurl','.webp':'dataurl','.glb':'dataurl'},target:'es2021',define:{__SURFACES__:JSON.stringify(surfaces)}})
 writeFileSync(html,'<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="./scene.js"></script>')
 const page=await browser.newPage({viewport:{width:+width,height:Math.round(+width*9/16)}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.text().slice(0,1900))})
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)})
 await page.goto(pathToFileURL(html).href,{timeout:90000})
 await page.evaluate(()=>window.boot())
 const profile=args.includes('--profile')
 for(const name of args.length?args.filter(n=>n!=='--profile'):Object.keys(shots)){
   if(name.startsWith('ride-')){
     const {uri,...info}=await page.evaluate(p=>p.endsWith('@')?window.passage(p.slice(0,-1)):window.fare(p),name)
     if(info.gl||info.errors?.length)throw Error('Wheel error in '+name)
     console.log(name,info)
     writeFileSync(dir+'/'+name.split('_')[0]+'.png',Buffer.from(uri.split(',')[1],'base64'))
     continue
   }
   const [take,travel]=name.split('@')
   const [shot,hour,mode,cue]=take.split('~')
   await page.evaluate(args=>window.changeWeather(...args),[hour,mode,cue])
   const coords=shots[shot]||shot.split(',').map(Number)
   if(coords.length<6||coords.length>8||coords.some(c=>!Number.isFinite(c)))throw Error('Unknown shot '+name)
   const {uri,...info}=travel==null?await page.evaluate(c=>window.snap(c),coords):await page.evaluate(([p,d])=>window.montage(p,d),[coords,+travel])
   if(info.gl||info.errors?.length)throw Error('WebGL failure in '+name)
   if(travel!=null){
     const d=info.changes.map(x=>x[0]).sort((a,b)=>a-b)
     const moved=info.changes.map(x=>x[1])
     const summary={min:d[0],median:d[Math.floor(d.length/2)],max:d.at(-1),
            peakPixels:Math.max(...moved),tri:info.tris,gl:info.errors.length}
     mkdirSync(dir+'/sequences',{recursive:true})
     const report={name,renderWidth:+width,frame:[384,216],fps:30,summary,info}
     writeFileSync(dir+'/sequences/'+name+'.json',JSON.stringify(report)+'\n')
     console.log(name,summary)
   }else console.log(name,info)
   if(profile)console.log(await page.evaluate(()=>window.traceSubmissions()))
   writeFileSync(dir+'/'+name+'.png',Buffer.from(uri.split(',')[1],'base64'))
 }
 if(errors.length)throw Error(errors[0])
}finally{
 await browser.close()
 for(const file of [js,html])if(existsSync(file))unlinkSync(file)
 rmdirSync(preview)
}
