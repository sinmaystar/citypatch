// Depth runs into the building from the street door. These are estimates
// within the mapped rows. The two shallow lots back onto open light wells.
const trades={
  hulu:'dining',flatbread:'bake',wheats:'dining',pickle:'grocer',
  breakfast:'steamer',phone:'repair',hotpot:'dining',nuts:'grocer',tailor:'sewing',
  fruit:'grocer',shoes:'garments',buns:'steamer',tea:'tea',bakery:'bake',
  market:'store',dumplings:'dining',barber:'salon',pharmacy:'medicine',
  rice:'dining',clothing:'garments',snacks:'bake',books:'books',coffee:'tea',
  repair:'repair',noodles:'dining',laundry:'wash'
}

export const ceiling=3.27

export function tenancy(area,s){
  const type=trades[s.trade]
  if(!type||!s.street&&!['repair','laundry','noodles'].includes(s.trade))return
  const [x,z]=area.point(s,0,s.d*.5)
  const through=s.trade==='tailor'||s.trade==='shoes'
  const d=through?s.d:Math.min(s.d-.277,type==='dining'?7.52:4.756+(s.seed%7)*.215)
  const shop={x,z,y:area.grade(x,z)+.071,angle:s.angle,d,w:s.w,trade:s.trade,type,seed:s.seed,through,items:[]}
  // The public food cart occupies the left half of the hotpot
  // frontage. Its entry comes from the clear right side of the apron.
  shop.entry=s.trade==='hotpot'?1.234:0
  const a=s.w/2
  s.y=shop.y
  s.shop=shop
  const [cx,cz]=area.point(shop,0,-d*.5)
  area.plot({x:cx,z:cz,angle:s.angle},s.w,d,()=>shop.y)
  area.roof(shop,0,-d*.5,s.w,d,s.h+.36,ceiling)
  if(!through)area.block(shop,0,-(s.d+d)/2,s.w,s.d-d,s.h+.36)
  for(const side of [-1,1]){
    area.block(shop,(a-.126)*side,-d*.5,.252,d,ceiling)
    area.block(shop,(a-.321)*side,-.12,.152,.24,ceiling)
    if(through)area.block(shop,(a+.864)*.5*side,-d+.1,a-.864,.2,ceiling)
  }
  if(through)area.block(shop,0,-d+.1,1.728,.2,ceiling,2.261)
  function put(kind,u,v,w,d,h){
    shop.items.push({kind,u,v,w,d,h})
    area.block(shop,u,v,w,d,h)
  }
  const side=s.seed%2?1:-1,along=u=>side*(a-u)
  const width=Math.min(2.46,a-.843)
  const center=along(.417+width/2)
  const clerkV=-1.626
  const counter=type==='dining'?'steamer':type
  put(counter,center,-.935,width,.684,.912)
  const apron=['steamer','bake','tea','grocer','wash'].includes(counter)
  const style=apron?(s.seed%3?8:7):[0,6,16,17][s.seed%4]
  area.attendant(shop,center,clerkV,6,22.5,style)
  if(!through){
    const rack=type==='dining'||type==='steamer'?'sink':'shelf'
    put(rack,0,-d+.387,s.w-.843,.662,rack==='sink'?.889:2.045)
  }
  if(type==='dining'){
    for(const side of [-1,1]){
      const u=side*(a-1.23)
      for(const v of side===Math.sign(center)?[-4.323]:[-1.851,-4.96]){
        put('table',u,v,1.263,.774,.734)
        for(const dz of [-.713,.713])put('stool',u,v+dz,.391,.36,.424)
      }
    }
  }else if(type==='salon'){
    for(const v of [-1.183,-2.759]){
      put('chair',-along(1.286),v,.72,.764,1.081)
      put('mirror',-along(.437),v,.326,1.36,2.175)
    }
  }else if(type==='grocer'){
    for(const v of [-.862,-2.14])put('crate',-along(.898),v,1.03,1.119,.732)
  }else if(type==='garments'){
    put('hanger',-along(.781),-d*.426,.72,d*.538,1.821)
  }else if(type==='wash'){
    for(let i=0;i<4;i++)put('drum',-along(.716),-.693-i*.883,.74,.812,1.08)
  }else{
    put('shelf',-along(.727),-d*.408,.681,d*.577,1.784)
  }
  if(!through&&type!=='dining'&&d>4.76)put('cabinet',along(.784),-d+1.485,.843,1.227,2.077)
  return shop
}
