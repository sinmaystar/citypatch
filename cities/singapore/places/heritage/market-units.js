import * as T from 'three'
// For the pedestrian market leave the glazed openings visible. Select
// only the volume, fan disk, horizontal grille and the two shelf brackets
// authored in cities/singapore/art/sg-heritage/shophouses.py. The original mesh remains
// untouched for every other district. A changed export fails open.
export function withoutCompressor(style,level,g){
 if(style===1||style===4||style>5||level!==1&&level!==2||g.index)return
 const x=style===2||style===3?2.01:-2
 const p=g.attributes.position.array,keep=[]
 let n=0
 for(let i=0;i<p.length;i+=9){
    let wall=true,support=true,grille=true
    for(let j=i;j<i+9;j+=3){
       const a=Math.abs(p[j]-x),h=p[j+1],b=p[j+2]
       if(a>.549||h<4.24||h>5.031||b<-.027||b>.892){wall=support=grille=false;break}
       wall&&=b>.249&&b<.827&&h>4.329
       support&&=h<4.347&&Math.abs(a-.44)<.042
       grille&&=b>.789
    }
    if(level===1?wall:support||grille)n++
    else keep.push(i/3,i/3+1,i/3+2)
 }
 if(n!==(level===1?12:156))return
 const f=new T.BufferGeometry()
 for(const [k,v] of Object.entries(g.attributes))f.setAttribute(k,v)
 f.setIndex(keep)
 f.boundingSphere=g.boundingSphere
 f.boundingBox=g.boundingBox
 f.userData.keep=true
 return f
}
