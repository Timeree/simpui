# SimpUI · UI 样式库

[在线试玩](https://timeree.github.io/simpui/) · [GitHub 仓库](https://github.com/Timeree/simpui)

SimpUI 是可直接试玩、可复制样式令牌的 UI 样式库。首页收录 **31 种风格的 310 个互动样例**，覆盖导航、控件、视图、反馈、动效和基础样式。

## 浏览与试玩

- **UI 样式库（首页，`#styles`）**：按类别和风格筛选，或搜索中英文样例名、风格名、实现技法和标签。首批最多显示 12 个样例，可继续加载。直接在卡片切换 iOS 的「底部标签栏」，或试试 Material 3 的「带撤销的底部提示」。旧链接 `#atlas` 仍可用。
- **风格对照（`#compare`）**：选两种风格，并排试玩同类样例。
- **组件演示（`#techniques`）**：另有 66 项，包含 49 项通用交互与技法、8 个可复用组件和 9 个完整应用视图，例如「自动补全组合框」和「三栏任务看板」。

点卡片标题可打开详情，查看可重置的独立预览、实现技法和标签。有原始规范的样例会附上来源。复制地址栏链接可分享样例，不包含试玩状态。示例为独立创作，非官方复刻。

## 复用样式与组件

- **复制 CSS**：在样式详情展开「调整样式 / 复制 CSS」，可改变预览宽度与强调色，再复制当前预览的 17 项 `--sl-*` CSS 自定义属性。将片段粘贴到自己的样式表，按需改选择器，再用 `var(--sl-accent)` 等引用令牌。导出不含组件的 HTML 或交互逻辑。
- **复制 HTML**：仅 8 个可复用组件的详情提供「调整预览 / 复制 HTML」。复制的是包含内联 CSS 和 JavaScript 的完整 HTML，保存为 `.html` 后可在浏览器独立运行。通用技法和应用视图不提供此导出。

如果浏览器无法写入剪贴板，可从显示的只读文本框手动复制。

## 本地运行

原生 HTML、CSS、JavaScript，无需安装依赖或构建。在仓库根目录用 Python 3 启动静态服务器：

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。如果装了 npm，`npm start` 是同一条命令的简写，仍需要 Python 3。

静态校验需要 Node.js 20 或更新版本：运行 `node scripts/validate.mjs`（或 `npm run validate`），无需安装包。详见[校验说明](docs/validation.md)。

## 本地挂载样例

以 iOS 为例，依次加载 `style-lab.css`、`styles/platform.css`，以及 `styles/platform.js`、`style-lab.js`。页面中准备一个 `#example` 容器：

```js
const sample = window.SIMPUI_STYLE_LAB.entries.find(({ id }) => id === 'ios-navigation');
const cleanup = sample.mount(document.querySelector('#example'), sample);
```

卸载时调用 `cleanup?.()`，再移除容器。使用基础样式样例时，另加载 `styles/foundations.css`，并在 `style-lab.js` 前加载 `styles/foundations.js`。

### 独立组件

在静态页面引入 `components.css` 和 `components.js` 后，可将组件挂载到现有的 `#example` 元素：

```js
const component = window.SIMPUI_COMPONENT_CATALOG.find(({ id }) => id === 'component-combobox');
const unmount = component.mount(document.querySelector('#example'), component);
```

离开视图时调用 `unmount()`，移除组件并清理监听与定时器。

## 数据与资源

| 路径 | 用途 |
| --- | --- |
| `index.html`、`styles.css`、`app.js` | 样式库与组件演示、搜索筛选、详情和通用交互 |
| `style-lab.js`、`style-lab.css` | 样式样例（`window.SIMPUI_STYLE_LAB.entries`）、风格对照与令牌检查器 |
| `styles/{platform,systems,visual}.{js,css}` | 平台设计、产品设计系统、视觉语言 |
| `styles/foundations.js`、`styles/foundations.css` | 字阶、密度、层级和交互状态 |
| `workbench.js`、`workbench.css` | 详情预览控制、CSS 令牌及独立 HTML 复制 |
| `catalog.js` | 通用组件与技法（`window.SIMPUI_CATALOG`） |
| `components.js`、`components.css` | 可复用组件（`window.SIMPUI_COMPONENT_CATALOG`） |
| `views.js`、`views.css` | 应用视图（`window.SIMPUI_VIEW_CATALOG`） |
| `assets/`、`favicon.svg`、`manifest.webmanifest` | 公开资源、站点图标与清单 |

## 维护示例

- **样式**：在对应 JS 数据包注册到 `window.SIMPUI_STYLE_PACKS`，在配套 CSS 的 `.style-lab[data-style="…"]` 中定义 17 项 `--sl-*` 令牌。`patterns` 包含 `navigation`、`controls`、`surface`、`feedback`、`motion`；平台与产品设计系统用 `source: { label, url }` 指向原始规范。令牌检查器与基础样例由共享代码生成。
- **通用技法**：在 `catalog.js` 填写中英文名称、描述、技法、分类、标签、难度和操作提示。`demo: { type, variant, hint }` 的 `type` 与分类一致，`variant` 对应 `app.js` 的挂载函数。
- **可复用组件和应用视图**：分别使用 `component-`、`view-` 前缀，提供 `mount(host, entry, { reducedMotion })`；如有计时器或外部监听，返回清理函数。可复用组件另需 `source()` 输出独立 HTML。

条目 `id` 使用唯一的小写连字符标识。公开资源放在 `assets/`，用相对路径引用。改动后运行静态校验，并在浏览器检查交互。

## 无障碍

用 `Tab` / `Shift+Tab` 移动焦点，`Enter` 打开链接，`Enter` 或 `Space` 操作按钮，`Esc` 关闭当前模态对话框。站点支持浅色、深色和系统的「减少动态效果」（`prefers-reduced-motion`）。提交前参照[无障碍检查清单](docs/accessibility.md)复测键盘与读屏操作。

## GitHub Pages

推送到 `main` 后，校验通过会自动部署到 [timeree.github.io/simpui/](https://timeree.github.io/simpui/)。拉取请求只校验，不部署。部署分叉副本时，在 **Settings → Pages** 将来源设为 **GitHub Actions**，再从 `main` 运行 **Deploy to GitHub Pages** 工作流。

工作流先校验源码、数据和资源引用，再打包并核对静态站点文件；不上传 `.git` 或 `scratch/`。部署无需构建，资源使用相对路径以支持 `/simpui/` 子路径。
