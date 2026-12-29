"""Bake paired OSM tracks and station labels. Run with the geo/region.py inputs."""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np
from scipy.ndimage import gaussian_filter1d
from shapely import LineString, Point, line_interpolate_point, get_coordinates

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent/'geo'))
from axes import features, project, vertices

# IDs address the pinned rail.json in geo/inputs.json. A minus reverses
# the source way.
LINES = {
    1: ('007DC5', [1603, 1672, 4018], [-1169, 205, 4019]),
    2: ('C7193A', [2122, 203], [2121, 1557]),
}

# English names double as search aliases. As on the train, omit the suffix
# 站 from station names. The route planner supplies it in the local language.
STOPS = {
    1: """
咸阳西 咸陽西 Xianyang West
宝泉路 寶泉路 Baoquanlu
中华西路 中華西路 Zhonghua Xilu
安谷 安谷 Angu
陈杨寨 陳楊寨 Chenyangzhai
白马河 白馬河 Baimahe
陕西中医药大学 陝西中醫藥大學 Shaanxi University of Chinese Medicine
沣河森林公园 灃河森林公園 Fenghe Forest Park
北槐 北槐 Beihuai
上林路 上林路 Shanglinlu
沣东自贸园 灃東自貿園 Fengdong Free Trade Park
后卫寨 後衛寨 Houweizhai
三桥 三橋 Sanqiao
皂河 皂河 Zaohe
枣园 棗園 Zaoyuan
汉城路 漢城路 Hanchenglu
开远门 開遠門 Kaiyuanmen
劳动路 勞動路 Laodonglu
玉祥门 玉祥門 Yuxiangmen
洒金桥 灑金橋 Sajinqiao
北大街 北大街 Beidajie
五路口 五路口 Wulukou
朝阳门 朝陽門 Chaoyangmen
康复路 康復路 Kangfulu
通化门 通化門 Tonghuamen
万寿路 萬壽路 Wanshoulu
长乐坡 長樂坡 Changlepo
浐河 滻河 Chanhe
半坡 半坡 Banpo
纺织城 紡織城 Fangzhicheng
""",
    2: """
草滩 草灘 Caotan
红会医院北区 紅會醫院北區 Honghui Hospital North
西安北 西安北 Xi’an North
北苑 北苑 Beiyuan
凤城十路 鳳城十路 Fengcheng 10 Lu
行政中心 行政中心 Xingzheng Zhongxin
凤城五路 鳳城五路 Fengcheng 5 Lu
青少年中心 青少年中心 Youth Centre
大明宫西 大明宮西 Daminggong West
龙首原 龍首原 Longshouyuan
安远门 安遠門 Anyuanmen
北大街 北大街 Beidajie
钟楼 鐘樓 Bell Tower
永宁门 永寧門 Yongningmen
南稍门 南稍門 Nanshaomen
体育场 體育場 Stadium
小寨 小寨 Xiaozhai
八里村 八里村 Balicun
电视塔 電視塔 TV Tower
三爻 三爻 Sanyao
凤栖原 鳳棲原 Fengqiyuan
航天城 航天城 Hangtiancheng
韦曲南 韋曲南 Weiqu South
何家营 何家營 Hejiaying
常宁宫 常寧宮 Changninggong
""",
}

STEP = 24
START = -216


def track(rails, ids):
    path = []
    for i in ids:
        feature = rails[abs(i)]
        assert feature['c'] == 1
        pts = vertices(feature['p'])
        if i < 0:
            pts.reverse()
        if path:
            assert np.linalg.norm(np.subtract(path[-1], pts[0])) < 6, (i, path[-1], pts[0])
        path.extend(pts)
    return LineString(path)


def bake(number, rails, pois):
    colour, forward, reverse = LINES[number]
    a, b = track(rails, forward), track(rails, reverse)
    length = (a.length+b.length)/2
    t = np.linspace(0, 1, round(length/2))
    def sample(line):
        return get_coordinates(line_interpolate_point(line, t, normalized=True))
    mid = (sample(a)+sample(b))/2
    route = LineString(mid)
    stops = []
    for label in STOPS[number].strip().splitlines():
        name, traditional, english = label.split(' ', 2)
        candidates = [point for point, title in pois if title.rstrip("站") == name]
        pt = min(candidates, key=route.distance)
        assert route.distance(pt) < 150, (name, route.distance(pt))
        d = route.project(pt)
        if stops:
            assert d > stops[-1][0]+400, (number, name, d, stops[-1])
        stops.append((d, name, traditional, english))

    # Extend the centre line past the buffer stops so a full six-car train
    # fits. Smooth map corners over roughly 80 m, then straighten the entire
    # platform and blend the tangent into each approach before resampling.
    tail = np.arange(2, 502, 2)[:, None]
    start = (mid[0]-mid[20])/np.linalg.norm(mid[0]-mid[20])
    end = (mid[-1]-mid[-21])/np.linalg.norm(mid[-1]-mid[-21])
    full = np.vstack((mid[0]+tail[::-1]*start, mid, mid[-1]+tail*end))
    smooth = gaussian_filter1d(full, 40, axis=0)
    targets = []
    for d, *_ in stops:
        origin = d+500
        i = round(origin/2)
        direction = smooth[i+36]-smooth[i-36]
        direction /= np.linalg.norm(direction)
        target = smooth[i]
        targets.append(Point(target))
        u = np.arange(-185, 186)[:, None]*2
        w = np.clip((np.abs(u)-111)/245, 0, 1)
        w = w*w*(3-2*w)
        part = smooth[i-185:i+186]
        part[:] = part*w+(target+direction*u)*(1-w)

    path = LineString(smooth)
    first = path.project(targets[0])
    stations = []
    for i, ((_, name, traditional, english), target) in enumerate(zip(stops, targets), 1):
        stations.append(dict(code=f'{number}{i:02}', d=round(path.project(target)-first, 2),
                             name=name, traditional=traditional, english=english))
    distances = np.arange(START, stations[-1]['d']+240, STEP)
    points = get_coordinates(line_interpolate_point(path, distances+first))
    return dict(number=number, colour=colour, stations=stations, points=points.round(2).tolist())


def main(folder):
    meta = json.loads((HERE.parent/'geo'/'inputs.json').read_text())['vectors']
    for file in ('pois.json', 'rail.json'):
        assert hashlib.sha256((folder/file).read_bytes()).hexdigest() == meta['sha256'][file]
    rails = features(folder, 'rail', 'features')
    pois = [(Point(project(row['x'], row['z'])), row['n'])
            for row in features(folder, 'pois', 'pois') if row['k']=='station']
    lines = [bake(number, rails, pois) for number in LINES]
    report = dict(source=meta['source'], step=STEP, start=START, lines=lines)
    (HERE/'alignments.json').write_text(json.dumps(report, ensure_ascii=False, separators=(',', ':'))+'\n',
                                        encoding='utf8')
    for line in lines:
        print(line['number'], len(line['stations']), line['stations'][-1]['d'])


if __name__ == '__main__':
    main(Path(sys.argv[1]))
