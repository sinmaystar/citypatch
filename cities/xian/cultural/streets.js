import {face,position} from '../heritage/layout.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {defu} from './defu.js'
import words from './words.json' with {type:'json'}

const {PI,hypot,ceil,atan2,round}=Math

const shops=new Set([
  -336.875,-354.125,-340.375,-310.5,-236.375,-243.625
])
export function streetLot({left:l,right:r,top:t,bottom:b}){
  if(l>0){
    return l===40.625&&t===691.375||
      l>=54&&r<291&&t>675&&t<715&&b>=704&&b<=715.25||
      l>=28&&r<289&&t>=726&&t<=734&&b<=812
  }
  return shops.has(l)&&t>=522&&t<735&&b>540&&b<=748
}

function windowSeat(q,s,side){
  const {w,d,stock}=s
  if(!s.bar||s.bay<4.7||w<=2.72)return
  const menu=['cafe','tea','food','dessert'].indexOf(stock)
  if(menu<0)return
  const x=side*(w-1.18),z=d-2.519
  s.table={x,z,menu}
  const cafe=stock==='cafe',stool=stock==='food'
  q.solid(s,x,z,cafe?.333:.445,cafe?.333:.36,stool?1.103:.888)
  for(const a of [-1,1])q.solid(s,x,z+a*.694,.218,.216,stool?.495:.884)
}

function row(q,x0,z0,x1,z1,depth,index,bar=false,dividers){
  const angle=atan2(z1-z0,x1-x0),length=hypot(x1-x0,z1-z0)
  const rand=random(spotSeed(x0,z0))
  const count=dividers?dividers.length+1:round(length/(bar?7.1:5.75))
  const units=[]
  let u=0
  for(let j=0;j<count;j++){
    const v=j===count-1?1:dividers?(dividers[j]-x0)/(x1-x0):(j+1+.32*(rand()-.5))/count
    const m=(u+v)/2,w=(v-u)*length/2,d=depth/2
    const fx=x0+(x1-x0)*m,fz=z0+(z1-z0)*m
    const x=fx+Math.sin(angle)*d,z=fz-Math.cos(angle)*d
    const seed=spotSeed(x*16,z*16)
    const s=q.site('shop',x,z,w,d,angle)
    s.y=q.land(fx,fz)+.236
    const names=bar?words.cafes:words.trades
    const name=(index+j)%names.length
    const bay=Math.min(5.05,depth-.43)
    const h=(bar?6.89:6.46)+rand()*.47
    const [,,stock,mapped]=names[name]
    const studio=stock==='studio'
    const redDoor=stock==='vase'&&w<2
    const shut=!studio&&!redDoor&&!mapped&&seed%7===3
    const sign=seed%2?1:-1
    const counter=shut?0:studio?-1.98:sign*w*.61
    const counterZ=d-(studio?2.68:redDoor?1.796:.45)
    const awning=!studio&&w>=2&&(seed%5===1||bar&&(name===2||name===3))
    const edge=j===0?1:j===count-1?3:0
    Object.assign(s,{seed,name,stock,bay,h,shut,counter,counterZ,awning,bar,edge,studio,redDoor})
    const gap=shut?0:bay
    q.solid(s,0,-gap/2,w,d-gap/2,h)
    if(!shut){
      q.level(s,0,d-bay/2,w,bay/2)
      q.ceiling(s,w,d,h,3.01)
      for(const side of [-1,1])q.solid(s,(w-.137)*side,d-bay/2,.137,bay/2,3.11)
      q.solid(s,counter,counterZ,w*.265,.413,.91)
      if(studio){
        q.solid(s,counter+.407,counterZ,.308,.217,1.719,.934)
        s.cases=[.676,w-.657]
        for(const u of s.cases)q.solid(s,u,d-.133,.369,.216,2.34)
        q.solid(s,.12,d-.127,.164,.151,3.01)
        q.solid(s,.949-w,d-.183,.538,.154,3.01)
      }else if(redDoor){
        q.solid(s,-1.398,d+.186,.16,.157,.582)
        for(const a of [-1,1]){
          const span=w-.855
          q.solid(s,a*(.585+span*.5),d-.169,span*.5,.154,2.421)
          q.solid(s,a*.59,d-.546,.047,.359,2.421)
        }
      }else if(bar||w<2||seed%4!==1){
        const span=w-.995-(seed%3)*.073
        const x=-sign*(w-.28-span*.5)
        s.panel={x,span}
        windowSeat(q,s,-sign)
        if(s.table){
          q.solid(s,x,d-.12,span*.5,.111,.817)
          q.solid(s,x,d-.12,span*.5,.111,2.674,2.007)
          const n=round(span/.89)
          for(let j=0;j<=n;j++)q.solid(s,x+(j/n-.5)*span,d-.12,.036,.078,2.013,.794)
        }else q.solid(s,x,d-.12,span*.5,.111,2.674)
        q.solid(s,x+sign*(span-.077)*.5,d-.516,.07,.349,2.674)
      }
      q.solid(s,0,d-bay+.21,w-.18,.21,2.23)
      if(studio||seed%3!==1){
        const [a,b]=position(face(s,0),counter,counterZ-.97)
        q.staff.push({x:a,y:s.y,z:b,yaw:s.angle+PI+((seed>>8&15)-7.5)*.038,role:'vendor',style:7+(seed>>5&1),seed,
          start:bar?12:8.5,end:bar?24:20.5})
      }
    }
    units.push(s)
    u=v
  }
  return units
}

function arch(q,x,z,angle,gate){
  const wide=gate==='academyStreet'
  const posts=wide?[-3.58,3.58]:[-4.86,-2.53,2.53,4.86]
  const s=q.site('arch',x,z,wide?4.894:posts[3],.97,angle)
  s.gate=gate
  s.posts=posts
  s.clearance=wide?4.079:3.22
  for(const u of posts)q.solid(s,u,0,wide?.51:.36,wide?.693:.565,s.clearance+.76)
  q.solid(s,0,0,s.w+.45,.68,wide?10.268:6.4,s.clearance)
}

function lane(q,x,z,u,v,w,finish='lane'){
  q.paving((x+u)/2,(z+v)/2,hypot(u-x,v-z)/2,w,atan2(v-z,u-x),finish)
}

function treeLine(q,x,z,u,v,seed,step=14.7,fixed=[]){
  const n=ceil(hypot(u-x,v-z)/step)
  const rand=random(seed)
  for(let i=0;i<n;i++){
    const t=(i+.5+.17*(rand()-.5))/n
    const [a,b]=fixed[i]??[x+(u-x)*t,z+(v-z)*t]
    const kind=seed%3===1?'ginkgo':'scholar'
    q.tree(a,b,7.8+rand()*3.9,kind)
    q.site('pit',a,b,.69,.69,atan2(v-z,u-x))
  }
}

function post(q,x,z,angle,streetKey){
  const s=q.site(streetKey?'sign':'lamp',x,z,.13,.13,angle)
  s.streetKey=streetKey
  q.solid(s,0,0,.092,.092,3.31)
}

function shuyuan(q){
  q.paving(-4.01,714.533,21.16,2.178,.0012,'brick',.121)
  q.paving(20.633,707.263,4.674,6.78,0,'brick',.127)
  q.paving(28.217,708.145,3.201,5.431,0,'brick',.11)
  q.paving(13.994,718.294,1.171,1.836,0,'brick',.106)
  q.paving(16.731,720.171,1.765,3.635,0,'brick',.131)
  lane(q,17,719.85,174,719.75,6.94)
  lane(q,174,719.75,290.8,722.23,6.93)
  q.paving(43.4,699,12.3,14.6,0,'brick')
  arch(q,20.4,719.88,PI/2,'academyStreet')
  const pagoda=q.site('pagoda',43.45,694.2,2.91,2.91)
  q.solid(pagoda,0,0,2.67,2.58,19.7)
  q.solid(pagoda,0,0,1.1,1.1,23,19.7)
  for(const x of [34,51])for(const z of [690.1,703.4])q.tree(x,z,10.8,'pine')
  q.path([35.38,720],[35.38,696],'temple',6.5,7,20.5)
  q.path([147,722],[220,723],'market',6,7,22.5)
  q.path([225,719],[288,720],'market',6.3,7.5,22)
  q.path([224,730],[224,774],'market',6.5,8,21.5)
  // Leave the north/south alleys and the existing noodle counter clear.
  row(q,-25,712.4,16,712.45,12.8,0)
  // Survey edges between Baoqing and Hele Lane. Split broad frontages
  // into several shops while keeping the narrow bays at the west end.
  row(q,54.25,713.92,138.25,713.92,8.18,7,false,[
    60.75,64.5,68.875,72.625,79.25,85.875,92.625,97.125,102.75,109,113.875,118.75,124.125,129.5
  ])
  row(q,141.42,713.85,157.48,713.8,8.91,22)
  row(q,188.31,714.03,290.5,716.1,10.67,25)
  row(q,98.4,726.41,26.4,726.58,9.71,43)
  row(q,160.49,726.57,103.22,726.62,11.27,56)
  row(q,221.14,727.6,160.75,726.57,14.4,66)
  row(q,287.8,729.25,227.31,728.13,6.17,76)
  for(const [x,z,w,d,h] of [
    [51.1,772.08,20.4,35.72,14.9],
    [204.38,761.6,16.6,19.47,12.4],[80.32,746.8,4.29,10.15,7.1],
    [151.48,747.75,8.26,9.8,6.94]
  ]){
    const s=q.site('annex',x,z,w,d)
    s.h=h
    q.solid(s,0,0,w,d,h)
  }
  treeLine(q,43,724.03,97,724.02,2)
  // Put the first grate at the party wall, clear of the paired shop doors.
  treeLine(q,57,716.09,132,716.12,3,14.7,[[64.5,716.093]])
  treeLine(q,106,724.08,156,724.04,2)
  treeLine(q,181,715.97,284,718.11,4)
  treeLine(q,188,724.25,219,725.02,8)
  treeLine(q,232,725.32,282,726.81,8)
  for(const x of [46,84.5,121,151,209,248,279]){
    const z=x<=174?719.75:719.75+(x-174)*.021
    const sign=x===84.5||x===151||x===248?-1:1
    post(q,x,z+sign*3.47,sign>0?PI:0)
  }
  post(q,13.18,714.957,PI*.39,'shuyuan')
  for(const [x,z] of [[7.88,715],[23.787,714.63],[24.118,725.982],[25.59,736.76]]){
    q.tree(x,z,.974,'shrub',.44)
    const s=q.site('bed',x,z,.614,.577)
    q.solid(s,0,0,.609,.61,.44)
  }
  q.tree(7.88,715,7.763,'scholar')
  q.tree(24.118,725.982,9.846,'ginkgo')
  q.path([18.965,721.042],[33.81,720.972],'market',6.915,8,21)
  post(q,32,715.23,0,'shuyuan')
  post(q,288.9,726.25,PI,'anju')
}

function west(q){
  // Preserve both bends of Xiangzimiao Street for traffic. The cafes face
  // the asphalt, with a setback for the walkway on the inside of the bend.
  row(q,-237.5,717.1,-190.2,712,14.3,0,true)
  row(q,-166,710.05,-143.8,710.08,11.8,7,true)
  row(q,-133.8,710.08,-99,710.08,11.8,10,true)
  row(q,-198.2,730.55,-241,735.3,12.48,15,true)
  row(q,-329,713.17,-254,716.65,5.4,21,true)
  row(q,-337.35,631.77,-340.03,696,4.73,32,true)
  const east=row(q,-331.93,544.74,-334.86,601.63,4.24,41,true)
  const west=row(q,-345.66,620.6,-342.4,548.47,5.73,49,true)
  // These three edges meet the kerbs. The bend crosses the local grid
  // at a gradient of −7.25 / 64.5 between survey vertices.
  lane(q,-241.2,719.162,-184,712.733,1.633,'brick')
  lane(q,-168,711.491,-98,711.303,1.533,'brick')
  lane(q,-242,732.987,-198.6,728.108,1.68,'brick')
  lane(q,-328,714.96,-252.7,718.64,1.96,'brick')
  defu(q,east,west)
  treeLine(q,-164,710.864,-147,710.864,4,13)
  treeLine(q,-133,710.809,-101,710.809,4,13)
  treeLine(q,-237,718,-192,713.03,5,13,[null,[-216.874,715.849]])
  q.path([-333,716.2],[-255,719.79],'market',6.25,12,24)
  q.path([-231,719.6],[-185,714.4],'street',7.1,7,23)
  arch(q,-251.94,724.12,PI/2+.155,'defu')
  post(q,-234.5,732.8,PI,'xiangzi')
  post(q,-329.2,722.84,PI,'defu')
  for(const [x,z] of [[-120,712.584],[-152,712.67],[-198.6,715.361],[-221.42,717.934],[-265,717.59],[-301,715.31]])post(q,x,z,0)
}

function marketSquare(q){
  // The pedestrian apron of way 1264366784 in front of the museum's west gate.
  q.paving(423.065,792.385,17.385,4.835,0,'stone',.162)
  q.paving(401.593,790.876,4.085,2.399,0,'stone',.174)
  q.path([404.66,792.37],[437.48,792.78],'market',6.41,8.5,19)
  q.tree(426.64,798.66,12.4)
  q.site('pit',426.64,798.66,.738,.738)
  const s=q.site('sealBooth',402.47,790.7,1.393,.785,.253,.174)
  q.solid(s,0,.286,s.w,.402,1.07)
  q.solid(s,0,0,s.w+.212,s.d+.223,2.818,2.069)
  for(const a of [-1,1])for(const b of [-1,1])q.solid(s,a*1.303,b*.617,.055,.055,2.37)
  const [x,z]=position(face(s,0),0,-.711)
  q.staff.push({x,z,y:s.y,yaw:s.angle+PI,role:'vendor',style:8,seed:spotSeed(x,z),start:8.5,end:19})
  function obstacle(kind,x,z,w,d,h,angle,base){
    const s=q.site(kind,x,z,w,d,angle,base)
    q.solid(s,0,0,w,d,h)
  }
  for(const z of [789.12,791.31,793.79,796.37])obstacle('curbstone',406.24,z,.213,.236,.484,.008,.162)
  obstacle('bins',406.73,794.943,.593,.211,1.102,PI/2,.162)
  obstacle('cone',402.4,794.4,.179,.179,.571,.223,.14)
}

function wallWalk(q){
  marketSquare(q)
  for(const [x,z,u,v] of [[310.5,790.79,358,790.92],[363,780.83,406,795.62],[410,797.28,431,804.33]]){
    lane(q,x,z,u,v,1.67,'brick')
    treeLine(q,x,z,u,v,2,13.4)
  }
  lane(q,290.5,728,291.5,774.3,1.63,'brick')
  treeLine(q,290,728,291,773,3,12.5)
  post(q,291.8,777.1,0,'sanxue')
  post(q,381,787,0,'sanxue')
  post(q,360,811.8,0,'east')
  post(q,-201,817.31,0,'west')
  for(const x of [92,162,206,377])post(q,x,814.38-.01*(x-108),0)
  for(const x of [-284,-153])post(q,x,816.72,0)
  q.path([306,789.71],[353.76,789.71],'temple',8.53,7,19)
  q.path([364,791.41],[412,808.19],'temple',7,7,19)
}

function displays(q){
  // Independent stalls occupy the paved aprons. Leave the two through
  // routes, tree grates, the noodle counter and the south gate clear.
  const stand=(kind,x,z,angle,w,d,h,image=0,extra=.046)=>{
    const s=q.site(kind,x,z,w,d,angle,.14+extra)
    s.image=image
    q.solid(s,0,0,w,d,h)
    return s
  }
  for(const [x,z,a] of [[55.124,715.763,-.049],[141.87,724.56,PI+.017],[272.33,717.63,-.091]]){
    stand('cycle',x,z,a,1.312,.49,1.04)
  }
  stand('chair',60.289,716.04,-.173,.673,.361,.93)
  for(const [i,[x,z,a]] of [
    [30.084,716.052,.17],[99.04,716.05,-.084],[156.47,715.947,.092],
    [194.51,716.119,-.175],[229.8,717.19,.082],[133.91,723.982,PI-.09]
  ].entries())stand('cart',x,z,a,.989,.476,2.72,i)
  for(const [i,[x,z]] of [[34.14,724.22],[36.731,724.25],[39.32,724.16],[243.858,725.62],[246.45,725.76],[266.75,726.14],[269.33,726.23]].entries()){
    const cart=stand('cart',x,z,PI+.006,1.054,.497,2.72,i+1)
    if(i<3)cart.beads=i+1
    if(i===1){
      cart.tray=cart.w+.241
      q.solid(cart,cart.tray,.428,.198,.608,.672)
    }
    if(i%2)q.staff.push({x:x+.294,z:z+.958,y:q.land(x,z+.958)+.193,yaw:-.341,role:'vendor',style:8,seed:spotSeed(x,z),start:8.5,end:19})
  }
  for(const [i,[x,z,a]] of [
    [37.3,716.13,-.381],[52.97,714.28,.451],[69.667,715.57,.2],
    [95.14,715.991,-.405],[103.71,716.11,.391],[117.82,715.57,.311],[153.331,716.04,.614],
    [190.75,716.195,-.311],[234.4,717.25,.22],[256.21,717.588,-.189],
    [31,724.31,3.38],[44.32,723.948,2.54],[57.438,724.26,2.98],[114.6,724.61,2.85],
    [164.87,724.47,3.64],[180.39,724.37,2.981],[258.17,726.18,2.72]
  ].entries())stand('easel',x,z,a,.417,.298,1.46,i%8)
  for(const [x,z,a] of [[-279.74,716.21,.091],[-268.96,716.861,-.081],[-312.06,715.21,.127],[-191.85,712.916,-.094],[-121.41,710.883,.054]]){
    stand('tea',x,z,a,.913,.379,.859,0,0)
  }
}

export function oldTown(q){
  displays(q)
  shuyuan(q)
  west(q)
  wallWalk(q)
}
