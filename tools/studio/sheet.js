import {plantings} from '../../src/engine/district.js'
import {transformPoint} from '../../src/engine/footprint.js'
import {placementName,t} from './messages.js'

const surfaces={lawn:'#d2dfc5',tiles:'#eae6d9',asphalt:'#bec4bc',street:'#a8b5ae',cycleway:'#a9cab6',
  brick:'#d9bda3',planks:'#dfcaa5',sand:'#eee1c2'}
const dark='#27483f',route='#dd5c22',paper='#fffdf2'
const {cos,sin,PI}=Math
const turn=PI*2
const outline=(g,color,width)=>{g.strokeStyle=color;g.lineWidth=width;g.stroke()}
const fill=(g,color)=>{g.fillStyle=color;g.fill()}
function local(g,item,draw){
  g.save()
  g.translate(item.x,item.z)
  if(item.yaw)g.rotate(item.yaw)
  draw(item)
  g.restore()
}
function box(g,w,h,color,stroke,width=.08){
  g.beginPath()
  g.rect(-w/2,-h/2,w,h)
  if(color)fill(g,color)
  if(stroke)outline(g,stroke,width)
}
function line(g,x,z,endX,endZ,color,width){
  g.beginPath()
  g.moveTo(x,z)
  g.lineTo(endX,endZ)
  outline(g,color,width)
}
function dot(g,x,z,r,color,stroke,width=.05){
  g.beginPath()
  g.arc(x,z,r,0,turn)
  if(color)fill(g,color)
  if(stroke)outline(g,stroke,width)
}
function greens(g,plant){
  const s=plant.scale
  g.scale(s,s)
  if(plant.kind==='palm'){
    for(let i=0;i<10;i++){
      g.rotate(2.39996)
      const radius=1.7+.52*sin(i*1.91)
      g.beginPath()
      g.moveTo(0,0);g.quadraticCurveTo(.55,radius*.41,.15,radius)
      g.quadraticCurveTo(-.42,radius*.5,0,0)
      fill(g,i%2?'#7ba088':'#54856a')
    }
  }else{
    const r=({'rain-tree':3.9,willow:2.8,evergreen:1.5,ketapang:2.4,casuarina:1.85})[plant.kind]??.58
    dot(g,.32,.34,r,'#59735322')
    dot(g,0,0,r,'#a0bb8cdd','#778e6a',.07)
    for(let i=0;i<7;i++){
      g.rotate(2.39996)
      dot(g,0,r*.61,r*(.29+.13*cos(i*1.4)),i%2?'#78996565':'#bbcf9ba1')
    }
  }
  dot(g,0,0,.15,'#436c50')
}
function court(g,c){
  const w=c.width,h=c.depth
  box(g,w,h,'#85ab98','#467665',.09)
  const b=c.kind==='basketball'
  const inner=b?14.5:6,l=b?13.5:13.4
  box(g,inner,l,b?'#c5a583':'#79a58c','#fffbea',.12)
  if(b){
    dot(g,0,-4.7,5.9,null,'#fffbea',.1)
    g.fillStyle='#c7926c'
    g.fillRect(-2.38,-6.75,4.76,5.36)
    g.strokeRect(-2.38,-6.75,4.76,5.36)
    dot(g,0,-5,.36,'#fffbea',dark,.1)
    line(g,-.86,-5.4,.86,-5.4,dark,.19)
  }else{
    line(g,0,-6.7,0,6.7,'#fffbea',.09)
    for(const z of [-5.8,-2,2,5.8])line(g,-3,z,3,z,'#fffbea',.09)
    line(g,-3.26,0,3.26,0,dark,.15)
  }
}

function land(g,map){
  const {west,east,north,south}=map.bounds
  g.save()
  g.beginPath()
  g.rect(west,north,east-west,south-north)
  fill(g,surfaces.lawn)
  g.clip()
  for(const lot of map.lots)local(g,lot,({kind,width:w,depth:h})=>{
    box(g,w,h,surfaces[kind]??'#c7d4c3','#6b79681f')
    if(kind==='street'||kind==='cycleway'){
      g.setLineDash([1.7,1.45])
      line(g,-w/2,0,w/2,0,'#fdfae3',.13)
    }
  })
  for(const item of map.blocks)local(g,item,b=>{
    g.translate(.62,.85)
    box(g,b.width,b.depth,'#273e3420')
    g.translate(-.62,-.85)
    box(g,b.width,b.depth,'#d2d1bf','#9c9d8d',.1)
    box(g,b.width-.82,b.depth-.82,'#e6e3d4','#bbb7a7',.08)
    box(g,b.width*.38,b.depth*.46,'#cfccbf')
  })
  for(const c of map.courts)local(g,c,()=>court(g,c))
  for(const item of map.furnishings)local(g,item,f=>{
    switch(f.kind){
      case 'bench':case 'cycle-rack':case 'planter':box(g,1.76,.53,'#807159');break
      case 'kiosk':box(g,4.2,2.4,'#b57c57',dark);break
      case 'parasol':dot(g,0,0,1.36,'#f3dd99',dark);break
      default:dot(g,0,0,.15,dark)
    }
  })
  for(const plant of plantings(map.plants))local(g,plant,()=>greens(g,plant))
  g.restore()
  g.strokeStyle='#738779';g.lineWidth=.09;g.strokeRect(west,north,east-west,south-north)
}

export function hitSite(item,asset,x,z){
  const [lo,hi]=asset.bounds
  const dx=x-item.x,dz=z-item.z
  const u=dx*cos(item.yaw)+dz*sin(item.yaw),v=dz*cos(item.yaw)-dx*sin(item.yaw)
  return u>=lo.x&&u<=hi.x&&v>=lo.z&&v<=hi.z
}

function building(g,item,asset,scale,selected,bad){
  const [lo,hi]=asset.bounds
  const w=hi.x-lo.x,d=hi.z-lo.z
  const accent=bad?'#af2919':route
  const ink=selected?dark:'#657b6f'
  g.fillStyle=selected?paper:'#f4efdf'
  g.fillRect(lo.x,lo.z,w,d)
  g.lineWidth=(selected?2.4:1)/scale
  g.strokeStyle=selected?accent:'#738a75'
  g.strokeRect(lo.x,lo.z,w,d)
  for(const zone of asset.zones)local(g,zone,s=>box(g,s.width,s.depth,selected?'#acd1c5':'#d2e2d6'))
  for(const solid of asset.solids){
    if(solid.y>=1.79||solid.y+solid.height<=.18)continue
    local(g,solid,s=>{
      const wall=s.height>1.3
      const w=Math.max(s.width,.8/scale),d=Math.max(s.depth,.8/scale)
      box(g,w,d,wall?ink:'#cfb294',wall?null:'#78674c',Math.min(.046,1/scale))
    })
  }
  for(const light of asset.lights)dot(g,light.x,light.z,.19,'#ffcd53','#b8802a')
  if(!selected)return
  g.beginPath()
  for(const [i,p] of asset.route.entries()){
    if(i)g.lineTo(p.x,p.z)
    else g.moveTo(p.x,p.z)
  }
  outline(g,paper,5/scale)
  outline(g,accent,2.5/scale)
  for(const [i,p] of asset.route.entries()){
    dot(g,p.x,p.z,(i===0?5:3.5)/scale,accent,paper,1.4/scale)
  }
}

function caption(g,text,cx,cy,accent){
  g.font='600 13px system-ui,sans-serif'
  g.textAlign='center';g.textBaseline='middle'
  const label=Array.from(text).slice(0,16).join('')+(Array.from(text).length>16?'…':'')
  const width=g.measureText(label).width+22
  g.beginPath();g.roundRect(cx-width/2,cy-13,width,26,5)
  fill(g,accent?dark:'#fffdf2eb')
  g.fillStyle=accent?paper:dark
  g.fillText(label,cx,cy+.5)
}

export function drawSheet(canvas,pack,items,active,view,bad){
  const {width:w,height:h,scale:s,x,z}=view
  const dpi=Math.min(2.5,devicePixelRatio||1)
  if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){
    canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)
  }
  const g=canvas.getContext('2d')
  const left=w/2-s*x,top=h/2-s*z
  g.setTransform(dpi,0,0,dpi,0,0)
  g.clearRect(0,0,w,h)
  g.save()
  g.translate(left,top);g.scale(s,s)
  const {map,library}=pack
  land(g,map)
  // Always use a physical grid, even on wide maps.
  const step=[.2,.5,1,2,5,10,20,50,100,200,500].find(d=>d*s>16)??1000
  for(let i=Math.floor(-left/s/step);i<(w-left)/s/step;i++)line(g,i*step,-top/s,i*step,(h-top)/s,i%5?'#40574412':'#40574420',.8/s)
  for(let j=Math.floor(-top/s/step);j<(h-top)/s/step;j++)line(g,-left/s,j*step,(w-left)/s,j*step,j%5?'#40574412':'#40574420',.8/s)
  for(const v of map.vehicles)local(g,v,()=>{
    const {width,length}=v.spec
    box(g,width,length,'#557d93','#e9f0f2',.055)
    line(g,-width/2,-length*.32,width/2,-length*.32,dark,.145)
  })
  for(const q of map.stops??[]){
    dot(g,q.x,q.z,Math.max(.27,5/s),'#f7f6da','#206951',1.7/s)
    dot(g,q.x,q.z,Math.max(.12,2/s),'#206951')
  }
  for(const item of items)if(item!==active)local(g,item,()=>building(g,item,library[item.model],s,false,false))
  if(active)local(g,active,()=>building(g,active,library[active.model],s,true,bad))
  g.restore()
  if(w>590&&view.all){
    for(const c of map.courts)caption(g,c.name,left+s*c.x,top+s*c.z)
  }
  const point=map.spawn
  g.save();g.translate(left+point.x*s,top+point.z*s);g.rotate(point.yaw)
  g.beginPath();g.moveTo(0,-10);g.lineTo(7,7);g.lineTo(0,4);g.lineTo(-7,7);g.closePath()
  fill(g,'#2866a3');outline(g,paper,1.7);g.restore()
  if(active){
    const {bounds}=library[active.model]
    const label=transformPoint(active,{x:0,y:0,z:bounds[0].z})
    const cx=left+label.x*s,cy=top+label.z*s-19
    if(cx>54&&cx<w-54&&cy>75&&cy<h-59)caption(g,placementName(pack,active),cx,cy,true)
  }
  const unit=[.2,.5,1,2,5,10,20,50,100,200,500,1000].find(d=>d*s>=54)??1000
  document.getElementById('scale-bar').style.width=unit*s+'px'
  document.getElementById('scale').textContent=t('plan.scale',{distance:unit})
}
