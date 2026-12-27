# 新加坡本地审阅影册

将 CityPatch 生成的 PNG 或 JPEG 原帧暂存到 `test/output/sg-review/<批次>/frames/`，再在批次目录写 `manifest.json`。仅挑选自己有权审阅的游戏截图、诊断帧或 Blender 渲染。素材不进入 Git、游戏构建或发布包。把手机截图、私有文件、实景照片和用于对照的第三方参考图留在影册外。

批次和影册名称用小写英文字母、数字和连字符。下面的示例假定批次名为 `singapore-review`，且三张原帧都已在素材目录内。

```json
{
  "title": "新加坡",
  "description": "街景与建筑的本地审阅。",
  "groups": [
    {
      "title": "星耀樟宜",
      "description": "固定机位检查雨漩涡与列车。",
      "entries": [
        {
          "title": "东侧平台",
          "note": "检查水帘和下层步道。",
          "image": {
            "file": "terrace.png",
            "title": "东侧平台俯瞰",
            "source": "构建、运行批次或镜头名称",
            "evidence": "diagnostic"
          }
        }
      ]
    },
    {
      "title": "厦门街",
      "entries": [
        {
          "title": "骑楼对照",
          "note": "两次实玩在到达街道时取帧，车辆位置可能不同。",
          "before": {
            "file": "amoy/before.png",
            "title": "基线街景",
            "source": "基线构建及验证批次",
            "evidence": "gameplay"
          },
          "after": {
            "file": "amoy/after.jpg",
            "title": "修改后街景",
            "source": "修改后构建及验证批次",
            "evidence": "gameplay"
          }
        }
      ]
    }
  ]
}
```

`description`、`note` 和每帧的 `attribution` 都可省略。需要署名时，添加 `"attribution": {"label": "署名文字", "url": "https://example.org/credits"}`。链接是供读者主动打开的公开页面。每帧的 `source` 都必填，用构建、镜头或运行批次定位，不填本机路径。`gameplay` 用于真实玩家输入后的截图，`diagnostic` 用于脚本或固定机位画面，`blender` 用于 Blender 离线渲染。只有清单明确标记为 `before` 和 `after` 的同项证据才会作为前后对照展示。

从检出根目录运行：

```sh
node test/sg-editions.mjs singapore-review
```

用浏览器直接打开 `test/output/sg-gallery/singapore-review/index.html`。整份影册包含这个 HTML 和同目录的 `frames/`，两者一起移动仍可离线阅读。原帧逐字节复制、采用影册内部编号。生成器拒绝写入已有名称。修改清单或素材后指定新名称：

```sh
node test/sg-editions.mjs singapore-review singapore-review-v2
```

在目录跳到主题。点图片放大，或用「并排查看」进入对照。从对照工具栏选一侧后，可切换「100% 原尺寸」。在原尺寸下滚动查看细节，一像素原图对应一 CSS 像素。「打开原图」会另开本地标签页。键盘可用 Tab、Enter 和 Escape，原尺寸区域获得焦点后可用方向键平移。触屏可点按按钮和用系统滚动，无需捏合。移动端的对照会纵向排列。

## 核对生成结果

```sh
node --test test/contracts/sg-gallery.test.mjs
node test/sg-gallery.mjs singapore-review
```

浏览器检查使用仓库现有的 `test/launch.mjs`，在 Chromium 中用 `file:` 页面和离线浏览器环境。它检查真实按键或触屏输入、分组跳转、PNG/JPEG 解码、对照切换、原尺寸、退出焦点和请求边界。宽度包括 1440、393 和 320 像素，后两者为触屏仿真。记录和各阶段 PNG 保存在 `test/output/sg-gallery-checks/` 的独立目录；测试关闭浏览器并保留证据。

`test/sg-plates.json` 保留早期策展标题和排序，可用于人工选片。旧文件中的路径和渲染说明属于当时的批次。导入某张历史原帧前，请重新核对文件、来源和证据类型。
