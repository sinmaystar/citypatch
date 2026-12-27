// Small tabletop items need a much shorter occlusion length than the
// street shadows. Elliptical and rounded rectangular skirts share one
// draw and have no depth writes. All heights are the real support plane.
import * as T from 'three'
import {rounds} from './market-plan.js'
const {PI,abs,sin,cos,min,max}=Math
export function contactBatch(){
 const pos=[],rgba=[],tri=[]
 function lay(x,y,z,w,d,blur=.029,opacity=.46,r=min(w,d)*.173){
    const low=y+.00127,c=pos.length/3
    const corner=max(0,min(r,w*.5,d*.5))
    const n=4,segs=4*(n+1)
    const push=(x,z,t)=>{
       pos.push(x,low,z)
       rgba.push(.030,.016,.008,opacity*t)
    }
    push(x,z,1)
    const bands=[[0,.941],[.275,.583],[.612,.168],[1,0]]
    for(let band=0;band<4;band++){
       const [scale,t]=bands[band]
       const radius=corner+blur*scale
       for(let q=0;q<4;q++)for(let j=0;j<=n;j++){
          const theta=(q+j/n)*PI*.5
          const u=(q===0||q===3?1:-1)*(w*.5-corner)+cos(theta)*radius
          const v=(q<2?1:-1)*(d*.5-corner)+sin(theta)*radius
          const a=pos.length/3,b=q===3&&j===n?a+1-segs:a+1
          push(x+u,z+v,t)
          if(!band)tri.push(c,b,a)
          else tri.push(a-segs,b-segs,a,a,b-segs,b)
       }
    }
 }
 function disk(x,y,z,r,blur=.027,t=.44){lay(x,y,z,r*2,r*2,blur,t,r)}
 function put(parent){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
    g.setIndex(tri)
    const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
    material.forceSinglePass=true
    const mesh=new T.Mesh(g,material)
    mesh.name='Pagoda House • contact penumbrae'
    mesh.renderOrder=-5
    parent.add(mesh)
    return mesh
 }
 return {lay,disk,put}
}
export function counterShade(root){
 const {lay,disk,put}=contactBatch()
 for(const [i,[x,z]] of rounds.entries()){
    const h=x<0?.721:.756
    disk(x,h,z+.17,.032,.025,.508)
    if(i!==1){
       const pair=[0,2,3,5].includes(i)
       for(const s of [-1,1])if(s>0||pair)disk(x+.217*s,h,z-.114,.026,.024,.257)
    }
 }
 disk(-1.623,.721,6.608,.058,.027,.473)
 disk(-1.333,.721,6.473,.089,.028,.424)
 lay(-1.658,.721,6.383,.071,.214,.018,.541)
 // Tea runner, caddy, wrapping paper, spools and setting tools.
 lay(2.718,.977,6.249,.569,.447,.022,.482)
 for(let i=0;i<3;i++)disk(2.985+.072*i,.977,6.426,.031,.015,.559)
 lay(3.129,.977,6.211,.162,.202,.023,.571)
 disk(2.174,.977,6.213,.063,.035,.514)
 for(let j=0;j<2;j++)disk(1.937+j*.211,.977,6.053,.036,.029)
 for(const [x,y,z] of [[4.112,.977,6.391],[12.336,1.003,9.801]]){
    lay(x,y,z,.231,.191,.036,.554)
    lay(x+.167,y,z-.62,.118,.169,.026,.421)
 }
 // Letterpress and sample stationery.
 lay(4.514,.872,11.133,.662,.381,.023,.549)
 lay(4.514,.882,11.133,.554,.33,.028,.631)
 for(let i=0;i<3;i++)lay(4.921+i*.216,.872,11.188,.197,.146,.024,.54)
 // Counter appliances and glassware.
 lay(15.782,1.003,9.594,.611,.418,.036,.621)
 lay(15.782,1.003,9.568,.684,.465,.109,.202)
 disk(15.782,1.003,9.207,.094,.022,.513)
 lay(13.784,1.003,9.541,1.476,.667,.053,.613)
 for(const x of [18.212,18.873])lay(x,1.003,9.42,.524,.466,.041,.587)
 for(const x of [12.693,16.625,17.916])lay(x,1.126,11.804,.831,.393,.038,.563)
 for(let j=0;j<4;j++)disk(14.668+j*.246,1.126,11.797,.099,.027)
 put(root)
}

