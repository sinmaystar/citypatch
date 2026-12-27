"""Compile paired OSM MRT running tracks and their actual stop positions.

Run from project root with the same pyosmium/scipy environment as cities/singapore/geo/bake.py.
The direction convention is the order of the first OSM relation. Heights are
fitted over the game DEM, not official rail engineering or timetable data.
"""
from pathlib import Path
from collections import Counter
import gzip,json,osmium as osm,shapely as sh,numpy as np,re,sys,math,pickle
from scipy.ndimage import gaussian_filter1d, maximum_filter1d
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
D=Path('test/output/geo')
PBF=D/'city.osm.pbf'
CACHE=D/'rail-survey-cc6.dat'
LINES=[
 ('EW',445764,2312796,'大士连路 大士西路 大士弯 卡尔圈 裕群 先驱 文礼 湖畔 裕华园 裕廊东 金文泰 杜弗 波那维斯达 联邦 女皇镇 红山 中峇鲁 欧南园 丹戎巴葛 莱佛士坊 政府大厦 武吉士 劳明达 加冷 阿裕尼 巴耶利峇 友诺士 景万岸 勿洛 丹那美拉 四美 淡滨尼 巴西立'),
 ('NS',445768,2312797,'滨海南码头 滨海湾 莱佛士坊 政府大厦 多美歌 索美塞 乌节 纽顿 诺维娜 大巴窑 布莱德 碧山 宏茂桥 杨厝港 卡迪 义顺 坎贝拉 三巴旺 海军部 兀兰 马西岭 克兰芝 油池 蔡厝港 武吉甘柏 武吉巴督 裕廊东'),
 ('CG',7981690,7981691,'丹那美拉 博览 樟宜机场'),
 ('NE',2293545,7981648,'港湾 欧南园 牛车水 克拉码头 多美歌 小印度 花拉公园 文庆 波东巴西 兀里 实龙岗 高文 后港 万国 盛港 榜鹅 榜鹅海岸'),
 ('DT',2313458,7981642,'武吉班让 凯秀 山景 谦道 美世界 阿尔柏王园 第六道 陈嘉庚 植物园 史蒂芬 纽顿 小印度 梧槽 武吉士 宝门廊 滨海湾舫 市中心 直落亚逸 牛车水 福康宁 明古连 惹兰勿刹 明地迷亚 芽笼巴鲁 玛达 麦波申 乌美 加基武吉 勿洛北 勿洛蓄水池 淡滨尼西 淡滨尼 淡滨尼东 樟宜上段 博览 锡林 双溪勿洛'),
 ('TE',2383439,9627856,'兀兰北 兀兰 兀兰南 春叶 伦多 美华 光明山 汤申路上段 加利谷 史蒂芬 纳比雅 乌节林荫道 乌节 大世界 合乐 欧南园 麦士威 珊顿大道 滨海湾 滨海湾花园 丹戎禺 加东园 丹戎加东 马林百列 马林台 实乞纳 碧湾 勿洛南 双溪勿洛'),
 ('CC',7981669,7981667,'多美歌 百胜 滨海中心 宝门廊 尼诰大道 体育场 蒙巴登 达科达 巴耶利峇 麦波申 大成 巴特礼 实龙岗 罗弄泉 碧山 玛丽蒙 加利谷 植物园 花拉路 荷兰村 波那维斯达 纬壹 肯特岗 虎豹别墅 巴西班让 拉柏多公园 直落布兰雅 港湾 吉宝 广东民 爱德华太子路 滨海湾 滨海湾舫 宝门廊')
]
# The extract carries TEL5 and DTL3e as separate ways, tagged construction.
# The LTA 26 December 2026 service map confirms the four platform stops.
# IDs here are the running tracks, excluding crossover and depot sidings.
ENDINGS={
 2313458:([1388559109,1388559113,1388559115],[12853507533,12853507556],False),
 7981642:([1388559114,1388559112,178063325],[12853507584,3020042903],True),
 2383439:([474446523,1388559122,1388559120],[3020042896,3020042901],False),
 9627856:([1388559121,1388559123,1388559110],[12853507543,12853507550],True)
}
# Keep a single copy of the common CC4..CC32 pair. Complete its final arc
# from CC32 via CE2 and CE1 to the same Promenade platform. CC1..CC3 are
# served by the turnaround trains. No unphysical connection to the spur.
CIRCLE={7981669:(2076291,1537481258,1387290970,558667142,[12842228355,12842228350,6589313470],False),
        7981667:(7981668,1295812381,1537481257,None,[6589313472,5388291979,5388281880],True)}
def augment():
 def attach(id,W,N,pre):
  n=[('n',i,'stop') for i in N]
  w=[('w',i,'') for i in W]
  prev=relations[id]
  ns=[p for p in prev if p[0]=='n']
  ws=[p for p in prev if p[0]=='w']
  relations[id]=(n+ns+w+ws) if pre else (ns+n+ws+w)
 for line,(W,N,pre) in ENDINGS.items():
  attach(line,W,N,pre)
 for line,(ref,lo,hi,tail,N,pre) in CIRCLE.items():
  path=[i for k,i,r in relations[ref] if k=='w']
  W=path[path.index(lo):path.index(hi)+1]
  if tail:
   t,a=ways[tail]
   # A short overrun through the shared station for the final bogie.
   j=next(i for i,v in enumerate(a) if math.dist(v,a[0])>324)
   ways[-tail]=t,a[:j+1]
   W.append(-tail)
  attach(line,W,N,pre)
def numbers(key,n):
 if key=='NS':return ['NS'+str(i) for i in range(28,0,-1) if i!=6]
 if key=='EW':return ['EW'+str(i) for i in range(33,0,-1)]
 if key=='NE':return ['NE'+str(i) for i in range(1,19) if i!=2]
 if key=='TE':return ['TE'+str(i) for i in range(1,32) if i not in (10,21)]
 if key=='CC':return ['CC'+str(i) for i in range(1,33) if i!=18]+['CE2','CE1','CC4']
 return [key+str(j+(key!='CG')) for j in range(n)]
def extract():
 if CACHE.exists() and CACHE.stat().st_mtime>PBF.stat().st_mtime:
  return pickle.load(CACHE.open('rb'))
 use={q for _,a,b,_ in LINES for q in (a,b)}|{a[0] for a in CIRCLE.values()}
 relations={r.id:[(m.type,m.ref,m.role) for m in r.members] for r in osm.FileProcessor(str(PBF),osm.osm.RELATION) if r.id in use}
 assert len(relations)==len(use)
 wids={m for a in relations.values() for k,m,r in a if k=='w'}
 nids={m for a in relations.values() for k,m,r in a if k=='n'}
 for W,N,_ in ENDINGS.values():
  wids.update(W);nids.update(N)
 def xy(n):return (round((n.location.lon-103.882)*111290,3),round((1.275-n.location.lat)*110575,3))
 ways={};stations={};exits={};buildings={}
 for obj in osm.FileProcessor(str(PBF)).with_locations():
  if obj.is_node():
   if obj.id in nids:stations[obj.id]=(dict(obj.tags),xy(obj))
   if obj.tags.get('railway')=='subway_entrance':exits[obj.id]=(dict(obj.tags),xy(obj))
  elif obj.is_way():
   if obj.id in wids:ways[obj.id]=(dict(obj.tags),[xy(k) for k in obj.nodes])
   if obj.tags.get('building') in ('train_station','station','transportation'):
    a=[xy(k) for k in obj.nodes if k.location.valid()]
    if len(a)>=3:buildings[obj.id]=(dict(obj.tags),a)
 out=relations,ways,stations,exits,buildings
 pickle.dump(out,CACHE.open('wb'))
 return out
relations,ways,stations,exits,buildings=extract()
augment()
shapes=[(id,sh.Polygon(a),t) for id,(t,a) in buildings.items() if sh.Polygon(a).area>820]
dem=np.frombuffer(gzip.open('cities/singapore/survey.bin.gz','rb').read(2*7680*5120),np.uint8).reshape(2,5120,7680)
def ground(a):
 x,z=np.rint((a+[37888,24576])/8).astype(int).T
 return np.where(dem[1,z,x],dem[0,z,x]/1.5,0.)
def survey(id,reverse=False):
 pts=[];stops=[];tags=[]
 for n,(k,i,role) in enumerate(relations[id]):
  if k=='n':stops.append(stations[i])
  elif k=='w':
   t,a=ways[i]
   if len(pts) and a[-1]==pts[-1]:a=a[::-1]
   elif not pts and a[0] in ways[relations[id][n+1][1]][1]:a=a[::-1]
   assert not len(pts) or pts[-1]==a[0],('disconnected route',id,i)
   tags.extend([(-1 if 'tunnel'in t else int(t.get('layer','1')) if 'bridge'in t else 0)]*(len(a)-1))
   pts+=a[1:] if pts else a
 if reverse:pts.reverse();stops.reverse();tags.reverse()
 p=np.array(pts)
 s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
 spline=CubicSpline(s,p)
 loc=sh.LineString(p)
 at=np.array([loc.project(sh.Point(a)) for _,a in stops])
 if id in CIRCLE:
  at[-1]=s[-1]-sh.LineString(p[::-1]).project(sh.Point(stops[-1][1]))
 assert np.all(np.diff(at)>250),(id,[(stops[j][0]['name'],round(x)) for j,x in enumerate(at)])
 def height(t):return np.array(tags)[np.clip(np.searchsorted(s,t)-1,0,len(tags)-1)]
 return spline,at,stops,height
def unit(a):return a/np.maximum(.001,np.linalg.norm(a,axis=-1,keepdims=True))
def pts(a):return np.rint(np.array(a)*8).astype(int).tolist()
def ease(x):
 x=np.clip(x,0.,1.)
 return x*x*(3-2*x)
def main(key,fwd,rev,names):
 p,s,st,h=survey(fwd)
 r,t,rt,rh=survey(rev,True)
 assert len(s)==len(t)==len(names.split())
 shifts=np.asarray([(np.array(a)+b)*.5 for (_,a),(_,b) in zip(st,rt)])
 # The eastbound and westbound stop tags at Tampines straddle the station.
 # Project their midpoint onto both lines before synchronising chainages.
 for i,v in enumerate(shifts):
  if math.dist(st[i][1],rt[i][1])<52:continue
  for tr,at in ((p,s),(r,t)):
   pos=np.arange(at[i]-99.,at[i]+99.,.25)
   at[i]=pos[np.argmin(np.linalg.norm(tr(pos)-v,axis=1))]
 u=(s+t)*.5
 steps=12.
 grid=np.arange(-108.,u[-1]-u[0]+130.,2.)
 stationArc=u-u[0]
 def remap(a):
  x=np.interp(grid,stationArc,a)
  return np.where(grid<0,a[0]+grid,np.where(grid>stationArc[-1],a[-1]+grid-stationArc[-1],x))
 xp,xr=remap(s),remap(t)
 def sample(path,v):
  # Extend an alignment into terminal overrun buffers, without extrapolating
  # a tight quadratic through the last OSM stop marker.
  j=np.clip(v,0,path.x[-1])
  return path(j)+(v-j)[:,None]*unit(path(j,1))
 a=sample(p,xp);b=sample(r,xr)
 mid=gaussian_filter1d((a+b)*.5,5.55,axis=0,mode='nearest')
 d=unit(np.gradient(mid,axis=0));side=np.c_[-d[:,1],d[:,0]]
 half=gaussian_filter1d(np.clip(((b-a)*side).sum(axis=1)*.5,2.47,12.4),5)
 claims=[]; remove=[];codes=[]
 identifiers=numbers(key,len(st))
 assert len(identifiers)==len(st),(key,len(st),len(identifiers))
 for j,(S,name) in enumerate(zip(stationArc,names.split())):
  code=identifiers[j];N=int(code[2:]);codes.append(code)
  near=np.argmin(abs(grid-S))
  lead=(unit(sample(p,np.array([s[j]+58]))[0]-sample(p,np.array([s[j]-58]))[0])+unit(sample(r,np.array([t[j]+58]))[0]-sample(r,np.array([t[j]-58]))[0]))
  lead=unit(lead);normal=np.array([-lead[1],lead[0]])
  c=shifts[j]
  w=max(6.86,min(9.73,(np.array(rt[j][1])-st[j][1])@normal*.5))
  if code in ('EW22','NS12','NS18'):w=2.63
  if code in ('EW24','EW4'):w=14.23
  if code in ('NS16','CG2'):w=9.14
  if code in ('CG0','NS1'):
   parent=interchange['EW4' if code=='CG0' else 'EW24']
   c,parentLead=parent;lead=parentLead*np.sign(parentLead@lead);w=2.85
  interchange[code]=(c,lead)
  sub=(key=='EW' and 11<=N<=17) or key=='NS' and N>=18 or code=='CG2' or key in ('DT','TE','NE','CC')
  sides=code in ('EW22','NS12','NS18','CG0','NS1')
  J=abs(grid-S)
  # Three- and four-car platforms need a shorter straight. This matters
  # especially where the CC1 branch joins the continuous loop at Promenade.
  tangent={'CC':52.,'DT':52.,'TE':62.}.get(key,86.)
  feather=176. if key in ('CC','DT','TE') else 115.
  blend=ease((tangent+feather-J)/feather)[:,None]
  if key=='CC' and code=='CC4':
   if j==3:firstLead=lead.copy()
   else:lead=firstLead
  mid+=blend*(c+lead*(grid-S)[:,None]-mid)
  if code=='CC4' and j==3:
   approach=S-346.<grid
   approach&=grid<=S-48.
   a0=np.flatnonzero(approach)[0];b0=np.flatnonzero(approach)[-1]
   A=mid[a0];B=mid[b0];C=A+unit(mid[a0]-mid[a0-1])*126.;D=B-lead*83.
   u=np.linspace(0.,1.,301)[:,None];v=1-u
   arc=A*v**3+3*C*u*v*v+3*D*u*u*v+B*u**3
   chain=np.r_[0,np.cumsum(np.linalg.norm(np.diff(arc,axis=0),axis=1))]
   mid[approach]=CubicSpline(chain,arc)(np.linspace(0.,chain[-1],approach.sum()))
  half+=blend[:,0]*(w-half)
  pick=[]
  for aid,poly,tags in shapes:
   if sub or sh.Point(c).distance(poly)>8:continue
   pick.append([aid,*pts(poly.centroid.coords[0]),round(poly.area)])
  remove.extend(pick)
  choices=sorted([(round(math.dist(v,c)),tags.get('ref','')[:3],*pts(v)) for tags,v in exits.values() if math.dist(v,c)<160])
  claims.append(dict(code=code,name=re.sub(r' \((EW2|DT32)\)$','',st[j][0]['name']),zh=name,d=round(S,2),w=round(w,3),sub=sub,side=sides,entry=[candidate[1:] for candidate in choices[:9]]))
 # Smooth altitude independently of viaduct segmentation. Preserve short
 # underpasses and hold all six carriages level through each platform.
 level=h(xp);bed=ground(mid)
 required=gaussian_filter1d(maximum_filter1d(bed,47),31)
 z=np.maximum(3.,required)+10.4+np.maximum(0,level-2)*1.34
 for i in range(2):
  z=gaussian_filter1d(z,24)
 underground=level<0
 for j,stop in enumerate(claims):
  underground[abs(grid-stationArc[j])<164]=stop['sub']
 # Retain the full OSM tunnel length but filter road-sized undercrossings.
 tube=np.zeros(len(grid),dtype=bool)
 for a,b in np.flatnonzero(np.diff(np.r_[False,underground,False])).reshape(-1,2):
  if b-a<57:continue
  phase=ease(np.minimum(np.arange(a,b)-a+1,b-np.arange(a,b))/128.)
  if a==0:phase[:128]=1
  if b==len(grid):phase[-128:]=1
  depth={'EW':16.5,'NS':27.6,'NE':22.4,'CC':25.2,'DT':29.6,'TE':24.4}.get(key,13.6)
  if b-a<445:depth=-3.9
  z[a:b]+=(gaussian_filter1d(bed,54)[a:b]-depth-z[a:b])*phase
  tube[a:b]=True
 for j,stop in enumerate(claims):
  S=stationArc[j];m=abs(grid-S)
  top=np.percentile(bed[m<=84],80)
  depth={'NS':28.6,'NE':22.4,'CC':25.2,'DT':29.6,'TE':24.4}.get(key,15.9)
  if stop['code'] in ('CC30','CC31'):depth=28.
  y=(top if stop['sub'] else max(2.4,top))+(10.85 if not stop['sub'] else -depth)
  if stop['code'] in ('EW30','EW31','EW32','EW33'):y+=2.4
  if stop['code']=='NS17':y=top+6.87
  if stop['code'] in ('CG0','NS1'):y=heights['EW4' if stop['code']=='CG0' else 'EW24']
  if key=='CC' and stop['code']=='CC4' and 'CC4' in heights:y=heights['CC4']
  heights[stop['code']]=y
  z+=(y-z)*ease((238.-m)/150.)
 G=.036
 def upper(a):
  return np.minimum(np.minimum.accumulate(a-G*grid)+G*grid,np.minimum.accumulate((a+G*grid)[::-1])[::-1]-G*grid)
 lower=np.full(len(grid),-1e4);higher=-lower
 for stop,S in zip(claims,stationArc):
  m=abs(grid-S)
  fix=m<106.
  lower[fix]=higher[fix]=heights[stop['code']]
 lowBound=-upper(-lower);highBound=upper(higher)
 if not np.all(highBound+1e-5>=lowBound):
  print(key,'adjusting platform levels after grade constraint')
  # Preserve track gradients where a coarse terrain cell sits on an
  # embankment. Underground platform depths here are visual estimates.
  fixed=np.array([heights[q['code']] for q in claims])
  for j in range(1,len(fixed)):
   m=(stationArc[j]-stationArc[j-1]-224)*G
   fixed[j]=np.clip(fixed[j],fixed[j-1]-m,fixed[j-1]+m)
  for stop,y,S in zip(claims,fixed,stationArc):
   heights[stop['code']]=y
   lower[abs(grid-S)<106]=higher[abs(grid-S)<106]=y
  lowBound=-upper(-lower);highBound=upper(higher)
 assert np.all(highBound+1e-5>=lowBound)
 z=np.clip(z,lowBound,highBound)
 z=-upper(-z)
 z=gaussian_filter1d(z,17)
 for stop,S in zip(claims,stationArc):
  m=abs(grid-S)
  z+=(heights[stop['code']]-z)*ease((119.-m)/37.)
 # Keep the entire cut transition behind the portal, including either
 # end of the long underground lines.
 tube|=z<bed+2.83
 for a,b in np.flatnonzero(np.diff(np.r_[False,~tube,False])).reshape(-1,2):
  if 0<a and b<len(grid) and b-a<22:tube[a:b]=True
 for a,b in np.flatnonzero(np.diff(np.r_[False,tube,False])).reshape(-1,2):
  if b-a<28:tube[a:b]=False
 # Explicit knot every twelve metres. Store coordinates to 1/64 m in
 # plane and 1/256 m vertically. delta coding keeps offline build small.
 index=np.arange(0,len(grid),int(steps/2))
 samples=np.rint(np.c_[mid[index]*64,z[index]*256,half[index]*256]).astype(np.int64)
 lengths=np.linalg.norm(np.diff(mid,axis=0),axis=1)
 signed=np.diff(np.unwrap(np.arctan2(np.gradient(mid,axis=0)[:,1],np.gradient(mid,axis=0)[:,0])))
 low,high=np.flatnonzero(np.diff(np.r_[False,tube,False])).reshape(-1,2).T
 tunnels=[[int(grid[i]),int(grid[min(j,len(grid)-1)])] for i,j in zip(low,high)]
 print(key,round(grid[-1]),len(claims),len(remove),len(tunnels),'max grade',round(np.max(np.abs(np.diff(z))/lengths),3),'min radius',round(1/np.max(np.abs(signed)/lengths)),tunnels)
 meta={}
 if key=='CC':
  meta['loopEnd']=claims.pop()['d']
  meta['loopStart']=claims[3]['d']
  meta['osmLoop']=[2076291,7981668]
  assert abs(heights['CC4']-z[np.argmin(abs(grid-stationArc[3]))])<.05
 return dict(id=key,osm=[fwd,rev],**meta,start=int(grid[0]),step=int(steps),stations=claims,replace=remove,tunnels=tunnels,data=np.diff(samples,axis=0,prepend=np.zeros((1,4),np.int64)).ravel().tolist())
interchange={};heights={}
lines=[main(*a) for a in LINES]
Path('test/output/geo/rail-v2.json' if '--preview' in sys.argv else 'cities/singapore/geo/rail.json').write_text(json.dumps(lines,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')

