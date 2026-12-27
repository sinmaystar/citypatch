from collections import Counter
import pathlib,pickle,shapely,numpy as np
D=pathlib.Path('test/output/geo')
def vectors():
 with (D/'vectors').open('rb') as f:
  while True:
   try:k,t,b=pickle.load(f)
   except EOFError:break
   yield k,t,b
def project(gs):
 return shapely.transform(shapely.from_wkb(gs),lambda p:(p-[103.882,1.275])*[111290,-110575])
if __name__=='__main__':
 coast=[];idx=Counter();roads=Counter();parts=Counter();seen=set()
 for k,t,b in vectors():
  h=t.get('highway');n=t.get('name','')
  if k=='W' and t.get('natural')=='coastline':coast.append(b)
  if k=='A' and ('building' in t or 'building:part' in t):idx[t.get('building','part')]+=1;parts[('height'in t,'building:levels'in t)]+=1
  if k=='W' and h:roads[h]+=1
  if k=='A' and t.get('admin_level')=='2':print(n,shapely.from_wkb(b).bounds)
 print('Coast',len(coast));p=shapely.polygonize(project(coast));print('closed',shapely.get_num_geometries(p),'total km2',p.area/1e6)
 for g in sorted(p.geoms,key=lambda q:-q.area)[:6]:print(round(g.area/1e6,2),np.round(g.bounds))
 print(idx.most_common(18),parts,roads.most_common(20))
