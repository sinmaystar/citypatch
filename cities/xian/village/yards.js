import {lane,eaves} from './plan.js'

const turn=Math.PI*.5
const footprints={
  tap:[1.365,.669,.87],shelf:[1.671,.651,.96],stool:[.364,.363,.448],
  pot:[.491,.49,.718],palm:[.641,.641,1.574],bucket:[.421,.417,.445],
  tub:[.768,.621,.81],bike:[1.849,.631,1.217],bicycle:[1.756,.589,1.065],
  line:[2.571,.998,1.654],bench:[1.642,.508,.462],basket:[.681,.477,.506]
}

function furnish(area,kind,u,v,dir,seed){
  const [w,d,h]=footprints[kind]
  const s=area.site('yard',u,v,w,d,dir*turn,{type:kind,seed})
  area.block(s,0,0,w,d,h)
}

function gate(area,left,right,x,v,half,name,face=0){
  const l=face?x-right:left-x,r=face?x-left:right-x
  const h=name==='studio'?2.69:2.216
  const s=area.site('gate',x,v,right-left,.31,face*turn,{l,r,half,h,name})
  for(const [lo,hi] of [[l,-half],[half,r]]){
    area.block(s,(lo+hi)*.5,0,hi-lo,.264,h+.174)
    area.block(s,Math.sign(lo)*(half-.036),half*.49,.118,half*.872,h)
  }
  area.roof(s,0,0,half*2+.402,.636,h+.436,h)
}

function annex(area,l,t,r,b,n,face){
  const w=r-l,d=b-t
  const h=eaves(n)+.36
  const s=area.site('annex',(l+r)*.5,(t+b)*.5,w,d,0,{n,h,face})
  area.plot(s,w,d)
  area.block(s,0,0,w,d,h)
}

// The two mapped inner rings leave stepped wells behind the shops.
// Their alley gates and domestic use are an interpretation of that space.
function lightwells(area){
  annex(area,48.023,-56.51,49.36,-49.271,5,1)
  annex(area,54.02,-56.51,56.834,lane-11.2,5,3)
  annex(area,58.947,-56.51,61.04,-54.098,5,1)
  gate(area,43.36,48.023,46.33,-56.366,.819,'washing')
  gate(area,56.834,58.947,57.793,-56.371,.705,'leather')
  const lots=[
    ['tap',43.818,-54.362,3],['bucket',44.024,-53.24,.1],
    ['line',44.144,-51.39,1.018],['tub',43.983,-49.372,3],
    ['pot',44.741,-47.351,0],['palm',43.938,-47.623,.3],
    ['bicycle',47.52,-52.271,1.035],['basket',47.54,-50.367,1],
    ['shelf',60.489,-50.251,1],['stool',59.547,-50.42,.1],
    ['pot',60.502,-51.616,.3],['bike',59.873,-53.41,.063],
    ['bucket',60.461,-52.254,.3]
  ]
  lots.forEach(([kind,u,v,a],i)=>furnish(area,kind,u,v,a,i+3))
  area.route(46.33,-58.335,46.33,-48.061,9.43,'street')
}

function west(area){
  gate(area,-39.51,-33.6,-36.743,-7.579,1.233,'studio',2)
  const lots=[
    ['bike',-34.234,-8.919,1.113],['bike',-34.245,-13.156,1.053],
    ['bench',-38.824,-9.367,3],['palm',-38.84,-8.126,.27],
    ['palm',-38.66,-12.98,.2],['pot',-38.754,-13.653,.4],
    ['bicycle',-38.844,-15.222,1.1],['bike',-38.785,-19.787,1.076],
    ['tap',-34.084,-21.479,1],['tub',-34.126,-22.832,1],
    ['bucket',-34.648,-21.837,0],['line',-34.551,-29.26,1],
    ['bench',-38.928,-24.56,3],['stool',-38.088,-23.903,.12],
    ['bike',-34.303,-33.663,1.061],['palm',-34.272,-37.857,.63],
    ['bike',-38.781,-43.541,1.109],['bicycle',-38.76,-46.61,1],
    ['line',-34.584,-51.358,.973],['tub',-34.221,-56.286,1]
  ]
  lots.forEach(([kind,u,v,a],i)=>furnish(area,kind,u,v,a,i+61))
  area.route(-36.743,-6.811,-36.516,-61.214,8.73,'street')
}

export function yards(area){
  lightwells(area)
  west(area)
}
