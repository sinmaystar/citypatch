import {drawRamparts} from '../ramparts/view.js'
import {drawRoundabout} from '../streets/plaza.js'
import {plan} from './plan.js'
import {castDistrict} from './district-shadow.js'
import {litDistrict} from './spill.js'
import {drawPrecinct} from '../cien/view.js'
import {heritageLayers} from '../heritage/view.js'
import {Group} from 'three'
import {SurveyStream} from '../../../src/engine/survey/stream.js'
import {terrain} from '../terrain/ground.js'
import {forestEdge} from '../canopy/edge.js'
import {outlook} from '../terrain/outlook.js'
import {massing} from '../terrain/massing.js'
import {drawFixtures,refreshCanopy} from '../destruction/fixtures-view.js'
import {buildingLayer} from '../../../src/models/survey/building-layer.js'
import {drawAvenue} from '../avenue/view.js'
import {drawZhonglou} from '../zhonglou/view.js'
import {drawBlocks} from '../blocks/view.js'
import {sleepers} from '../trains/sleepers.js'
import {inApproach,approaches} from '../trains/approaches.js'
import {drawPaving} from '../streets/paving.js'
import {drawModern} from '../modern/view.js'
import {drawMetro} from '../metro/entrance.js'
import {drawPassage} from '../passage/view.js'
import {drawYongning} from '../yongning/view.js'
import {drawMall} from '../mall/view.js'
import {drawQuarter} from '../quarter/view.js'
import {landingLights} from '../airport/lights.js'
import {drawAirport} from '../airport/view.js'
import {drawOverhead} from '../overhead/view.js'
import {drawGuodu} from '../guodu/view.js'
import {drawStations} from '../stations/view.js'
import {drawTang} from '../tang/view.js'
import {drawCultural} from '../cultural/view.js'
import {drawMuseums} from '../museums/view.js'
import {drawDaming} from '../daming/view.js'
import {drawWei} from '../wei/view.js'
import {drawChanba} from '../chanba/view.js'
import {drawLintong} from '../lintong/view.js'
import {drawFangzhi} from '../fangzhi/view.js'
import {drawDongdajie} from '../dongdajie/view.js'
import {drawZhongnan} from '../zhongnan/view.js'
import {drawCuihua} from '../cuihua/view.js'
import {drawVillage} from '../village/view.js'
import {drawJoy,gallery} from '../joy/view.js'
import {drawXiaozhai} from '../xiaozhai/view.js'
import {drawNanshaomen} from '../nanshaomen/view.js'
import {drawXingqing} from '../xingqing/view.js'

export class XiAnTiles extends SurveyStream{
  constructor(data,scene,uniforms,software,touch){
    super(data)
    Object.assign(this,{scene,uniforms,software,touch})
    data.software=software||touch
    this.outdoors=litDistrict()
    this.lamps=landingLights(this.outdoors,data,uniforms)
    this.aerial=outlook(this.outdoors,data,uniforms,data.software)
    this.skyline=massing(data,uniforms,data.software)
    this.outdoors.add(this.skyline.node)
    scene.add(this.outdoors)
    data.passage.observe=eye=>{this.outdoors.visible=!data.pedestrianHall(eye.x,eye.z)?.sealed(eye)}
    this.halls=new Map([[data.tile(-60,-1).id,drawPassage],[data.tile(-68,1167).id,drawYongning]])
    this.layersByTile=new Map()
    data.anchors=new Set(this.halls.keys())
    for(const [area,draw] of [
      [data.cien,drawPrecinct],[data.ramparts,drawRamparts],[data.zhonglou,drawZhonglou],[data.modern,drawModern],
      [data.mall,drawMall],[data.quarter,drawQuarter],[data.airport,drawAirport],[data.tang,drawTang],
      [data.southShops,drawAvenue],[data.stations,drawStations],[data.cultural,drawCultural],
      [data.museums,drawMuseums],[data.daming,drawDaming],
      [data.chanba,drawChanba],[data.wei,drawWei],[data.lintong,drawLintong],[data.xingqing,drawXingqing],
      [data.xiaozhai,drawXiaozhai],[data.fangzhi,drawFangzhi],[data.nanshaomen,drawNanshaomen],[data.village,drawVillage],
      [data.cuihua,drawCuihua],[data.dongdajie,drawDongdajie],[data.overhead,drawOverhead],
      [data.guodu,drawGuodu],[data.zhongnan,drawZhongnan],[data.joy,drawJoy]
    ]){
      for(const id of area.tiles.keys()){
        data.anchors.add(id)
        if(!this.layersByTile.has(id))this.layersByTile.set(id,[])
        this.layersByTile.get(id).push(draw)
      }
    }
    for(const site of data.heritage)data.anchors.add(data.tile(site.x,site.z).id)
  }
  plan(p){return plan(this.survey,this.tiles,p,this.survey.software)}
  advance(p,force=false){
    this.lamps(p)
    this.aerial(p,force)
    this.survey.metro.observe?.(this.scene,p)
    for(const id of this.survey.destruction?.dirty??[])this.skyline.invalidate(id)
    const complete=super.advance(p,force||Math.hypot(this.anchor.x-p.x,this.anchor.z-p.z)>165)
    refreshCanopy(this,complete)
    if(this.changedShadows&&!this.queue.length){
      this.changedShadows=false
      const state=this.outdoors.userData
      state.shadowVersion=(state.shadowVersion??0)+1
    }
    return complete
  }
  rebuild(root,tile,level){
    if(level<0)return
    const previous=root.userData.buildings
    if(previous)previous.userData.emitters=[]
    // The stream's base tile may omit regional footprints, even on a hit.
    root.blockTile??=tile
    buildingLayer(root,this.survey,root.blockTile,level,false,(group,data,buildings)=>{
      drawBlocks(group,data,{buildings},level,this.uniforms)
    })
    if(previous){
      castDistrict(root)
      this.changedShadows=true
    }
  }
  *layers(job,p){
    const {tile,x,z,level}=job
    const root=job.root=new Group(),data=this.survey
    if(job.key==='joy'){
      yield* gallery(root,data,this.uniforms)
      return
    }
    if(!tile&&job.key.startsWith('ties')){
      sleepers(root,data,x,z,this.uniforms)
      return
    }
    if(!tile){
      const {width,vertices}=terrain(root,data,x,z,level,this.uniforms)
      forestEdge(root,data,this.uniforms,width,level,vertices)
      if((level<=32||inApproach(data,x,z))&&data.junctions?.tracks){
        yield
        approaches(root,data,x,z,this.uniforms)
      }
      return
    }
    if(data.anchors.has(tile.id)){
      yield* heritageLayers(root,data,tile,level,this.uniforms)
      drawRoundabout(root,data,tile,level,this.uniforms)
      const hall=this.halls.get(tile.id)
      if(hall){
        root.passage=new Group()
        hall(root.passage,data,level,this.uniforms)
      }
      const draw=this.layersByTile.get(tile.id)
      if(draw)for(const layer of draw){
        const work=layer(root,data,tile,level,this.uniforms)
        if(work?.next)yield* work
      }
      yield
    }
    if(level>=0&&tile.buildings.length){
      this.rebuild(root,tile,level)
      root.userData.mask=tile.id
    }
    if(level>=0){
      yield
      drawPaving(root,data,tile,level,this.uniforms)
      drawMetro(root,data,tile,level,this.uniforms)
    }
    if(level>=-1){
      yield
      drawFixtures(root,data,tile,level,this.uniforms)
    }
  }
  attach(root){
    if(castDistrict(root))this.changedShadows=true
    if(root.userData.mask!==undefined)this.skyline.cover(root.userData.mask,true)
    if(root.passage)this.scene.add(root.passage)
    if(root.children.length)this.outdoors.add(root)
  }
  drop(root){
    if(root.userData.districtCaster)this.changedShadows=true
    if(root.userData.mask!==undefined)this.skyline.cover(root.userData.mask,false)
    root.removeFromParent()
    this.discard(root)
  }
  discard(root){
    if(root.passage){
      root.passage.removeFromParent()
      this.discard(root.passage)
    }
    root.traverse(child=>{
      if(child.isInstancedMesh)child.dispose()
      if(child.geometry&&!child.geometry.userData.shared)child.geometry.dispose()
    })
  }
}
