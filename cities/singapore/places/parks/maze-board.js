import * as T from 'three'
const {PI,floor}=Math

// Cap every physical rail with a rounded bead and pin its junctions.
// All pieces are in the plane of their own board, never above the HUD.
export function fitBrass(root,titles,slots){
 const profile=new T.CylinderGeometry(.00644,.00644,1.,12,1,true)
 const turn=new T.SphereGeometry(.00717,12,7)
 const head=new T.SphereGeometry(.00236,9,6)
 const wood=new T.MeshPhongMaterial({color:0x6e3521,specular:0x5d3923,shininess:37})
 const brass=new T.MeshPhongMaterial({color:0xd29a52,specular:0xfff4be,shininess:49})
 wood.userData.disposable=brass.userData.disposable=true
 const line=new T.InstancedMesh(profile,wood,titles.length*100)
 const bends=new T.InstancedMesh(turn,wood,titles.length*56)
 const nails=new T.InstancedMesh(head,brass,titles.length*56)
 const mat=new T.Matrix4(),frame=new T.Matrix4(),local=new T.Matrix4()
 const at=new T.Vector3(),rotation=new T.Quaternion(),scale=new T.Vector3()
 const axis=new T.Vector3(0,0,1)
 let n=0,k=0,f=0
 for(const [name,[x,y,z],a] of titles){
    const grid=slots[parseInt(name)-1]
    frame.makeRotationY(PI-a);frame.setPosition(x,y-.366,z)
    const meeting=new Array(56).fill(0)
    const set=(mesh,num,X,Y,Z,w,h,d,side=false)=>{
       local.compose(at.set(X,Y,Z),rotation.setFromAxisAngle(axis,side?PI*.5:0.),scale.set(w,h,d))
       mesh.setMatrixAt(num,mat.multiplyMatrices(frame,local))
    }
    for(let j=0;j<=6;j++)for(let i=0;i<=7;i++){
       const X=(i-3.5)*.071,Y=(3-j)*.072,L=j*8+i
       if(i<7&&(j===6||j===0||!(grid[7*j+i]&8))){
          set(line,n++,X+.0355,Y,-.0101,1,.071,.576,true)
          meeting[L]|=1;meeting[L+1]|=4
       }
       if(j<6&&(i===7||i===0||!(grid[7*j+i]&4))){
          set(line,n++,X,Y-.036,-.0101,1,.072,.576)
          meeting[L]|=2;meeting[L+8]|=8
       }
    }
    for(let i=0;i<56;i++){
       const mask=meeting[i]
       if(!mask||mask===5||mask===10)continue
       const X=(i%8-3.5)*.071,Y=(3-floor(i/8))*.072
       set(bends,k++,X,Y,-.01026,1.,1.,.586)
       if([1,2,4,8,7,11,13,14,15].includes(mask))set(nails,f++,X,Y,-.00626,1,1,.434)
    }
 }
 for(const [m,size,name] of [[line,n,'Rails'],[bends,k,'Lozenges'],[nails,f,'Brass rivets']]){
    m.name='Canopy Park / '+name
    m.count=size;m.receiveShadow=true
    m.computeBoundingSphere()
    root.add(m)
 }
}
