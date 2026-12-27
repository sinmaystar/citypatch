import {HudSurface} from './hud-surface.js'
import {surveyVectors} from './survey-chart.js'
import {dot,drawAtlasFootprints,drawAtlasMarkers,drawRouteTrace} from './atlas-drawing.js'
import {routeInstruction,routeLevelHint,routeSummary} from '../engine/navigation.js'

const rim='#d3f5ed',ink='#081f2f',gold='#ffe09b',mint='#77f8ed'
const tau=Math.PI*2
export class SurveyHUD extends HudSurface{
  chartHit(x,y){
    const ring=this.touchChart
    return ring&&Math.hypot(x/this.scale-ring.x,y/this.scale-ring.y)<=ring.r
  }
  draw(game,_place,_detail,reserve){
    const layers=game.plugins.atlas
    const {p,waypoint,map,touch}=game
    if(!map.data&&!waypoint&&!layers.length)return
    const {ctx:c,w,h}=this,r=touch?44:62
    const x=touch?w-r-17:26+r,y=touch?112+r:h-r-28
    const scale=2*r/158,w2=r*2
    this.touchChart={x,y,r}
    reserve(x,y,w2+6,w2+6)
    c.save()
    c.translate(x,y)
    c.beginPath();c.arc(0,0,r,0,tau);c.clip()
    c.fillStyle='#183c48';c.fillRect(-r,-r,w2,w2)
    if(map.data){
      c.save();c.scale(scale,scale);c.translate(-p.x,-p.z)
      surveyVectors(c,map.data,p.x-r/scale,p.z-r/scale,w2/scale,w2/scale,scale)
      c.restore()
    }
    const view={x:p.x,z:p.z,scale,w:w2,h:w2}
    drawAtlasFootprints(c,layers,view)
    drawRouteTrace(c,game,p.x,p.z,scale,true)
    if(waypoint){
      const dx=waypoint.x-p.x,dz=waypoint.z-p.z,k=Math.min(scale,(r-7)/Math.max(.01,Math.hypot(dx,dz)))
      dot(c,dx*k,dz*k,5.5,ink)
      dot(c,dx*k,dz*k,3.6,gold)
    }
    c.save();c.rotate(game.yaw)
    c.beginPath();c.moveTo(0,-10);c.lineTo(7,8);c.lineTo(0,4.9);c.lineTo(-7,8);c.closePath()
    c.strokeStyle=ink;c.lineWidth=3;c.stroke();c.fillStyle=mint;c.fill()
    c.restore()
    drawAtlasMarkers(c,layers,view)
    c.restore()
    c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=rim;c.lineWidth=1.5;c.stroke()
    if(!waypoint||!game.routeRequested)return
    const label=routeLevelHint(p,waypoint)||routeInstruction(game.guidance.next)||routeSummary(game.guidance.path,waypoint)
    c.font='650 14px system-ui'
    c.textAlign='left';c.textBaseline='middle'
    const width=Math.min(w-32,c.measureText(label).width+24),left=touch?Math.max(16,w-width-16):x-r
    const top=touch?y+r+8:y-r-38
    reserve(left+width/2,top+14,width,28)
    c.fillStyle=ink;c.beginPath();c.roundRect(left,top,width,28,5);c.fill()
    c.fillStyle=gold;c.fillText(label,left+12,top+14,width-24)
  }
}
