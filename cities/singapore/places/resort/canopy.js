// The Changi gardens use Singapore's rigid-stem tree and botanical meshes.
// Keep planted shelves, the T1 islands and T2/T3 planter boxes independent
// so a distant terminal never submits every fern in the conservatory.
import * as T from 'three'
import {noise,tau} from '../landmarks/model.js'
import {weatherUniforms} from '../../render/weather.js'
import {jewelCrownHeights,jewelFoliage} from '../../art/sg-resort/jewel-foliage.js'

const tall=new Set([1,2,3,13,15,16])
function canopyMaterial(sg,base){
 const m=base.clone()
 m.customProgramCacheKey=()=> 'Jewel • shaded foliage'
 m.onBeforeCompile=s=>{
   base.onBeforeCompile(s)
   s.uniforms.sgNight=weatherUniforms(sg).sgNight
   // Limited air movement under the glass, stronger on the waterfall
   // side of a planted shelf. Do not inherit outdoor storm gusts.
   s.vertexShader=s.vertexShader.replace('breeze*=1.+.946*rainWind;',
      'breeze*=.151+.247*(1.-smoothstep(19.,44.,length(worldTree.xz)));')
   s.fragmentShader='uniform float sgNight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=rindPoint;
      float ceiling=smoothstep(5.,27.,p.y);
      float chlorophyll=step(.512,movingBough.y)*step(movingBough.y,2.57);
      float glow=.5+.5*sin(dot(p.xz,vec2(.66,-.384))+.516*cos(p.z*.217));
      float lamp=pow(glow,3.)*(.63+.37*cos(p.y*.985));
      float window=1.-smoothstep(16.,27.,abs(p.z))*.43;
      vec3 transmitted=vec3(.71,.85,.66)*(.254+.112*ceiling)*sgDay;
      vec3 spill=mix(vec3(1.307,.667,.197),vec3(.679,.787,1.173),.233*window);
      vec3 accent=spill*(.09+1.94*lamp)*sgNight;
      float leafEdge=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
      outgoingLight+=diffuseColor.rgb*(transmitted+accent)*(.53+.556*chlorophyll);
      outgoingLight+=diffuseColor.rgb*pow(leafEdge,2.419)*(.046+.193*ceiling);
      float night=sgNight*(1.-smoothstep(66.,95.,length(p.xz)));
      outgoingLight*=.898+.137*glow-night*(.46+.21*(1.-lamp));
      float ring=length(p.xz*vec2(.698,.983));
      float pool=(1.-smoothstep(23.,48.,ring))*(1.-smoothstep(11.,19.,p.y));
      vec3 rim=vec3(.817,.569,.236)*pow(leafEdge,2.77)*(.097*chlorophyll+.218);
      outgoingLight+=night*lamp*(rim+vec3(.055,.036,.017));
      outgoingLight+=pool*diffuseColor.rgb*(vec3(.319,.391,.386)*sgDay+vec3(.391,.394,.287)*sgNight);
      // The atrium admits the strongest light from above. Leaves at
      // different heights share the same soft shadow from an overstorey.
      float atrium=sgDay*smoothstep(3.8,8.6,p.y)*(1.-smoothstep(56.,81.,ring));
      vec2 sunAxis=vec2(.92*sgLightDir.x+.393*sgLightDir.z,
                        -.393*sgLightDir.x+.92*sgLightDir.z);
      vec2 zenith=p.xz-sunAxis*p.y/max(.36,sgLightDir.y);
      float vault=sin(zenith.x*.426+sin(zenith.y*.49))*.56+
                  cos(zenith.y*.731-zenith.x*.246)*.44;
      float height=smoothstep(6.,19.,p.y-max(.0,ring-14.)*.391);
      float hole=smoothstep(.104,.872,vault+.232*height);
      vec3 shade=vec3(.19,.126,.104)+vec3(.354,.267,.184)*height;
      vec3 beam=vec3(1.046,.938,.523)*hole*sgDirect*(.51+.49*height);
      outgoingLight*=mix(vec3(1.),shade+beam,atrium);
      outgoingLight+=diffuseColor.rgb*atrium*beam*pow(leafEdge,3.)*.357;
      #include <opaque_fragment>
   `)
 }
 return m
}
// Re-triangulate just the leaves, without re-sampling the underlying
// random stems. All anchor points and silhouettes are common to the LODs.
function understoryDistance(kind,g){
 const n=g.attributes.position.count,indices=[]
 function strip(first,cols,rows){
    for(let i=0;i<rows.length-1;i++)for(let j=0;j<cols.length-1;j++){
       const a=first+rows[i]+cols[j],b=first+rows[i]+cols[j+1]
       const c=first+rows[i+1]+cols[j],d=first+rows[i+1]+cols[j+1]
       indices.push(a,b,d,a,d,c)
    }
 }
 if(kind===4&&n===18*9*3){
    for(let k=0;k<18;k++)strip(k*27,[0,2],[0,6,12,18,24])
 }else if(kind===5&&n===12*3*2){
    for(let k=0;k<12;k++)strip(k*6,[0,1],[0,4])
 }else if(kind===7&&n===7*90){
    for(let k=0;k<7;k++){
       const a=k*132*3
       indices.push(...g.index.array.subarray(a,a+72))
       strip(k*90+20,[0,3,6],[0,7,21,42,63])
    }
 }else if(kind===20&&n===8*15+71*12){
    let first=0,face=0
    for(let k=0;k<8;k++){
       indices.push(...g.index.array.subarray(face,face+48))
       first+=15;face+=48
       for(let j=0;j<8+k%3;j++){
          strip(first,[0,2],[0,6,9])
          first+=12;face+=36
       }
    }
 }else return g
 const reduced=new T.BufferGeometry()
 for(const key in g.attributes)reduced.setAttribute(key,g.attributes[key])
 reduced.setIndex(indices);reduced.boundingSphere=g.boundingSphere
 return reduced
}
export function jewelPlanting(root,sg,rows){
 if(typeof document==='undefined')return ()=>{}
 const groups=[]
 const last=new T.Vector3(1e6,1e6,1e6)
 const result=(p,d)=>{
   if(!groups.length||p.distanceToSquared(last)<.723)return
   last.copy(p)
   const basement=p.y<2.54&&p.y>-8.519&&d<42.53
   for(const group of groups)group(p,basement)
 }
 import('../plants/flora-model.js').then(({plant,materials})=>{
   const {material,depth}=materials(sg),m=canopyMaterial(sg,material)
   const matrix=new T.Matrix4(),shade=new T.Color(),size=new T.Vector3()
   const distributed=new Map()
   for(let i=0;i<rows.length;i++){
     const [x,y,z,k]=rows[i]
     const terminal=z>116||z< -105
     const outdoor=y<4.44&&z>52.61
     const lower=y<-4.6&&Math.hypot(x,z)<18
     const key=terminal?'terminal '+(z>0?x>0?'T2 ':'T3 ':'T1 ')+k:(lower?'B2 ':outdoor?'South garden ':'Valley ')+k
     let group=distributed.get(key)
     if(!group)distributed.set(key,group={list:[],terminal,k,key,outdoor,lower})
     group.list.push(i)
   }
   const primary=new Map(),secondary=new Map()
   for(const {k,key,list,terminal,outdoor,lower} of distributed.values()){
     // Rebuild only the two compact visible ranges after a visitor
     // moves. 6,000+ shrubs grow on seven floors, most fully obscured
     // from the lower galleries and from distant terminal approaches.
     const high=tall.has(k)
     const crownHeight=jewelCrownHeights[k]??0
     if(!secondary.has(k)){
        const g=plant(k,false)
        secondary.set(k,crownHeight?jewelFoliage(g,false):understoryDistance(k,g))
        const detail=high||k===17||k===18?plant(k,true):g
        primary.set(k,crownHeight?jewelFoliage(detail,true):detail)
     }
     const near=primary.get(k),far=secondary.get(k)
     const limit=sg.software||sg.compact?(high?92:27):terminal?88:high?296:k===5?97:k===4?66:k===18?83:62
     const close=high?(k===3||k===15?13:10):k===17?6.6:k===18?9:k===5?24:18
     const bounds=new T.Box3()
     const plants=[]
     for(const idx of list){
       let [x,y,z,kind,w,h]=rows[idx]
       matrix.makeRotationY(noise(idx+kind*293)*tau).scale(size.set(w,h,w*(.85+.24*noise(idx+81))))
       // The fern planter returns around the L2 directory, immediately
       // against the bookstore partition. Fit the actual leaf tips to
       // the wall without flattening the stems or rescaling the height.
       if(Math.abs(Math.abs(x)-69.557)<.002&&Math.abs(y-10.741)<.002){
          const side=Math.sign(x),a=near.attributes.position,e=matrix.elements
          x+=.146*side
          let tip=0
          for(let j=0;j<a.count;j++)tip=Math.max(tip,-side*(e[0]*a.getX(j)+e[8]*a.getZ(j)))
          const fit=Math.min(1,.525/Math.max(.01,tip))
          e[0]*=fit;e[8]*=fit
       }
       matrix.setPosition(x,y,z)
       const r=.623+.306*noise(81.841*idx)
       shade.setRGB(r*(.897+.244*noise(23+idx)),r,r*(.826+.38*noise(103.2+idx)))
       bounds.expandByPoint(size.set(x,y,z))
       const factor=.92+.141*noise(idx+21.123)
       const foyer=k===17&&x< -98&&x> -142&&z>254&&z<288
       plants.push({x,y,z,crown:y+crownHeight*h,matrix:matrix.clone(),shade:shade.clone(),far:(limit*factor)**2,near:((foyer?21.2:close)*factor)**2,last:0})
     }
     bounds.expandByScalar(high?11.99:2.1)
     function source(g,id){
       const mesh=new T.InstancedMesh(g,m,list.length)
       mesh.name='Forest Valley • '+key+(id===1?' • detail':'')
       mesh.customDepthMaterial=depth
       mesh.castShadow=high&&!terminal
       mesh.receiveShadow=true
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
       mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.length*3),3)
       mesh.instanceColor.setUsage(T.DynamicDrawUsage)
       mesh.boundingBox=bounds
       mesh.boundingSphere=bounds.getBoundingSphere(new T.Sphere())
       mesh.count=0;mesh.visible=false
       root.add(mesh)
       return mesh
     }
     const layers=near===far?[null,null,source(far,2)]:[null,source(near,1),source(far,2)]
     let visible=false
     groups.push((p,basement)=>{
       const screened=outdoor&&p.z<14.37&&p.y<27.11&&Math.abs(p.x)<71.
       const show=(lower?p.y<-2.1:!basement)&&!screened&&bounds.distanceToPoint(p)<limit*1.13
       if(!show){
          if(visible)for(const mesh of layers)if(mesh)mesh.visible=false
          visible=false
          return
       }
       let update=!visible
       visible=true
       for(const plant of plants){
          const horizontal=(p.x-plant.x)**2+(p.z-plant.z)**2
          const d2=horizontal+(p.y-plant.y)**2
          // From an upper gallery the crown can be near the player
          // while the roots are more than a storey below.
          const detail=Math.min(d2,horizontal+(p.y-plant.crown)**2)
          let band=0
          if(d2<plant.far*(plant.last?1.014:.978)){
             band=!sg.software&&!sg.compact&&layers[1]&&detail<plant.near*(plant.last===1?1.172:1.)?1:2
          }
          if(plant.last!==band){plant.last=band;update=true}
       }
       if(!update)return
       for(const mesh of layers)if(mesh)mesh.count=0
       for(const q of plants){
          const mesh=layers[q.last]
          if(!mesh)continue
          mesh.setMatrixAt(mesh.count,q.matrix)
          mesh.setColorAt(mesh.count,q.shade)
          mesh.count++
       }
       for(const mesh of layers)if(mesh){
          mesh.visible=mesh.count>0
          if(!mesh.visible)continue
          mesh.instanceMatrix.clearUpdateRanges();mesh.instanceMatrix.addUpdateRange(0,mesh.count*16)
          mesh.instanceColor.clearUpdateRanges();mesh.instanceColor.addUpdateRange(0,mesh.count*3)
          mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
       }
     })
   }
 })
 return result
}

