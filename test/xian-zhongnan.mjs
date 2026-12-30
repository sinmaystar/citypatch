import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}

const bytes=gunzipSync(readFileSync(new URL('../cities/xian/survey.bin.gz',import.meta.url)))
const scene=layoutSurface(bytes,survey),space=scene.createSpace(map)
const {data}=scene

function walk(name,points){
  for(const route of [points,points.toReversed()]){
    const [[x,z]]=route,p={x,z,y:space.height(x,z)}
    for(const [a,b] of route.slice(1)){
      for(let n=Math.ceil(Math.hypot(a-p.x,b-p.z)/.13);n>0;n--){
        const hit=space.move(p,(a-p.x)/n,(b-p.z)/n,.36,1.8,.34,'pedestrian')
        const y=space.ground(p.x,p.z,p.y+.34)
        if(hit||!(Math.abs(y-p.y)<=.34))assert.fail(name+' '+JSON.stringify({p,y,hit,a,b}))
        p.y=y
      }
    }
    const [u,v]=route.at(-1)
    assert.ok(Math.hypot(p.x-u,p.z-v)<.001,name)
    assert.ok(Math.abs(p.y-space.height(u,v))<.18,name)
  }
  console.log(name)
}

const ridge=[]
for(const [a,b] of [[2855.5,30242.875],[2850.875,30074.25],[3151.5,29803.125],[3363.125,29557.625]]){
  const {pts}=data.ways.find(f=>f.type===20&&f.pts[0]===a&&f.pts[1]===b)
  if(ridge.length)assert.deepEqual(ridge.at(-1),[a,b])
  for(let i=ridge.length?2:0;i<pts.length;i+=2)ridge.push([pts[i],pts[i+1]])
}
walk('South trail and northeast ridge',ridge)
const fork=[2708.5,29884]
walk('Upper parking court to Zizhulin',[[2724,29674.625],[2719.4,29682.6],
  [2708,29682.5],[2684.5,29689.4],[2661,29692],[2641,29693],[2637.1,29698.1],
  [2638,29709.6],[2651,29724],[2668.5,29732],[2676,29747],[2674,29764],
  [2676,29788],[2682,29814],[2686,29831.5],[2686.8,29848.25],
  [2681,29857],[2681.5,29865],[2690.5,29866.6],[2700,29868.8],[2701.5,29878],fork])
walk('Right ascent to the west ridge',[fork,[2708,29900],[2717,29921],[2715.7,29931],
  [2700,29949],[2694,29962],[2699,29968],[2721,29967.5],[2733,29973],[2737,29986],
  [2728,30006],[2729.5,30021],[2745,30030],[2753,30046],[2764.625,30055]])
walk('Left ascent to the saddle',[fork,[2725,29884],[2745,29874],[2765,29869],[2788,29863],
  [2804,29847],[2817.5,29844],[2858,29855],[2873,29865],[2892,29867],
  [2908,29878],[2925,29872],[2944,29870],[2967,29859],[2997,29856],
  [3022,29844],[3041,29842],[3052,29846],[3067.25,29861.5]])
walk('Guanyin from the west stairs',[[2866.625,30055.75],[2868.97,30055.8],[2875.904,30056.803],
  [2905.593,30061.109],[2907.6,30061.4],[2909.34,30049.4],[2922.16,30051.39],[2919.36,30062.43]])
walk('Wenshu from the north bend',[[2972.625,29956.75],[2978.44,29963.6],[2983.1,29968.47],[2979.88,29971.18]])
walk('Lingying forecourt and gate',[[3144.5,29723.875],[3132.25,29726.66],[3134.43,29738.06]])
assert.equal(space.height(2919.36,30062.43),1688)
