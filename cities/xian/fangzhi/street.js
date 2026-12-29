import {angle,position} from './grade.js'

// The West Street approach passes between 1512650745 and 1512650741.
// The southern row (1512650748) shares a party wall with the latter.
export const shopCorners=[[10269.25,-1258.875],[10273.625,-1234],[10261.25,-1228.5]]

function shell(works,u,v,w,d,n,turn,extension,shops){
  const h=3.96+(n-1)*3.099
  const s=works.site('stores',u,v,w,d,{angle:angle+turn,h,n,extension,shops})
  works.block(s,0,0,w,d,h)
  works.block(s,...extension,h)
  works.plot(s,w,d)
  return s
}

function shades(works,s){
  s.shops=s.shops.map(([x,w,name,finish,letters,out=0])=>{
    const z=s.d/2+out
    const bottom=works.ground(...works.point(s,x,z))-s.y
    const top=name==='noodles'?3.08:2.89
    works.block(s,x,z+.614,w,1.277,top+.263,top-.277)
    return {x,w,z,y:bottom,name,finish,letters}
  })
}

function kitchen(works){
  const w=24.66,d=7.462,h=13.26
  const shops=[[-8.56,7.27,'tailor','indigo',3],[-1.194,7.12,'grocer','oxide',4],
    [6.36,7.96,'noodles','claret',2]]
  const s=works.site('stores',195.676,76.395,w,d,{h,n:4,shops})
  const [x,z]=works.point(s,6.36,d/2-2.89)
  s.y=works.ground(x,z)+.079
  const opening=s.eat={x:6.36,w:7.96,d:5.78}
  for(const sign of [-1,1]){
    const side=opening.x+sign*opening.w/2
    works.block(s,(side+sign*w/2)/2,0,w/2-sign*side,d,h)
    works.block(s,opening.x+sign*3.086,d/2-.071,1.788,.154,3.36)
    works.block(s,opening.x+sign*2.78,d/2-2.13,1.413,2.134,.826)
    works.block(s,opening.x+sign*3.06,d/2-5.39,1.737,.76,1.028)
  }
  works.block(s,opening.x,-opening.d/2,opening.w,d-opening.d,h)
  works.block(s,opening.x,d/2-.071,4.384,.154,3.36,2.89)
  works.block(s,opening.x,d/2-4.149,5.141,.856,1.038)
  const room={...s,x,z}
  works.roof(room,0,0,opening.w,opening.d,h,3.36)
  works.plot(room,opening.w,opening.d,()=>s.y)
  works.staffAt(s,6.36,d/2-5.018)
  shades(works,s)
}

export function street(works){
  const north=shell(works,193.47,44.262,14.613,8.845,4,0,[8.102,2.57,1.59,3.702],
    [[-4.86,4.681,'tea','patina',2],[0,4.65,'repair','indigo',2],[4.86,4.673,'barber','claret',2]])
  shades(works,north)
  const east=shell(works,201.334,62.598,19.859,13.401,2,-Math.PI/2,
    [5.769,8.84,8.261,4.279],[[-7.028,5.691,'cafe','patina',2],
      [-1.242,5.695,'shutter','iron',0],[5.769,8.143,'bread','oxide',5,4.279]])
  shades(works,east)
  kitchen(works)

  // Follow the surveyed western carriageway. A square apron here
  // clips the west lane where the road turns towards the factory.
  const turn=Math.atan2(68.9,19.9),a=Math.cos(turn),b=Math.sin(turn)
  const walk=works.site('paving',226.6+42*a-10.66*b,35.6+42*b+10.66*a,64,10.2,
    {angle:angle+turn,finish:'flags',height:works.ground})
  works.plot(walk,walk.w,walk.d,works.ground)
  works.pave(218.41,56.118,12.014,16.236,'flags')
  works.pave(218.38,72.22,20.61,16.21,'flags')
  works.pave(206.31,90.34,49.52,20.48,'flags')
  works.pave(214.46,104.95,27.14,8.74,'flags')
  works.route(214.66,51.53,214.66,84.16,7.8,'street')
  works.route(183.96,84.61,227.28,84.61,6.8,'market')
  works.route(184.38,92.42,227.16,92.42,10.2,'street')
  for(const [u,v] of [[218.6,57.59],[217.65,67.34],[218.17,78.72],[211.63,88.04],
    [196.14,88.96],[186.7,88.58],[191.6,97.43],[227.12,96.89]]){
    works.tree(u,v,11.75+1.33*Math.sin(v))
  }
  for(const [u,v] of [[188.46,87.39],[194.12,87.39],[214.02,87.26]]){
    works.fixture('bench',u,v,2.71,.71,.87,Math.PI)
  }
  const [x,z]=position(203.67,96.364)
  const park=works.add('parking',x,z,{angle,w:6.104,d:2.106,n:7,roof:true,height:works.ground})
  works.block(park,0,0,park.w,park.d,1.03)
  works.block(park,0,0,park.w,2.39,2.47,2.27)
}
