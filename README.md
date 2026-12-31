# SimpUI · 互动组件库

[在线试玩](https://timeree.github.io/simpui/) · [GitHub 仓库](https://github.com/Timeree/simpui)

SimpUI 是可直接试玩的 Web 组件库，收录 49 项通用技法、8 个可复用组件和 9 个完整应用视图。不必先选风格：在卡片里切换标签页、拨动开关或排序表格，再打开详情看实现。

## 浏览与试玩

- **组件库（首页）**：按中英文名称、实现技法或标签搜索，也可按控件、导航、容器、反馈、数据、动效、视觉效果或应用视图筛选。
- **示例详情**：点卡片标题查看独立预览和实现说明。可重置预览、调整宽度与强调色；可复用组件提供「复制 HTML」。地址栏链接可以分享示例，不包含试玩状态。
- **设计风格（`#atlas`）**：搜索或按平台设计、产品设计系统、视觉语言浏览 31 种风格，包括 iOS 和 Android / Material 3。风格详情提供互动样例、设计令牌与底层细节；「风格对照」（`#compare`）可并排试玩同类交互。

示例为独立创作，非官方复刻。设计系统的规范以风格页链接的原始文档为准。

## 本地运行

原生 HTML、CSS、JavaScript，无需安装依赖或构建。在仓库根目录用 Python 3 启动静态服务器：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。如果装了 npm，`npm start` 是同一条命令的简写，仍需要 Python 3。

静态校验需要 Node.js 20 或更新版本：运行 `node scripts/validate.mjs`（或 `npm run validate`），无需安装包。详见[校验说明](docs/validation.md)。

## 复用组件

在详情的「调整预览与获取代码」里复制 HTML，保存后即可独立运行。也可在静态页面引入 `components.css` 和 `components.js` 后直接挂载：

```js
const component = window.SIMPUI_COMPONENT_CATALOG.find(({ id }) => id === 'component-combobox');
const unmount = component.mount(document.querySelector('#example'), component);
```

离开视图时调用 `unmount()`，移除组件并清理监听与定时器。

## 数据与资源

| 路径 | 用途 |
| --- | --- |
| `index.html`、`styles.css`、`app.js` | 组件目录、搜索、详情及通用示例交互 |
| `catalog.js` | 通用组件与技法（`window.SIMPUI_CATALOG`） |
| `components.js`、`components.css` | 可复用组件（`window.SIMPUI_COMPONENT_CATALOG`） |
| `views.js`、`views.css` | 应用视图（`window.SIMPUI_VIEW_CATALOG`） |
| `workbench.js`、`workbench.css` | 详情预览控制和代码复制 |
| `style-lab.js`、`style-lab.css` | 风格预览、共享样例、风格对照与设计令牌 |
| `styles/platform.js`、`styles/platform.css` | 平台设计（`platform`） |
| `styles/systems.js`、`styles/systems.css` | 产品设计系统（`system`） |
| `styles/visual.js`、`styles/visual.css` | 视觉语言（`visual`） |
| `styles/foundations.js`、`styles/foundations.css` | 字阶、密度、层级和交互状态（`window.SIMPUI_FOUNDATION_SAMPLES`） |
| `assets/`、`favicon.svg`、`manifest.webmanifest` | 公开资源、站点图标与清单 |

## 维护示例

- **通用组件与技法**：在 `catalog.js` 填写中英文名称、描述和实现技法，以及分类、标签、难度和操作提示。`demo: { type, variant, hint }` 的 `type` 与分类一致，`variant` 对应 `app.js` 的挂载函数。
- **可复用组件**：在 `components.js` 注册以 `component-` 开头的条目。`mount(host, entry, { reducedMotion })` 挂载示例；`source()` 返回可保存为 `.html` 的独立示例。
- **应用视图**：在 `views.js` 注册以 `view-` 开头的条目，样式放在 `views.css`。用 `mount(host, entry, { reducedMotion })` 创建独立试玩状态；如有计时器或外部监听，返回清理函数。
- **风格参考**：在对应 JS 数据包注册到 `window.SIMPUI_STYLE_PACKS`，以相同的 `id` 在配套 CSS 的 `.style-lab[data-style="…"]` 内定义 17 个 `--sl-*` 令牌。按导航、控件、容器、反馈和动效填入 `patterns`；平台与产品设计系统需用 `source: { label, url }` 链接原始规范。令牌检查器与基础样例由共享代码生成。

条目 `id` 使用唯一的小写连字符标识。公开资源放在 `assets/`，用相对路径引用。改动后运行静态校验，并在浏览器检查交互。

## 无障碍

用 `Tab` / `Shift+Tab` 移动焦点，`Enter` 打开链接，`Enter` 或 `Space` 操作按钮，`Esc` 关闭详情。站点支持浅色、深色和系统的「减少动态效果」（`prefers-reduced-motion`）。提交前参照[无障碍检查清单](docs/accessibility.md)复测键盘与读屏操作。

## GitHub Pages

推送到 `main` 后，校验通过会自动部署到 [timeree.github.io/simpui/](https://timeree.github.io/simpui/)。拉取请求只校验，不部署。部署分叉副本时，在 **Settings → Pages** 将来源设为 **GitHub Actions**，再从 `main` 运行 **Deploy to GitHub Pages** 工作流。

工作流先校验源码、数据和资源引用，再打包并核对静态站点文件；不上传 `.git` 或 `scratch/`。部署无需构建，资源使用相对路径以支持 `/simpui/` 子路径。
