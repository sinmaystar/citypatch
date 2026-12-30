import {court} from './court.js'
import {block,building,ground,pavement,placard,plant,shops} from './plan.js'

function coveredStreet(area,x,z1,z2,w){
  pavement(area,x-w/2,z1,x+w/2,z2,'court')
  const rise=u=>12.8-3.12*Math.abs(u)/w
  const n=Math.ceil((z2-z1)/23)
  for(let i=0;i<n;i++){
    const a=z1+(z2-z1)*i/n,b=z1+(z2-z1)*(i+1)/n
    block(area,'skylight',x-w/2,a,x+w/2,b,12.8,{base:10.31,bay:i,rise})
  }
}

function gateway(area,z,entry){
  pavement(area,-138.6,z-9.3,-104.65,z+9.3,'court')
  const y=ground(area)(-124.4,z)
  const corners=[[-9.2,8.23],[-5.54,11.53],[1.68,9.44],[6.23,10.98],[9.2,7.92]]
  const site=area.add('portal',-111.75,z,{w:18.4,d:7.1,angle:-Math.PI/2,entry,y,corners})
  const canopy=area.block(site,0,3.55,18.4,7.1,11.6,6.48)
  area.shelter(canopy)
  // Each fold consists of two triangles split from back left to front right.
  canopy.roofY=(x,b)=>{
    const u=z-b,t=(x-site.x+1)/(site.d+1)
    for(let i=1;i<corners.length;i++){
      const [a,h]=corners[i-1],[c,k]=corners[i]
      if(u<=c){
        const r=Math.min(t,(u-a)/(c-a))
        return y+8.48+(k-8.48)*r+(h-8.48)*(t-r)
      }
    }
    return y+8.48
  }
  for(const side of [-1,1])area.block(site,side*7.48,5.48,.65,.65,7.2)
  const arcade=block(area,'arcade',-138.6,z-9.3,-110.4,z+9.3,10.1,{base:6.86,y,entry})
  arcade.columns=[-11.6,-1.2,10.4]
  for(const side of [-1,1])for(const u of arcade.columns)area.block(arcade,u,side*7.52,1.1,1.1,6.86)
  return y
}

function frontage(area,parcels){
  const retail=13.5
  const estimates={north:87,middle:58.5,east:71.4,south:71.4,west:75.3}
  for(const [id,h] of Object.entries(estimates)){
    const f=parcels[id],finish=id==='south'||id==='west'?'brick':'glass'
    const y=ground(area)((f.left+f.right)/2,(f.top+f.bottom)/2)
    const tower=building(area,f,finish,{h,y,base:retail})
    block(area,'podium',f.left,f.top,f.right,f.bottom,retail,{y})
    plant(area,tower,tower.x,tower.z,10.1,5.43)
  }
  const entry=gateway(area,1837,'mall')
  const hotel=gateway(area,1888,'hotel')
  building(area,parcels.entry,'glass',{h:20.4,base:10.1,y:entry})
  const lobby=building(area,parcels.hotel,'glass',{h:28.2,base:10.1,y:hotel})
  plant(area,lobby,-124,1888,7.21,4.15)
  shops(area,-110.75,1798.25,-146.875,1798.25,['star','phone','burger'])
  shops(area,-110.75,1825.125,-110.75,1798.25,['bakery','phones'])
  shops(area,-110.75,1876.375,-110.75,1849.625,['fashion','clothes','bags'])
  shops(area,-110.75,1928.125,-110.75,1901.125,['pizza','hotel'])
  shops(area,-146.875,1798.25,-146.875,1825.125,['dumplings','teaHouse','snacks'])
  shops(area,-146.875,1849.625,-146.875,1876.375,['coffee','taixi','hans'])
  shops(area,-146.125,1928.125,-110.75,1928.125,['flats','fashion','optics','drinks'])
  shops(area,-175.25,1927.125,-147.625,1927.125,['bread','watsons','teaHouse'])
  shops(area,-183.75,1928.125,-183.75,1891.875,['cafe','noodle','bread','tea'])
  shops(area,-146.875,1825.125,-110.75,1825.125,['teaHouse','cafe','clothes'])
  shops(area,-146.875,1876.375,-110.75,1876.375,['bread','noodle','sweets'])
  shops(area,-110.75,1849.625,-146.875,1849.625,['accessories','optics','retail'])
  shops(area,-110.75,1901.125,-146.125,1901.125,['flats','travel','bags'])
}

function mall(area,parcels){
  const {market,cinema}=parcels
  const cinemaHall=building(area,cinema,'stone',{h:16.4})
  plant(area,cinemaHall,-197.8,1851.8,8.2,12.7)
  const y=ground(area)(-165,1850)
  const hall=building(area,market,'stone',{base:8.65,y,h:13.5})
  plant(area,hall,-165,1812,6.2,11.5)
  plant(area,hall,-165,1871,6.2,11.5)
  for(const [a,b] of [[1799.375,1831.5],[1842.5,1899]]){
    block(area,'podium',-176.5,a,-153.875,b,8.65,{y})
  }
  for(const z of [1877.96,1896.45])block(area,'column',-145.9,z-.55,-144.8,z+.55,8.65,{y})
  shops(area,-176.5,1799.375,-176.5,1831.5,['teaHouse','noodle','sweets'])
  shops(area,-176.5,1842.5,-176.5,1899,['market','shoes','clothes','jewels','bakery'])
  shops(area,-153.875,1831.5,-153.875,1799.375,['bread','dumplings','drinks'])
  shops(area,-153.875,1899,-153.875,1842.5,['cafe','fashion','accessories','snacks','retail'])
  shops(area,-176.5,1831.5,-153.875,1831.5,['food','sweets'])
  shops(area,-153.875,1842.5,-176.5,1842.5,['market','cafe'])
  shops(area,-183.75,1890.375,-183,1811,['teaHouse','snacks','cinema','food','drinks','sub'])
  placard(area,'cinema',-182.99,1851,-Math.PI/2,6.76,15.4,2.05,'wine')
  placard(area,'market',-162.15,1842.03,Math.PI,5.2,14.3,1.72,'red')
  placard(area,'dining',-147.29,1861,Math.PI/2,5.67,7.41,1.38,'copper')
  placard(area,'fish',-147.29,1870,Math.PI/2,5.67,9.06,1.38,'red')
  placard(area,'chengdu',-153.36,1817,-Math.PI/2,5.62,13.66,1.23,'red')
  coveredStreet(area,-150.375,1799.375,1875,7.8)
  coveredStreet(area,-180.1,1812,1890.375,8)
}

export function zhongmao(area,parcels){
  pavement(area,-216,1785,-99,1936)
  frontage(area,parcels)
  mall(area,parcels)
  court(area)
  const walk=route=>area.walk(...route,ground(area),8.25,'market')
  walk([[-150.4,1791],[-150.4,1888]])
  walk([[-180,1813],[-180,1934]])
  walk([[-178,1837.9],[-103,1837.9]])
  walk([[-151,1887.6],[-103,1887.6]])
}
