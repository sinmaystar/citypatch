"""Import the optional game survey and link the same detailed tree meshes."""
import bpy,sys,json
from pathlib import Path
def context(root):
    path=root/'test/output/sg-street/ridge-context.json'
    if not path.exists():
        print("No terrain. Run node cities/singapore/art/sg-street-henderson/context.mjs for a forest.")
        return
    sys.path.insert(0,str(root/'art/sg-flora'))
    from trees import Grove
    s=bpy.context.scene
    garden=bpy.data.collections.new('Southern Ridges / Maps and Forest')
    s.collection.children.link(garden)
    data=json.loads(path.read_text())
    items=data['trees']
    forest=Grove(kinds=sorted(set(row[3] for row in items)),link=True)
    for x,y,z,k,a,w,h in items:
        forest.plant(k,x,y,z,angle=a,s=w,h=h,collection=garden)
    def mesh(label,v,f,col):
        geo=bpy.data.meshes.new(label)
        geo.from_pydata(v,[],f)
        ob=bpy.data.objects.new(label,geo)
        garden.objects.link(ob)
        for name,tint in col:
            m=bpy.data.materials.new(name)
            m.diffuse_color=tint+(1.,)
            m.use_nodes=True
            p=next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED')
            p.inputs['Base Color'].default_value=tint+(1.,)
            p.inputs['Roughness'].default_value=.848
            ob.data.materials.append(m)
        return geo
    d,n=data['step'],data['N']
    h=(n-1)*.5
    v=[((i%n-h)*d,(h-i//n)*d,y) for i,y in enumerate(data['heights'])]
    f=[]
    for z in range(n-1):
        for x in range(n-1):
            i=x+z*n
            f.extend([(i,i+n,i+1),(i+1,i+n,i+n+1)])
    geo=mesh('Four metre height samples',v,f,[('Ground',(.069,.115,.031))])
    for q in geo.polygons:q.use_smooth=True
    v=[];f=[];idx=[]
    for k,*verts in data['roads']:
        i=len(v)
        v.extend(verts);f.append((i,i+1,i+2,i+3))
        idx.append(k)
    geo=mesh('Henderson Road and junctions',v,f,[
        ('Bitumen',(.035,.044,.053)),
        ('Kerb',(.278,.303,.311)),
        ('White',(.812,.826,.8)),
        ('Ochre',(.776,.502,.081))
    ])
    for q,k in zip(geo.polygons,idx):q.material_index=k
    print('Survey meshes',len(items),len(f),flush=True)
