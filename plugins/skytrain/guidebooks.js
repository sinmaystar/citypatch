import {CanvasTexture,DoubleSide,DynamicDrawUsage,InstancedMesh,MeshLambertMaterial,
  Object3D,PlaneGeometry,SRGBColorSpace} from 'three'

const {sin,cos}=Math

function guide(){
  const canvas=document.createElement('canvas')
  canvas.width=384;canvas.height=256
  const ink=canvas.getContext('2d')
  ink.fillStyle='#e9dbb2';ink.fillRect(0,0,192,256)
  ink.fillStyle='#27847f';ink.fillRect(192,0,192,256)
  ink.lineWidth=4;ink.lineCap='round'
  ink.strokeStyle='#27847f';ink.beginPath()
  ink.moveTo(28,119);ink.lineTo(166,119);ink.moveTo(98,53);ink.lineTo(98,187);ink.stroke()
  ink.fillStyle='#104344'
  for(const [x,y] of [[28,119],[98,53],[98,187],[166,119]]){
    ink.beginPath();ink.arc(x,y,11,0,Math.PI*2);ink.fill()
  }
  ink.fillStyle='#ba7452';ink.beginPath();ink.arc(98,119,18,0,Math.PI*2);ink.fill()
  ink.fillStyle='#e9dbb2';ink.beginPath();ink.arc(324,58,18,0,Math.PI*2);ink.fill()
  for(let i=0;i<3;i++){
    ink.fillStyle=['#153e45','#21595b','#1b6265'][i]
    ink.beginPath();ink.moveTo(192,256);ink.lineTo(192,168+i*22)
    ink.bezierCurveTo(252,70+i*34,294,188+i*19,384,116+i*31)
    ink.lineTo(384,256);ink.closePath();ink.fill()
  }
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  const geometry=new PlaneGeometry(.256,.154,12,1).translate(0,.077,0)
  const p=geometry.attributes.position
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i))/.128,y=p.getY(i)/.154
    p.setZ(i,.024*x*x+.005*x-.022*y)
  }
  geometry.computeVertexNormals()
  const material=new MeshLambertMaterial({map,emissiveMap:map,emissive:0x62615b,side:DoubleSide})
  const mesh=new InstancedMesh(geometry,material,6)
  mesh.name='Skytrain / folded terminal guidebooks'
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.count=0
  mesh.visible=false
  return mesh
}

export function guidebooks(stage){
  const place=new Object3D()
  let mesh
  return {
    reset(){if(mesh)mesh.count=0},
    hold(w,player,time){
      if(typeof document==='undefined'||Math.abs(w.x-player.x)>18||
         Math.abs(w.z-player.z)>18||Math.abs(w.y-player.y)>4.6)return
      if(!mesh){mesh=guide();stage.add(mesh)}
      // Match the seated traveller's wrist position and breathing.
      const phase=time*(.891+.233*w.variation)+w.rhythm
      const pulse=sin(phase*1.822)
      const depth=(-.278+.037*sin(phase*1.5+.81))*(w.width+w.height)*.5
      place.position.set(w.x-sin(w.yaw)*depth,w.y+(.603+.014*pulse)*w.height,w.z+cos(w.yaw)*depth)
      place.rotation.set(-.35,-w.yaw,.018*pulse,'YXZ')
      place.scale.set((.118+.026*sin(phase*.63))*w.width/.128,w.height,1)
      place.updateMatrix()
      mesh.setMatrixAt(mesh.count++,place.matrix)
    },
    draw(){if(mesh&&(mesh.visible=mesh.count>0))mesh.instanceMatrix.needsUpdate=true},
    dispose(){
      if(!mesh)return
      stage.remove(mesh)
      mesh.geometry.dispose()
      mesh.material.map.dispose()
      mesh.material.dispose()
      mesh.dispose()
    }
  }
}
