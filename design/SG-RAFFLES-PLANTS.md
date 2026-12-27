# 莱佛士酒店泳池的四角盆栽

> 这是新加坡制作记录。文中的日期、测量值和本地留档对应当时的版本。当前验证方法见[贡献指南](../CONTRIBUTING.md)。

泳池建筑全景（本地留档 `test/output/sg-heritage/Raffles-pool-planters.png`）与可编辑的叶面研究工程（本地留档 `test/output/sg-heritage/Raffles-leaves.blend`）使用同一套酒店几何。核对[酒店泳池实景](https://staging.destinasian.com/wp-content/uploads/Raffles-Singapore-Swimming-Pool.jpg)中的绿植与躺椅、灰陶盆、扶梯的相对尺寸后，沿用了游戏里四角的盆位。阔叶形态参考[新加坡国家公园局的万年青属植物档案](https://www.nparks.gov.sg/florafaunaweb/flora/1/6/1611)。实际酒店的品种、株数和更换日期无法由照片确认，画面中的种植组合为重建。

复查同步短片时，两处前景盆栽曾露出尖端朝地的三角片。原先五层圆柱形叶团在新模型中已移除。四盆的枝丛均从盆土长出，陶盆边缘有三道卷边。每盆由 21 个枝轴托起 136 片叶子。外层较短的老枝向外探出，中心新叶稍高。每片叶面为十二段连续曲面，两边展开，中央单独保留两条窄边来表现隆起的主脉。四盆的冠顶高度分别在池畔地面上方 1.76 至 1.89 米之间。

枝丛近景（本地留档 `test/output/sg-heritage/Raffles-canopy-leaves.png`）可以看到靠近直立新叶的弧形主脉。叶面微距（本地留档 `test/output/sg-heritage/Raffles-veins-leaves.png`）可见二级叶脉、叶轴和背光下的半透效果。放大到这个尺度时，个别叶柄仍可看出多边形截面。画面后方的绿篱仍使用简化的植被模型。

## 游戏与近景的区别

- [种植模型](../cities/singapore/art/sg-heritage/raffles_planters.py)固定随机种子以便重现。叶片按毫米量化，使用独立局部原点，避免离主体过远导致窄叶脉被折叠。原有酒店其他区域的坐标、步行通道、泳池边界没有更改。
- [实机法线处理](../cities/singapore/places/heritage/raffles-planters.js)将同一片叶面打散的三角面在共享顶点处重新平滑，翻转的背面沿用相反法线和略亮的颜色。远处按酒店原有近景层的距离规则隐藏，不逐叶提交绘制。游戏保留几何主脉、弧形褶皱、明暗变化及近距离遮蔽。
- [Cycles 近景](../cities/singapore/art/sg-heritage/raffles_leaf_study.py)读取相同的模型，沿每片叶子的弧长和横向宽度生成细脉、表皮纹理及微小凹凸。只有离线特写使用这层精细的表面处理。它不包含旅客、实时水体和游戏里的整个城市。
- [几何检查](../test/sg-raffles-foliage.mjs)直接解压模型，检查了 59,840 对叶面正反三角形、四盆位置、最高点和半径。未发现短法线或正反方向不一致的叶面。所有叶片均避开泳池水面和地面。44,306 个局部顶点中有 48 个低于盆沿下部 83.5 厘米的检查线。个别垂叶会伸入盆沿或土面。没有逐叶消除枝叶间的局部相交。

## 重建

在游戏目录按顺序执行。首条命令重新生成共享酒店模型和基础工程，最后一条从基础工程另存近景工程和图片。Mac 上可将 blender 替换为 /Applications/Blender.app/Contents/MacOS/Blender。

```sh
blender --background -t 4 --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-heritage/raffles.py -- --fine --clouds --views=pool --samples=12 --width=1664 --suffix=planters
node test/sg-raffles-foliage.mjs
blender --background -t 4 --factory-startup --python-exit-code 1 --python cities/singapore/art/sg-heritage/raffles_leaf_study.py -- --width=1800 --samples=17 --views=canopy,veins --suffix=leaves --save
```
