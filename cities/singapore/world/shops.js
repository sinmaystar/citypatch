import * as T from 'three'
import {paintSheet} from '../../../src/models/materials/source.js'
import {terraces} from './terraces.js'
import {shopAxes,shopLots} from './lots.js'
import {assembleHouse} from '../places/heritage/market-house.js'
import {withoutCompressor} from '../places/heritage/market-units.js'
import house0 from '../art/sg-heritage/house0.gz'
import house1 from '../art/sg-heritage/house1.gz'
import house2 from '../art/sg-heritage/house2.gz'
import house3 from '../art/sg-heritage/house3.gz'
import house4 from '../art/sg-heritage/house4.gz'
import endcap from '../art/sg-heritage/corner.gz'
import house5 from '../art/sg-heritage/house5.gz'
const files=[house0,house1,house2,house3,house4,house5,endcap]
const {min,max,round,hypot,abs}=Math
// Lettering on the physical shophouse fascias represents the neighbourhood's trades.
const trades=[
 ['永安茶庄','YONG AN  /  TEA MERCHANT'],['新南洋','NANYANG COFFEE'],['春记','CHUN KEE • 1952'],['广成饼家','KWONG SENG BAKERY'],['美珍香料','SPICES & HERBS'],['龙安堂','LONG AN MEDICAL HALL'],['新和兴','SUN HO HING'],['江南百货','J N • TRADING CO.'],['常顺记','CHANG SHUN'],['明记冰室','MING KEE  •  DESSERTS'],['东华金饰','TONG HWA GOLD'],['海山','HAI SAN • SEAFOOD'],['海南鸡饭','HAINANESE CHICKEN RICE'],['闽南小馆','HOKKIEN KITCHEN'],['永泰绸缎','YONG TAI SILKS'],['乐园餐室','LUCKY GARDEN'],['艺林','PAPER & BRUSH'],['长发','CHEONG FATT • KOPI'],['南风','SOUTH WIND'],['唐记','TANG KEE'],['新华洋行','SIN HUA TRADING'],['宝林阁','POH LIN COURT'],['新桥花店','ORCHID FLORIST'],['源记药行','YUAN KEE'],['大德','TAT TECK • 1938'],['椰林','KAYA TOAST'],['颂和车行','SONG & HO CYCLES'],['信和','SING HO TRAVEL'],['德兴海味','TECK HING'],['成记面家','SENG KEE NOODLES'],['牛车水客栈','PAGODA INN'],['林城','LIN CITY  •  GIFT SHOP'],
 ['TEXTILES','SARI    •    SILK    •    COTTON'],['SPICES','MASALA      &      HERBS'],['AASHI','RESTAURANT'],['TANDOOR','INDIAN CUISINE'],['JASMINE','GIFTS & FLOWERS'],['LOTUS','JEWELLERY'],['SUNRISE','INDIAN SWEETS'],['THE ARCADE','EXCHANGE'],
 ['BATIK','HAND PRINTED FABRIC'],['MALABAR','KEDAI KOPI'],['KAMPONG','NASI PADANG'],['WAWI','SILK MERCHANT'],['STUDIO','DESIGN & TEXTILES'],['PERSIA','CARPETS  •  RUGS'],['ALAM','KEDAI MAKAN'],['RIANG','CAFE   •   RECORDS'],
 ['娘惹','KATONG LAKSA'],['家乡面包','FAMILY BAKERY'],['华美','HWA MEI KOPI'],['东海岸','EAST COAST BISTRO'],['JOO','CHIA KUEH'],['THE EAST','KOPI & TOAST'],['永明','YONG MING BOOKS'],['珍珠','PEARL KITCHEN'],['小巷','THE BACK LANE'],['和记','HO KEE EATING HOUSE'],['美食城','FOOD CORNER'],['花园','GARDEN HOTEL'],['鸿运','LUCKY CORNER'],['福记','HOCK KEE DINER'],['物华','MERCANTILE'],['南苑','STRaits TRADING'.toUpperCase()]
]
// Keep each front on the first pedestrian stretch legible as a different
// business. These are original store names, not a current tenant survey.
const laneShops=[
 ['KARTIKA','KEDAI MAKAN'],['SAUJANA','KOPI   •   KAYA'],['GEDUNG','KEDAI KOPI'],['NUSANTARA','NASI PADANG'],['RIANG','CAFE & RECORDS'],['ZAMAN','BATIK'],['RASA','KUIH TRADISI'],['ALAM','TEH HALIA'],['WARUNG','NASI LEMAK'],['MALAYA','BIRYANI'],['NURI','REMPAH'],['JATI','SILK & WOOL'],['PERSIA','CARPETS & RUGS'],['SERAI','LAKSA'],['JELITA','KAIN BATIK'],['SAFIR','GOLD & SILVER'],['CEMPAKA','ANGGREK'],['KURNIA','KRAFTANGAN'],['SALAM','MINYAK WANGI'],['HAWA','BAJU'],['NADIA','TEKSTIL'],['SELANGAT','TAKE AWAY'],
 ['KAIN','BUSSORAH BATIK'],['MUTIARA','CRAFTS & BAGS'],['SELAT','WOVEN FABRIC'],['JINGGA','KEDAI BUKU'],['DAMAI','BATIK & BAGS'],['RUMAH','MEE GORENG'],['NILAM','SATAY'],['WAU','BAHARU'],['DAMAR','SPICE HOUSE'],['ANAK','JAHITAN'],['KEDAI 43','CAFE'],['BUKIT','KOPI O'],['CINTA','HANDMADE'],['LAUT','ANTIQUES'],['DARA','SILK & LACE'],['BINTANG','KIDS'],['RATU','KRAFTANGAN']
]
const laneStart=trades.length
trades.push(...laneShops)
const oldQuarter=trades.length
trades.push(['原貌馆','CHINATOWN HERITAGE CENTRE'],['阿嬷茶语','AMACHA'],['牛车水','HERITAGE CENTRE'],['老字号','SILK GOODS'],['旧钱币','COINS & NOTES'],['新城','ARTS & CRAFTS'],['南洋百货','SOUTHERN GOODS'],['金源','GOLD TRADERS'])
const atlasHeight=3584
const signs=[['#232725','#efd99b'],['#762b24','#ffeab0'],['#eadcb8','#512e20'],['#e2e0d3','#9f352a'],['#2d4441','#fae9bf'],['#171c22','#fff2ce'],['#583820','#fcdf92']]
function signAtlas(){
 const el=paintSheet(2048,atlasHeight),c=el.getContext('2d')
 trades.forEach(([zh,en],i)=>{
   const [bg,fg]=signs[i%signs.length]
   c.save();c.translate(i%4*512,Math.floor(i/4)*128)
   c.fillStyle=bg;c.fillRect(0,0,512,128)
   c.fillStyle=fg;c.strokeStyle=fg;c.lineWidth=1.3
   c.textAlign='center';c.textBaseline='middle'
   if(i%4===0){
    c.strokeRect(8,6,496,51)
    c.font='bold 26px STSong,"Songti SC","Noto Serif SC",serif'
    c.fillText(zh,128,33,206)
    c.font='600 17px "Helvetica Neue",sans-serif'
    c.fillText(en,370,34,211)
   }else if(i%4===1){
    c.fillRect(14,47,484,1)
    c.font='600 21px "Helvetica Neue",sans-serif'
    c.fillText(en,267,24,455)
    c.font='bold 12px STSong,"Songti SC","Noto Serif SC",serif'
    c.fillText(zh,267,42,224)
   }else{
    c.font='bold 23px STSong,"Songti SC","Noto Serif SC",serif'
    c.fillText(zh,256,21,459)
    c.font='600 13px "Helvetica Neue",sans-serif'
    c.fillText(en,256,45,452)
   }
   c.translate(256,96)
   c.fillStyle=fg;c.font='bold 36px STSong,"Songti SC",serif'
   if(/[\u4e00-\u9fa5]/.test(zh)){
    const letters=[...zh],space=Math.min(131,448/letters.length)
    letters.forEach((glyph,j)=>{
     c.save();c.translate((j-(letters.length-1)/2)*space,0);c.scale(2.9,1);c.rotate(-Math.PI/2)
     c.font='bold '+Math.min(35,space/3.23)+'px "Songti SC",STSong,serif';c.fillText(glyph,0,1)
     c.restore()
    })
   }else{
     c.scale(2.71,1)
     c.font='bold 30px "Helvetica Neue",sans-serif'
     c.fillText(zh,0,1,152)
   }
   c.restore()
 })
 const map=new T.CanvasTexture(el)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.51,emissiveMap:map,emissive:0x4b4239,side:T.DoubleSide})
}
function stamp(house){
 const {x,y,z,sy}=house
 const {widthX,widthZ,depthX,depthZ}=shopAxes(house)
 return new T.Matrix4().set(widthX,0,depthX,x,0,sy,0,y,widthZ,0,depthZ,z,0,0,0,1)
}
function signage(root,rows,material){
 const positions=[],uv=[],index=[]
 const pt=new T.Vector3()
 for(const f of rows){
  const {seed,style,z,x}=f
  const id=f.passageLabel!=null?oldQuarter+f.passageLabel:f.laneId??(z< -3000&&x< -3040&&x> -4650?32+seed%8:z< -2540&&x> -3340&&x< -2020?40+seed%8:x>1100?48+seed%16:seed%32)
  const col=id%4*.25,row=(id>>2)*128/atlasHeight
  function sign(top,v){
   const k=positions.length/3
   for(const p of v){
     pt.fromArray(p).applyMatrix4(f.matrix)
     positions.push(pt.x,pt.y,pt.z)
   }
   const l=col+.002,r=col+.248,up=1.-row-(2+(top?64:0))/atlasHeight,d=up-60/atlasHeight
   uv.push(l,d,r,d,r,up,l,up)
   index.push(k,k+1,k+2,k,k+2,k+3)
  }
  sign(false,[[-2.53,3.075,.351],[2.53,3.075,.351],[2.53,3.566,.351],[-2.53,3.566,.351]])
  if(style%3)for(const s of [-1,1]){
   const x=2.55+s*.117
   const a=s<0?.71:1.365,b=s<0?1.365:.71
   sign(true,[[x,5.04,a],[x,3.527,a],[x,3.527,b],[x,5.04,b]])
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(index)
 geometry.computeVertexNormals();geometry.computeBoundingSphere()
 const m=new T.Mesh(geometry,material)
 m.receiveShadow=true;m.name='Hand-painted shop signs';root.add(m)
 return m
}
export function shophouses(root,sg,material,read){
 const {list,districts,stat}=shopLots(sg)
 sg.shopLots=list;sg.shopStats=stat
 const house=assembleHouse(root,sg,read)
 const directory=signAtlas()
 let updateBlocks
 const cafe=list.filter(f=>f.street==='Bussorah Street'&&f.z< -2919).sort((a,b)=>(a.nx>0)-(b.nx>0)||a.z-b.z)
 cafe.forEach((f,i)=>f.laneId=laneStart+Math.min(laneShops.length-1,i))
 for(const f of list){
  f.matrix=stamp(f)
  const n=(f.seed>>>9)%256
  f.tint=new T.Color(.819+.21*(n%12)/11,.831+.158*(n%8)/7,.803+.184*(n%24)/23)
 }
 const probe=new T.Vector3()
 let caps=0
 for(const tile of districts.values())for(const q of tile.houses){
   q.corners=[]
   if(q.depth<12.5)continue
   for(const side of [-1,1]){
    let walls=0
    for(const z of [-2.9,-6.25,-10,-14.2,-17.6]){
     probe.set(side*(3+5.6/q.w),0,z).applyMatrix4(q.matrix)
     if(sg.inside(probe.x,probe.z))walls++
    }
    if(walls>1)continue
    const mat=new T.Matrix4().set(0,0,side,3*side,0,1,0,0,-side,0,0,-10,0,0,0,1)
    q.corners.push({matrix:q.matrix.clone().multiply(mat),tint:q.tint})
    caps++
   }
 }
 sg.shopEnds=caps
 // Keep the neighbourhood silhouettes in a few static groups. Detail
 // layers are dynamic instance buffers, shared by ALL the street blocks.
 const ready=Promise.all(files.map(data=>read(data))).then(models=>{
   updateBlocks=terraces(root,list,models,material)
   for(let i=0;i<7;i++)for(const [level,geometry] of models[i].layers){
     if(level===0)continue
     const capacity=[0,340,84,31][level]
     const m=new T.InstancedMesh(geometry,material,capacity)
     m.instanceMatrix.setUsage(T.DynamicDrawUsage)
     m.castShadow=level===1;m.receiveShadow=true
     m.count=0;m.frustumCulled=false;m.visible=false;m.name='Shophouses '+i+' • '+level
     const exposed=withoutCompressor(i,level,geometry)
     let bare
     if(exposed){
        bare=new T.InstancedMesh(exposed,material,33)
        bare.instanceMatrix.setUsage(T.DynamicDrawUsage)
        bare.castShadow=m.castShadow;bare.receiveShadow=true;bare.frustumCulled=false
        bare.count=0;bare.visible=false;bare.name='Pagoda Street • conserved front '+i+' • '+level
        root.add(bare)
     }
     root.add(m);dynamic.push({i,level,m,capacity,bare})
   }
   anchor=null
 })
 const dynamic=[]
 let anchor
 function update(p){
   house?.(p)
   if(!dynamic.length||anchor&&anchor.distanceToSquared(p)<36)return
   anchor=p.clone()
   updateBlocks(p)
   const nearby=Array.from({length:7},()=>[])
   for(const t of districts.values()){
     const d=hypot(t.x-p.x,t.z-p.z,p.y-10)
     if(t.sign)t.sign.visible=d<216
     if(d>348)continue
     if(!t.sign&&d<216)t.sign=signage(root,t.houses,directory)
     for(const q of t.houses){
      q.d=hypot(q.x-p.x,q.z-p.z,q.y+5-p.y)
      if(q.d<224){
       nearby[q.style].push(q)
       if(q.d<151)for(const cap of q.corners){cap.d=q.d;nearby[6].push(cap)}
      }
     }
   }
   for(const list of nearby)list.sort((a,b)=>a.d-b.d)
   for(const {i,level,m,capacity,bare} of dynamic){
     const a=nearby[i]
     const range=[0,224,64,28][level]
     let k=0,j=0
     for(const q of a){
       if(q.d>range||k===capacity)break
       if(bare&&q.cleanSill&&j<33){
         bare.setMatrixAt(j,q.matrix);bare.setColorAt(j,q.tint);j++
       }else{m.setMatrixAt(k,q.matrix);m.setColorAt(k,q.tint);k++}
     }
     if(bare){
        bare.count=j;bare.visible=j>0
        if(j){bare.instanceMatrix.needsUpdate=true;bare.instanceColor.needsUpdate=true}
     }
     m.count=k;m.visible=k>0
     if(k){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
   }
 }
 update.ready=house?Promise.all([ready,house.ready]):ready;return update
}
