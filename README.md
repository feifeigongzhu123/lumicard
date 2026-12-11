# 光笺 LumiCard

![version](https://img.shields.io/badge/version-1.1.0-d9b46a)
![license](https://img.shields.io/badge/license-MIT-3da639)
![stack](https://img.shields.io/badge/Vite-React%2018%20%2B%20TypeScript-646cff)

上传照片，做一张会动的电子贺卡。纯前端、本地运行，图片不会上传到任何服务器。

**在线使用**：https://feifeigongzhu123.github.io/lumicard/

![封面](preview/01-cover.jpg)

## 功能

- **9 套模板 · 4 组配色**：每套用不同的版式与装饰，不再做排列组合。
  - 日常·拍立得 / 生日·拱门 / 加油·圆窗 / 道别·照片墙 / 心动·双影 / 节日·胶片 / 搞怪·信纸 / 二次元·四格 / 旅行·全幅
- **一键文案**：日常、生日、加油、道别、心动、节日、搞怪、二次元、旅行 9 段预设，点一下同时替换称呼、标题、祝福、落款、日期。
- **浏览**：卡片左右箭头 + 「1 / 9」指示；手机上左右滑切换模板，下滑直接跳到编辑面板。
- **自定义背景**：模板库顶部「自定义背景」，上传任意图片铺满卡面，再选底部居中 / 居中大字 / 左下对齐三种文字排布。
- **照片**：按槽位上传（最多 4 张），自动降采样到长边 1600；在预览里拖拽平移、滚轮缩放；5 种滤镜（原图 / 暖调 / 胶片 / 黑白 / 双色）；支持把图片**直接拖进预览区**批量填充。动漫截图、表情包、随手拍都可以。
- **文字**：称呼、主标题、祝福语、落款、日期；支持换行与竖排；按版面自动缩放、换行、防溢出；标题带流动金箔高光。
- **4 种氛围 + 纯卡片**：纯卡片 / 清爽 / 梦幻 / 胶片 / 霓虹，每个氛围内部组合好环境光，不再堆一排零散开关。
- **开卡动效**：封面（烫金纹样 + 火漆印）沿左侧书脊用四边形纹理映射翻开，卡片推镜、文字逐条浮现。
- **导出**：
  - 高清 PNG：直接按 **2160×2880** 渲染，6 MB 左右。
  - 动图 GIF：**720×960 / 32 帧 / 4 秒循环**，带进度条与体积提示；自动关闭颗粒、降低粒子密度，并用 8×8 Bayer 抖动削弱渐变色阶。
  - 视频 MP4：**1080×1440 / 24fps / 4 秒**，WebCodecs H.264，画质和体积都优于 GIF，适合发微信。

## 快速开始

**Windows 一键启动**：双击 `启动.bat`，会自动安装依赖、启动本地服务并打开浏览器。

或者手动执行：

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

构建与本地预览：

```bash
npm run build      # tsc --noEmit + vite build
npm run preview    # http://127.0.0.1:4173
```

更新线上站点（构建并推送到 `gh-pages` 分支）：

```bash
npm run deploy
```

## 预览

| 日常 · 拍立得 | 二次元 · 圆窗 | 搞怪 · 照片墙 |
| --- | --- | --- |
| ![](preview/02-daily.jpg) | ![](preview/03-anime.jpg) | ![](preview/04-funny.jpg) |

| 心动 · 圆窗 | 旅行 · 全幅 | 自定义背景 |
| --- | --- | --- |
| ![](preview/05-crush.jpg) | ![](preview/06-travel.jpg) | ![](preview/07-custom.jpg) |

## 目录结构

```
src/
  App.tsx                 状态编排、导出流程
  styles.css              设计令牌与全部界面样式
  types.ts                模板 / 状态 / 渲染参数类型
  state/defaults.ts       特效元数据、初始状态
  templates/
    index.ts              经典 9 套 + 校园 99 套的拼装与文案
    layouts.ts            11 种版式（照片槽位 + 文字排版）
    themes.ts             9 套模板的文案、版式、装饰与氛围
  lib/                    rng / geom / text / image / canvas / palettes / demo / download
  render/
    renderCard.ts         渲染入口：场景 → 背景 → 卡片 → 文字 → 特效 → 封面
    background.ts         影棚式背景、星光、纸纹
    cardBase.ts           卡片底板、封面、装饰的离屏预渲染
    photoLayer.ts         形状裁切、cover 适配、占位图
    decor.ts              气球 / 胶片 / 拍立得 / 网格本 / 票根 / 跑道 / 校园等
    effects.ts            氛围用到的环境光 / 粒子（确定性）
    coverAnim.ts          开卡四边形投影
  export/png.ts           2160×2880 PNG
  export/gif.ts           gifenc 逐帧编码 + 抖动
  export/mp4.ts           WebCodecs H.264 + mediabunny 封装
```

## 关键实现

**一个纯函数渲染所有画面。** 预览、PNG、GIF、MP4 共用 `renderCard(ctx, scene, t, opts)`，不存在"截图导出"路线，所以四者逐像素一致。

**粒子是 (seed, index, t) 的纯函数。** 例如彩带：

```
y = y0 + vy·t + ½g·t²
x = x0 + vx·t + amp·sin(ωt + φ)
```

参数由整数哈希生成，不保存模拟状态。任意时刻都能直接求值，因此 GIF 可以按固定步长逐帧渲染、还能无缝循环。

**开卡用四边形纹理映射。** 封面沿左边缘旋转时，把封面图拆成两个三角形做仿射变换；顶点外扩 0.3% 消除接缝。没有用 CSS 3D，因为它无法逐帧导出。

**性能约束。** 实时画布 DPR 封顶 2；卡片底板、相框、封面等静态图层离屏预渲染（阴影只在预渲染时算一次）；逐帧不使用 `ctx.filter` / `shadowBlur` / `getImageData`；导出时暂停预览循环。模板库的 108 张缩略图按可视区懒加载、并按 12ms 时间片分批渲染，切换配色不会卡住界面。

**GIF 流程。** `document.fonts.ready` → 固定步长渲染 40 帧 → 8×8 Bayer 抖动 → gifenc `quantize` + `applyPalette` + `writeFrame(100ms)` → 每 4 帧让出主线程刷新进度 → 下载。GIF 模式自动剔除颗粒特效、火花拖尾，粒子数降到 55%。

## 实测

| 项目 | 结果 |
| --- | --- |
| `npm run build` | 通过（tsc + vite，0 报错） |
| PNG | 2160×2880，6.22 MB，约 3.2 s |
| GIF | 720×960，32 帧，5.87 MB，约 8.4 s |
| MP4 | 1080×1440，24fps，4.0 s，1.37 MB，约 42 s |
| 循环 | GIF 32 帧，首尾帧闭合差 < 6/255；MP4 时长 4.0 s |

> 导出耗时来自无 GPU 的内嵌浏览器环境，普通 Chrome / Edge 会更快。MP4 用 WebCodecs 硬编码，实际机器上通常明显快于测试值。

## 说明与限制

- 照片只通过本地 `File` 读取，没有后端、没有跨域图片，所以 canvas 不会被污染。
- 字体使用系统字体（微软雅黑 / 黑体 / 楷体 / 仿宋 / 宋体 + Georgia），不依赖网络字体。
- GIF 只有 256 色，大面积渐变仍有轻微色带；抖动已明显缓解，但追求极致画质请导出 PNG。
- 预览循环同时使用 `requestAnimationFrame` 与定时器兜底，因此在后台标签页 / 离屏容器里也能推进动画。

## 版本

- **v1.1.0**（2026-12-11）— 9 套互不重复模板、一键文案、左右翻页/下滑编辑、GIF 720×960、新增 MP4 导出
- **v1.0.0**（2026-12-11）— 首个公开版本，详见 [CHANGELOG.md](CHANGELOG.md)
- 仓库：https://github.com/feifeigongzhu123/lumicard
- 在线站点：https://feifeigongzhu123.github.io/lumicard/

## 作者

**feifeigongzhu123**

## 许可

[MIT](LICENSE) © 2026 feifeigongzhu123
