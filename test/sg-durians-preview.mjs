// Quick reference and antialiasing previews. Exercise the shipped materials,
// collision-bearing icons, terrain and post pipeline via sg-build-scene.
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {launch} from './launch.mjs'
const [tag='draft',width='1016',...args]=process.argv.slice(2)
const fromSite=([x,y,z,a,b,c,fov=55,t])=>[x-2921,y+2,z-1610,a-2921,b+2,c-1610,fov,t??5]
const shots={
  westCoffee:[22.91,1.76,17,13.2,1.94,14.1,62],
  westClose:[17.11,1.732,14.261,12.15,1.529,14.227,59],
  eastCoffee:[37.61,1.73,12,47,1.56,14,54],
  eastClose:[42.69,1.76,15.764,47.271,1.698,14.571,61],
  galleria:[-11,1.8,-11,26,5,-9,61],
  singtel:[101.345,1.787,45.09,125.22,8.466,45.887,43],
  singtelA:[110.319,1.782,59.055,127.223,7.873,47.116,52],
  singtelB:[109.75,1.768,70.125,136.198,7.735,50.929,48],
  singtelC:[196.419,1.716,73.15,154.782,6.264,61.894,57],
  singtelD:[119.456,1.767,49.748,135.941,3.81,50.66,62],
  restaurant:[115.811,1.717,37.143,117.364,2.266,24.028,56],
  tent:[117.61,1.806,21.467,116.353,1.89,13.049,58],
  ramp:[89.051,1.759,63.117,83.078,4.218,44.273,59],
  forecourt:[-102.264,1.483,-51.823,-79.17,5.466,-40.114,66],
  forecourtB:[-109.677,1.574,-50.156,-78.619,7.823,-40.724,69],
  approach:[-102.671,1.697,-47.119,-76.989,6.57,-36.593,64],
  fountain:[-100.851,1.39,-52.741,-94.671,1.181,-51.986,53],
  entry:[-95.671,1.66,-44.189,-77.638,3.852,-38.129,65],
  rill:[-111.75,1.532,-72.384,-92.815,3.258,-75.935,65],
  design:[-236,177,-219,-17,8,-20,41],
  bay:[9,65,245,-21,14,-18,40],
  merlion:[-146,3,305,-32,15,-35,27],
  promenade:[-127,1.7,67,-65,10,24,61],
  gates:[-92,1.74,-76,-47,6,-35,62],
  crown:[-110,19,60,-93,17,34,48],
  rear:[-116,6,42,-90,12,24,61],
  west:[-142,37,-24,-65,18,23,57],
  avenue:[-54,3,-148,-33,16,-65,49],
  study:[-62,15,-73,-29,20,-87,44],
  pier:[82,3,104,3,8,25,53],
  stage:[29,4.17,58,29,4,85,62],
  stageR:[55,2,60,23,5,79,62],
  stageS:[28,2.9,85,30,6,30,62],
  roof:[12,14.87,20,-27,16,25,65],
  garden:[-3,14.87,24,-28,14.1,41,65],
  mbs:[-11,14.89,46,334,37,499,57],
  roofE:[56,14.8,24,4,16,18,63],
  lawn:[29,1.78,54,30,6,2,59],
  court:[31,1.74,25,30,6,2,64],
  lobby:[29.9,1.78,7,30.7,4,-15,65],
  stair:[30.62,2.15,-6,30.62,10,-27,68],
  store:[15,1.76,-7,44,4,-10,61],
  foyer:[-24,1.74,-14,-62,5,-45,69],
  front:[-73.4,1.7,-47,-48,6,-21,64],
  cafe:[-5,1.74,69,-40,4,56,62],
  annexe:[79,1.74,59,85,7,18,64],
  fly:[168,146,208,-37,12,-32,46],
  map:[10,277,-17,10,0,-16.999,54],
  ferry:[146,1.7,77,121,7,61,68],
  far:[239,79,850,-35,13,-19,23]
}
const dir='test/output/sg-durians/'+tag
mkdirSync(dir,{recursive:true})
const surfaces=Object.fromEntries(['sky','rock','asphalt','sand','wood','basalt'].map(k=>[k,'data:image/jpeg;base64,'+readFileSync('art/surfaces/'+k+'.jpg').toString('base64')]))
const scratch=mkdtempSync(join(tmpdir(),'citypatch-durians-'))
let browser
try{
 const html=join(scratch,'preview.html')
 await build({entryPoints:['test/sg-build-scene.js'],bundle:true,outfile:join(scratch,'scene.js'),format:'iife',
  loader:{'.gz':'binary','.jpg':'dataurl','.png':'dataurl','.webp':'dataurl','.glb':'dataurl'},
  target:'es2021',define:{__SURFACES__:JSON.stringify(surfaces)}})
 writeFileSync(html,'<!doctype html><meta charset="utf-8"><body style="margin:0"><script src="./scene.js"></script>')
 browser=await launch()
 const page=await browser.newPage({viewport:{width:+width,height:Math.round(+width*9/16)}})
 const errors=[]
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.text().slice(0,1900))})
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack)})
 await page.goto(pathToFileURL(html).href)
 await page.evaluate(()=>window.boot())
 for(const name of args.length?args:Object.keys(shots)){
   const [take,travel]=name.split('@')
   const [shot,hour,mode]=take.split('~')
   await page.evaluate(([hour,mode])=>window.changeWeather(hour,mode),[hour,mode])
   const coords=fromSite(shots[shot]||shot.split(",").map(Number))
   if(coords.length<6||coords.length>8||coords.some(c=>!Number.isFinite(c)))throw Error('Unknown shot '+name)
   const {uri,...info}=travel==null?await page.evaluate(c=>window.snap(c),coords):await page.evaluate(([p,d])=>window.montage(p,d),[coords,+travel])
   if(info.gl||info.errors?.length)throw Error('WebGL failure in '+name)
   console.log(name,info)
   writeFileSync(dir+'/'+name+'.png',Buffer.from(uri.split(',')[1],'base64'))
 }
 if(errors.length)throw Error(errors[0])
}finally{
 try{await browser?.close()}
 finally{rmSync(scratch,{recursive:true,force:true})}
}
