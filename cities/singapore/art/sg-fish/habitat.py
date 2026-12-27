"""Build fishing and diving habitat outlines from the same OSM cache as the city.

Only store named lakes, tidally influenced rivers, the coastline and offshore
reefs. The 3D ground remains the authority for whether a cast is over water.
"""
from pathlib import Path
import sys, struct, base64, json
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'geo'))
from read_sg import *
coast=[];reefs=[];inland=[];tide=[]
rivers={'Singapore River','Kallang Basin','Kallang River','Marina Bay','Rochor Canal','Pelton Canal','Geylang River','Whampoa River'}
estuaries={'Sungei Pandan','Sungei Jurong','Sungei Tampines','Sungei Api Api','Sungei Buloh','Sungei Khatib Bongsu','Seletar Wet Gap','Sungei Changi','Sungei Loyang','Sungei Simpang','Sungei Sembawang'}
for k,t,b in vectors():
    n=t.get('natural');u=t.get('landuse');water=t.get('water')
    if k=='W' and n=='coastline':coast.append(b)
    if k!='A':continue
    if n=='reef':reefs.append(b)
    if n not in ('water','bay') and not water and u not in ('reservoir','basin'):continue
    name=t.get('name','')
    if not name:continue
    zh=t.get('name:zh','').replace('濱','滨').replace('儲','储')
    if name in estuaries:tide.append((b,zh or '潮汐河口'))
    elif water=='reservoir' or 'Reservoir' in name or name in rivers or (water=='lake' and zh):
        inland.append((b,zh or '淡水湖区'))
# Preserve OSM source aliases in the survey generator. Emit only stable
# translation keys so changing language never changes region identity.
key_by_source = {
    "勿洛蓄水池": "water.bedok-reservoir",
    "莎琳汶蓄水池": "water.sarimbun-reservoir",
    "盘沙池": "water.pang-sua-pond",
    "小桂林": "water.little-guilin",
    "樟宜溪水库": "water.changi-creek-reservoir",
    "岛屿配水库": "water.island-service-reservoir",
    "淡滨尼矿湖": "water.tampines-quarry",
    "海希德矿湖": "water.hindhede-quarry",
    "中正湖": "water.chung-cheng-lake",
    "黄埔河": "water.whampoa-river",
    "芽笼河": "water.geylang-river",
    "佩尔顿水道": "water.pelton-canal",
    "乌敏矿湖": "water.ubin-quarry",
    "克坦矿湖": "water.ketam-quarry",
    "可克矿湖": "water.kekek-quarry",
    "巴来矿湖": "water.balai-quarry",
    "北干矿湖": "water.pekan-quarry",
    "淡水湖区": "water.freshwater-lake",
    "德光岛蓄水池": "water.tekong-reservoir",
    "生态湖": "water.eco-lake",
    "波扬蓄水池": "water.poyan-reservoir",
    "慕莱蓄水池": "water.murai-reservoir",
    "榜鹅蓄水池": "water.punggol-reservoir",
    "榴莲河": "water.sungei-durian",
    "实里达蓄水池下段": "water.lower-seletar-reservoir",
    "实龙岗蓄水池": "water.serangoon-reservoir",
    "成周矿湖": "water.seng-chew-quarry",
    "翡翠湖": "water.emerald-lake",
    "实里达蓄水池上段": "water.upper-seletar-reservoir",
    "登格蓄水池": "water.tengeh-reservoir",
    "蜻蜓湖": "water.dragonfly-lake",
    "南大湖": "water.nanyang-lake",
    "阿卡夫湖": "water.alkaff-lake",
    "麦里芝蓄水池": "water.macritchie-reservoir",
    "克兰芝蓄水池": "water.kranji-reservoir",
    "班丹蓄水池": "water.pandan-reservoir",
    "裕廊湖": "water.jurong-lake",
    "新加坡矿湖": "water.singapore-quarry",
    "贝雅士蓄水池下段": "water.lower-peirce-reservoir",
    "贝雅士蓄水池上段": "water.upper-peirce-reservoir",
    "新加坡河": "water.singapore-river",
    "滨海蓄水池": "water.marina-reservoir",
    "裕廊河": "water.jurong-river",
    "班丹河": "water.pandan-river",
    "双溪卡迪蒙苏": "water.sungei-khatib-bongsu",
    "樟宜河": "water.sungei-changi",
    "双溪新邦": "water.sungei-simpang",
    "实里达湿隙": "water.seletar-wet-gap",
    "岸礁": "water.shore-reef",
    "内陆水系": "water.inland-water"
}
out=[];surface=[]
def add(g,k,name,slop):
    if g.area<490 or not g.is_valid:return
    f=g.simplify(slop)
    if f.is_empty:return
    ring=np.rint(np.asarray(f.exterior.coords)[:-1]).astype('<i2')
    if len(ring)<3:return
    assert np.max(np.abs(np.asarray(f.exterior.coords)))<32766
    out.append([*map(int,ring.min(0)),*map(int,ring.max(0)),k,key_by_source[name],len(ring)])
    surface.append(ring.tobytes())
for records,k in [(inland,1),(tide,2)]:
    for (_,name),g in zip(records,project([a[0] for a in records])):
        for f in g.geoms:add(f,k,name,2)
for g in project(reefs):
    for f in g.geoms:
        for h in shapely.get_parts(f.buffer(98,quad_segs=3)):add(h,3,'岸礁',3)
for f in sorted(shapely.polygonize(project(coast)).geoms,key=lambda g:-g.area):
    if f.area>25000:add(f,1,'内陆水系',5)
print(len(out),len(b''.join(surface)))
with Path(__file__).with_name('habitat.js').open('w') as fp:
    fp.write('// © OpenStreetMap contributors, ODbL. See cities/singapore/art/sg-fish/habitat.py.\n')
    fp.write("export const outline='"+base64.b64encode(b''.join(surface)).decode()+"'\n")
    fp.write('export const waters='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
