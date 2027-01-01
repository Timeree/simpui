# SimpUI · 界面，有回应

[体验首页](https://timeree.github.io/simpui/) · [技法库](https://timeree.github.io/simpui/library.html) · [GitHub](https://github.com/Timeree/simpui)

## 首页怎么玩

桌面用顶部编号导航，手机点开顶部的当前章节即可选章，也可用「找技法」（`Ctrl` / `⌘` + `K`）直达。章节之间可沿原生页面滚动，或点击「进入下一章」的过渡链接直达。

- **信号、光阑**：转动旋钮改变波形；滚动拆层，拖动刻度尺看剖面。
- **机构、字压**：沿导轨移动模块；横拖印张调字宽，或用「字宽」「倾斜」两个滑杆分别调整，滑杆支持方向键。
- **光谱台、回执**：在「纸面」和「石墨」之间切换六章底板，不改变装置本身的材质；也可调整动效。在回执下载带有操作印记的 SVG 图版，或复制文字，无需集齐。

## 技法库

从首页的「技法库」进入：**31 种风格、310 个互动样例**，另有 **66 项通用技法、可复用组件和应用视图**。示例为独立创作，非官方复刻。

- [风格对照](https://timeree.github.io/simpui/library.html#compare)：并排试玩同类样例。
- [样式详情示例](https://timeree.github.io/simpui/library.html#styles/sample/ios-navigation)：调整预览宽度和强调色，复制当前 CSS 令牌。
- [组件演示](https://timeree.github.io/simpui/library.html#techniques)：8 个可复用组件可导出独立 HTML；通用技法与应用视图仅提供交互演示和实现说明。

旧首页的样式库分享链接会跳转到 `library.html`，保留查询参数和片段。

## 本地运行

在仓库根目录运行（需要 Python 3，无需构建或安装依赖）：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [首页](http://127.0.0.1:8000/) 或 [样式库](http://127.0.0.1:8000/library.html)。`npm start` 是同一条命令的简写。运行 `npm run validate` 可校验两页及库数据（Node.js 20+）。

## 维护与部署

| 路径 | 用途 |
| --- | --- |
| `index.html`、`experience/` | 体验首页与独立场景资源 |
| `library.html`、`app.js`、`styles.css` | 样式库界面及筛选、搜索、详情 |
| `styles/`、`style-lab.*`、`workbench.*` | 风格、基础样式、对照及导出 |
| `catalog.js`、`components.*`、`views.*` | 通用技法、可复用组件、应用视图 |
| `assets/`、`favicon.svg`、`manifest.webmanifest` | 共享公开资源 |

两页各用独立的脚本和样式；资源使用相对路径，以支持 GitHub Pages 的 `/simpui/` 子路径。工作流校验源码和实际发布文件，仅从 `main` 部署；拉取请求只校验。分叉仓库可在 **Settings → Pages** 将来源设为 **GitHub Actions**。

复测场景、键盘通路与系统「减少动态效果」时，参照[校验说明](docs/validation.md)和[无障碍检查清单](docs/accessibility.md)。
