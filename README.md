# SimpUI · 活体等高线

[体验首页](https://timeree.github.io/simpui/) · [技法库](https://timeree.github.io/simpui/library.html) · [GitHub](https://github.com/Timeree/simpui)

## 首页怎么玩

首屏是一张可塑造的等高线版画。滚动或用顶部导航切换制作阶段，始终编辑同一张图版。

- **牵引**：拖动图面拉起地形，或用「横向」「纵向」「起伏」滑杆调整。
- **叠印、转光**：调整线密度和红蓝套色偏移，再转动来光方向，观察坡面明暗。滑杆也可用方向键操作。
- **出版**：下载当前作品的独立 SVG（`simpui-contours.svg`），或复制链接分享当前参数。

## 技法库

从首页的「技法库」进入：**31 种风格、310 个互动样例**，另有 **66 项通用技法、可复用组件和应用视图**。示例为独立创作，非官方复刻。

- [风格对照](https://timeree.github.io/simpui/library.html#compare)：并排试玩同类样例。
- [样式详情示例](https://timeree.github.io/simpui/library.html#styles/sample/ios-navigation)：调整预览宽度和强调色，复制当前 CSS 令牌。
- [组件演示](https://timeree.github.io/simpui/library.html#techniques)：8 个可复用组件可导出独立 HTML；通用技法与应用视图仅提供交互演示和实现说明。

旧样式库分享链接会跳转到 `library.html`，保留查询参数和片段；旧六章锚点会转到新版相应制作阶段。

## 本地运行

在仓库根目录运行（需要 Python 3，无需构建或安装依赖）：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [首页](http://127.0.0.1:8000/) 或 [样式库](http://127.0.0.1:8000/library.html)。`npm start` 是同一条命令的简写。运行 `npm run validate` 可校验两页及库数据（Node.js 20+）。

## 维护与部署

| 路径 | 用途 |
| --- | --- |
| `index.html`、`experience/` | 等高线图版、制作阶段与作品导出 |
| `library.html`、`app.js`、`styles.css` | 样式库界面及筛选、搜索、详情 |
| `styles/`、`style-lab.*`、`workbench.*` | 风格、基础样式、对照及导出 |
| `catalog.js`、`components.*`、`views.*` | 通用技法、可复用组件、应用视图 |
| `assets/`、`favicon.svg`、`manifest.webmanifest` | 共享公开资源 |

两页各用独立的脚本和样式；资源使用相对路径，以支持 GitHub Pages 的 `/simpui/` 子路径。工作流校验源码和实际发布文件，仅从 `main` 部署；拉取请求只校验。分叉仓库可在 **Settings → Pages** 将来源设为 **GitHub Actions**。

复测编辑、导出、兼容入口与无障碍行为时，参照[校验说明](docs/validation.md)和[无障碍检查清单](docs/accessibility.md)。
