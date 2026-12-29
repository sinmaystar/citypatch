"""Bake paired OSM tracks and station labels. Run with the geo/region.py inputs."""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np
from scipy import sparse
from scipy.linalg import solveh_banded
from shapely import LineString, Point, line_interpolate_point, get_coordinates

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent/'geo'))
from axes import features, project, vertices

# IDs address the pinned rail.json in geo/inputs.json. A minus reverses
# the source way.
LINES = {
    1: ('007DC5', [1603, 1672, 4018], [-1169, 205, 4019]),
    2: ('C7193A', [2122, 203], [2121, 1557]),
    3: ('D497BE', [2905, 2095, 2915, 2906], [-718, 717, 850, 2907]),
    4: ('00B9AC', [1356, 2069, 2070, 2071, -991], [-1521, -2751, -2752, -2753, -2750]),
    5: ('AEC62C', [1219, 3687, 3689, 1220, -1221, -3275, -4088, -1129], [-1355, -3686, -3688, -1353, -2059, -3274, -4087, 2409]),
    6: ('4859A6', [1465, 3136, 3321, 3319, 3318, 3315, -3138, -1463, -3325, -3323, -4016], [-1464, 3137, 3322, 3320, 3317, 3316, 3139, 900, 3326, 3324, 4017]),
    8: ('F6B100', [3308, 3668, 3919, 3921, 3667, 3936, 3934, 3930, 3928], [3665, 3666, 3920, 3922, 1206, 3935, 3933, 3929, 3927]),
    9: ('82B250', [-3728, -4023, -1939, -1232], [-3729, -4022, -1940, 1201, 1203]),
    10: ('628092', [3270, 3269, 2749, 3276, 3272], [-3271, -3268, 2748, 3277, 3273]),
    14: ('00A69F', [1456, 1457, 1458, 1459, 1172, 1171, 1460, 1461, 1131, 1224], [-1167, -977, -976, -1133, -1134, -1132, -975, -1130, -1462, -1455]),
    15: ('8D4D8C', [3814, 3820, -3837, -3839, -1486, -3836, -3833, 3818, 3816], [3815, 3821, 3838, 3840, 3782, 3835, 3834, 3819, 3817]),
    16: ('D73D5B', [2143, 2136, 1479, 2145], [-2144, -2137, -2132, -2146]),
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
    3: """
鱼化寨 魚化寨 Yuhuazhai
丈八北路 丈八北路 Zhangba Beilu
延平门 延平門 Yanpingmen
科技路 科技路 Kejilu
太白南路 太白南路 Taibai Nanlu
吉祥村 吉祥村 Jixiangcun
小寨 小寨 Xiaozhai
大雁塔 大雁塔 Giant Wild Goose Pagoda
北池头 北池頭 Beichitou
青龙寺 青龍寺 Qinglong Temple
延兴门 延興門 Yanxingmen
咸宁路 咸寧路 Xianninglu
长乐公园 長樂公園 Changle Park
通化门 通化門 Tonghuamen
胡家庙 胡家廟 Hujiamiao
石家街 石家街 Shijiajie
辛家庙 辛家廟 Xinjiamiao
广泰门 廣泰門 Guangtaimen
桃花潭 桃花潭 Taohuatan
浐灞中心 滻灞中心 Chanba Centre
香湖湾 香湖灣 Xianghuwan
务庄 務莊 Wuzhuang
国际港务区 國際港務區 International Trade & Logistics Park
双寨 雙寨 Shuangzhai
新筑 新築 Xinzhu
保税区 保稅區 Free Trade Zone
""",
    4: """
西安北 西安北 Xi’an North
元鼎路 元鼎路 Yuandinglu
凤城十二路 鳳城十二路 Fengcheng 12 Lu
凤城九路 鳳城九路 Fengcheng 9 Lu
文景路 文景路 Wenjinglu
行政中心 行政中心 Xingzheng Zhongxin
市中医医院 市中醫醫院 TCM Hospital
常青路 常青路 Changqinglu
百花村 百花村 Baihuacun
余家寨 余家寨 Yujiazhai
大明宫北 大明宮北 Daminggong North
大明宫 大明宮 Daming Palace
含元殿 含元殿 Hanyuandian
西安 西安 Xi’an Railway
五路口 五路口 Wulukou
大差市 大差市 Dachashi
和平门 和平門 Hepingmen
建筑科技大学·李家村 建築科技大學·李家村 University of Architecture & Technology · Lijiacun
西安科技大学 西安科技大學 Xi’an University of Science & Technology
大雁塔 大雁塔 Giant Wild Goose Pagoda
大唐芙蓉园 大唐芙蓉園 Tang Paradise
曲江池西 曲江池西 Qujiangchi West
金滹沱 金滹沱 Jinhutuo
航天大道 航天大道 Hangtian Dadao
飞天路 飛天路 Feitianlu
东长安街 東長安街 Dongchang’anjie
神舟大道 神舟大道 Shenzhou Dadao
航天东路 航天東路 Hangtian Donglu
航天新城 航天新城 Aerospace New City
""",
    5: """
创新港 創新港 Innovation Harbour
创新港东 創新港東 Innovation Harbour East
翱翔小镇 翱翔小鎮 Aoxiang Town
钓台 釣臺 Diaotai
沣西文化公园 灃西文化公園 Fengxi Cultural Park
东马坊 東馬坊 Dongmafang
高桥 高橋 Gaoqiao
文教园 文教園 Wenjiaoyuan
欢乐谷 歡樂谷 Happy Valley
镐京 鎬京 Haojing
复兴大道南 復興大道南 Fuxing Dadao South
斗门 斗門 Doumen
王寺 王寺 Wangsi
阿房宫南 阿房宮南 Epang Palace South
石桥立交 石橋立交 Shiqiao Interchange
西窑头 西窯頭 Xiyaotou
汉城南路 漢城南路 Hancheng Nanlu
金光门 金光門 Jinguangmen
丰庆公园 豐慶公園 Fengqing Park
西北工业大学 西北工業大學 Northwestern Polytechnical University
边家村 邊家村 Bianjiacun
省人民医院·黄雁村 省人民醫院·黃雁村 Provincial People’s Hospital · Huangyancun
南稍门 南稍門 Nanshaomen
文艺路 文藝路 Wenyilu
建筑科技大学·李家村 建築科技大學·李家村 University of Architecture & Technology · Lijiacun
太乙路 太乙路 Taiyilu
雁翔路北口 雁翔路北口 Yanxianglu North
青龙寺 青龍寺 Qinglong Temple
理工大曲江校区 理工大曲江校區 XUT Qujiang Campus
黄渠头 黃渠頭 Huangqutou
马腾空 馬騰空 Matengkong
月登阁 月登閣 Yuedengge
雁鸣湖 雁鳴湖 Yanming Lake
西安东 西安東 Xi’an East
""",
    6: """
西安南 西安南 Xi’an South
西电科大南校区·未来之瞳 西電科大南校區·未來之瞳 Xidian University South · Future Eye
西安国际医学中心 西安國際醫學中心 Xi’an International Medical Centre
仁村 仁村 Rencun
郭杜西 郭杜西 Guodu West
西部大道（西太路口） 西部大道（西太路口） Xibu Dadao · Xitailu
造字台 造字臺 Zaozitai
丈八六路 丈八六路 Zhangba 6 Lu
丈八四路 丈八四路 Zhangba 4 Lu
丈八一路 丈八一路 Zhangba 1 Lu
省体育馆 省體育館 Provincial Gymnasium
木塔寺 木塔寺 Muta Temple
甘家寨 甘家寨 Ganjiazhai
科技路 科技路 Kejilu
西北工业大学 西北工業大學 Northwestern Polytechnical University
大唐西市 大唐西市 Tang West Market
安定门 安定門 Andingmen
桥梓口 橋梓口 Qiaozikou
广济街 廣濟街 Guangjijie
钟楼 鐘樓 Bell Tower
大差市 大差市 Dachashi
长乐门 長樂門 Changlemen
交通大学·兴庆宫 交通大學·興慶宮 Jiaotong University · Xingqing Palace
咸宁路 咸寧路 Xianninglu
公园南路 公園南路 Gongyuan Nanlu
万寿南路 萬壽南路 Wanshou Nanlu
卫星测控中心 衛星測控中心 Satellite Control Centre
田家湾 田家灣 Tianjiawan
穆将王 穆將王 Mujiangwang
纺六路 紡六路 Fangliu Lu
纺二路 紡二路 Fang’er Lu
纺织城 紡織城 Fangzhicheng
""",
    8: """
东仪路 東儀路 Dongyilu
安化门 安化門 Anhuamen
山门口 山門口 Shanmenkou
省体育馆 省體育館 Provincial Gymnasium
木塔寺西 木塔寺西 Muta Temple West
科技二路 科技二路 Keji 2 Lu
延平门 延平門 Yanpingmen
金光门 金光門 Jinguangmen
土门 土門 Tumen
开远门 開遠門 Kaiyuanmen
白家口 白家口 Baijiakou
光化门 光化門 Guanghuamen
景曜门 景曜門 Jingyaomen
红庙坡 紅廟坡 Hongmiaopo
大风阁 大風閣 Dafengge
霸城门 霸城門 Bachengmen
青少年中心 青少年中心 Youth Centre
市第三医院 市第三醫院 Third Hospital
余家寨 余家寨 Yujiazhai
井上村 井上村 Jingshangcun
北辰东路 北辰東路 Beichen Donglu
广泰门 廣泰門 Guangtaimen
米家崖 米家崖 Mijiaya
幸福林带北 幸福林帶北 Xingfu Green Belt North
万寿路 萬壽路 Wanshoulu
韩森寨 韓森寨 Hansenzhai
万寿南路 萬壽南路 Wanshou Nanlu
西等驾坡 西等駕坡 Xidengjiapo
东等驾坡 東等駕坡 Dongdengjiapo
马腾空 馬騰空 Matengkong
植物园 植物園 Botanical Garden
缪家寨 繆家寨 Miaojiazhai
新开门 新開門 Xinkaimen
寒窑 寒窯 Hanyao
曲江池西 曲江池西 Qujiangchi West
大唐不夜城 大唐不夜城 Grand Tang Mall
电视塔 電視塔 TV Tower
""",
    9: """
纺织城 紡織城 Fangzhicheng
香王 香王 Xiangwang
灞柳二路 灞柳二路 Baliu 2 Lu
田王 田王 Tianwang
洪庆 洪慶 Hongqing
紫霞三路 紫霞三路 Zixia 3 Lu
凤凰池 鳳凰池 Fenghuangchi
鹦鹉寺公园 鸚鵡寺公園 Yingwusi Park
芷阳广场 芷陽廣場 Zhiyang Square
西工程大·西科大（临潼校区） 西工程大·西科大（臨潼校區） XPU · XUST Lintong
西花园 西花園 Xihuayuan
华清池 華清池 Huaqing Pool
东三岔 東三岔 Dongsancha
银桥大道 銀橋大道 Yinqiao Dadao
秦陵西 秦陵西 Qin Mausoleum West
""",
    10: """
井上村 井上村 Jingshangcun
帽珥冢 帽珥塚 Mao’erzhong
团结村 團結村 Tuanjiecun
红旗厂 紅旗廠 Hongqichang
西安工大·武德路 西安工大·武德路 Xi’an Technological University · Wudelu
景家堡 景家堡 Jingjiabao
未央湖 未央湖 Weiyang Lake
西堡 西堡 Xibao
水流 水流 Shuiliu
泾渭半岛 涇渭半島 Jingwei Peninsula
杨官寨 楊官寨 Yangguanzhai
军庄 軍莊 Junzhuang
崇皇 崇皇 Chonghuang
榆楚 榆楚 Yuchu
鹿苑大道 鹿苑大道 Luyuan Dadao
杏王 杏王 Xingwang
昭慧广场 昭慧廣場 Zhaohui Square
""",
    14: """
机场西（T1、T2、T3） 機場西（T1、T2、T3） Airport West T1 T2 T3
机场（T5） 機場（T5） Airport T5
空港新城 空港新城 Airport New City
艺术中心 藝術中心 Art Centre
摆旗寨 擺旗寨 Baiqizhai
长陵 長陵 Changling
秦汉新城 秦漢新城 Qinhan New City
秦宫 秦宮 Qingong
渭河南 渭河南 Weihe South
西安北 西安北 Xi’an North
文景山公园 文景山公園 Wenjingshan Park
西安工大·武德路 西安工大·武德路 Xi’an Technological University · Wudelu
北辰 北辰 Beichen
奥体中心 奧體中心 Olympic Sports Centre
双寨 雙寨 Shuangzhai
新寺 新寺 Xinsi
港务大道 港務大道 Gangwu Dadao
贺韶 賀韶 Heshao
""",
    15: """
细柳 細柳 Xiliu
府君庙 府君廟 Fujunmiao
祝村西 祝村西 Zhucun West
祝村 祝村 Zhucun
郭杜西 郭杜西 Guodu West
郭杜 郭杜 Guodu
樱花广场 櫻花廣場 Cherry Blossom Square
邮电大学 郵電大學 University of Posts & Telecommunications
长安广场 長安廣場 Chang’an Square
航天城 航天城 Hangtiancheng
皇子坡 皇子坡 Huangzipo
东长安街 東長安街 Dongchang’anjie
东兆余 東兆余 Dongzhaoyu
""",
    16: """
秦创原中心 秦創原中心 Qinchuangyuan Centre
西咸大厦 西咸大廈 Xixian Building
上林路 上林路 Shanglinlu
复兴大道北 復興大道北 Fuxing Dadao North
西安国际足球中心 西安國際足球中心 Xi’an International Football Centre
细柳营 細柳營 Xiliuying
沣东城市广场 灃東城市廣場 Fengdong City Square
欢乐谷 歡樂谷 Happy Valley
诗经里 詩經里 Shijingli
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


def smooth_track(points, stops):
    # At 4 m between samples the weighted second difference approximates
    # curvature. Minimise distance to the tracks plus bending, stiffening
    # a train length and the two approach tangents around each stop.
    n = len(points)
    difference = sparse.diags([1, -2, 1], [0, 1, 2], shape=(n-2, n), dtype=float)
    bends = np.full(n-2, (84/4)**4)
    weights = np.ones(n)
    chainage = np.r_[0, np.linalg.norm(np.diff(points, axis=0), axis=1).cumsum()]
    for d, *_ in stops:
        centre = d+chainage[250]
        bends[abs(chainage[1:-1]-centre) < 116] = 1e9
        weights[np.argmin(abs(chainage-centre))] = 500
    normal = sparse.diags(weights)+difference.T@sparse.diags(bends)@difference
    band = np.zeros((3, n))
    for i in range(3):
        band[i, :n-i] = normal.diagonal(i)
    return solveh_banded(band, points*weights[:, None], lower=True)


def bake(number, rails, pois):
    colour, forward, reverse = LINES[number]
    a, b = track(rails, forward), track(rails, reverse)
    length = (a.length+b.length)/2
    t = np.linspace(0, 1, round(length/4))
    ring = number == 8

    def sample(line):
        # The inner and outer rings were surveyed from different starts.
        # Join their samples on the straight between TV Tower and Dongyilu.
        if ring:
            join = line.project(Point(-685, 6800), normalized=True)
            return get_coordinates(line_interpolate_point(line, (t+join) % 1, normalized=True))
        return get_coordinates(line_interpolate_point(line, t, normalized=True))
    mid = (sample(a)+sample(b))/2
    route = LineString(mid)
    stops = []
    for label in STOPS[number].strip().splitlines():
        name, traditional, english = label.split(' ', 2)
        candidates = [point for point, title in pois if title.rstrip("站") == name]
        pt = min(candidates, key=route.distance)
        # The shared station POI at Hangtiancheng is on Line 2. Its
        # projection onto Line 15 is 271 m south of the measured centre.
        radius = 300 if number == 15 and name == '航天城' else 150
        assert route.distance(pt) < radius, (name, route.distance(pt))
        d = route.project(pt)
        if stops:
            assert d > stops[-1][0]+400, (number, name, d, stops[-1])
        stops.append((d, name, traditional, english))

    # Extend the centre line past the buffer stops so a full six-car train
    # fits. The ring needs no buffer stops, so continue round the join.
    tail = np.arange(4, 1004, 4)[:, None]
    start = (mid[0]-mid[20])/np.linalg.norm(mid[0]-mid[20])
    end = (mid[-1]-mid[-21])/np.linalg.norm(mid[-1]-mid[-21])
    full = np.vstack((mid[0]+tail[::-1]*start, mid, mid[-1]+tail*end))
    if ring:
        full = np.vstack((mid[-251:-1], mid, mid[1:251]))
    smooth = smooth_track(full, stops)
    midcurve = smooth[250:-250]
    chainage = np.r_[0, np.linalg.norm(np.diff(mid, axis=0), axis=1).cumsum()]
    targets = [Point(midcurve[np.argmin(abs(chainage-d))]) for d, *_ in stops]
    path = LineString(smooth)
    first = path.project(targets[0])
    stations = []
    for i, ((_, name, traditional, english), target) in enumerate(zip(stops, targets), 1):
        stations.append(dict(code=f'{number}{i:02}', d=round(path.project(target)-first, 2),
                             name=name, traditional=traditional, english=english))
    route = dict(number=number, colour=colour, stations=stations)
    if ring:
        path = LineString(smooth[250:-250])
        first = path.project(targets[0])
        route['loopEnd'] = round(path.length, 2)
    distances = np.arange(START, route.get('loopEnd', stations[-1]['d'])+240, STEP)+first
    if ring:
        distances %= path.length
    points = get_coordinates(line_interpolate_point(path, distances))
    route['points'] = points.round(2).tolist()
    return route


def main(folder):
    meta = json.loads((HERE.parent/'geo'/'inputs.json').read_text())['vectors']
    for file in ('pois.json', 'rail.json'):
        assert hashlib.sha256((folder/file).read_bytes()).hexdigest() == meta['sha256'][file]
    rails = features(folder, 'rail', 'features')
    pois = [(Point(project(row['x'], row['z'])), row['n'])
            for row in features(folder, 'pois', 'pois') if row['k']=='station']
    # Lines 4 and 14 exchange at the north square of Xi’an North,
    # about 380 m beyond the Line 2 station POI.
    pois.append((Point(-815, -13325), "西安北站"))
    lines = [bake(number, rails, pois) for number in LINES]
    report = dict(source=meta['source'], step=STEP, start=START, lines=lines)
    (HERE/'alignments.json').write_text(json.dumps(report, ensure_ascii=False, separators=(',', ':'))+'\n',
                                        encoding='utf8')
    for line in lines:
        print(line['number'], len(line['stations']), line['stations'][-1]['d'])


if __name__ == '__main__':
    main(Path(sys.argv[1]))
