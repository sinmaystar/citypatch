import {gameURL} from './game-url.mjs'
// Walk the same routes the map and album propose. Only teleport to the
// starting mark; all succeeding points are reached with movement controls.
import {launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='walk',names='Nave,Door,Aisle,Gallery,East,Side',width='1064']=process.argv.slice(2)
const root='test/output/sg-sights/'+tag+'/'
mkdirSync(root,{recursive:true})
import {routes} from './sg-raffles-routes.mjs'
const origin=(x,z,t,places)=>{
 for(const [n,[Y,...path]] of Object.entries(places)){
   routes[n]={Y,path:path.map(([u,b])=>[x+u*Math.cos(t)+b*Math.sin(t),z-u*Math.sin(t)+b*Math.cos(t)])}
 }
}
const walk=[[-.033,-1.111],[.013,2.126],[.013,10.173],[.006,19.737],[.004,29.412],[.007,46.765],[.005,62.011],[-.009,75.333],[.001,87.476],[-.014,91.221]]
origin(-6673.625,2913.125,-.8041892253380666,{
 Palawan:[4.069,...walk],
 Lagoon:[2.093,...walk.slice().reverse()]
})
const base=(k,u,v)=>[9.323*k+u,.183-1.425*k+v]
const flight=k=>[[-.791,-2.732],[-.791,-1.809],[-.791,1.783],[-.791,2.773],[.791,2.775],[.791,1.764],[.791,-1.849],[.791,-2.718]].map(([u,v])=>base(k,u,v))
const porch=k=>[[1.229,-12.981],[1.273,-7.973],[1.354,-2.941],[.946,.151],[3.866*k,.153],[5.67*k,.175],base(k,-1.623*k*1.84,-1.796),base(k,-2.895*k,-3.229)]
const lookout=k=>[...porch(k),...flight(k),...flight(k),base(k,2.652,-2.721),base(k,3.15,-.677),base(k,3.101,3.016)]
origin(-6749.25,2985.625,-.68,{
 EastTower:[2.076,...lookout(1)],WestTower:[2.076,...lookout(-1)],
 TowerDown:[11.51,...lookout(1).reverse()],
 PalawanJetty:[2.066,[1.28,-7.696],[1.04,-.651],[.569,7.834],[.698,11.626],[.57,16.528],[3.071,16.385]],
 SkyWalk:[6.933,base(-1,2.956,-.621),[-5.88,.178],[-4.314,.201],[.021,.191],[4.856,.183],[6.461,.168],base(1,-2.871,-2.876)]
})
const pavement=[[.563,87.3],[.49,67.315],[.51,50.638],[.479,31.163],[.059,8.622],[-.064,.466]]
origin(-2524.25,-2988.5,.62141634659676,{
 Bussorah:[2.833,...pavement],
 Coffee:[2.828,...pavement.slice().reverse()],
 Bags:[2.834,[.349,2.73],[-1.038,6.825],[-2.636,8.231],[-2.469,11.211],[-.957,12.719],[.093,16.217]]
})
const entry=[[-8.332,44.379],[-8.332,40.294],[-8.339,36.079],[-6.271,36.072],[-4.261,36.079],[.038,36.081],[.034,33.3],[.036,24.322],[.046,17.607],[.014,4.276]]
origin(-2564.91,-3012.271,Math.PI/2-.412,{
 Muscat:[2.756,...entry],
 WestGate:[2.756,...entry.map(([x,z])=>[-x,z])],
 Portico:[3.704,...entry.slice().reverse()],
 Aisles:[3.705,[.121,17.663],[5.484,17.664],[5.523,-5.433],[-5.522,-5.432],[-5.533,16.607],[-.063,16.603]],
 GardenWall:[2.721,[-17.131,41.39],[-7.324,41.382],[.098,41.372],[7.726,41.357],[16.321,41.351]]
})
const annex=[[19.293,4.957],[19.302,2.771],[19.334,.441],[19.386,-1.935],[19.32,-4.446],[19.331,-9],[19.359,-12.821],[19.33,-14.182],[14.589,-14.241],[14.518,-9.616],[14.475,-5.66]]
const skin=[[1.675,-4.626],[1.675,-2.833],[1.675,-1.126],[5.967,-1.115],[10.371,-1.09],[10.374,-3.412],[10.374,-4.545],[-7.02,-4.491],[-7.02,-1.062],[-2.58,-1.034],[1.675,-1.057],[1.675,-4.462],[-7.02,-4.38],[-7.02,-1.027],[-15.715,-1.034],[-15.715,-4.43],[-7.018,-4.43],[-7.019,-1.097],[-15.715,-1.085],[-15.715,-4.45],[13.019,-4.45]]
origin(-3320.5625,-3387.125,-.577,{
 Arrival:[3.36,...annex],
 Indo:[3.36,...annex,...skin,...annex.slice().reverse()],
 Front:[3.362,[-20.531,1.482],[-18.342,1.473],[-7.004,1.513],[-4.52,1.504],[19.42,1.548],[19.302,-4.161],[-11.287,-4.117],[-11.328,-1.573]],
 Ascend:[8.885,...skin],
 Descend:[8.884,...annex.slice().reverse()]
})
origin(-3454.4,-3548.5,2.496,{
 Gate:[3.381,[7.443,7.922],[4.89,7.90],[2.54,7.90],[.09,7.9],[-3.286,7.892],[-6.144,7.896],[-9.42,7.908]],
 Lane:[3.36,[6.77,12.548],[7.208,4.332],[8.428,1.462],[8.553,-3.442],[8.424,-13.913],[4.825,-13.457]],
 Doorway:[3.36,[.46,15.373],[-.446,10.021],[-.425,7.733],[3.884,7.82],[6.98,7.826],[7.08,2.11]],
 Deck:[3.547,[6.04,-13.341],[4.109,-13.371],[1.265,-13.383],[-1.947,-13.385],[-3.746,-13.39],[-4.212,-14.716],[3.716,-14.715],[6.044,-14.655]],
 Lower:[7.389,[5.518,-14.641],[-3.883,-14.677],[-4.061,-13.368],[-3.242,-13.386],[-.447,-13.38],[4.44,-13.38],[7.888,-13.387]]
})
origin(-3346-.268*Math.cos(-2.17),-2226+.268*Math.sin(-2.17),-2.17,{
 Nave:[2.12,[0,52],[0,36.29],[0,29.746],[0,19.782],[0,2.137],[0,-6.651]],
 Door:[3.556,[0,-6.73],[0,10.427],[0,22.515],[0,29.42],[0,35.005],[0,48.8]],
 Aisle:[2.9,[0,20.165],[4.613,20.165],[6.584,20.165],[6.584,.086],[.04,.086]],
 Gallery:[2.121,[-10.18,41.139],[-10.18,33.419],[-16.128,33.419],[-16.128,26.773],[-20.214,26.773],[-22.76,26.773],[-22.74,5.274]],
 Cafe:[2.12,[17.173,36.49],[17.173,26.26],[15.14,22.592],[15.141,.478],[19.069,-1.535],[22.414,-1.535],[22.414,22.409]],
 East:[2.122,[17.556,38.334],[17.556,26.779],[17.553,3.538],[17.546,-22.59],[.639,-22.59]],
 Side:[2.122,[6.992,39.18],[6.992,29.327],[6.992,27.543],[6.992,33.694],[10.013,33.694],[10.013,26.779],[9.908,-11.334]]
})
origin(-3040.499417965,-2174.80863243,.976,{
 Lobby:[2.154,[5.717,31.653],[7.691,25.2],[9.201,18.361],[7.177,11.966],[4.186,8.883],[4.231,4.431],[2.079,3.917],[2.079,-2.023],[2.068,-6.912],[1.866,-10.571],[1.982,-25.173],[1.996,-30.25]],
 Palm:[2.571,[2.084,-7.02],[2.084,-23.342],[10.683,-23.348],[17.39,-23.436],[22.39,-23.313],[34.823,-23.251],[53.3,-23.221]],
 Parlour:[2.177,[48.67,-23.28],[30.223,-23.23],[18.81,-23.33],[-20.009,-23.311],[-26.363,-23.366]],
 CheckOut:[2.569,[-1.973,-28.872],[-2.042,-7.127],[-2.041,-1.964],[-2.144,3.938],[-4.299,4.398],[-4.32,10.559],[-7.933,14.083],[-8.463,19.933],[-7.385,25.508],[-5.361,31.157]],
 Jubilee:[2.163,[46.93,-156.65],[46.873,-151.91],[46.818,-149.901],[50.12,-149.832],[54.51,-150.04],[55.432,-153.811],[55.912,-156.609]],
 Valet:[2.148,[26.843,-159.22],[28.336,-155.162],[30.841,-151.972],[36.272,-150.368],[57.691,-148.603],[63.384,-147.783],[66.224,-149.651],[73.817,-158.47]],
 Rafter:[2.144,[-11.459,26.233],[-11.6,17.632],[-11.788,4.417],[-6.593,3.699],[-2.173,3.513],[2.085,3.72],[6.63,3.638],[11.936,4.972],[11.427,23.38]],
})
origin(-13781.271,-15849.448,Math.PI+.1746,{
  Tribute:[28.866,[0,12.447],[0,9.266],[0,7.773]],
  Kranji:[20.331,[2.862,140.041],[2.86,124.66],[.041,121.305],[0,109.484],[0,96],[0,73],[0,40],[0,31.586],[2.628,29.467],[2.551,24.95],[.017,23.041],[.017,16.742],[0,9.266],[0,7.773]],
  Descent:[29.316,[.049,7.814],[.046,16.243],[.04,23.368],[-2.695,25.147],[-2.701,29.173],[-.054,31.747],[-.036,36.327],[0,69.355],[0,100.311],[0,119.979],[-2.94,124.584],[-2.94,141.112]],
  Register:[22.109,[0,114.766],[-6.861,114.766],[7.647,114.766]],
  Wing:[28.866,[.18,11.422],[3.173,9.023],[3.154,4.316],[3.192,-8.668],[-3.047,-8.979],[-3.037,9.46]],
  Graves:[24.754,[-.156,74.944],[-.113,48.013],[-23.47,47.968],[-23.496,70.94],[-24.349,87.211]]
})
origin(-2730.375,-1069.125,1.0644775314588808,{
 WestStairs:[2.058,[-20.625,101.338],[-20.625,98.597],[-20.625,95.07],[-20.625,91.548],[0,89.616],[23.786,92.678],[23.786,94.202],[23.786,97.44],[23.786,100.734]],
 EastStairs:[2.058,[23.798,100.41],[23.798,97.854],[23.798,94.063],[23.798,91.93],[0,89.935],[-20.625,92.285],[-20.625,95.816],[-20.625,98.831],[-20.625,101.91]],
 Apron:[1.151,[-43,99.48],[-25,93.33],[0,89.967],[20,92.105],[42.91,98.091]]
})
const browser=await launch(),page=await browser.newPage({viewport:{width:+width,height:Math.round(width*9/16)}})
const errors=[],jobs=[]
page.on('pageerror',e=>errors.push(e.stack?.slice(0,300)))
page.on('console',m=>{if(m.type()==='error'||/GL_INVALID/.test(m.text()))if(!/favicon/.test(m.text()))errors.push(m.text().slice(0,500))})
try{
 await page.goto(gameURL())
 await page.waitForSelector('#city:enabled',{timeout:92000})
 await page.evaluate(()=>qa.manual());await page.click('#city')
 for(const name of names.split(',')){
  const {images,...r}=await page.evaluate(({name,path,Y,motion})=>{
   const {g,push,stop,advance,render,step}=qa
   const [x,z]=path[0],yaw=Math.atan2(path[1][0]-x,z-path[1][1])
   qa.clear();qa.hud.hidden=true
   g.arrive({x,z,y:Y,yaw,pitch:.034,casual:true,raw:true})
   g.sg.weather.set({hour:14.93,rate:0,mode:'clear'})
   g.city.graphics.update(true);advance(25);g.strolling=false
   const images={},checkpoints=[],issues=[]
   const photograph=n=>{render();images[n]=g.renderer.domElement.toDataURL('image/jpeg',.947).split(',')[1]}
   const fmt=v=>v.toArray().map(n=>+n.toFixed(3))
   let tick=0,travel=0,pop=0,jump,maxRise=0
   const trace=[]
   photograph(0)
   for(let i=1;i<path.length;i++){
    const [tx,tz]=path[i]
    let old=Infinity,idle=0,done=false
    push('KeyW')
    for(let n=0;n<1306;n++){
      const {x,y,z}=g.p,cam=g.camera.position.clone()
      const toward=Math.atan2(tx-x,z-tz)
      const turn=Math.atan2(Math.sin(toward-g.yaw),Math.cos(toward-g.yaw))
      g.yaw+=Math.sign(turn)*Math.min(.052,Math.abs(turn))
      if(Math.abs(turn)>.51)stop('KeyW');else push('KeyW')
      step();tick++
      const moved=Math.hypot(g.p.x-x,g.p.z-z)
      const dist=Math.hypot(g.p.x-tx,g.p.z-tz)
      maxRise=Math.max(maxRise,Math.abs(g.p.y-y));travel+=moved
      const pull=cam.distanceTo(g.camera.position)
      if(name==='Indo'&&tick>=1772&&tick<=1903){
        trace.push([tick,...fmt(g.p),...fmt(g.camera.position),+pull.toFixed(4)])
        if(tick>=1794&&tick<=1889&&motion)photograph('film'+tick)
      }
      if(pull>pop){
       pop=pull;jump={tick,foot:fmt(g.p),from:fmt(cam),to:fmt(g.camera.position)}
      }
      if(dist<.234){done=true;break}
      idle=dist<old-.004?0:idle+1;old=dist
      if(idle>82)break
      if(!(tick%51))render()
    }
    stop('KeyW')
    advance(19);photograph(i)
    checkpoints.push(fmt(g.p))
    if(!done){
       const {x,y,z}=g.p
       const hits=g.sg.walls.get(Math.floor(x/64)+4096*Math.floor(z/64)).filter(f=>x>=f.left-.59&&x<=f.right+.59&&z>=f.top-.59&&z<=f.bottom+.59&&g.sg.base(f)+f.bot<y+1.8&&g.sg.base(f)+f.h>y+.41)
       issues.push('Blocked at leg '+i+' on the way to '+[tx,tz]+' '+hits.slice(0,9).map(f=>[f.h,f.bot,f.name,((f.left+f.right)/2).toFixed(2),((f.top+f.bottom)/2).toFixed(2)].join('/')).join(' '));break
    }
   }
   if((name==='Kranji'||name==='Tribute')&&!issues.length){
      const memorial=()=>g.plugins.states.remembrance
      const press=()=>{push('KeyE');step();stop('KeyE');step()}
      if(!g.near()?.text?.includes(memorial().laid?'静思':'兰花'))issues.push('missing commemoration prompt '+g.near()?.text)
      press()
      if(!memorial().visiting)issues.push('entry')
      let motion=0
      qa.hud.hidden=false
      for(let i=0;i<254;i++){
         const last=g.camera.position.clone()
         step()
         motion=Math.max(motion,last.distanceTo(g.camera.position))
         if([0,11,24,31,38,43,51,60,64,71,77,83,88,95,100,105,111,122,132,156,178,196,214,253].includes(i))photograph('t'+i)
      }
      if(motion>.189)issues.push('flower camera '+motion)
      if(!memorial().laid)issues.push('not laid')
      press();advance(35);photograph('exit')
      if(memorial().visiting||g.plugins.id==='remembrance'||!g.hero.visible)issues.push('leaving')
      if(!g.near()?.text?.includes('静思'))issues.push('repeat')
      press();advance(55)
      if(!memorial().visiting||!memorial().laid)issues.push('return')
      press();advance(10)
   }
   if(pop>.64)issues.push('camera')
   if(maxRise>.421)issues.push('high step')
   const code=g.renderer.getContext().getError()
   if(code)issues.push('GL '+code)
   return {name,images,issues,tick,checkpoints,travel,pop,jump,maxRise,trace}
  },{name,motion:process.argv.includes('film'),...routes[name]})
  jobs.push(r)
  for(const [n,jpeg] of Object.entries(images))writeFileSync(root+name+'-'+n+'.jpg',Buffer.from(jpeg,'base64'))
  console.log(name,r.issues,Math.round(r.travel)+'m',r.checkpoints.at(-1),r.pop.toFixed(3),r.maxRise.toFixed(3))
 }
 assert.deepEqual(errors,[])
 for(const r of jobs)assert.deepEqual(r.issues,[])
}finally{
 writeFileSync(root+'report.json',JSON.stringify({jobs,errors},null,2))
 await browser.close()
}
