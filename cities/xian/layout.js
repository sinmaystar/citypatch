import labels from './geo/labels.json' with {type:'json'}
import {districtSpace} from '../../src/engine/district.js'
import {Survey} from '../../src/engine/survey/data.js'
import {surveySurface} from '../../src/engine/survey/surface.js'
import {infill} from './geo/infill.js'
import {region,overview} from './geo/region.js'
import {millGrade} from './fangzhi/grade.js'
import {plain} from './geo/grade.js'
import {waterways} from './geo/water.js'
import {gates} from './geo/gates.js'
import {innerCourts} from './geo/courts.js'
import {courtLanes} from './geo/lanes.js'
import {prepareCuts,reopen} from './geo/clearance.js'
import {avenues} from './geo/avenues.js'
import {bridges,bridgeLevel} from './geo/bridges.js'
import {supports,underside} from './geo/supports.js'
import {plaza,roundabout} from './geo/roundabout.js'
import {claimsAvenue,installAvenue} from './avenue/layout.js'
import {claimsNandajie,installDividers} from './streets/dividers.js'
import {junctions} from './streets/junctions.js'
import {crossingPlan} from './streets/landings.js'
import {streetPlan} from './streets/fixtures.js'
import {courtGrade} from './cien/grade.js'
import {precinct} from './cien/layout.js'
import {claimsHeritage,installHeritage} from './heritage/layout.js'
import {claimsRamparts,installRamparts} from './ramparts/layout.js'
import {installBuildings} from './destruction/buildings.js'
import {installFixtures} from './destruction/fixtures.js'
import {groves} from './canopy/placement.js'
import {parkingAreas} from './parking/layout.js'
import {claimsZhonglou,installZhonglou} from './zhonglou/layout.js'
import {installCourtyards} from './courtyards/layout.js'
import {installKerbside} from './kerbside/layout.js'
import {refineBlocks} from './blocks/layout.js'
import {restoreBlocks} from './blocks/levels.js'
import {claimsModern,installModern} from './modern/layout.js'
import {installMetro} from './metro/layout.js'
import {alignTracks} from './overhead/tracks.js'
import {boxes,tunnelGrade} from './railway/structures.js'
import {guoduGrade} from './guodu/grade.js'
import {reserveOverhead,installOverhead} from './overhead/layout.js'
import {installLife} from './life/layout.js'
import {southCorner} from './streets/southCorner.js'
import {garden} from './geo/parterre.js'
import {installPassage} from './passage/layout.js'
import {installYongning} from './yongning/layout.js'
import {claimsMall,installMall} from './mall/layout.js'
import {claimsDistrict,districts} from './districts.js'
import {stationGrade} from './stations/survey.js'
import {chanbaGrade,chanbaCover} from './chanba/grade.js'
import {airfieldFixtures} from './airport/equipment.js'

class Xian extends Survey{
  constructor(bytes,description,extra){
    super(bytes,description)
    this.grade=plain(this)
    const area=this.region=region(extra,this.grade)
    this.bounds=area.bounds
    const sampled=area.grade
    this.grade=area.grade=(x,z)=>{
      const base=guoduGrade(x,z,tunnelGrade(x,z,sampled(x,z)))
      return courtGrade(x,z,millGrade(x,z,chanbaGrade(x,z,stationGrade(x,z,base))))
    }
    this.zone=area.zone
    this.shore=waterways(area)
    this.inlandWater=true
    this.readVectors(bytes)
    this.readVectors(area.blocks.routes,0)
    courtLanes(this)
    reopen(this)
    avenues(this)
    this.places=JSON.parse(new TextDecoder().decode(area.blocks.places))
    Object.assign(this.dest,labels.destinations)
    for(const {name,firstVertex:[x,z],source,estimated} of labels.heightEstimates){
      const f=this.buildings.find(f=>f.name===name&&f.h===source&&f.pts[0]===x&&f.pts[1]===z)
      if(f)f.h=estimated
    }
  }
  amendFeature(f){
    // The north carriageway reverses at the junction by the museum in
    // this survey. Align the three straight pieces with the incoming lane.
    if(f.name!==labels.xiaozhaiEast||f.type!==17||!(f.flags&4))return
    const a=f.pts
    if(f.top!==4053.375||f.bottom!==f.top||f.left< -101.25||f.right>817||a[0]>a.at(-2))return
    for(let i=0,j=a.length-2;i<j;i+=2,j-=2){
      const x=a[i],z=a[i+1]
      a[i]=a[j];a[i+1]=a[j+1];a[j]=x;a[j+1]=z
    }
  }
  tile(x,z){
    const tile=super.tile(x,z)
    return this.neighbourhoods?.extend(tile)??tile
  }
  cover(x,z){
    const code=super.cover(x,z)||this.region.cover(x,z)
    if(code===1&&this.neighbourhoods?.paved(x,z)&&this.shore.signed(x,z)>2){
      const zone=this.zone(x,z)
      if(zone===0||zone===9)return 2
    }
    return this.shore.signed(x,z)<0?5:chanbaCover(x,z)??(code===5?1:code)
  }
  overview(){return this.chart??=overview(this)}
  water(x,z){
    return this.cien?.water(x,z)??this.museums?.water(x,z)??this.chanba?.water(x,z)??this.lintong?.water(x,z)??
      this.tang?.water?.(x,z)??this.shore.height(x,z)
  }
  land(x,z){
    const y=this.shore.land(x,z)
    if(this.cien&&x>1530&&x<1591&&z>4782&&z<4880)return this.cien.land(x,z,y)
    if(this.zhongnan&&x>900&&(x<5000||x<5280&&z<29500)&&z>26550&&z<31000)return this.zhongnan.land(x,z,y)
    if(this.cuihua&&x>5000&&x<6590&&z>29600&&z<31400)return this.cuihua.land(x,z,y)
    if(this.zhonglou&&x>=-336&&x<=-100&&z>=-90&&z<=-15)return this.zhonglou.land(x,z,y)
    if(this.joy&&x>=1240&&x<=1384&&z>=4712&&z<=4808)return this.joy.land(x,z,y)
    if(this.mall&&x>=-23&&x<161&&z>3946&&z<4028)return this.mall.land(x,z,y)
    if(this.lintong&&x>23800&&x<31500&&z> -14700&&z< -8000)return this.lintong.land(x,z,y)
    return y
  }
  roadY(f,x,z){
    if(f.crossingHeight)return f.crossingHeight(x,z)
    if(f.zhongnanProfile)return f.zhongnanProfile(x,z)
    if(f.cuihuaProfile)return f.cuihuaProfile(x,z)
    if(f.profile)return bridgeLevel(this,f,x,z)
    if(f.type<=19||f.type===21)return Math.max(this.grade(x,z)+.065,this.water(x,z)+.75)
    return super.roadY(f,x,z)
  }
  pedestrianHall(x,z){
    if(this.passage?.nearby(x,z))return this.passage
    if(this.yongning?.nearby(x,z))return this.yongning
  }
  soffit(x,z,y){
    const low=underside(this,x,z,y),interior=super.soffit(x,z,y)
    return low==null?interior:Math.min(low,interior??Infinity)
  }
  surface(x,z,upTo=Infinity){
    let y=this.courts?.at(x,z,0,upTo)?.y??this.roadHeight(x,z,upTo,this.land(x,z))
    if(x>=-159&&x<=33&&z>=-96&&z<=91)y=Math.max(y,plaza(x,z,this.land(x,z)))
    const parking=this.parking?.surface(x,z)
    if(parking){
      const pad=this.land(x,z)+parking
      if(pad<=upTo)y=Math.max(y,pad)
    }
    if(this.avenue)y=this.avenue.surface(x,z,y,upTo)
    if(this.ramparts)y=this.ramparts.surface(x,z,upTo,y)
    if(this.cien)y=this.cien.surface(x,z,upTo,y)
    if(this.platforms)y=this.platforms.surface(x,z,upTo,y)
    if(this.zhonglou)y=this.zhonglou.surface(x,z,upTo,y)
    if(this.modern)y=this.modern.surface(x,z,upTo,y)
    y=this.pedestrianHall(x,z)?.surface(x,z,upTo,y)??y
    if(this.mall)y=this.mall.surface(x,z,upTo,y)
    if(this.districts)y=this.districts.surface(x,z,upTo,y)
    return this.destruction?.asphalt?.elevation(x,z,y)??y
  }
}

function reserve(data){
  // Preserve source geometry for data inspection, remove replaced
  // footprints from both the collision bins and the render stream.
  const claimed=new Set(data.buildings.filter(f=>
    claimsRamparts(f)||claimsHeritage(f)||claimsZhonglou(f)||claimsModern(f)||
    claimsMall(f)||claimsDistrict(f)||claimsAvenue(f)||claimsNandajie(f)))
  reserveOverhead(data,claimed)
  const cuts=prepareCuts(data,claimed)
  const free=f=>!claimed.has(f)&&!cuts.split.has(f)
  for(const tile of data.blocks.values()){
    if(tile.buildings.some(f=>!free(f)))tile.buildings=tile.buildings.filter(free)
  }
  for(const [id,walls] of data.walls){
    if(walls.some(f=>!free(f)))data.walls.set(id,walls.filter(free))
  }
  return {reserved:f=>claimed.has(f),cuts}
}

export function blockSurvey(bytes,description,extra,homes){
  const data=new Xian(bytes,description,extra)
  const cabinets=data.tile(-64,400).buildings.filter(claimsNandajie)
  const {reserved,cuts}=reserve(data)
  innerCourts(data,reserved)
  const districtsByTile=homes&&infill(data,homes)
  data.southShops=installAvenue(data)
  return {data,cabinets,reserved,districtsByTile,cuts}
}

export function roadSurvey(bytes,description,extra,homes,heights){
  const {data,cabinets,reserved,districtsByTile,cuts}=blockSurvey(bytes,description,extra,homes)
  if(heights)restoreBlocks(data,reserved,heights)
  else refineBlocks(data,reserved)
  cuts.install()
  gates(data)
  roundabout(data)
  alignTracks(data)
  return {data,cabinets,reserved,districtsByTile}
}

export function layoutSurface(bytes,description,extra,homes,roadbeds,heights,{piers,record}={}){
  const {data,cabinets,reserved,districtsByTile}=roadSurvey(bytes,description,extra,homes,heights)
  const rails=bridges(data,roadbeds)
  data.junctions=junctions(data)
  data.openKerb=data.junctions.open
  data.crossings=crossingPlan(data)
  data.avenue=installDividers(data,cabinets)
  installRamparts(data)
  data.platforms=installHeritage(data)
  data.cien=precinct(data)
  installZhonglou(data)
  installModern(data)
  const passage=installPassage(data)
  const yongning=installYongning(data)
  garden(data)
  data.southCorner=southCorner(data)
  const sites=data.districts=districts(data)
  installLife(data)
  data.life.paths.push(...data.cien.paths,...passage.paths,...sites.paths,...data.zhonglou.paths,...yongning.paths,...data.modern.paths)
  const mall=installMall(data)
  airfieldFixtures(data)
  installOverhead(data)
  boxes(data)
  const saved=piers&&JSON.parse(new TextDecoder().decode(piers))
  const plan=saved?.version===1&&saved.survey===description.sha256?saved:undefined
  data.supports=supports(data,rails,{plan,record})
  installMetro(data)
  passage.foundations()
  yongning.foundations()
  installCourtyards(data)
  if(districtsByTile){
    data.kerbside=installKerbside(data,districtsByTile.placements)
    data.neighbourhoods=districtsByTile
    data.additionalWalls=districtsByTile.walls
  }
  installBuildings(data)
  const surface=surveySurface({},data)
  surface.seaFloor=surface.land
  const occluded=surface.occluded
  surface.occluded=(x,y,z)=>data.pedestrianHall(x,z)?.occluded(x,y,z)??data.daming?.museum?.occluded(x,y,z)??occluded(x,y,z)
  surface.enclosed=p=>data.pedestrianHall(p.x,p.z)?.inside(p)||mall.inside(p)||sites.indoors(p)||data.zhonglou.inside(p)||data.platforms.enclosed(p)
  surface.stairs=p=>!!data.pedestrianHall(p.x,p.z)?.stairAt(p.x,p.z)||!!mall.runAt(p)||sites.stairs(p)||data.platforms.stairs(p)
  surface.ceiling=p=>data.soffit(p.x,p.z,p.y)??Infinity
  function createSpace(plan,approaches=[]){
    data.parking??=parkingAreas(data)
    const space=districtSpace(plan,data,surface)
    data.streetVehicles=()=>space.vehicles
    data.life.fixturesAt=space.cells.get.bind(space.cells)
    space.map.bystanders=[...space.map.bystanders??[],data.life.walkers,data.life.riders]
    data.plants=groves(data,plan,[...approaches,...data.metro.gates])
    data.furniture=streetPlan(data)
    installFixtures(data)
    return space
  }
  return {...surface,reserved,createSpace}
}
