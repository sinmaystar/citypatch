import * as T from 'three'

export function display(ctx){
  const panel=document.createElement('canvas')
  panel.width=768;panel.height=96
  const c=panel.getContext('2d')
  const texture=new T.CanvasTexture(panel)
  texture.colorSpace=T.SRGBColorSpace
  const material=new T.MeshBasicMaterial({map:texture,toneMapped:false})
  const geometry=new T.PlaneGeometry(1.56,.197)
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Passenger information'
  ctx.stage.add(mesh)
  let printed=''
  function draw(ride,frame){
    mesh.visible=!!ride
    if(!ride)return
    const {v,requested}=ride
    mesh.position.set(0,2.442,-5.092).applyMatrix4(frame.matrix)
    mesh.quaternion.copy(frame.quaternion)
    const stop=(v.served&&v.served!==ride.from?v.served:v.next).site.label
    const text=ctx.t(v.served===ride.from||!v.served?'display':'arrival',{stop})
    if(printed===text+requested)return
    printed=text+requested
    c.fillStyle='#0e1518';c.fillRect(0,0,768,96)
    c.font='700 61px sans-serif';c.textBaseline='middle'
    c.fillStyle='#92e7c6';c.fillText(v.line.number,18,51,128)
    c.fillStyle=requested?'#ff6945':'#ffbf38'
    c.fillText(text,172,51,573)
    c.fillStyle='rgba(0,0,0,.35)'
    for(let x=0;x<768;x+=4)c.fillRect(x,0,1,96)
    for(let y=0;y<96;y+=4)c.fillRect(0,y,768,1)
    texture.needsUpdate=true
  }
  return {draw,dispose(){ctx.stage.remove(mesh);material.dispose();geometry.dispose();texture.dispose()}}
}
