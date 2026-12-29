import * as T from 'three'
import {CityKit} from '../../src/models/structures/kit.js'
import {platform} from './platform.js'

function sheet(line,stop){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const c=canvas.getContext('2d')
  c.fillStyle='#f6f3ea';c.fillRect(0,0,1024,512)
  c.fillStyle='#11655c';c.fillRect(0,0,1024,146)
  c.fillStyle='#fff';c.font='700 92px sans-serif';c.textAlign='left'
  c.fillText(line.number,41,107,210)
  c.font='700 63px sans-serif';c.textAlign='right'
  c.fillText(stop.site.label,979,97,679)
  const n=line.stops.length
  c.fillStyle='#1a6b68';c.fillRect(58,234,886,9)
  for(const [i,s] of line.stops.entries()){
    const x=68+870*i/(n-1)
    c.fillStyle=s===stop?'#c73a26':'#135550'
    c.beginPath();c.arc(x,238,s===stop?24:14,0,Math.PI*2);c.fill()
    c.save();c.translate(x+16,284);c.rotate(-Math.PI*.35)
    c.textAlign='right';c.font='bold 41px sans-serif';c.fillText(s.site.label,0,0,185);c.restore()
  }
  c.fillStyle='#acc1ad';c.fillRect(0,472,1024,40)
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
  return t
}

export function shelters(ctx,lines){
  const iron=0x2d4341,rim=0x928162
  const frame=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const panel=new T.PlaneGeometry(2.94,1.47)
  const groups=[]
  for(const line of lines)for(const stop of line.stops){
    const {site}=stop
    for(const box of platform(site))ctx.physics.block(...box)
    const root=new T.Group(),k=new CityKit()
    root.rotation.y=-site.heading
    root.position.copy(site)
    for(const z of [-3.1,0,3.1]){
      k.box(iron,1.174,1.204,z,.153,2.737,.153)
      k.box(rim,1.174,.11,z,.21,.234,.21)
      k.rod(iron,[1.18,2,z],[-.35,2.58,z],.044)
    }
    k.box(iron,.211,2.573,0,2.261,.136,6.89)
    k.box(rim,.211,2.661,0,2.299,.042,6.914)
    k.box(0x375450,.211,2.738,0,2.179,.134,6.778)
    k.box(iron,1.174,1.39,0,.074,1.878,6.194)
    for(const z of [-1.55,1.55])k.box(rim,1.118,1.461,z,.065,1.547,3.037)
    k.box(iron,-.84,1.181,-2.89,.146,2.726,.146)
    k.box(iron,-.84,2.193,-2.89,.163,.59,.704)
    k.box(0xf1e8cc,-.84,2.193,-2.89,.176,.527,.615)
    k.box(0x165f58,-.84,2.202,-2.89,.199,.232,.449)
    for(const z of [-.988,.831])k.box(iron,.857,.201,z,.45,.481,.122)
    for(let i=0;i<4;i++)k.box(0x946345,.661+i*.124,.472,-.08,.111,.068,2.507)
    k.put(root,'Bus shelter',true,frame)
    const texture=sheet(line,stop)
    const mat=new T.MeshLambertMaterial({map:texture,emissiveMap:texture,emissive:0xffffff,emissiveIntensity:.14})
    for(const z of [-1.55,1.55]){
      const sign=new T.Mesh(panel,mat)
      sign.rotation.y=-Math.PI/2
      sign.position.set(1.079,1.46,z)
      root.add(sign)
    }
    ctx.stage.add(root)
    groups.push({root,mat,texture})
  }
  return {
    draw(p,night){
      for(const {root,mat} of groups){
        root.visible=root.position.distanceToSquared(p)<340**2
        if(root.visible)mat.emissiveIntensity=.14+night*.68
      }
    },
    dispose(){
      for(const {root,mat,texture} of groups){
        ctx.stage.remove(root);root.children[0].geometry.dispose();mat.dispose();texture.dispose()
      }
      panel.dispose();frame.dispose()
    }
  }
}
